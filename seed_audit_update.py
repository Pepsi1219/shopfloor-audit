#!/usr/bin/env python3
"""Generate a transactional, incremental SQL seed for audit-update.json."""

from __future__ import annotations

import argparse
import hashlib
import json
import mimetypes
from pathlib import Path
from typing import Any

from migration_dry_run import read_json, valid_date, valid_timestamp
from migration_sql_export import insert_values, sql_date, sql_json, sql_number, sql_text


ROOT = Path(__file__).resolve().parent
DEFAULT_OUTPUT = ROOT / "supabase" / "seeds" / "20261221_audit_update.sql"
SOURCE_SYSTEM = "audit-update"
AUDITOR_BU_TO_LINE_BU = {
    "G1": "NYG1",
    "G2": "NYG2",
    "G3": "NYG3",
    "G4": "NYG4",
}
DELETE_AUDIT_IDS = (
    "428f7494-a057-4dd5-b344-e0b630e8660f",
    "5fd15ca7-494a-4be3-b474-d5ca9158c04f",
)


def photo_source_key(source_id: str, topic: str, index: int) -> str:
    return f"{SOURCE_SYSTEM}:{source_id}:photo:{topic}:{index}"


def photo_object_path(source_id: str, topic: str, index: int, filename: str) -> str:
    source_hash = hashlib.sha256(source_id.encode("utf-8")).hexdigest()[:16]
    return (
        f"audit-update/{source_hash}/{int(topic)}/{index:02d}-"
        f"{Path(filename).name}"
    )


def roster_bu_for_line(line_bu: str) -> str:
    normalized_line_bu = line_bu.strip().upper()
    return {
        line_code: roster_code
        for roster_code, line_code in AUDITOR_BU_TO_LINE_BU.items()
    }.get(normalized_line_bu, normalized_line_bu)


def insert_linked_values(
    table: str,
    insert_columns: list[str],
    input_columns: list[str],
    select_columns: list[str],
    rows: list[list[str]],
    conflict: str,
    extra_joins: str = "",
) -> list[str]:
    statements = []
    prefix = (
        f"INSERT INTO public.{table} ({', '.join(insert_columns)})\n"
        f"SELECT {', '.join(select_columns)}\n"
        "FROM (VALUES\n"
    )
    suffix = (
        "\n) AS source_rows ("
        + ", ".join(input_columns)
        + ")\nJOIN public.audits AS source_audit\n"
        + "  ON source_audit.source_system = "
        + sql_text(SOURCE_SYSTEM)
        + "\n AND source_audit.source_id = source_rows.source_id\n"
        + extra_joins
        + f"ON CONFLICT {conflict} DO NOTHING;"
    )
    batch_size = 500
    for offset in range(0, len(rows), batch_size):
        statements.append(
            prefix
            + ",\n".join(
                "    (" + ", ".join(row) + ")"
                for row in rows[offset : offset + batch_size]
            )
            + suffix
        )
    return statements


def load_update_data(
    root: Path,
    input_path: Path,
    photo_dir: Path,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    records, _ = read_json(input_path)
    assessment, assessment_raw = read_json(root / "data" / "assessment.json")
    lines, _ = read_json(root / "data" / "line.json")
    auditors, _ = read_json(root / "data" / "auditor.json")
    photo_manifest_path = photo_dir / "manifest.json"
    photo_manifest = []
    if photo_manifest_path.is_file():
        photo_manifest, _ = read_json(photo_manifest_path)
    if not isinstance(records, list) or not records:
        raise ValueError(f"{input_path} must be a non-empty array")
    if not isinstance(assessment, list) or not assessment:
        raise ValueError("data/assessment.json must be a non-empty array")
    if not isinstance(lines, list) or not isinstance(auditors, list):
        raise ValueError("line.json and auditor.json must be arrays")
    if not isinstance(photo_manifest, list):
        raise ValueError(f"{photo_manifest_path} must be an array")

    manifest_by_name = {
        row["file_name"]: row
        for row in photo_manifest
        if isinstance(row, dict) and isinstance(row.get("file_name"), str)
    }
    known_lines = {
        (row.get("bu", "").strip(), row.get("line", "").strip())
        for row in lines
        if isinstance(row, dict)
        and isinstance(row.get("bu"), str)
        and isinstance(row.get("line"), str)
    }
    seen_ids = set()
    expected_score_count = len(assessment)
    for record in records:
        if not isinstance(record, dict):
            raise ValueError("audit-update.json contains a non-object record")
        for field in ("id", "date", "ts", "line", "auditor", "type"):
            if not isinstance(record.get(field), str) or not record[field].strip():
                raise ValueError(f"Audit record is missing valid {field}")
        if not valid_date(record["date"]) or not valid_timestamp(record["ts"]):
            raise ValueError(f"{record['id']}: invalid date or source timestamp")
        if record["id"] in seen_ids:
            raise ValueError(f"Duplicate audit-update ID: {record['id']}")
        seen_ids.add(record["id"])
        if record["type"] != "Self":
            raise ValueError(f"{record['id']}: only Self audits are supported")
        if not isinstance(record.get("scores"), list) or (
            len(record["scores"]) != expected_score_count
            or any(score not in (0, 1) for score in record["scores"])
        ):
            raise ValueError(f"{record['id']}: invalid score vector")
        if not isinstance(record.get("notes"), dict) or not isinstance(
            record.get("photos"), dict
        ):
            raise ValueError(f"{record['id']}: notes and photos must be objects")
        if not isinstance(record.get("k"), dict):
            raise ValueError(f"{record['id']}: kpi values must be an object")
        if " " not in record["line"]:
            raise ValueError(f"{record['id']}: invalid line snapshot")
        bu, line_name = record["line"].split(" ", 1)
        if (bu, line_name) not in known_lines:
            raise ValueError(f"{record['id']}: line is missing from line.json")
        for topic, references in record["photos"].items():
            if not str(topic).isdigit() or int(topic) < 1:
                raise ValueError(f"{record['id']}: invalid photo topic {topic}")
            if not isinstance(references, list):
                raise ValueError(f"{record['id']}: photo references must be arrays")
            for reference in references:
                if not isinstance(reference, str) or not reference.strip():
                    raise ValueError(f"{record['id']}: invalid photo reference")
                photo_prefix = photo_dir.relative_to(root).as_posix() + "/"
                if reference.startswith(photo_prefix):
                    resolved = (root / reference).resolve()
                    if root.resolve() not in resolved.parents or not resolved.is_file():
                        raise ValueError(
                            f"{record['id']}: missing local photo {reference}"
                        )
                elif not reference.startswith(("https://", "http://")):
                    raise ValueError(f"{record['id']}: unsupported photo reference")

    return records, photo_manifest


def generate_sql(
    root: Path = ROOT,
    input_path: Path | None = None,
    photo_dir: Path | None = None,
    include_test_cleanup: bool = True,
) -> str:
    root = Path(root)
    input_path = Path(input_path) if input_path else root / "data" / "audit-update.json"
    photo_dir = Path(photo_dir) if photo_dir else root / "data" / "audit_photos_update"
    if not input_path.is_absolute():
        input_path = root / input_path
    if not photo_dir.is_absolute():
        photo_dir = root / photo_dir
    records, photo_manifest = load_update_data(root, input_path, photo_dir)
    assessment, assessment_raw = read_json(root / "data" / "assessment.json")
    lines, _ = read_json(root / "data" / "line.json")
    auditors, _ = read_json(root / "data" / "auditor.json")
    assessment_sha256 = hashlib.sha256(assessment_raw).hexdigest()
    assessment_version_id = "sha256:" + assessment_sha256
    line_ids = {
        (row["bu"].strip(), row["line"].strip()): row
        for row in lines
    }
    auditors_by_name: dict[str, list[dict[str, Any]]] = {}
    for auditor in auditors:
        if isinstance(auditor, dict) and isinstance(auditor.get("name"), str):
            auditors_by_name.setdefault(auditor["name"].strip(), []).append(auditor)
    auditor_link_rows = []
    historical_auditors: dict[tuple[str, str], dict[str, str]] = {}
    for audit in records:
        line_bu = audit["line"].split(" ", 1)[0].strip().upper()
        name = audit["auditor"].strip()
        matches = auditors_by_name.get(name, [])
        matching_bu = [
            auditor
            for auditor in matches
            if AUDITOR_BU_TO_LINE_BU.get(
                auditor["bu"].strip().upper(), auditor["bu"].strip().upper()
            )
            == line_bu
        ]
        if len(matching_bu) > 1:
            raise ValueError(f"{name}: ambiguous Auditor roster entries for {line_bu}")
        if matching_bu:
            match = matching_bu[0]
            roster_bu = match["bu"].strip()
        elif matches:
            raise ValueError(
                f"{name}: existing Auditor roster entry does not match line BU {line_bu}"
            )
        else:
            roster_bu = roster_bu_for_line(line_bu)
            historical_auditors[(roster_bu, name)] = {
                "bu": roster_bu,
                "name": name,
            }
        auditor_link_rows.append(
            [
                sql_text(audit["id"]),
                sql_text(roster_bu),
                sql_text(name),
                sql_text(audit["auditor"]),
            ]
        )
    photo_metadata = {
        row["file_name"]: row
        for row in photo_manifest
        if isinstance(row, dict) and isinstance(row.get("file_name"), str)
    }

    statements = [
        f"-- Generated from {input_path.relative_to(root).as_posix()}; do not edit by hand.",
        "-- Incremental import source: audit-update.",
        f"-- Audits: {len(records)}; assessment criteria: {len(assessment)}.",
        f"-- Historical inactive Auditors added: {len(historical_auditors)}.",
        "-- Local photos are staged as pending attachment metadata; this SQL does not upload files to Supabase Storage.",
        "BEGIN;",
    ]
    if include_test_cleanup:
        statements.append(
            f"""
DO $$
DECLARE
    test_audit_ids uuid[] := ARRAY[
        {', '.join(sql_text(audit_id) + '::uuid' for audit_id in DELETE_AUDIT_IDS)}
    ];
    found_audits integer;
BEGIN
    SELECT count(*)
    INTO found_audits
    FROM public.audits
    WHERE id = ANY (test_audit_ids);

    IF found_audits NOT IN (0, cardinality(test_audit_ids)) THEN
        RAISE EXCEPTION 'Expected either all or none of the specified test audits; found % of %',
            found_audits, cardinality(test_audit_ids);
    END IF;

    IF EXISTS (
        SELECT 1
        FROM storage.objects AS stored_object
        WHERE stored_object.bucket_id = 'audit-evidence'
          AND EXISTS (
              SELECT 1
              FROM unnest(test_audit_ids) AS target(audit_id)
              WHERE stored_object.name LIKE target.audit_id::text || '/%'
          )
    ) THEN
        RAISE EXCEPTION 'Test audit photos still exist in Storage; remove them through Supabase Storage before deleting these audits';
    END IF;

    DELETE FROM public.audit_workflow_history
    WHERE audit_id = ANY (test_audit_ids);

    DELETE FROM public.audit_change_history
    WHERE audit_id = ANY (test_audit_ids);

    DELETE FROM public.audits
    WHERE id = ANY (test_audit_ids);
END;
$$;""".strip()
        )
    statements.append(
        f"""
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM public.assessment_versions
        WHERE id = {sql_text(assessment_version_id)}
          AND published_at IS NOT NULL
    ) THEN
        RAISE EXCEPTION 'The current published assessment version is missing; apply the assessment seed before importing audit-update.json';
    END IF;

    IF EXISTS (
        SELECT 1
        FROM (VALUES
            {', '.join(
                '(' + sql_text(bu) + ', ' + sql_text(line_name) + ')'
                for bu, line_name in sorted(line_ids)
            )}
        ) AS source_lines(bu, line_name)
        LEFT JOIN public.lines AS line
          ON line.bu = source_lines.bu
         AND line.name = source_lines.line_name
        WHERE line.id IS NULL
    ) THEN
        RAISE EXCEPTION 'One or more lines in audit-update.json are missing from public.lines';
    END IF;
END;
$$;""".strip()
    )

    audit_rows = []
    for audit in records:
        bu, line_name = audit["line"].split(" ", 1)
        audit_rows.append(
            [
                sql_text(SOURCE_SYSTEM),
                sql_text(audit["id"]),
                sql_text(input_path.name),
                sql_text(assessment_version_id),
                sql_date(audit["date"]),
                sql_text(audit["ts"]),
                sql_text(audit["type"]),
                "(SELECT id FROM public.lines WHERE bu = "
                + sql_text(bu)
                + " AND name = "
                + sql_text(line_name)
                + ")",
                sql_text(audit["line"]),
                sql_text(audit["auditor"]),
                sql_text(audit.get("leader", "")),
                sql_text(audit.get("mgr", "")),
                sql_text(audit.get("style", "")),
                sql_text(audit.get("ext", "")),
                sql_json(audit["k"]),
            ]
        )
    statements.extend(
        insert_values(
            "audits",
            [
                "source_system",
                "source_id",
                "source_file",
                "assessment_version_id",
                "assessment_date",
                "source_timestamp",
                "audit_type",
                "line_id",
                "line_snapshot",
                "auditor_snapshot",
                "leader_snapshot",
                "manager_snapshot",
                "style",
                "external_source",
                "kpi_values",
            ],
            audit_rows,
            "(source_system, source_id)",
        )
    )

    legacy_auditor_rows = [
        [
            sql_text(auditor["bu"]),
            sql_text(auditor["name"]),
            sql_text("Legacy import"),
            "NULL",
            "FALSE",
        ]
        for auditor in sorted(
            historical_auditors.values(),
            key=lambda row: (row["bu"], row["name"]),
        )
    ]
    statements.extend(
        insert_values(
            "auditors",
            ["bu", "name", "position", "employee_id", "active"],
            legacy_auditor_rows,
            "(bu, name)",
        )
    )
    statements.extend(
        insert_linked_values(
            "audit_auditors",
            ["audit_id", "auditor_id", "auditor_name_snapshot", "is_primary"],
            ["source_id", "bu", "name", "name_snapshot"],
            [
                "source_audit.id",
                "auditor.id",
                "source_rows.name_snapshot",
                "TRUE",
            ],
            auditor_link_rows,
            "(audit_id, auditor_id)",
            "\nJOIN public.auditors AS auditor\n"
            "  ON auditor.bu = source_rows.bu\n"
            " AND auditor.name = source_rows.name\n",
        )
    )

    criteria_ids = [row["item_id"] for row in assessment]
    score_rows = []
    note_rows = []
    attachment_rows = []
    for audit in records:
        for item_id, score in zip(criteria_ids, audit["scores"]):
            score_rows.append(
                [
                    sql_text(audit["id"]),
                    sql_text(assessment_version_id),
                    sql_text(item_id),
                    str(score),
                ]
            )
        for topic, note in audit["notes"].items():
            if not str(topic).isdigit() or int(topic) < 1 or not isinstance(note, str):
                raise ValueError(f"{audit['id']}: invalid note at topic {topic}")
            note_rows.append(
                [sql_text(audit["id"]), str(int(topic)), sql_text(note)]
            )
        for topic, references in audit["photos"].items():
            for index, reference in enumerate(references, start=1):
                photo_prefix = photo_dir.relative_to(root).as_posix() + "/"
                local_path = root / reference if reference.startswith(photo_prefix) else None
                filename = local_path.name if local_path else ""
                metadata = photo_metadata.get(filename, {})
                is_local = local_path is not None and local_path.is_file()
                if is_local:
                    photo_root = photo_dir.resolve()
                    relative_photo_path = local_path.resolve().relative_to(photo_root)
                    if not relative_photo_path.parts or relative_photo_path.parts[0] != audit["id"]:
                        raise ValueError(
                            f"{audit['id']}: photo must be staged in its own audit folder"
                        )
                mime_type = metadata.get("content_type") or (
                    mimetypes.guess_type(filename)[0] if filename else None
                )
                object_path = (
                    photo_object_path(audit["id"], topic, index, filename)
                    if is_local
                    else None
                )
                source_reference = (
                    "storage://audit-evidence/" + object_path
                    if object_path
                    else reference
                )
                attachment_rows.append(
                    [
                        sql_text(audit["id"]),
                        sql_text(photo_source_key(audit["id"], topic, index)),
                        str(int(topic)),
                        sql_text(source_reference),
                        sql_text("audit-evidence") if is_local else "NULL",
                        sql_text(object_path) if object_path else "NULL",
                        sql_text(mime_type) if mime_type else "NULL",
                        str(local_path.stat().st_size)
                        if is_local
                        else "NULL",
                        sql_text("pending" if is_local else "failed"),
                    ]
                )

    statements.extend(
        insert_linked_values(
            "audit_scores",
            ["audit_id", "assessment_version_id", "item_id", "score"],
            ["source_id", "assessment_version_id", "item_id", "score"],
            [
                "source_audit.id",
                "source_rows.assessment_version_id",
                "source_rows.item_id",
                "source_rows.score",
            ],
            score_rows,
            "(audit_id, item_id)",
        )
    )
    statements.extend(
        insert_linked_values(
            "audit_topic_notes",
            ["audit_id", "topic_no", "note"],
            ["source_id", "topic_no", "note"],
            ["source_audit.id", "source_rows.topic_no", "source_rows.note"],
            note_rows,
            "(audit_id, topic_no)",
        )
    )
    statements.extend(
        insert_linked_values(
            "audit_attachments",
            [
                "audit_id",
                "source_key",
                "topic_no",
                "source_reference",
                "bucket_name",
                "object_path",
                "mime_type",
                "file_size_bytes",
                "deletion_status",
            ],
            [
                "source_id",
                "source_key",
                "topic_no",
                "source_reference",
                "bucket_name",
                "object_path",
                "mime_type",
                "file_size_bytes",
                "deletion_status",
            ],
            [
                "source_audit.id",
                "source_rows.source_key",
                "source_rows.topic_no",
                "source_rows.source_reference",
                "source_rows.bucket_name",
                "source_rows.object_path",
                "source_rows.mime_type",
                "source_rows.file_size_bytes",
                "source_rows.deletion_status",
            ],
            attachment_rows,
            "(source_key)",
        )
    )
    statements.extend(["COMMIT;", ""])
    return "\n\n".join(statements)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=ROOT)
    parser.add_argument("--input", type=Path)
    parser.add_argument("--photo-dir", type=Path)
    parser.add_argument(
        "--no-test-cleanup",
        action="store_true",
        help="Do not include cleanup of the old test audit IDs",
    )
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    try:
        sql = generate_sql(
            args.root.resolve(),
            input_path=args.input,
            photo_dir=args.photo_dir,
            include_test_cleanup=not args.no_test_cleanup,
        )
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text(sql, encoding="utf-8", newline="\n")
    except (OSError, ValueError, KeyError, TypeError) as error:
        parser.exit(2, "Error: " + str(error) + "\n")
    print(f"Generated incremental audit seed: {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
