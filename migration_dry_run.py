#!/usr/bin/env python3
"""Validate the current JSON migration snapshot without writing to a database."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any


DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
TS_RE = re.compile(r"^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$")
REQUIRED_AUDIT_FIELDS = (
    "id",
    "date",
    "ts",
    "line",
    "auditor",
    "type",
    "scores",
    "notes",
    "photos",
    "k",
)


def read_json(path: Path) -> tuple[Any, bytes]:
    raw = path.read_bytes()
    return json.loads(raw.decode("utf-8-sig")), raw


def canonical_hash(value: Any) -> str:
    payload = json.dumps(
        value, ensure_ascii=False, sort_keys=True, separators=(",", ":")
    ).encode("utf-8")
    return hashlib.sha256(payload).hexdigest()


def valid_date(value: Any) -> bool:
    if not isinstance(value, str) or not DATE_RE.fullmatch(value):
        return False
    try:
        datetime.strptime(value, "%Y-%m-%d")
        return True
    except ValueError:
        return False


def valid_timestamp(value: Any) -> bool:
    if not isinstance(value, str) or not TS_RE.fullmatch(value):
        return False
    try:
        datetime.strptime(value, "%Y-%m-%d %H:%M:%S")
        return True
    except ValueError:
        return False


def source_file_names(manifest: Any) -> list[str]:
    if not isinstance(manifest, dict) or not isinstance(manifest.get("files"), list):
        raise ValueError("data/manifest.json must contain a files array")
    files = manifest["files"]
    if not files or any(
        not isinstance(name, str)
        or Path(name).name != name
        or not name.endswith(".json")
        for name in files
    ):
        raise ValueError("manifest contains an invalid source filename")
    if len(set(files)) != len(files):
        raise ValueError("manifest contains duplicate source filenames")
    return files


def load_records(root: Path, manifest: Any) -> tuple[list[dict[str, Any]], dict[str, str]]:
    files = source_file_names(manifest)
    records: list[dict[str, Any]] = []
    hashes: dict[str, str] = {}
    for filename in files:
        path = root / "data" / filename
        rows, raw = read_json(path)
        if not isinstance(rows, list):
            raise ValueError(f"data/{filename} must contain a JSON array")
        hashes[f"data/{filename}"] = hashlib.sha256(raw).hexdigest()
        for row in rows:
            if not isinstance(row, dict):
                raise ValueError(f"data/{filename} contains a non-object record")
            records.append({**row, "_source_file": filename})
    return records, hashes


def git_json(root: Path, ref: str, relative_path: str) -> Any:
    result = subprocess.run(
        ["git", "show", f"{ref}:{relative_path}"],
        cwd=root,
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    return json.loads(result.stdout)


def load_baseline(root: Path, ref: str) -> dict[str, dict[str, Any]]:
    manifest = git_json(root, ref, "data/manifest.json")
    records: dict[str, dict[str, Any]] = {}
    for filename in source_file_names(manifest):
        rows = git_json(root, ref, f"data/{filename}")
        if not isinstance(rows, list):
            raise ValueError(f"{ref}:data/{filename} must contain a JSON array")
        for row in rows:
            if isinstance(row, dict) and isinstance(row.get("id"), str):
                records[row["id"]] = row
    return records


def photo_references(
    root: Path, records: list[dict[str, Any]]
) -> tuple[dict[str, int], list[dict[str, str]], set[str]]:
    counts = {"total": 0, "local": 0, "missing_local": 0, "external": 0, "other": 0}
    external_references: list[dict[str, str]] = []
    local_references: set[str] = set()
    for record in records:
        photos = record.get("photos")
        if not isinstance(photos, dict):
            continue
        for topic, value in photos.items():
            values = value if isinstance(value, list) else [value]
            for reference in values:
                if not isinstance(reference, str) or not reference.strip():
                    continue
                counts["total"] += 1
                if reference.startswith("data/audit_photos/"):
                    counts["local"] += 1
                    resolved = (root / reference).resolve()
                    if root.resolve() not in resolved.parents or not resolved.is_file():
                        counts["missing_local"] += 1
                    else:
                        local_references.add(reference)
                elif reference.startswith(("https://", "http://")):
                    counts["external"] += 1
                    external_references.append(
                        {
                            "audit_id": str(record.get("id", "")),
                            "topic": str(topic),
                        }
                    )
                else:
                    counts["other"] += 1
    return counts, external_references, local_references


def validate_photo_manifest(
    root: Path, local_paths: set[str], manifest_rows: list[Any]
) -> dict[str, int]:
    by_filename: dict[str, list[dict[str, Any]]] = {}
    for row in manifest_rows:
        if (
            isinstance(row, dict)
            and row.get("status") in ("downloaded", "skipped_existing")
            and isinstance(row.get("file_name"), str)
        ):
            by_filename.setdefault(row["file_name"], []).append(row)

    counts = {"checked": 0, "missing_manifest_entry": 0, "checksum_mismatch": 0}
    for relative_path in local_paths:
        candidates = by_filename.get(Path(relative_path).name, [])
        if not candidates:
            counts["missing_manifest_entry"] += 1
            continue
        expected_hashes = {row.get("sha256") for row in candidates if row.get("sha256")}
        expected_sizes = {row.get("bytes") for row in candidates if isinstance(row.get("bytes"), int)}
        actual_path = root / relative_path
        actual_hash = hashlib.sha256(actual_path.read_bytes()).hexdigest()
        actual_size = actual_path.stat().st_size
        counts["checked"] += 1
        if (
            (expected_hashes and expected_hashes != {actual_hash})
            or (expected_sizes and expected_sizes != {actual_size})
        ):
            counts["checksum_mismatch"] += 1
    return counts


def build_report(root: Path, baseline_ref: str | None) -> dict[str, Any]:
    manifest, manifest_bytes = read_json(root / "data" / "manifest.json")
    records, source_hashes = load_records(root, manifest)
    source_hashes["data/manifest.json"] = hashlib.sha256(manifest_bytes).hexdigest()

    masters: dict[str, Any] = {}
    for name in ("assessment.json", "line.json", "auditor.json", "audit-id-aliases.json"):
        value, raw = read_json(root / "data" / name)
        masters[name] = value
        source_hashes[f"data/{name}"] = hashlib.sha256(raw).hexdigest()
    photo_manifest_path = root / "data" / "audit_photos" / "manifest.json"
    photo_manifest, photo_manifest_bytes = read_json(photo_manifest_path)
    source_hashes["data/audit_photos/manifest.json"] = hashlib.sha256(
        photo_manifest_bytes
    ).hexdigest()

    errors: list[str] = []
    warnings: list[str] = []
    by_id: dict[str, dict[str, Any]] = {}
    duplicate_ids: list[str] = []
    invalid_records: list[str] = []
    expected_score_count = len(masters["assessment.json"])

    for record in records:
        record_id = record.get("id")
        source_file = record["_source_file"]
        if not isinstance(record_id, str) or not record_id.strip():
            invalid_records.append(f"{source_file}: missing id")
            continue
        if record_id in by_id:
            duplicate_ids.append(record_id)
        else:
            by_id[record_id] = record

        missing_fields = [field for field in REQUIRED_AUDIT_FIELDS if field not in record]
        if missing_fields:
            invalid_records.append(f"{record_id}: missing {','.join(missing_fields)}")
            continue
        if not valid_date(record["date"]):
            invalid_records.append(f"{record_id}: invalid date")
        if not valid_timestamp(record["ts"]):
            invalid_records.append(f"{record_id}: invalid ts")
        scores = record["scores"]
        if (
            not isinstance(scores, list)
            or len(scores) != expected_score_count
            or any(score not in (0, 1) for score in scores)
        ):
            invalid_records.append(f"{record_id}: invalid scores")
        if not isinstance(record["auditor"], str):
            invalid_records.append(f"{record_id}: auditor snapshot is not text")
        if record["type"] not in ("Self", "Master"):
            invalid_records.append(f"{record_id}: unknown audit type")
        if not isinstance(record["notes"], dict) or not isinstance(record["photos"], dict):
            invalid_records.append(f"{record_id}: notes/photos must be objects")
        if not isinstance(record["k"], dict):
            invalid_records.append(f"{record_id}: k must be an object")
        if record.get("acts") is not None and not isinstance(record["acts"], dict):
            invalid_records.append(f"{record_id}: acts must be an object")

    if duplicate_ids:
        errors.append(f"{len(duplicate_ids)} duplicate audit IDs")
    if invalid_records:
        errors.append(f"{len(invalid_records)} invalid audit records")

    self_records = [record for record in records if record.get("type") == "Self"]
    type_counts: dict[str, int] = {}
    for record in records:
        audit_type = record.get("type", "missing")
        type_counts[audit_type] = type_counts.get(audit_type, 0) + 1

    roster = masters["auditor.json"]
    for index, row in enumerate(roster, start=1):
        if not isinstance(row, dict):
            errors.append(f"auditor.json record {index} must be an object")
            continue
        employee_id = row.get("employee id")
        if employee_id is not None and not isinstance(employee_id, str):
            errors.append(f"auditor.json record {index} employee id must be text")
    roster_names = {
        row.get("name", "").strip()
        for row in roster
        if isinstance(row, dict) and isinstance(row.get("name"), str)
    }
    matched_auditor_rows = sum(
        1
        for record in self_records
        if isinstance(record.get("auditor"), str)
        and record["auditor"].strip() in roster_names
    )

    line_keys = {
        (row.get("bu", "").strip(), row.get("line", "").strip())
        for row in masters["line.json"]
        if isinstance(row, dict)
        and isinstance(row.get("bu"), str)
        and isinstance(row.get("line"), str)
    }
    unmatched_line_rows = 0
    for record in self_records:
        raw_line = record.get("line", "")
        if not isinstance(raw_line, str) or " " not in raw_line:
            unmatched_line_rows += 1
            continue
        bu, line = raw_line.split(" ", 1)
        if (bu, line) not in line_keys:
            unmatched_line_rows += 1
    if unmatched_line_rows:
        warnings.append(f"{unmatched_line_rows} Self audits do not map to line master")

    aliases = masters["audit-id-aliases.json"]
    alias_target_missing = sum(
        1
        for alias in aliases
        if not isinstance(alias, dict) or alias.get("auditId") not in by_id
    )
    if alias_target_missing:
        warnings.append(f"{alias_target_missing} source aliases have no audit target")

    photos, external_photo_references, local_photo_paths = photo_references(root, records)
    if photos["missing_local"]:
        errors.append(f"{photos['missing_local']} local photo references are missing")
    if photos["external"]:
        warnings.append(f"{photos['external']} photo references remain external")
    if isinstance(photo_manifest, list):
        photo_manifest_rows = photo_manifest
    elif isinstance(photo_manifest, dict):
        photo_manifest_rows = photo_manifest.get("rows", [])
    else:
        photo_manifest_rows = []
    photo_manifest_statuses: dict[str, int] = {}
    unresolved_failed_photos: dict[tuple[str, str, str], None] = {}
    for row in photo_manifest_rows:
        if not isinstance(row, dict):
            continue
        status = row.get("status", "missing")
        photo_manifest_statuses[status] = photo_manifest_statuses.get(status, 0) + 1
        if status != "failed":
            continue
        drive_file_id = row.get("drive_file_id")
        has_local_copy = isinstance(drive_file_id, str) and any(
            drive_file_id in path for path in local_photo_paths
        )
        if not has_local_copy:
            unresolved_failed_photos[
                (
                    str(row.get("audit_id", "")),
                    str(row.get("photo_key", "")),
                    str(drive_file_id or ""),
                )
            ] = None
    unresolved_failed_photo_rows = [
        {"audit_id": audit_id, "topic": topic, "drive_file_id": drive_id}
        for audit_id, topic, drive_id in sorted(unresolved_failed_photos)
    ]
    if unresolved_failed_photo_rows:
        warnings.append(
            f"{len(unresolved_failed_photo_rows)} failed photo references have no local copy"
        )
    photo_integrity = validate_photo_manifest(root, local_photo_paths, photo_manifest_rows)
    if photo_integrity["missing_manifest_entry"]:
        warnings.append(
            f"{photo_integrity['missing_manifest_entry']} local photos have no manifest checksum"
        )
    if photo_integrity["checksum_mismatch"]:
        errors.append(
            f"{photo_integrity['checksum_mismatch']} local photos do not match manifest checksums"
        )

    actions = []
    for record in records:
        record_actions = record.get("acts")
        if isinstance(record_actions, dict):
            actions.extend(action for action in record_actions.values() if isinstance(action, dict))

    diff: dict[str, Any] | None = None
    if baseline_ref is not None:
        baseline = load_baseline(root, baseline_ref)
        current_ids = set(by_id)
        baseline_ids = set(baseline)
        changed = []
        for record_id in sorted(current_ids & baseline_ids):
            old = baseline[record_id]
            new = {key: value for key, value in by_id[record_id].items() if key != "_source_file"}
            fields = sorted(
                key
                for key in set(old) | set(new)
                if canonical_hash(old.get(key)) != canonical_hash(new.get(key))
            )
            if fields:
                changed.append({"id": record_id, "fields": fields})
        diff = {
            "baseline_ref": baseline_ref,
            "added_count": len(current_ids - baseline_ids),
            "added_ids": sorted(current_ids - baseline_ids),
            "unchanged_count": len(current_ids & baseline_ids) - len(changed),
            "changed_count": len(changed),
            "changed": changed,
            "missing_from_current_count": len(baseline_ids - current_ids),
            "missing_from_current_ids": sorted(baseline_ids - current_ids),
        }

    latest_dates = [record.get("date") for record in self_records if valid_date(record.get("date"))]
    latest_ts = max(latest_dates) if latest_dates else None
    return {
        "report_version": 1,
        "generated_at_utc": datetime.now(timezone.utc).replace(microsecond=0).isoformat(),
        "source_snapshot_sha256": canonical_hash(source_hashes),
        "source_file_sha256": dict(sorted(source_hashes.items())),
        "summary": {
            "audit_count": len(records),
            "by_type": type_counts,
            "self_audit_count": len(self_records),
            "unique_source_ids": len(by_id),
            "latest_self_assessment_date": latest_ts,
            "actions": len(actions),
            "photo_references": photos,
            "photo_file_integrity": photo_integrity,
            "photo_manifest_by_status": photo_manifest_statuses,
            "failed_photo_references_without_local_copy": len(unresolved_failed_photo_rows),
            "unresolved_failed_photos": unresolved_failed_photo_rows,
            "external_photo_references": external_photo_references,
            "auditor_roster_count": len(roster),
            "self_audits_exactly_matched_to_roster": matched_auditor_rows,
            "self_audits_preserving_unmatched_auditor_snapshot": len(self_records)
            - matched_auditor_rows,
            "aliases": len(aliases),
            "aliases_without_target": alias_target_missing,
        },
        "diff": diff,
        "errors": errors,
        "warnings": warnings,
        "invalid_records": invalid_records,
        "duplicate_ids": sorted(set(duplicate_ids)),
        "database_writes": 0,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parent)
    parser.add_argument(
        "--baseline-ref",
        default="HEAD",
        help="Git ref to compare source audit IDs with; use 'none' to skip comparison",
    )
    parser.add_argument("--output", type=Path, help="Optional JSON report path")
    args = parser.parse_args()

    try:
        report = build_report(args.root.resolve(), None if args.baseline_ref == "none" else args.baseline_ref)
    except (OSError, ValueError, json.JSONDecodeError, subprocess.SubprocessError) as error:
        print(f"Migration dry-run failed: {error}", file=sys.stderr)
        return 2

    rendered = json.dumps(report, ensure_ascii=False, indent=2) + "\n"
    if args.output:
        args.output.write_text(rendered, encoding="utf-8")
    else:
        print(rendered, end="")
    return 1 if report["errors"] else 0


if __name__ == "__main__":
    raise SystemExit(main())
