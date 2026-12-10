import json
from datetime import date, datetime
from pathlib import Path

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "data" / "Audit finding.xlsx"
OUTPUT = ROOT / "data" / "audit-findings.json"
REQUIRED_COLUMNS = (
    "AuditID",
    "Date",
    "Line",
    "Type",
    "Topic",
    "Item",
    "Category",
    "Criteria",
    "Note",
    "Photo",
)


def required_text(value, label):
    if value is None or not str(value).strip():
        raise ValueError(f"{label} is required")
    return str(value).strip()


def normalize_date(value, label):
    if isinstance(value, datetime):
        return value.date().isoformat()
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, str):
        try:
            return date.fromisoformat(value.strip()[:10]).isoformat()
        except ValueError as error:
            raise ValueError(f"{label} must contain a valid date") from error
    raise ValueError(f"{label} must contain a valid date")


def normalize_topic(value, label):
    if isinstance(value, bool):
        raise ValueError(f"{label} must be a positive integer")
    try:
        topic = int(value)
    except (TypeError, ValueError) as error:
        raise ValueError(f"{label} must be a positive integer") from error
    if topic < 1 or float(value) != topic:
        raise ValueError(f"{label} must be a positive integer")
    return topic


def convert():
    if not SOURCE.is_file():
        raise FileNotFoundError(f"Workbook not found: {SOURCE}")

    workbook = load_workbook(SOURCE, read_only=True, data_only=True)
    try:
        if "Findings" not in workbook.sheetnames:
            raise ValueError("Workbook must contain a Findings sheet")
        worksheet = workbook["Findings"]
        rows = worksheet.iter_rows(values_only=True)
        headers = next(rows, None)
        if headers is None:
            raise ValueError("Findings sheet is empty")
        header_indexes = {}
        for index, value in enumerate(headers):
            name = str(value).strip() if value is not None else ""
            if name in REQUIRED_COLUMNS:
                if name in header_indexes:
                    raise ValueError(f"Duplicate column: {name}")
                header_indexes[name] = index
        missing = [name for name in REQUIRED_COLUMNS if name not in header_indexes]
        if missing:
            raise ValueError("Missing columns: " + ", ".join(missing))

        findings = []
        seen_ids = set()
        audit_metadata = {}
        for source_row, values in enumerate(rows, start=2):
            if not any(value is not None and value != "" for value in values):
                continue

            def cell(column):
                index = header_indexes[column]
                return values[index] if index < len(values) else None

            audit_id = required_text(cell("AuditID"), f"row {source_row} AuditID")
            line = required_text(cell("Line"), f"row {source_row} Line")
            audit_type = required_text(cell("Type"), f"row {source_row} Type")
            date_value = normalize_date(cell("Date"), f"row {source_row} Date")
            topic_no = normalize_topic(cell("Topic"), f"row {source_row} Topic")
            item_code = required_text(cell("Item"), f"row {source_row} Item")
            category = required_text(cell("Category"), f"row {source_row} Category")
            criteria = required_text(cell("Criteria"), f"row {source_row} Criteria")

            previous_metadata = audit_metadata.setdefault(
                audit_id, (date_value, line, audit_type)
            )
            if previous_metadata != (date_value, line, audit_type):
                raise ValueError(f"Inconsistent audit metadata for AuditID {audit_id}")

            finding_id = f"{audit_id}:{item_code}"
            if finding_id in seen_ids:
                raise ValueError(f"Duplicate finding: {finding_id}")
            seen_ids.add(finding_id)

            note_value = cell("Note")
            note = None if note_value is None or not str(note_value).strip() else str(note_value)
            photo_value = cell("Photo")
            photos = (
                [photo.strip() for photo in str(photo_value).splitlines() if photo.strip()]
                if photo_value is not None
                else []
            )

            findings.append(
                {
                    "findingId": finding_id,
                    "sourceRow": source_row,
                    "auditId": audit_id,
                    "date": date_value,
                    "line": line,
                    "type": audit_type,
                    "topicNo": topic_no,
                    "itemCode": item_code,
                    "category": category,
                    "criteria": criteria,
                    "note": note,
                    "photos": photos,
                }
            )
    finally:
        workbook.close()

    OUTPUT.write_text(
        json.dumps(findings, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Converted {len(findings)} findings from {SOURCE.name} to {OUTPUT.name}")


if __name__ == "__main__":
    convert()
