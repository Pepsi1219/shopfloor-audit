#!/usr/bin/env python3
"""Build UUID-named, per-audit WebP folders from a Supabase mapping CSV."""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import shutil
import sys
from pathlib import Path
from uuid import UUID


ROOT = Path(__file__).resolve().parent
DEFAULT_STAGE_DIR = ROOT / "data" / "audit_photos_update_webp_staging"
DEFAULT_MAPPING = ROOT / "data" / "audit_photos_update_storage_mapping.csv"
DEFAULT_OUTPUT_DIR = ROOT / "data" / "audit_photos_update_upload"
REQUIRED_COLUMNS = {
    "source_id",
    "audit_id",
    "attachment_id",
    "source_key",
    "object_path",
    "file_size_bytes",
}


def canonical_uuid(value: str, column: str) -> str:
    try:
        normalized = str(UUID(value))
    except (ValueError, AttributeError) as error:
        raise ValueError(f"{column} is not a UUID: {value!r}") from error
    if normalized != value.lower():
        raise ValueError(f"{column} must be a canonical UUID: {value!r}")
    return normalized


def read_mapping(path: Path) -> dict[str, dict[str, str]]:
    try:
        with path.open("r", encoding="utf-8-sig", newline="") as mapping_file:
            reader = csv.DictReader(mapping_file)
            if not reader.fieldnames or not REQUIRED_COLUMNS.issubset(reader.fieldnames):
                raise ValueError(
                    "Mapping CSV must include: "
                    + ", ".join(sorted(REQUIRED_COLUMNS))
                )
            mapping = {}
            for line_number, row in enumerate(reader, start=2):
                source_key = (row.get("source_key") or "").strip()
                if not source_key or source_key in mapping:
                    raise ValueError(
                        f"Missing or duplicate source_key on CSV line {line_number}"
                    )
                row["audit_id"] = canonical_uuid(
                    (row.get("audit_id") or "").strip(), "audit_id"
                )
                row["attachment_id"] = canonical_uuid(
                    (row.get("attachment_id") or "").strip(), "attachment_id"
                )
                expected_path = f"{row['audit_id']}/{row['attachment_id']}.webp"
                row["object_path"] = (row.get("object_path") or "").strip()
                if row["object_path"] != expected_path:
                    raise ValueError(
                        f"Unexpected object_path on CSV line {line_number}: "
                        f"{row['object_path']!r}"
                    )
                mapping[source_key] = row
    except OSError as error:
        raise ValueError(f"Unable to read mapping CSV: {path}") from error
    if not mapping:
        raise ValueError("Mapping CSV contains no photo rows")
    return mapping


def build_upload_folders(
    stage_dir: Path,
    mapping_path: Path,
    output_dir: Path,
) -> int:
    stage_dir = stage_dir.resolve()
    mapping = read_mapping(mapping_path)
    manifest_path = stage_dir / "manifest.json"
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError(f"Unable to read valid WebP manifest: {manifest_path}") from error
    if not isinstance(manifest, list):
        raise ValueError("WebP manifest must be a JSON array")

    manifest_by_key = {}
    for row in manifest:
        if not isinstance(row, dict):
            raise ValueError("Every WebP manifest row must be an object")
        source_key = row.get("source_key")
        if not isinstance(source_key, str) or source_key in manifest_by_key:
            raise ValueError("WebP manifest has a missing or duplicate source_key")
        manifest_by_key[source_key] = row
    if set(mapping) != set(manifest_by_key):
        missing_mapping = len(set(manifest_by_key) - set(mapping))
        missing_photos = len(set(mapping) - set(manifest_by_key))
        raise ValueError(
            "Supabase mapping and WebP manifest differ "
            f"(missing mapping: {missing_mapping}, missing photos: {missing_photos})"
        )

    planned_files = []
    seen_paths = set()
    for source_key, metadata in manifest_by_key.items():
        row = mapping[source_key]
        source_id = metadata.get("source_id")
        if row.get("source_id") != source_id:
            raise ValueError(f"Source audit ID mismatch for {source_key}")
        staged_relative = metadata.get("staged_file")
        if not isinstance(source_id, str) or not re.fullmatch(r"[A-Za-z0-9_-]+", source_id):
            raise ValueError(f"Invalid source_id for {source_key}")
        if not isinstance(staged_relative, str):
            raise ValueError(f"Missing staged_file for {source_key}")
        staged_path = Path(staged_relative)
        if (
            staged_path.is_absolute()
            or len(staged_path.parts) != 2
            or staged_path.parts[0] != source_id
            or staged_path.suffix.lower() != ".webp"
        ):
            raise ValueError(
                f"Staged WebP must be directly inside its source audit folder: "
                f"{staged_relative!r}"
            )
        source_file = (stage_dir / staged_path).resolve()
        if stage_dir not in source_file.parents or not source_file.is_file():
            raise ValueError(f"Missing or unsafe staged WebP for {source_key}")
        file_size = source_file.stat().st_size
        if file_size < 1 or file_size > 5 * 1024 * 1024:
            raise ValueError(f"WebP size is outside the Storage limit: {source_key}")
        if metadata.get("file_size_bytes") != file_size:
            raise ValueError(f"WebP size does not match manifest: {source_key}")
        with source_file.open("rb") as image_file:
            header = image_file.read(12)
        if len(header) < 12 or header[:4] != b"RIFF" or header[8:12] != b"WEBP":
            raise ValueError(f"Staged file is not a WebP image: {source_key}")
        digest = hashlib.sha256(source_file.read_bytes()).hexdigest()
        if metadata.get("sha256") != digest:
            raise ValueError(f"WebP checksum does not match manifest: {source_key}")
        try:
            expected_size = int(row["file_size_bytes"])
        except (TypeError, ValueError) as error:
            raise ValueError(f"Invalid file_size_bytes for {source_key}") from error
        if expected_size != file_size:
            raise ValueError(
                f"Supabase size mismatch for {source_key}: "
                f"database={expected_size}, file={file_size}"
            )
        target_relative = Path(row["audit_id"]) / f"{row['attachment_id']}.webp"
        target_key = target_relative.as_posix().lower()
        if target_key in seen_paths:
            raise ValueError(f"Duplicate Storage object path: {target_key}")
        seen_paths.add(target_key)
        planned_files.append((source_file, target_relative))

    output_dir = output_dir.resolve()
    if output_dir.exists():
        raise FileExistsError(
            f"Refusing to overwrite an existing upload folder: {output_dir}"
        )
    output_dir.parent.mkdir(parents=True, exist_ok=True)
    output_dir.mkdir(exist_ok=False)
    try:
        for source_file, target_relative in planned_files:
            destination = output_dir / target_relative
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source_file, destination)
    except Exception:
        shutil.rmtree(output_dir)
        raise
    return len(planned_files)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--stage-dir", type=Path, default=DEFAULT_STAGE_DIR)
    parser.add_argument("--mapping", type=Path, default=DEFAULT_MAPPING)
    parser.add_argument("--output-dir", type=Path, default=DEFAULT_OUTPUT_DIR)
    args = parser.parse_args()
    try:
        count = build_upload_folders(
            args.stage_dir.resolve(),
            args.mapping.resolve(),
            args.output_dir.resolve(),
        )
    except (OSError, ValueError) as error:
        parser.exit(1, "Error: " + str(error) + "\n")
    print(f"Prepared {count} WebP photos in {args.output_dir.resolve()}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
