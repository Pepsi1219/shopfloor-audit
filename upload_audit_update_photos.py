#!/usr/bin/env python3
"""Upload staged audit-update photos and activate their attachment metadata."""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import quote, urlencode
from urllib.request import Request, urlopen

from migration_dry_run import read_json
from seed_audit_update import photo_object_path, photo_source_key


ROOT = Path(__file__).resolve().parent
BUCKET = "audit-evidence"
UPLOAD_BATCH_SIZE = 50
MAX_UPLOAD_WORKERS = 4
SUCCESSFUL_PHOTO_STATUSES = {
    "downloaded",
    "skipped_existing",
    "reused_existing",
    "recovered_existing",
}


@dataclass(frozen=True)
class PhotoUpload:
    audit_id: str
    topic: str
    index: int
    source_key: str
    object_path: str
    file_path: Path
    content_type: str
    file_size_bytes: int


def load_uploads(root: Path) -> list[PhotoUpload]:
    records, _ = read_json(root / "data" / "audit-update.json")
    manifest, _ = read_json(
        root / "data" / "audit_photos_update" / "manifest.json"
    )
    if not isinstance(records, list) or not isinstance(manifest, list):
        raise ValueError("Audit update data and photo manifest must be JSON arrays")

    manifest_by_name = {
        row["file_name"]: row
        for row in manifest
        if isinstance(row, dict) and isinstance(row.get("file_name"), str)
    }
    photo_root = (root / "data" / "audit_photos_update").resolve()
    uploads = []
    seen_keys = set()
    for record in records:
        if not isinstance(record, dict) or not isinstance(record.get("photos"), dict):
            raise ValueError("Every audit update must contain a photos object")
        audit_id = record.get("id")
        if not isinstance(audit_id, str) or not audit_id.strip():
            raise ValueError("Every audit update must contain an id")
        for topic, references in record["photos"].items():
            if not isinstance(references, list):
                raise ValueError(f"{audit_id}: photo references must be arrays")
            for index, reference in enumerate(references, start=1):
                prefix = "data/audit_photos_update/"
                if not isinstance(reference, str) or not reference.startswith(prefix):
                    raise ValueError(
                        f"{audit_id} topic {topic} photo {index} is not a local staged photo"
                    )
                file_path = (root / reference).resolve()
                if photo_root not in file_path.parents or not file_path.is_file():
                    raise ValueError(
                        f"{audit_id} topic {topic} photo {index} is missing or unsafe"
                    )
                relative_photo_path = file_path.relative_to(photo_root)
                if not relative_photo_path.parts or relative_photo_path.parts[0] != audit_id:
                    raise ValueError(
                        f"{audit_id} topic {topic} photo {index} must be staged in its audit folder"
                    )
                metadata = manifest_by_name.get(file_path.name)
                if not metadata or metadata.get("status") not in SUCCESSFUL_PHOTO_STATUSES:
                    raise ValueError(
                        f"{audit_id} topic {topic} photo {index} has no successful download record"
                    )
                digest = hashlib.sha256(file_path.read_bytes()).hexdigest()
                size = file_path.stat().st_size
                if metadata.get("sha256") != digest or metadata.get("bytes") != size:
                    raise ValueError(
                        f"{audit_id} topic {topic} photo {index} failed manifest integrity validation"
                    )
                content_type = metadata.get("content_type")
                if not isinstance(content_type, str) or not content_type.startswith("image/"):
                    raise ValueError(
                        f"{audit_id} topic {topic} photo {index} has invalid image metadata"
                    )
                source_key = photo_source_key(audit_id, str(topic), index)
                if source_key in seen_keys:
                    raise ValueError(f"Duplicate photo source key: {source_key}")
                seen_keys.add(source_key)
                uploads.append(
                    PhotoUpload(
                        audit_id=audit_id,
                        topic=str(topic),
                        index=index,
                        source_key=source_key,
                        object_path=photo_object_path(
                            audit_id, str(topic), index, file_path.name
                        ),
                        file_path=file_path,
                        content_type=content_type,
                        file_size_bytes=size,
                    )
                )
    if not uploads:
        raise ValueError("No photos are available to upload")
    return uploads


def api_request(
    base_url: str,
    service_key: str,
    method: str,
    endpoint: str,
    payload: Any = None,
    timeout: int = 60,
) -> Any:
    body = None if payload is None else json.dumps(payload).encode("utf-8")
    headers = {
        "apikey": service_key,
        "Authorization": "Bearer " + service_key,
        "Accept": "application/json",
    }
    if method == "PATCH":
        headers["Prefer"] = "return=representation"
    if body is not None:
        headers["Content-Type"] = "application/json"
    request = Request(
        base_url.rstrip("/") + endpoint,
        data=body,
        headers=headers,
        method=method,
    )
    try:
        with urlopen(request, timeout=timeout) as response:
            response_body = response.read()
    except HTTPError as error:
        raise RuntimeError(f"Supabase returned HTTP {error.code} for {method} request") from error
    except URLError as error:
        raise RuntimeError(f"Supabase request failed: {error.reason}") from error
    if not response_body:
        return None
    try:
        return json.loads(response_body.decode("utf-8"))
    except json.JSONDecodeError as error:
        raise RuntimeError(f"Supabase returned invalid JSON for {method} request") from error


def upload_one(
    upload: PhotoUpload,
    base_url: str,
    service_key: str,
    timeout: int,
) -> None:
    endpoint = (
        "/storage/v1/object/"
        + BUCKET
        + "/"
        + quote(upload.object_path, safe="/")
    )
    request = Request(
        base_url.rstrip("/") + endpoint,
        data=upload.file_path.read_bytes(),
        headers={
            "apikey": service_key,
            "Authorization": "Bearer " + service_key,
            "Content-Type": upload.content_type,
            "x-upsert": "true",
        },
        method="POST",
    )
    try:
        with urlopen(request, timeout=timeout) as response:
            response.read()
    except HTTPError as error:
        raise RuntimeError(
            f"Storage upload failed with HTTP {error.code}"
        ) from error
    except URLError as error:
        raise RuntimeError(f"Storage upload failed: {error.reason}") from error


def chunks(values: list[PhotoUpload], size: int):
    for offset in range(0, len(values), size):
        yield values[offset : offset + size]


def filter_for_keys(uploads: list[PhotoUpload]) -> str:
    quoted = ",".join('"' + upload.source_key.replace('"', '\\"') + '"' for upload in uploads)
    return "in.(" + quoted + ")"


def preflight_metadata(
    uploads: list[PhotoUpload],
    base_url: str,
    service_key: str,
    timeout: int,
) -> None:
    for batch in chunks(uploads, UPLOAD_BATCH_SIZE):
        query = urlencode(
            {
                "select": "source_key,bucket_name,object_path,deletion_status",
                "source_key": filter_for_keys(batch),
            }
        )
        rows = api_request(
            base_url,
            service_key,
            "GET",
            "/rest/v1/audit_attachments?" + query,
            timeout=timeout,
        )
        if not isinstance(rows, list):
            raise RuntimeError("Attachment preflight did not return a row list")
        by_key = {
            row.get("source_key"): row
            for row in rows
            if isinstance(row, dict) and isinstance(row.get("source_key"), str)
        }
        for upload in batch:
            row = by_key.get(upload.source_key)
            if (
                not row
                or row.get("bucket_name") != BUCKET
                or row.get("object_path") != upload.object_path
                or row.get("deletion_status") not in ("pending", "active")
            ):
                raise RuntimeError(
                    "Missing or mismatched pending attachment metadata for "
                    f"audit {upload.audit_id}, topic {upload.topic}, photo {upload.index}"
                )


def activate_metadata(
    uploads: list[PhotoUpload],
    base_url: str,
    service_key: str,
    timeout: int,
) -> None:
    uploaded_at = datetime.now(timezone.utc).isoformat()
    for batch in chunks(uploads, UPLOAD_BATCH_SIZE):
        query = urlencode({"source_key": filter_for_keys(batch)})
        rows = api_request(
            base_url,
            service_key,
            "PATCH",
            "/rest/v1/audit_attachments?" + query,
            payload={"deletion_status": "active", "uploaded_at": uploaded_at},
            timeout=timeout,
        )
        if not isinstance(rows, list) or len(rows) != len(batch):
            raise RuntimeError(
                "Supabase activated an unexpected number of attachment records"
            )


def upload_photos(
    root: Path,
    base_url: str,
    service_key: str,
    timeout: int = 60,
) -> dict[str, int]:
    uploads = load_uploads(root)
    preflight_metadata(uploads, base_url, service_key, timeout)
    failures = []
    with ThreadPoolExecutor(max_workers=MAX_UPLOAD_WORKERS) as executor:
        futures = {
            executor.submit(upload_one, upload, base_url, service_key, timeout): upload
            for upload in uploads
        }
        for future in as_completed(futures):
            upload = futures[future]
            try:
                future.result()
            except RuntimeError as error:
                failures.append((upload, str(error)))
    if failures:
        for upload, error in failures:
            print(
                f"FAILED audit={upload.audit_id} topic={upload.topic} "
                f"photo={upload.index}: {error}",
                file=sys.stderr,
            )
        raise RuntimeError(
            f"{len(failures)} of {len(uploads)} uploads failed; "
            "attachment rows remain pending. Rerun after resolving the errors."
        )
    activate_metadata(uploads, base_url, service_key, timeout)
    return {"uploaded": len(uploads), "activated": len(uploads)}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--timeout", type=int, default=60)
    args = parser.parse_args()
    if args.timeout < 1:
        parser.error("--timeout must be at least 1")
    base_url = os.environ.get("SUPABASE_URL", "").strip()
    service_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    if not base_url or not service_key:
        parser.exit(
            2,
            "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your local "
            "environment; do not put the service key in source control or chat.\n",
        )
    try:
        result = upload_photos(
            args.root.resolve(), base_url, service_key, timeout=args.timeout
        )
    except (OSError, ValueError, RuntimeError) as error:
        parser.exit(1, "Error: " + str(error) + "\n")
    print(
        "Uploaded {uploaded} photos and activated {activated} attachments.".format(
            **result
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
