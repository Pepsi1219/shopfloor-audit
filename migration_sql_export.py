#!/usr/bin/env python3
"""Export the latest JSON snapshot as a guarded, transactional SQL seed."""

from __future__ import annotations

import argparse
import hashlib
import json
import mimetypes
import sys
from decimal import Decimal, InvalidOperation
from pathlib import Path
from typing import Any

from migration_dry_run import build_report, load_records, read_json


SOURCE_SYSTEM = "static-json"
INSERT_BATCH_SIZE = 500


def sql_text(value: Any) -> str:
    if value is None:
        return "NULL"
    if not isinstance(value, str):
        raise ValueError(f"Expected text value, received {type(value).__name__}")
    return "'" + value.replace("'", "''") + "'"


def sql_json(value: Any) -> str:
    serialized = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    return sql_text(serialized) + "::jsonb"


def sql_number(value: Any) -> str:
    if value is None or value == "":
        return "NULL"
    try:
        number = Decimal(str(value))
    except InvalidOperation as error:
        raise ValueError(f"Invalid numeric value: {value!r}") from error
    if not number.is_finite():
        raise ValueError(f"Non-finite numeric value: {value!r}")
    return format(number, "f")


def sql_date(value: Any) -> str:
    if value is None or value == "":
        return "NULL"
    if not isinstance(value, str):
        raise ValueError(f"Invalid date value: {value!r}")
    return sql_text(value) + "::date"


def insert_values(
    table: str,
    columns: list[str],
    rows: list[list[str]],
    conflict: str,
) -> list[str]:
    statements = []
    prefix = f"INSERT INTO public.{table} ({', '.join(columns)}) VALUES\n"
    suffix = f"\nON CONFLICT {conflict} DO NOTHING;"
    for offset in range(0, len(rows), INSERT_BATCH_SIZE):
        batch = rows[offset : offset + INSERT_BATCH_SIZE]
        statements.append(
            prefix
            + ",\n".join("    (" + ", ".join(row) + ")" for row in batch)
            + suffix
        )
    return statements


def insert_linked_values(
    table: str,
    insert_columns: list[str],
    input_columns: list[str],
    select_columns: list[str],
    rows: list[list[str]],
    conflict: str,
) -> list[str]:
    statements = []
    prefix = (
        f"INSERT INTO public.{table} ({', '.join(insert_columns)})\n"
        f"SELECT {', '.join(select_columns)}\n"
        f"FROM (VALUES\n"
    )
    suffix = (
        "\n) AS source_rows ("
        + ", ".join(input_columns)
        + ")\nJOIN public.audits AS source_audit\n"
        + "  ON source_audit.source_system = "
        + sql_text(SOURCE_SYSTEM)
        + "\n AND source_audit.source_id = source_rows.source_id\n"
        + f"ON CONFLICT {conflict} DO NOTHING;"
    )
    for offset in range(0, len(rows), INSERT_BATCH_SIZE):
        batch = rows[offset : offset + INSERT_BATCH_SIZE]
        statements.append(
            prefix
            + ",\n".join("    (" + ", ".join(row) + ")" for row in batch)
            + suffix
        )
    return statements


def generate_sql(root: Path) -> str:
    report = build_report(root, None)
    if report["errors"]:
        raise ValueError("Source validation failed: " + "; ".join(report["errors"]))

    manifest, _ = read_json(root / "data" / "manifest.json")
    audits, _ = load_records(root, manifest)
    assessment, assessment_raw = read_json(root / "data" / "assessment.json")
    lines, _ = read_json(root / "data" / "line.json")
    auditors, _ = read_json(root / "data" / "auditor.json")
    aliases, _ = read_json(root / "data" / "audit-id-aliases.json")
    photo_manifest, _ = read_json(root / "data" / "audit_photos" / "manifest.json")

    assessment_sha256 = hashlib.sha256(assessment_raw).hexdigest()
    assessment_version_id = "sha256:" + assessment_sha256
    snapshot_sha256 = report["source_snapshot_sha256"]
    source_hashes = report["source_file_sha256"]
    type_counts = report["summary"]["by_type"]
    score_count = sum(len(audit["scores"]) for audit in audits)
    note_count = sum(len(audit["notes"]) for audit in audits)
    action_count = sum(len(audit.get("acts") or {}) for audit in audits)
    attachment_count = report["summary"]["photo_references"]["total"]

    line_ids = {
        (row["bu"].strip(), row["line"].strip()): row
        for row in lines
    }
    auditors_by_name: dict[str, list[dict[str, Any]]] = {}
    for auditor in auditors:
        auditors_by_name.setdefault(auditor["name"].strip(), []).append(auditor)

    photo_manifest_rows = (
        photo_manifest
        if isinstance(photo_manifest, list)
        else photo_manifest.get("rows", [])
    )
    photo_metadata: dict[str, dict[str, Any]] = {}
    for row in photo_manifest_rows:
        if isinstance(row, dict) and isinstance(row.get("file_name"), str):
            photo_metadata[row["file_name"]] = row

    statements = [
        "-- Generated from the current JSON snapshot. Do not edit by hand.",
        f"-- Snapshot SHA-256: {snapshot_sha256}",
        "-- This file imports database rows only; it does not upload photo files.",
        (
            f"-- Audits: {len(audits)} (Self {type_counts.get('Self', 0)}, "
            f"Master {type_counts.get('Master', 0)}); scores: {score_count}; "
            f"notes: {note_count}; actions: {action_count}; "
            f"photo metadata rows: {attachment_count}; aliases: {len(aliases)}."
        ),
        "-- Every original auditor string is preserved; only exact unique roster matches receive an auditor ID link.",
        "BEGIN;",
        f"""
DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM public.migration_import_state
        WHERE singleton = true
          AND snapshot_sha256 <> {sql_text(snapshot_sha256)}
    ) THEN
        RAISE EXCEPTION 'A different source snapshot is already imported; reconcile or reset staging before retrying';
    END IF;
END;
$$;""".strip(),
        f"""
INSERT INTO public.assessment_versions (id, source_name, source_sha256)
VALUES (
    {sql_text(assessment_version_id)},
    'data/assessment.json',
    {sql_text(assessment_sha256)}
)
ON CONFLICT (id) DO NOTHING;""".strip(),
    ]

    criteria_rows = []
    for criterion in assessment:
        criteria_rows.append(
            [
                sql_text(assessment_version_id),
                sql_text(criterion["item_id"]),
                sql_text(criterion["section_code"]),
                str(int(criterion["topic_no"])),
                str(int(criterion["sub_no"])),
                sql_text(criterion.get("topic_title", "")),
                sql_text(criterion.get("topic_subtitle", "")),
                sql_text(criterion["criterion"]),
                sql_number(criterion["topic_points"]),
                str(int(criterion["sub_count"])),
                sql_number(criterion["sub_points"]),
            ]
        )
    criteria_insert = insert_values(
        "assessment_criteria",
        [
            "assessment_version_id",
            "item_id",
            "section_code",
            "topic_no",
            "sub_no",
            "topic_title",
            "topic_subtitle",
            "criterion",
            "topic_points",
            "sub_count",
            "sub_points",
        ],
        criteria_rows,
        "(assessment_version_id, item_id)",
    )
    criteria_block = "\n".join(criteria_insert)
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
        {criteria_block.replace(chr(10), chr(10) + '        ')}
        UPDATE public.assessment_versions
        SET published_at = now()
        WHERE id = {sql_text(assessment_version_id)}
          AND published_at IS NULL;
    END IF;
END;
$$;""".strip()
    )

    line_rows = [
        [
            sql_text(row["bu"]),
            sql_text(row["line"]),
            sql_text(row.get("leader", "")),
            sql_number(row.get("h1")),
            "TRUE" if row.get("active", True) else "FALSE",
        ]
        for row in lines
    ]
    statements.extend(
        insert_values(
            "lines",
            ["bu", "name", "leader", "h1", "active"],
            line_rows,
            "(bu, name)",
        )
    )

    auditor_rows = []
    for row in auditors:
        employee_id = row.get("employee id")
        if employee_id is not None and not isinstance(employee_id, str):
            raise ValueError("auditor.json employee id must be text")
        auditor_rows.append(
            [
                sql_text(row["bu"]),
                sql_text(row["name"]),
                sql_text(row["position"]),
                sql_text(employee_id.strip() or None if employee_id is not None else None),
                "TRUE",
            ]
        )
    statements.extend(
        insert_values(
            "auditors",
            ["bu", "name", "position", "employee_id", "active"],
            auditor_rows,
            "(bu, name)",
        )
    )

    audit_rows = []
    for audit in audits:
        raw_line = audit["line"]
        line_id = "NULL"
        if isinstance(raw_line, str) and " " in raw_line:
            bu, line_name = raw_line.split(" ", 1)
            if (bu, line_name) in line_ids:
                line_id = (
                    "(SELECT id FROM public.lines WHERE bu = "
                    + sql_text(bu)
                    + " AND name = "
                    + sql_text(line_name)
                    + ")"
                )
        audit_rows.append(
            [
                sql_text(SOURCE_SYSTEM),
                sql_text(audit["id"]),
                sql_text(audit["_source_file"]),
                sql_text(assessment_version_id),
                sql_date(audit["date"]),
                sql_text(audit["ts"]),
                sql_text(audit["type"]),
                line_id,
                sql_text(raw_line),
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

    auditor_link_rows = []
    for audit in audits:
        exact_matches = auditors_by_name.get(audit["auditor"].strip(), [])
        if len(exact_matches) != 1:
            continue
        matched = exact_matches[0]
        auditor_link_rows.append(
            [
                "(SELECT id FROM public.audits WHERE source_system = "
                + sql_text(SOURCE_SYSTEM)
                + " AND source_id = "
                + sql_text(audit["id"])
                + ")",
                "(SELECT id FROM public.auditors WHERE bu = "
                + sql_text(matched["bu"])
                + " AND name = "
                + sql_text(matched["name"])
                + ")",
                sql_text(audit["auditor"]),
                "TRUE",
            ]
        )
    statements.extend(
        insert_values(
            "audit_auditors",
            ["audit_id", "auditor_id", "auditor_name_snapshot", "is_primary"],
            auditor_link_rows,
            "(audit_id, auditor_id)",
        )
    )

    criterion_ids = [row["item_id"] for row in assessment]
    score_rows = []
    note_rows = []
    action_rows = []
    attachment_rows = []
    for audit in audits:
        ids = audit.get("assessment_item_ids") or criterion_ids
        if len(ids) != len(audit["scores"]):
            raise ValueError(f"{audit['id']}: score count does not match criterion IDs")
        for item_id, score in zip(ids, audit["scores"]):
            score_rows.append(
                [
                    sql_text(audit["id"]),
                    sql_text(assessment_version_id),
                    sql_text(item_id),
                    str(int(score)),
                ]
            )
        for topic, note in audit["notes"].items():
            note_rows.append(
                [
                    sql_text(audit["id"]),
                    str(int(topic)),
                    sql_text(note),
                ]
            )
        for topic, action in (audit.get("acts") or {}).items():
            source_key = f"{SOURCE_SYSTEM}:{audit['id']}:action:{topic}"
            action_rows.append(
                [
                    sql_text(audit["id"]),
                    sql_text(source_key),
                    str(int(topic)),
                    sql_text(action.get("owner", "")),
                    sql_text(action.get("note", "")),
                    sql_date(action.get("due")),
                    sql_text(action.get("by", "")),
                    sql_text(action.get("action", "")),
                    sql_json(action.get("after", [])),
                    sql_text(action.get("updated", "")),
                    sql_text(action.get("status", "")),
                ]
            )
        for topic, raw_value in audit["photos"].items():
            photo_values = raw_value if isinstance(raw_value, list) else [raw_value]
            for index, reference in enumerate(photo_values, start=1):
                if not isinstance(reference, str) or not reference.strip():
                    raise ValueError(f"{audit['id']} topic {topic}: invalid photo reference")
                local_path = root / reference if reference.startswith("data/audit_photos/") else None
                filename = local_path.name if local_path else ""
                metadata = photo_metadata.get(filename, {})
                is_external = reference.startswith(("https://", "http://"))
                source_key = f"{SOURCE_SYSTEM}:{audit['id']}:photo:{topic}:{index}"
                attachment_rows.append(
                    [
                        sql_text(audit["id"]),
                        sql_text(source_key),
                        str(int(topic)),
                        "NULL::uuid",
                        sql_text(reference),
                        "NULL",
                        "NULL",
                        sql_text(metadata.get("content_type") or mimetypes.guess_type(filename)[0])
                        if metadata.get("content_type") or mimetypes.guess_type(filename)[0]
                        else "NULL",
                        str(local_path.stat().st_size) if local_path and local_path.is_file() else "NULL",
                        "NULL::integer",
                        "NULL::integer",
                        "NULL::timestamptz",
                        "NULL::timestamptz",
                        sql_text("failed" if is_external else "pending"),
                        "FALSE",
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
            "action_plans",
            [
                "source_key",
                "audit_id",
                "topic_no",
                "owner",
                "note",
                "due_date",
                "by_snapshot",
                "action_text",
                "after_references",
                "source_updated_at",
                "status",
            ],
            [
                "source_id",
                "source_key",
                "topic_no",
                "owner",
                "note",
                "due_date",
                "by_snapshot",
                "action_text",
                "after_references",
                "source_updated_at",
                "status",
            ],
            [
                "source_rows.source_key",
                "source_audit.id",
                "source_rows.topic_no",
                "source_rows.owner",
                "source_rows.note",
                "source_rows.due_date",
                "source_rows.by_snapshot",
                "source_rows.action_text",
                "source_rows.after_references",
                "source_rows.source_updated_at",
                "source_rows.status",
            ],
            action_rows,
            "(source_key)",
        )
    )
    statements.extend(
        insert_linked_values(
            "audit_attachments",
            [
                "source_key",
                "audit_id",
                "topic_no",
                "action_plan_id",
                "source_reference",
                "bucket_name",
                "object_path",
                "mime_type",
                "file_size_bytes",
                "width",
                "height",
                "uploaded_at",
                "deleted_at",
                "deletion_status",
                "legal_hold",
            ],
            [
                "source_id",
                "source_key",
                "topic_no",
                "action_plan_id",
                "source_reference",
                "bucket_name",
                "object_path",
                "mime_type",
                "file_size_bytes",
                "width",
                "height",
                "uploaded_at",
                "deleted_at",
                "deletion_status",
                "legal_hold",
            ],
            [
                "source_rows.source_key",
                "source_audit.id",
                "source_rows.topic_no",
                "source_rows.action_plan_id",
                "source_rows.source_reference",
                "source_rows.bucket_name",
                "source_rows.object_path",
                "source_rows.mime_type",
                "source_rows.file_size_bytes",
                "source_rows.width",
                "source_rows.height",
                "source_rows.uploaded_at",
                "source_rows.deleted_at",
                "source_rows.deletion_status",
                "source_rows.legal_hold",
            ],
            attachment_rows,
            "(source_key)",
        )
    )

    alias_rows = []
    for alias in aliases:
        alias_rows.append(
            [
                sql_text(alias["sourceSystem"]),
                sql_text(alias["sourceId"]),
                "(SELECT id FROM public.audits WHERE source_system = "
                + sql_text(SOURCE_SYSTEM)
                + " AND source_id = "
                + sql_text(alias["auditId"])
                + ")",
                sql_text(alias["sourceFile"]),
            ]
        )
    statements.extend(
        insert_values(
            "audit_id_aliases",
            ["source_system", "source_id", "audit_id", "source_file"],
            alias_rows,
            "(source_system, source_id)",
        )
    )

    for deferred in report["summary"]["unresolved_failed_photos"]:
        statements.append(
            "-- Deferred photo: audit_id="
            + deferred["audit_id"]
            + ", topic="
            + deferred["topic"]
            + "; original reference is retained, file upload is postponed."
        )

    statements.append(
        f"""
INSERT INTO public.migration_import_state (singleton, snapshot_sha256, source_file_sha256)
VALUES (true, {sql_text(snapshot_sha256)}, {sql_json(source_hashes)})
ON CONFLICT (singleton) DO NOTHING;""".strip()
    )
    statements.extend(["COMMIT;", ""])
    return "\n\n".join(statements)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=Path(__file__).resolve().parent)
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("supabase/seeds/20261217_initial_import.sql"),
    )
    args = parser.parse_args()
    try:
        root = args.root.resolve()
        sql = generate_sql(root)
        output = args.output if args.output.is_absolute() else root / args.output
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(sql, encoding="utf-8")
    except (OSError, ValueError, KeyError, TypeError) as error:
        print(f"SQL export failed: {error}", file=sys.stderr)
        return 2
    print(f"Generated {output} ({len(sql.encode('utf-8'))} bytes); not executed.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
