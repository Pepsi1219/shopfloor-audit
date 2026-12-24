#!/usr/bin/env python3
"""Convert an Audit - update workbook and prepare timestamped photo staging."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import date, datetime
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps

from download_audit_photos import (
    migrate_photos,
    read_existing_manifest,
    update_dataset_photo_paths,
)


ROOT = Path(__file__).resolve().parent
DEFAULT_WORKBOOK = ROOT / "Audit - update.xlsx"
DEFAULT_TIMESTAMP = "22122026_150519"
HEADERS = (
    "ID",
    "Timestamp",
    "Date",
    "Line",
    "Type",
    "Auditor",
    "Leader",
    "Style",
    "Eff_T",
    "Eff_A",
    "Q_T",
    "Q_A",
    "PTP_T",
    "PTP_A",
    "6S",
    "SW",
    "LM",
    "VM",
    "MM",
    "QM",
    "PR",
    "KN",
    "Process62",
    "ProcessPct",
    "TotalPct",
    "Grade",
    "Scores",
    "Notes",
    "Photos",
    "Form",
    "Manager",
    "H1_Eff",
    "MS_Actual",
    "Headcount",
)


def text(value: Any) -> str:
    if value is None:
        return ""
    return str(value).strip()


def date_text(value: Any) -> str:
    if isinstance(value, datetime):
        return value.date().isoformat()
    if isinstance(value, date):
        return value.isoformat()
    raw = text(value)
    if not raw:
        raise ValueError("Audit date is missing")
    if re.fullmatch(r"\d{4}-\d{2}-\d{2}", raw):
        return raw
    try:
        return datetime.strptime(raw, "%Y-%m-%d %H:%M:%S").date().isoformat()
    except ValueError as error:
        raise ValueError(f"Invalid audit date: {raw!r}") from error


def timestamp_text(value: Any) -> str:
    if isinstance(value, datetime):
        return value.strftime("%Y-%m-%d %H:%M:%S")
    raw = text(value)
    if not raw:
        raise ValueError("Audit timestamp is missing")
    try:
        parsed = datetime.strptime(raw, "%Y-%m-%d %H:%M:%S")
    except ValueError as error:
        raise ValueError(f"Invalid audit timestamp: {raw!r}") from error
    return parsed.strftime("%Y-%m-%d %H:%M:%S")


def parse_json_object(value: Any, label: str) -> dict[str, Any]:
    if value is None or text(value) == "":
        return {}
    if isinstance(value, dict):
        return value
    try:
        parsed = json.loads(str(value))
    except json.JSONDecodeError as error:
        raise ValueError(f"{label} is not valid JSON") from error
    if not isinstance(parsed, dict):
        raise ValueError(f"{label} must be a JSON object")
    return parsed


def parse_scores(value: Any) -> list[int]:
    raw = text(value)
    parts = raw.split(",") if raw else []
    if len(parts) != 73:
        raise ValueError(f"Expected 73 scores, found {len(parts)}")
    scores = []
    for part in parts:
        try:
            score = int(part.strip())
        except ValueError as error:
            raise ValueError(f"Invalid score value: {part!r}") from error
        if score not in (0, 1):
            raise ValueError(f"Score must be binary: {score}")
        scores.append(score)
    return scores


def number(value: Any, label: str, allow_missing: bool = False) -> int | float | None:
    if isinstance(value, bool):
        raise ValueError(f"{label} is boolean")
    if isinstance(value, (int, float)):
        return value
    raw = text(value).replace(" ", "")
    if not raw:
        if allow_missing:
            return None
        raise ValueError(f"{label} is missing")
    try:
        return int(raw)
    except ValueError:
        try:
            return float(raw)
        except ValueError as error:
            raise ValueError(f"{label} is not numeric: {raw!r}") from error


def convert_records(
    workbook_path: Path, source_ids: set[str] | None = None
) -> list[dict[str, Any]]:
    try:
        import openpyxl
    except ImportError as error:
        raise ValueError("openpyxl is required to read the workbook") from error
    try:
        workbook = openpyxl.load_workbook(
            workbook_path, data_only=True, read_only=True
        )
    except OSError as error:
        raise ValueError(f"Unable to read workbook: {workbook_path}") from error
    if "Audits" not in workbook.sheetnames:
        raise ValueError("Workbook does not contain an Audits sheet")
    sheet = workbook["Audits"]
    rows = sheet.iter_rows(values_only=True)
    header = tuple(text(value) for value in next(rows, ()))
    if header != HEADERS:
        raise ValueError(
            "Workbook headers changed; expected exactly "
            + ", ".join(HEADERS)
        )

    records = []
    seen_ids = set()
    for row_number, values in enumerate(rows, start=2):
        if not values or not text(values[0]):
            continue
        row = dict(zip(HEADERS, values))
        source_id = text(row["ID"])
        if not re.fullmatch(r"[A-Za-z0-9_-]+", source_id):
            raise ValueError(f"Row {row_number}: invalid audit ID {source_id!r}")
        if source_id in seen_ids:
            raise ValueError(f"Row {row_number}: duplicate audit ID {source_id}")
        seen_ids.add(source_id)
        if source_ids is not None and source_id not in source_ids:
            continue
        notes = parse_json_object(row["Notes"], f"Row {row_number} Notes")
        photos = parse_json_object(row["Photos"], f"Row {row_number} Photos")
        normalized_photos = {}
        for topic, urls in photos.items():
            if not str(topic).isdigit() or int(topic) < 1:
                raise ValueError(f"Row {row_number}: invalid photo topic {topic!r}")
            if not isinstance(urls, list) or not urls:
                raise ValueError(f"Row {row_number}: photos.{topic} must be a list")
            normalized_photos[str(int(topic))] = urls
        records.append(
            {
                "ext": "",
                "date": date_text(row["Date"]),
                "leader": text(row["Leader"]),
                "notes": notes,
                "scores": parse_scores(row["Scores"]),
                "line": text(row["Line"]),
                "auditor": text(row["Auditor"]),
                "k": {
                    "effT": number(row["Eff_T"], "Eff_T", allow_missing=True),
                    "effA": number(row["Eff_A"], "Eff_A", allow_missing=True),
                    "qT": number(row["Q_T"], "Q_T", allow_missing=True),
                    "qA": number(row["Q_A"], "Q_A", allow_missing=True),
                    "ptpT": number(row["PTP_T"], "PTP_T", allow_missing=True),
                    "ptpA": number(row["PTP_A"], "PTP_A", allow_missing=True),
                    "h1": number(row["H1_Eff"], "H1_Eff", allow_missing=True),
                    "ms": number(row["MS_Actual"], "MS_Actual", allow_missing=True),
                    "hc": number(row["Headcount"], "Headcount", allow_missing=True),
                },
                "type": text(row["Type"]),
                "photos": normalized_photos,
                "mgr": text(row["Manager"]),
                "style": text(row["Style"]),
                "id": source_id,
                "ts": timestamp_text(row["Timestamp"]),
                "acts": {},
                "form": text(row["Form"]),
            }
        )
    if not records:
        raise ValueError("Workbook contains no audit rows")
    if source_ids is not None:
        missing_ids = source_ids - seen_ids
        if missing_ids:
            raise ValueError(
                "Workbook does not contain requested audit IDs: "
                + ", ".join(sorted(missing_ids))
            )
    workbook.close()
    return records


def write_json_atomic(path: Path, value: Any) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name("." + path.name + ".tmp")
    temporary.write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    temporary.replace(path)


def convert_webp_staging(
    records: list[dict[str, Any]],
    source_photo_dir: Path,
    staging_dir: Path,
) -> int:
    source_photo_dir = source_photo_dir.resolve()
    staging_dir = staging_dir.resolve()
    manifest_path = source_photo_dir / "manifest.json"
    source_manifest = read_existing_manifest(manifest_path)
    source_by_name = {
        entry.get("file_name"): entry
        for entry in source_manifest
        if isinstance(entry, dict) and isinstance(entry.get("file_name"), str)
    }
    if staging_dir.exists():
        raise FileExistsError(f"Refusing to overwrite staging folder: {staging_dir}")
    staging_dir.mkdir(parents=True)
    staged_rows = []
    try:
        for audit in records:
            source_id = audit["id"]
            for topic, references in audit["photos"].items():
                for index, reference in enumerate(references, start=1):
                    prefix = source_photo_dir.relative_to(ROOT).as_posix() + "/"
                    if not isinstance(reference, str) or not reference.startswith(prefix):
                        raise ValueError(
                            f"{source_id}: unexpected local photo reference {reference!r}"
                        )
                    source_file = (ROOT / reference).resolve()
                    if source_photo_dir not in source_file.parents or not source_file.is_file():
                        raise ValueError(
                            f"{source_id}: missing or unsafe source photo {reference}"
                        )
                    metadata = source_by_name.get(source_file.name)
                    if not metadata or metadata.get("status") not in {
                        "downloaded",
                        "skipped_existing",
                        "reused_existing",
                        "recovered_existing",
                    }:
                        raise ValueError(
                            f"{source_id}: source manifest is missing for {source_file.name}"
                        )
                    digest = hashlib.sha256(source_file.read_bytes()).hexdigest()
                    if metadata.get("sha256") != digest:
                        raise ValueError(
                            f"{source_id}: source checksum mismatch for {source_file.name}"
                        )
                    target_folder = staging_dir / source_id
                    target_folder.mkdir(parents=True, exist_ok=True)
                    target_file = target_folder / (
                        f"topic-{int(topic):02d}-photo-{index:02d}.webp"
                    )
                    with Image.open(source_file) as source_image:
                        image = ImageOps.exif_transpose(source_image)
                        if image.mode not in ("RGB", "RGBA"):
                            image = image.convert(
                                "RGBA" if "transparency" in image.info else "RGB"
                            )
                        scale = min(1.0, 1280 / max(image.size))
                        size = (
                            max(1, round(image.width * scale)),
                            max(1, round(image.height * scale)),
                        )
                        if image.size != size:
                            image = image.resize(size, Image.Resampling.LANCZOS)
                        image.save(target_file, format="WEBP", quality=82, method=6)
                    file_size = target_file.stat().st_size
                    if file_size < 1 or file_size > 5 * 1024 * 1024:
                        raise ValueError(
                            f"{source_id}: WebP size is outside Storage limit"
                        )
                    staged_rows.append(
                        {
                            "source_id": source_id,
                            "source_key": (
                                f"audit-update:{source_id}:photo:{topic}:{index}"
                            ),
                            "topic": int(topic),
                            "index": index,
                            "source_file": source_file.name,
                            "staged_file": (
                                f"{source_id}/"
                                f"topic-{int(topic):02d}-photo-{index:02d}.webp"
                            ),
                            "file_size_bytes": file_size,
                            "width": size[0],
                            "height": size[1],
                            "sha256": hashlib.sha256(
                                target_file.read_bytes()
                            ).hexdigest(),
                        }
                    )
        (staging_dir / "manifest.json").write_text(
            json.dumps(staged_rows, ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8",
        )
    except Exception:
        if staging_dir.exists():
            import shutil

            shutil.rmtree(staging_dir)
        raise
    return len(staged_rows)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--workbook", type=Path, default=DEFAULT_WORKBOOK)
    parser.add_argument("--timestamp", default=DEFAULT_TIMESTAMP)
    parser.add_argument("--timeout", type=int, default=60)
    args = parser.parse_args()
    if not re.fullmatch(r"\d{8}_\d{6}", args.timestamp):
        parser.error("--timestamp must use YYYYMMDD_HHMMSS")
    if args.timeout < 1:
        parser.error("--timeout must be at least 1")

    data_dir = ROOT / "data"
    output_json = data_dir / f"audit-update{args.timestamp}.json"
    source_photo_dir = data_dir / f"audit_photos_update{args.timestamp}"
    staging_dir = data_dir / f"audit_photos_update_webp_staging{args.timestamp}"
    try:
        records = convert_records(args.workbook.resolve())
        write_json_atomic(output_json, records)
        migrate_photos(
            output_json.resolve(),
            source_photo_dir.resolve(),
            timeout=args.timeout,
            overwrite=False,
            group_by_audit=True,
        )
        manifest_entries = read_existing_manifest(
            source_photo_dir.resolve() / "manifest.json"
        )
        updated = update_dataset_photo_paths(
            output_json.resolve(),
            manifest_entries,
            source_photo_dir.resolve(),
        )
        updated_records = json.loads(output_json.read_text(encoding="utf-8"))
        photo_count = convert_webp_staging(
            updated_records,
            source_photo_dir,
            staging_dir,
        )
    except (OSError, ValueError) as error:
        parser.exit(1, "Error: " + str(error) + "\n")
    print(
        f"Created {output_json.name} with {len(records)} audits; "
        f"updated {updated} photo references; "
        f"prepared {photo_count} WebP files in {staging_dir.name}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
