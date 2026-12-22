import json
import tempfile
import unittest
from datetime import datetime
from pathlib import Path

from openpyxl import Workbook

from convert_audit_workbook import REQUIRED_COLUMNS
from convert_audit_update import convert_workbook


class ConvertAuditUpdateTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary_directory.name)
        self.data_dir = self.root / "data"
        self.data_dir.mkdir()
        (self.data_dir / "assessment.json").write_text(
            json.dumps([{} for _ in range(73)]), encoding="utf-8"
        )
        (self.data_dir / "line.json").write_text(
            json.dumps([{"bu": "NYG3", "line": "Line 04"}]), encoding="utf-8"
        )
        (self.data_dir / "manifest.json").write_text(
            json.dumps({"files": ["g1.json"]}), encoding="utf-8"
        )
        (self.data_dir / "g1.json").write_text(
            json.dumps([{"id": "already-imported"}]), encoding="utf-8"
        )
        self.source = self.root / "Audit - update.xlsx"
        self.output = self.data_dir / "audit-update.json"

    def tearDown(self):
        self.temporary_directory.cleanup()

    def write_workbook(self, source_ids):
        workbook = Workbook()
        worksheet = workbook.active
        worksheet.title = "Audits"
        worksheet.append(REQUIRED_COLUMNS)
        for row_number, audit_id in enumerate(source_ids):
            timestamp_date = "2026-12-20" if row_number == 0 else "2026-12-19"
            row = {
                "ID": audit_id,
                "Timestamp": datetime.fromisoformat(timestamp_date + " 08:15:00"),
                "Date": datetime.fromisoformat("2026-12-19"),
                "Line": "NYG3 Line 04",
                "Type": "Self",
                "Auditor": "Historical Auditor",
                "Leader": "",
                "Style": None,
                "Eff_T": 10,
                "Eff_A": 9,
                "Q_T": 10,
                "Q_A": 9,
                "PTP_T": 10,
                "PTP_A": 9,
                "Scores": ",".join(str(index % 2) for index in range(73)),
                "Notes": json.dumps({"1": "legacy note"}),
                "Photos": json.dumps({"1": ["https://drive.google.com/file/d/photo"]}),
                "Form": "V2",
                "Manager": None,
                "H1_Eff": "73,1" if row_number == 0 else 0.9,
                "MS_Actual": None,
                "Headcount": 10,
            }
            worksheet.append([row.get(column) for column in REQUIRED_COLUMNS])
        workbook.save(self.source)
        workbook.close()

    def test_converts_valid_records_to_isolated_source_json(self):
        self.write_workbook(["new-source-id"])

        result = convert_workbook(self.source, self.output, self.data_dir)

        records = json.loads(self.output.read_text(encoding="utf-8"))
        self.assertEqual(result["records"], 1)
        self.assertEqual(records[0]["id"], "new-source-id")
        self.assertEqual(len(records[0]["scores"]), 73)
        self.assertEqual(records[0]["photos"]["1"], ["https://drive.google.com/file/d/photo"])
        self.assertEqual(records[0]["k"]["effA"], 9)
        self.assertEqual(records[0]["k"]["h1"], 73.1)
        self.assertEqual(records[0]["ts"], "2026-12-20 08:15:00")

    def test_rejects_duplicate_and_already_imported_source_ids(self):
        self.write_workbook(["new-source-id", "new-source-id"])
        with self.assertRaisesRegex(ValueError, "Duplicate source ID"):
            convert_workbook(self.source, self.output, self.data_dir)
        self.assertFalse(self.output.exists())

        self.write_workbook(["already-imported"])
        with self.assertRaisesRegex(ValueError, "already exists in manifest data"):
            convert_workbook(self.source, self.output, self.data_dir)
