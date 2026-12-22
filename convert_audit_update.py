#!/usr/bin/env python3
"""Convert the supplemental audit workbook into an isolated JSON import."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

from openpyxl import load_workbook

from convert_audit_workbook import (
    KPI_COLUMNS,
    REQUIRED_COLUMNS,
    normalize_date,
    normalize_number,
    normalize_timestamp,
    optional_text,
    parse_json_object,
    parse_scores,
    read_json,
    required_text,
    write_json,
)


ROOT = Path(__file__).resolve().parent
DEFAULT_SOURCE = ROOT / "Audit - update.xlsx"
DEFAULT_OUTPUT = ROOT / "data" / "audit-update.json"


def normalize_update_number(value: Any, label: str) -> float | int | None:
    if isinstance(value, str):
        cleaned = value.strip()
        if not cleaned:
            return None
        if re.fullmatch(r"[+-]?\d+,\d{1,2}", cleaned):
            value = float(cleaned.replace(",", "."))
    return normalize_number(value, label)


def convert_workbook(
    source: Path = DEFAULT_SOURCE,
    output: Path = DEFAULT_OUTPUT,
    data_dir: Path = ROOT / "data",
) -> dict[str, Any]:
    source = Path(source)
    output = Path(output)
    data_dir = Path(data_dir)
    if not source.is_file():
        raise FileNotFoundError(f"Workbook not found: {source}")

    assessment = read_json(data_dir / "assessment.json", list)
    lines = read_json(data_dir / "line.json", list)
    manifest = read_json(data_dir / "manifest.json", dict)
    source_files = manifest.get("files")
    if not isinstance(source_files, list):
        raise ValueError("manifest.json must contain a files array")

    known_ids = set()
    for filename in source_files:
        rows = read_json(data_dir / filename, list)
        known_ids.update(
            row.get("id")
            for row in rows
            if isinstance(row, dict) and isinstance(row.get("id"), str)
        )
    line_keys = {
        (row.get("bu", "").strip(), row.get("line", "").strip())
        for row in lines
        if isinstance(row, dict)
        and isinstance(row.get("bu"), str)
        and isinstance(row.get("line"), str)
    }

    workbook = load_workbook(source, read_only=True, data_only=True)
    records = []
    seen_ids = set()
    try:
        if "Audits" not in workbook.sheetnames:
            raise ValueError("Workbook must contain an Audits sheet")
        worksheet = workbook["Audits"]
        rows = worksheet.iter_rows(values_only=True)
        headers = next(rows, None)
        if headers is None:
            raise ValueError("Audits sheet is empty")
        indexes = {
            str(value).strip(): index
            for index, value in enumerate(headers)
            if value is not None
        }
        missing = [column for column in REQUIRED_COLUMNS if column not in indexes]
        if missing:
            raise ValueError("Missing columns: " + ", ".join(missing))

        for row_number, values in enumerate(rows, start=2):
            if not any(value is not None and value != "" for value in values):
                continue

            def cell(column: str) -> Any:
                index = indexes[column]
                return values[index] if index < len(values) else None

            audit_id = required_text(cell("ID"), f"row {row_number} ID")
            if audit_id in seen_ids:
                raise ValueError(f"Duplicate source ID in workbook: {audit_id}")
            if audit_id in known_ids:
                raise ValueError(f"Source ID already exists in manifest data: {audit_id}")
            seen_ids.add(audit_id)

            audit_type = required_text(cell("Type"), f"row {row_number} Type")
            if audit_type != "Self":
                raise ValueError(f"row {row_number} is not a Self audit")
            line = required_text(cell("Line"), f"row {row_number} Line")
            if " " not in line:
                raise ValueError(f"row {row_number} Line must include BU and line name")
            bu, line_name = line.split(" ", 1)
            if (bu, line_name) not in line_keys:
                raise ValueError(f"row {row_number} Line is missing from line.json")

            scores = parse_scores(
                cell("Scores"), len(assessment), f"row {row_number} Scores"
            )
            notes = parse_json_object(cell("Notes"), f"row {row_number} Notes")
            photos = parse_json_object(cell("Photos"), f"row {row_number} Photos")
            for topic, references in photos.items():
                if not str(topic).isdigit() or int(topic) < 1:
                    raise ValueError(f"row {row_number} has invalid photo topic {topic}")
                if not isinstance(references, list) or any(
                    not isinstance(reference, str) or not reference.strip()
                    for reference in references
                ):
                    raise ValueError(
                        f"row {row_number} Photos.{topic} must be an array of URLs"
                    )

            record = {
                "ext": "",
                "date": normalize_date(cell("Date"), f"row {row_number} Date"),
                "leader": optional_text(cell("Leader")),
                "notes": notes,
                "scores": scores,
                "line": line,
                "auditor": required_text(
                    cell("Auditor"), f"row {row_number} Auditor"
                ),
                "k": {
                    key: normalize_update_number(
                        cell(column), f"row {row_number} {column}"
                    )
                    for key, column in KPI_COLUMNS.items()
                },
                "type": audit_type,
                "photos": photos,
                "mgr": optional_text(cell("Manager")),
                "style": optional_text(cell("Style")),
                "id": audit_id,
                "ts": normalize_timestamp(
                    cell("Timestamp"), f"row {row_number} Timestamp"
                ),
                "acts": {},
                "form": required_text(cell("Form"), f"row {row_number} Form"),
            }
            records.append(record)
    finally:
        workbook.close()

    if not records:
        raise ValueError("Workbook contains no audit records")
    write_json(output, records)
    return {"records": len(records), "output": str(output)}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=DEFAULT_SOURCE)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument("--data-dir", type=Path, default=ROOT / "data")
    args = parser.parse_args()
    try:
        result = convert_workbook(args.source, args.output, args.data_dir)
    except (OSError, ValueError) as error:
        parser.exit(2, "Error: " + str(error) + "\n")
    print(f"Converted {result['records']} audits to {result['output']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
