import json
import math
import re
from datetime import date, datetime
from pathlib import Path

from openpyxl import load_workbook


ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "Audit - Copy.xlsx"
DATA_DIR = ROOT / "data"
OUTPUT = DATA_DIR / "g3-supplement.json"
ALIAS_OUTPUT = DATA_DIR / "audit-id-aliases.json"
MANIFEST_PATH = DATA_DIR / "manifest.json"
REQUIRED_COLUMNS = (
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
    "Scores",
    "Notes",
    "Photos",
    "Form",
    "Manager",
    "H1_Eff",
    "MS_Actual",
    "Headcount",
)
KPI_COLUMNS = {
    "effT": "Eff_T",
    "effA": "Eff_A",
    "qT": "Q_T",
    "qA": "Q_A",
    "ptpT": "PTP_T",
    "ptpA": "PTP_A",
    "h1": "H1_Eff",
    "ms": "MS_Actual",
    "hc": "Headcount",
}
ID_PATTERN = re.compile(r"^G3S-\d{8}-\d{2}$")


def required_text(value, label):
    if value is None or not str(value).strip():
        raise ValueError(f"{label} is required")
    return str(value).strip()


def optional_text(value):
    return "" if value is None else str(value).strip()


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


def normalize_timestamp(value, label):
    if isinstance(value, datetime):
        return value.isoformat(sep=" ", timespec="seconds")
    if isinstance(value, str) and value.strip():
        return value.strip()
    raise ValueError(f"{label} is required")


def parse_json_object(value, label):
    if not isinstance(value, str):
        raise ValueError(f"{label} must contain a JSON object")
    try:
        parsed = json.loads(value)
    except json.JSONDecodeError as error:
        raise ValueError(f"{label} contains invalid JSON") from error
    if not isinstance(parsed, dict):
        raise ValueError(f"{label} must contain a JSON object")
    return parsed


def parse_scores(value, expected_count, label):
    if not isinstance(value, str):
        raise ValueError(f"{label} must contain comma-separated scores")
    try:
        scores = [int(token.strip()) for token in value.split(",")]
    except ValueError as error:
        raise ValueError(f"{label} must contain integer scores") from error
    if len(scores) != expected_count or any(score not in (0, 1) for score in scores):
        raise ValueError(f"{label} must contain {expected_count} binary scores")
    return scores


def normalize_number(value, label):
    if value is None or value == "":
        return None
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{label} must be a number or empty")
    if not math.isfinite(value):
        raise ValueError(f"{label} must be finite")
    return value


def read_json(path, expected_type):
    if not path.is_file():
        raise FileNotFoundError(f"Required file not found: {path}")
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise ValueError(f"Invalid JSON in {path}") from error
    if not isinstance(value, expected_type):
        raise ValueError(f"{path} has an invalid JSON structure")
    return value


def write_json(path, value):
    temporary_path = path.with_suffix(path.suffix + ".tmp")
    temporary_path.write_text(
        json.dumps(value, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    temporary_path.replace(path)


def convert_workbook(source=SOURCE, data_dir=DATA_DIR):
    source = Path(source)
    data_dir = Path(data_dir)
    output_path = data_dir / OUTPUT.name
    alias_path = data_dir / ALIAS_OUTPUT.name
    manifest_path = data_dir / MANIFEST_PATH.name
    base_records = read_json(data_dir / "g1.json", list)
    assessment = read_json(data_dir / "assessment.json", list)
    manifest = read_json(manifest_path, dict)
    files = manifest.get("files")
    if not isinstance(files, list) or "g1.json" not in files:
        raise ValueError("manifest.json must include g1.json")
    if not source.is_file():
        raise FileNotFoundError(f"Workbook not found: {source}")

    workbook = load_workbook(source, read_only=True, data_only=True)
    try:
        if "Audits" not in workbook.sheetnames:
            raise ValueError("Workbook must contain an Audits sheet")
        worksheet = workbook["Audits"]
        rows = worksheet.iter_rows(values_only=True)
        headers = next(rows, None)
        if headers is None:
            raise ValueError("Audits sheet is empty")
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

        source_records = []
        seen_ids = set()
        for source_row, values in enumerate(rows, start=2):
            if not any(value is not None and value != "" for value in values):
                continue

            def cell(column):
                index = header_indexes[column]
                return values[index] if index < len(values) else None

            source_id = required_text(cell("ID"), f"row {source_row} ID")
            if not ID_PATTERN.fullmatch(source_id):
                raise ValueError(f"row {source_row} ID has an unexpected format")
            if source_id in seen_ids:
                raise ValueError(f"Duplicate source ID: {source_id}")
            seen_ids.add(source_id)

            audit_type = required_text(cell("Type"), f"row {source_row} Type")
            if audit_type != "Self":
                raise ValueError(f"row {source_row} is not a Self audit")
            line = required_text(cell("Line"), f"row {source_row} Line")
            if not line.startswith("NYG3 "):
                raise ValueError(f"row {source_row} is not a NYG3 line")

            scores = parse_scores(cell("Scores"), len(assessment), f"row {source_row} Scores")
            notes = parse_json_object(cell("Notes"), f"row {source_row} Notes")
            photos = parse_json_object(cell("Photos"), f"row {source_row} Photos")
            kpi = {
                key: normalize_number(cell(column), f"row {source_row} {column}")
                for key, column in KPI_COLUMNS.items()
            }
            style = cell("Style")
            if style is None:
                style = ""
            manager = optional_text(cell("Manager"))
            form = required_text(cell("Form"), f"row {source_row} Form")

            source_records.append(
                {
                    "sourceRow": source_row,
                    "record": {
                        "ext": "NYG3",
                        "date": normalize_date(cell("Date"), f"row {source_row} Date"),
                        "leader": optional_text(cell("Leader")),
                        "notes": notes,
                        "scores": scores,
                        "line": line,
                        "auditor": required_text(cell("Auditor"), f"row {source_row} Auditor"),
                        "k": kpi,
                        "type": audit_type,
                        "photos": photos,
                        "mgr": manager,
                        "style": style,
                        "id": source_id,
                        "ts": normalize_timestamp(cell("Timestamp"), f"row {source_row} Timestamp"),
                        "acts": {},
                        "form": form,
                    },
                }
            )
    finally:
        workbook.close()

    if not source_records:
        raise ValueError("Workbook contains no audit records")

    existing_by_date_line = {}
    existing_ids = set()
    for record in base_records:
        if not isinstance(record, dict):
            raise ValueError("g1.json must contain audit objects")
        record_id = required_text(record.get("id"), "g1.json audit id")
        if record_id in existing_ids:
            raise ValueError(f"g1.json contains duplicate id: {record_id}")
        existing_ids.add(record_id)
        if record.get("type") == "Self":
            key = (record.get("date"), record.get("line"))
            existing_by_date_line.setdefault(key, []).append(record)

    existing_aliases = read_json(alias_path, list) if alias_path.exists() else []
    aliases_by_source = {}
    for alias in existing_aliases:
        if not isinstance(alias, dict):
            raise ValueError("audit-id-aliases.json must contain alias objects")
        source_id = required_text(alias.get("sourceId"), "alias sourceId")
        canonical_id = required_text(alias.get("auditId"), "alias auditId")
        if source_id in aliases_by_source and aliases_by_source[source_id] != canonical_id:
            raise ValueError(f"Conflicting existing aliases for {source_id}")
        aliases_by_source[source_id] = canonical_id

    existing_supplement = read_json(output_path, list) if output_path.exists() else []
    existing_supplement_by_id = {
        required_text(record.get("id"), "supplement audit id"): record
        for record in existing_supplement
        if isinstance(record, dict)
    }
    supplements = []
    aliases = []
    mapped_canonical_ids = set()

    for source_entry in source_records:
        record = source_entry["record"]
        source_id = record["id"]
        key = (record["date"], record["line"])
        candidates = existing_by_date_line.get(key, [])

        if candidates:
            if len(candidates) != 1:
                raise ValueError(f"Ambiguous existing audit for {source_id}")
            canonical = candidates[0]
            canonical_id = canonical["id"]
            if canonical.get("scores") != record["scores"] or canonical.get("notes") != record["notes"]:
                raise ValueError(f"Overlapping audit content differs for {source_id}")
            if canonical_id in mapped_canonical_ids:
                raise ValueError(f"Multiple source IDs map to audit {canonical_id}")
            mapped_canonical_ids.add(canonical_id)
            previous_alias = aliases_by_source.get(source_id)
            if previous_alias is not None and previous_alias != canonical_id:
                raise ValueError(f"Conflicting alias for {source_id}")
            aliases_by_source[source_id] = canonical_id
            aliases.append(
                {
                    "sourceSystem": "G3",
                    "sourceId": source_id,
                    "auditId": canonical_id,
                    "sourceFile": source.name,
                    "sourceRow": source_entry["sourceRow"],
                }
            )
            continue

        if source_id in existing_ids:
            raise ValueError(f"Source ID already exists in g1.json: {source_id}")
        previous_supplement = existing_supplement_by_id.get(source_id)
        if previous_supplement is not None and previous_supplement != record:
            raise ValueError(f"Existing supplement record changed: {source_id}")
        supplements.append(record)

    alias_output = [
        {
            "sourceSystem": "G3",
            "sourceId": source_id,
            "auditId": canonical_id,
            "sourceFile": source.name,
        }
        for source_id, canonical_id in sorted(aliases_by_source.items())
    ]
    manifest_files = list(files)
    if OUTPUT.name not in manifest_files:
        manifest_files.append(OUTPUT.name)
    manifest["files"] = manifest_files

    write_json(output_path, supplements)
    write_json(alias_path, alias_output)
    write_json(manifest_path, manifest)
    return {
        "sourceRecords": len(source_records),
        "mappedAliases": len(aliases),
        "addedRecords": len(supplements),
        "manifestFiles": manifest_files,
    }


if __name__ == "__main__":
    result = convert_workbook()
    print(
        "Reviewed {sourceRecords} workbook rows: "
        "{mappedAliases} aliases, {addedRecords} new audit records".format(**result)
    )
