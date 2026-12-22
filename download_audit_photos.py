import argparse
import hashlib
import json
import mimetypes
import os
import re
import tempfile
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlencode, urlsplit, urlunsplit
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parent
DEFAULT_INPUT = ROOT / "data" / "g1.json"
DEFAULT_OUTPUT_DIR = ROOT / "data" / "audit_photos"
MANIFEST_NAME = "manifest.json"
CHUNK_SIZE = 64 * 1024
MAX_HTML_BYTES = 2 * 1024 * 1024

IMAGE_SIGNATURES = (
    (b"\xff\xd8\xff", ".jpg"),
    (b"\x89PNG\r\n\x1a\n", ".png"),
    (b"GIF87a", ".gif"),
    (b"GIF89a", ".gif"),
    (b"BM", ".bmp"),
    (b"II*\x00", ".tif"),
    (b"MM\x00*", ".tif"),
)
IMAGE_MIME_EXTENSIONS = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "image/bmp": ".bmp",
    "image/tiff": ".tif",
    "image/heic": ".heic",
    "image/heif": ".heif",
    "image/avif": ".avif",
}


def extract_drive_file_id(url):
    if re.fullmatch(r"[A-Za-z0-9_-]+", url.strip()):
        return url.strip()
    parsed = urlsplit(url)
    host = (parsed.hostname or "").lower()
    if host not in {
        "drive.google.com",
        "docs.google.com",
        "drive.usercontent.google.com",
    }:
        raise ValueError("Photo URL is not a supported Google Drive URL")

    match = re.search(r"/file/d/([A-Za-z0-9_-]+)", parsed.path)
    file_id = match.group(1) if match else parse_qs(parsed.query).get("id", [None])[0]
    if not file_id or not re.fullmatch(r"[A-Za-z0-9_-]+", file_id):
        raise ValueError("Unable to find a Google Drive file ID in photo URL")
    return file_id


def safe_component(value):
    component = re.sub(r"[^A-Za-z0-9._-]+", "-", str(value or "").strip())
    return component.strip("-._") or "unknown"


def make_filename(reference, extension):
    return "_".join(
        (
            safe_component(reference["date"]),
            safe_component(reference["line"]),
            "audit-" + safe_component(reference["audit_id"]),
            "type-" + safe_component(reference["type"]),
            "item-" + safe_component(reference["photo_key"]),
            "photo-" + str(reference["photo_index"]).zfill(2),
            reference["drive_file_id"],
        )
    ) + extension


def photo_relative_path(reference, file_name, group_by_audit=False):
    if not group_by_audit:
        return Path(file_name)
    return Path(safe_component(reference["audit_id"])) / file_name


def resolve_local_photo(reference):
    allowed_roots = (
        ROOT / "data" / "audit_photos",
        ROOT / "data" / "audit_photos_update",
    )
    for allowed_root in allowed_roots:
        prefix = allowed_root.relative_to(ROOT).as_posix() + "/"
        if not reference.startswith(prefix):
            continue
        resolved_root = allowed_root.resolve()
        resolved_path = (ROOT / reference).resolve()
        if resolved_root not in resolved_path.parents or not resolved_path.is_file():
            raise ValueError("Local photo reference is missing or unsafe: " + reference)
        return resolved_path
    return None


def collect_photo_references(input_path):
    try:
        records = json.loads(input_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError("Unable to read valid JSON from " + str(input_path)) from error
    if not isinstance(records, list):
        raise ValueError(str(input_path) + " must contain a JSON array")

    references = []
    for record_index, record in enumerate(records, start=1):
        label = "record " + str(record_index)
        if not isinstance(record, dict):
            raise ValueError(label + " must be a JSON object")
        for field in ("id", "date", "line", "type"):
            if not isinstance(record.get(field), str) or not record[field].strip():
                raise ValueError(label + " has no valid " + field)
        photos = record.get("photos")
        if not isinstance(photos, dict):
            raise ValueError(label + ".photos must be an object")

        for photo_key, urls in photos.items():
            if not isinstance(urls, list):
                raise ValueError(label + ".photos." + str(photo_key) + " must be an array")
            for photo_index, url in enumerate(urls, start=1):
                if not isinstance(url, str) or not url.strip():
                    raise ValueError(label + ".photos." + str(photo_key) + " contains an invalid URL")
                if resolve_local_photo(url):
                    continue
                file_id = extract_drive_file_id(url)
                references.append(
                    {
                        "source_file": input_path.name,
                        "audit_id": record["id"],
                        "date": record["date"],
                        "line": record["line"],
                        "type": record["type"],
                        "photo_key": str(photo_key),
                        "photo_index": photo_index,
                        "source_url": url,
                        "drive_file_id": file_id,
                    }
                )
    return references


def reference_key(reference):
    return tuple(
        reference[field]
        for field in ("source_file", "audit_id", "photo_key", "photo_index", "source_url")
    )


def download_identity_key(reference):
    return tuple(
        reference[field]
        for field in ("audit_id", "photo_key", "photo_index", "drive_file_id")
    )


def read_existing_manifest(manifest_path):
    if not manifest_path.is_file():
        return []
    try:
        entries = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError("Unable to read existing manifest: " + str(manifest_path)) from error
    if not isinstance(entries, list):
        raise ValueError("Existing manifest must contain a JSON array")
    return [entry for entry in entries if isinstance(entry, dict)]


def _download_url(file_id, access_token):
    if access_token:
        return (
            "https://www.googleapis.com/drive/v3/files/"
            + file_id
            + "?alt=media&supportsAllDrives=true"
        )
    return "https://drive.google.com/uc?" + urlencode(
        {"export": "download", "confirm": "t", "id": file_id}
    )


def open_drive_download(file_id, access_token, timeout):
    url = _download_url(file_id, access_token)
    headers = {"User-Agent": "audit-photo-migration/1.0"}
    if access_token:
        headers["Authorization"] = "Bearer " + access_token

    response = urlopen(Request(url, headers=headers), timeout=timeout)
    if response.headers.get_content_type() != "text/html":
        return response

    page = response.read(MAX_HTML_BYTES).decode("utf-8", errors="replace")
    response.close()
    confirmation = re.search(
        r'name=["\']confirm["\']\s+value=["\']([^"\']+)',
        page,
    )
    if confirmation and not access_token:
        parsed = urlsplit(url)
        query = parse_qs(parsed.query)
        query["confirm"] = [confirmation.group(1)]
        confirmed_url = urlunsplit(
            (parsed.scheme, parsed.netloc, parsed.path, urlencode(query, doseq=True), "")
        )
        response = urlopen(Request(confirmed_url, headers=headers), timeout=timeout)
        if response.headers.get_content_type() != "text/html":
            return response
        response.close()

    raise ValueError(
        "Google Drive returned an HTML page instead of an image; "
        "check file sharing permissions or set GOOGLE_DRIVE_ACCESS_TOKEN"
    )


def image_extension(content_type, header):
    for signature, extension in IMAGE_SIGNATURES:
        if header.startswith(signature):
            return extension
    if len(header) >= 12 and header[4:8] == b"ftyp":
        brand = header[8:12]
        if brand in (b"heic", b"heix", b"hevc", b"hevx"):
            return ".heic"
        if brand in (b"mif1", b"msf1"):
            return ".heif"
        if brand == b"avif":
            return ".avif"
    extension = IMAGE_MIME_EXTENSIONS.get(content_type.lower())
    if extension:
        return extension
    if content_type.lower().startswith("image/"):
        guessed = mimetypes.guess_extension(content_type.lower())
        if guessed in (".jpg", ".jpeg", ".png", ".gif", ".webp", ".bmp", ".tif", ".tiff"):
            return ".jpg" if guessed == ".jpeg" else guessed
    return None


def file_sha256(path):
    digest = hashlib.sha256()
    with path.open("rb") as image_file:
        while True:
            chunk = image_file.read(CHUNK_SIZE)
            if not chunk:
                break
            digest.update(chunk)
    return digest.hexdigest()


def recover_existing_photo(reference, output_dir, group_by_audit=False):
    extensions = set(IMAGE_MIME_EXTENSIONS.values()) | {
        ".jpg",
        ".jpeg",
        ".png",
        ".gif",
        ".webp",
        ".bmp",
        ".tif",
        ".heic",
        ".heif",
        ".avif",
    }
    candidates = [
        output_dir
        / photo_relative_path(
            reference,
            make_filename(reference, extension),
            group_by_audit,
        )
        for extension in extensions
        if (
            output_dir
            / photo_relative_path(
                reference,
                make_filename(reference, extension),
                group_by_audit,
            )
        ).is_file()
    ]
    if not candidates:
        return None
    if len(candidates) != 1:
        raise ValueError("Multiple untracked copies exist for one photo reference")

    path = candidates[0]
    with path.open("rb") as photo_file:
        header = photo_file.read(32)
    content_type = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    detected_extension = image_extension(content_type, header)
    if not detected_extension or path.suffix.lower() not in {
        detected_extension,
        ".jpeg" if detected_extension == ".jpg" else detected_extension,
        ".tiff" if detected_extension == ".tif" else detected_extension,
    }:
        raise ValueError("Untracked existing file is not a valid image: " + path.name)

    return {
        "status": "recovered_existing",
        "file_name": path.name,
        "relative_path": path.relative_to(output_dir).as_posix(),
        "content_type": content_type,
        "bytes": path.stat().st_size,
        "sha256": file_sha256(path),
        "error": None,
    }


def download_photo(
    reference,
    output_dir,
    access_token,
    timeout,
    overwrite,
    group_by_audit=False,
):
    output_dir.mkdir(parents=True, exist_ok=True)
    temporary_path = None
    try:
        with open_drive_download(reference["drive_file_id"], access_token, timeout) as response:
            content_type = response.headers.get_content_type()
            descriptor, temporary_name = tempfile.mkstemp(
                prefix=".audit-photo-",
                suffix=".tmp",
                dir=str(output_dir),
            )
            temporary_path = Path(temporary_name)
            digest = hashlib.sha256()
            size = 0
            first_bytes = b""
            with os.fdopen(descriptor, "wb") as temporary_file:
                while True:
                    chunk = response.read(CHUNK_SIZE)
                    if not chunk:
                        break
                    if len(first_bytes) < 32:
                        first_bytes += chunk[: 32 - len(first_bytes)]
                    temporary_file.write(chunk)
                    digest.update(chunk)
                    size += len(chunk)

        extension = image_extension(content_type, first_bytes)
        if not size or not extension:
            raise ValueError(
                "Downloaded response is not a supported image "
                "(content type: " + content_type + ")"
            )

        file_name = make_filename(reference, extension)
        relative_path = photo_relative_path(reference, file_name, group_by_audit)
        destination = output_dir / relative_path
        destination.parent.mkdir(parents=True, exist_ok=True)
        if destination.exists() and not overwrite:
            raise FileExistsError(
                "Output file already exists; use --overwrite to replace it: "
                + relative_path.as_posix()
            )
        os.replace(str(temporary_path), str(destination))
        temporary_path = None
        return {
            "status": "downloaded",
            "file_name": file_name,
            "relative_path": relative_path.as_posix(),
            "content_type": content_type,
            "bytes": size,
            "sha256": digest.hexdigest(),
            "error": None,
        }
    except (HTTPError, URLError, TimeoutError, OSError, ValueError) as error:
        return {
            "status": "failed",
            "file_name": None,
            "relative_path": None,
            "content_type": None,
            "bytes": None,
            "sha256": None,
            "error": str(error),
        }
    finally:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)


def write_json_atomic(path, value, prefix):
    path.parent.mkdir(parents=True, exist_ok=True)
    descriptor, temporary_name = tempfile.mkstemp(
        prefix=prefix,
        suffix=".tmp",
        dir=str(path.parent),
    )
    try:
        with os.fdopen(descriptor, "w", encoding="utf-8", newline="\n") as output_file:
            json.dump(value, output_file, ensure_ascii=False, indent=2)
            output_file.write("\n")
        os.replace(temporary_name, path)
    finally:
        if os.path.exists(temporary_name):
            os.unlink(temporary_name)


def write_manifest(manifest_path, entries):
    write_json_atomic(manifest_path, entries, ".manifest-")


def update_dataset_photo_paths(dataset_path, manifest_entries, output_dir):
    try:
        records = json.loads(dataset_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError("Unable to read valid JSON from " + str(dataset_path)) from error
    if not isinstance(records, list):
        raise ValueError(str(dataset_path) + " must contain a JSON array")

    downloaded_by_identity = {
        download_identity_key(entry): entry
        for entry in manifest_entries
        if isinstance(entry, dict)
        and entry.get("status")
        in ("downloaded", "skipped_existing", "reused_existing", "recovered_existing")
    }
    try:
        output_root = output_dir.resolve().relative_to(ROOT.resolve())
    except ValueError as error:
        raise ValueError("--update-json requires --output-dir to be inside the repository") from error

    updated = 0
    for record_index, record in enumerate(records, start=1):
        if not isinstance(record, dict) or not isinstance(record.get("photos"), dict):
            raise ValueError("record " + str(record_index) + ".photos must be an object")
        for photo_key, urls in record["photos"].items():
            if not isinstance(urls, list):
                raise ValueError(
                    "record " + str(record_index) + ".photos." + str(photo_key) + " must be an array"
                )
            for photo_index, url in enumerate(urls, start=1):
                if isinstance(url, str) and resolve_local_photo(url):
                    continue
                file_id = extract_drive_file_id(url)
                identity = (
                    record.get("id"),
                    str(photo_key),
                    photo_index,
                    file_id,
                )
                entry = downloaded_by_identity.get(identity)
                if not entry:
                    continue
                relative_path = entry.get("relative_path")
                if not relative_path or not (output_dir / relative_path).is_file():
                    raise ValueError(
                        "Downloaded photo is missing for audit "
                        + str(record.get("id"))
                        + " item "
                        + str(photo_key)
                    )
                urls[photo_index - 1] = (output_root / relative_path).as_posix()
                updated += 1

    write_json_atomic(dataset_path, records, ".audit-data-")
    return updated


def migrate_photos(
    input_path,
    output_dir,
    access_token=None,
    timeout=60,
    overwrite=False,
    group_by_audit=False,
):
    references = collect_photo_references(input_path)
    manifest_path = output_dir / MANIFEST_NAME
    existing_entries = read_existing_manifest(manifest_path)
    successful_entries = [
        entry for entry in existing_entries
        if entry.get("status")
        in ("downloaded", "skipped_existing", "reused_existing", "recovered_existing")
    ]
    existing_by_reference = {
        reference_key(entry): entry for entry in successful_entries
    }
    existing_by_identity = {
        download_identity_key(entry): entry for entry in successful_entries
    }
    results = []

    for reference in references:
        entry = dict(reference)
        exact_previous = existing_by_reference.get(reference_key(reference))
        previous = exact_previous or existing_by_identity.get(download_identity_key(reference))
        previous_path = (
            output_dir / previous.get("relative_path", "")
            if previous
            else None
        )
        if (
            not overwrite
            and previous
            and previous_path.is_file()
            and previous.get("sha256")
            and file_sha256(previous_path) == previous["sha256"]
        ):
            result = {
                "status": "skipped_existing" if exact_previous else "reused_existing",
                "file_name": previous.get("file_name"),
                "relative_path": previous.get("relative_path"),
                "content_type": previous.get("content_type"),
                "bytes": previous.get("bytes"),
                "sha256": previous.get("sha256"),
                "error": None,
            }
        elif not overwrite:
            try:
                recovered = recover_existing_photo(
                    reference, output_dir, group_by_audit
                )
            except ValueError as error:
                recovered = {
                    "status": "failed",
                    "file_name": None,
                    "relative_path": None,
                    "content_type": None,
                    "bytes": None,
                    "sha256": None,
                    "error": str(error),
                }
            if recovered:
                result = recovered
            else:
                result = download_photo(
                    reference,
                    output_dir,
                    access_token,
                    timeout,
                    overwrite,
                    group_by_audit,
                )
        else:
            result = download_photo(
                reference,
                output_dir,
                access_token,
                timeout,
                overwrite,
                group_by_audit,
            )
        entry.update(result)
        results.append(entry)

    merged_entries = {reference_key(entry): entry for entry in existing_entries}
    merged_entries.update({reference_key(entry): entry for entry in results})
    write_manifest(manifest_path, list(merged_entries.values()))
    return results


def main():
    parser = argparse.ArgumentParser(
        description="Download new Google Drive photos from an audit JSON and update its local references."
    )
    parser.add_argument("--input", type=Path, default=DEFAULT_INPUT, help="Source audit JSON")
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=DEFAULT_OUTPUT_DIR,
        help="Directory for downloaded photos and manifest.json",
    )
    parser.add_argument("--timeout", type=int, default=60, help="Request timeout in seconds")
    parser.add_argument(
        "--group-by-audit",
        action="store_true",
        help="Store each audit's photos under a separate source audit ID folder",
    )
    parser.add_argument(
        "--overwrite",
        action="store_true",
        help="Download again and replace existing files",
    )
    parser.add_argument(
        "--update-json",
        action="append",
        type=Path,
        default=[],
        help="Also replace matching Drive links in this merged audit JSON; may be repeated",
    )
    args = parser.parse_args()
    if args.timeout < 1:
        parser.error("--timeout must be at least 1")

    access_token = os.environ.get("GOOGLE_DRIVE_ACCESS_TOKEN", "").strip()
    try:
        results = migrate_photos(
            args.input.resolve(),
            args.output_dir.resolve(),
            access_token=access_token or None,
            timeout=args.timeout,
            overwrite=args.overwrite,
            group_by_audit=args.group_by_audit,
        )
        manifest_entries = read_existing_manifest(args.output_dir.resolve() / MANIFEST_NAME)
        for dataset_path in args.update_json:
            updated = update_dataset_photo_paths(
                dataset_path.resolve(),
                manifest_entries,
                args.output_dir.resolve(),
            )
            print(f"Updated {updated} photo references in {dataset_path}")
    except (OSError, ValueError) as error:
        parser.exit(2, "Error: " + str(error) + "\n")

    counts = {
        status: sum(1 for entry in results if entry["status"] == status)
        for status in (
            "downloaded",
            "skipped_existing",
            "reused_existing",
            "recovered_existing",
            "failed",
        )
    }
    print(
        "Photos: {downloaded} downloaded, {skipped_existing} already present, "
        "{reused_existing} reused from previous inputs, "
        "{recovered_existing} recovered after interruption, {failed} failed.".format(**counts)
    )
    print("Manifest: " + str(args.output_dir.resolve() / MANIFEST_NAME))
    for entry in results:
        if entry["status"] == "failed":
            print(
                "FAILED audit={audit_id} item={photo_key} photo={photo_index}: {error}".format(
                    **entry
                )
            )
    return 1 if counts["failed"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
