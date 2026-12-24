import json
import tempfile
import unittest
from pathlib import Path

import openpyxl

from convert_audit_update_workbook import HEADERS, convert_records


class ConvertAuditUpdateWorkbookTests(unittest.TestCase):
    def test_converts_valid_rows_and_normalizes_numeric_text(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            workbook_path = Path(temporary_directory) / "Audit - update.xlsx"
            workbook = openpyxl.Workbook()
            sheet = workbook.active
            sheet.title = "Audits"
            sheet.append(list(HEADERS))
            values = ["audit-1", "2026-12-22 15:05:19", "2026-12-22"]
            values += ["NYG1 Line 01", "Self", "Auditor", "Leader", ""]
            values += [95, "9 1", 98, 97, 95, 81]
            values += [13, 8, 9, 8, 6, 8, 2, 4, 58, 94.1, 80.4, "Good"]
            values += [",".join("1" for _ in range(73))]
            values += [json.dumps({"1": "note"}), json.dumps({"1": ["url"]})]
            values += ["V2", "", None, 14, 15]
            sheet.append(values)
            workbook.save(workbook_path)

            records = convert_records(workbook_path)

            self.assertEqual(len(records), 1)
            self.assertEqual(records[0]["k"]["effA"], 91)
            self.assertIsNone(records[0]["k"]["h1"])
            self.assertEqual(records[0]["scores"], [1] * 73)
            self.assertEqual(records[0]["photos"]["1"], ["url"])

    def test_converts_missing_kpis_to_null(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            workbook_path = Path(temporary_directory) / "Audit - update.xlsx"
            workbook = openpyxl.Workbook()
            sheet = workbook.active
            sheet.title = "Audits"
            sheet.append(list(HEADERS))
            values = ["audit-1", "2026-12-22 15:05:19", "2026-12-22"]
            values += ["NYG1 Line 01", "Self", "Auditor", "Leader", ""]
            values += [None, None, 98, 97, 95, 81]
            values += [13, 8, 9, 8, 6, 8, 2, 4, 58, 94.1, 80.4, "Good"]
            values += [",".join("1" for _ in range(73))]
            values += [json.dumps({"1": "note"}), json.dumps({"1": ["url"]})]
            values += ["V2", "", None, 14, 15]
            sheet.append(values)
            workbook.save(workbook_path)

            records = convert_records(workbook_path)

            self.assertIsNone(records[0]["k"]["effT"])
            self.assertIsNone(records[0]["k"]["effA"])
            self.assertEqual(records[0]["k"]["qT"], 98)

    def test_source_id_filter_skips_unselected_rows(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            workbook_path = Path(temporary_directory) / "Audit - update.xlsx"
            workbook = openpyxl.Workbook()
            sheet = workbook.active
            sheet.title = "Audits"
            sheet.append(list(HEADERS))
            values = ["ignored", "2026-12-22 15:05:19", "2026-12-22"]
            values += ["NYG1 Line 01", "Self", "Auditor", "Leader", ""]
            values += [95, 91, 98, 97, 95, 81]
            values += [13, 8, 9, 8, 6, 8, 2, 4, 58, 94.1, 80.4, "Good"]
            values += [",".join("1" for _ in range(73))]
            values += [json.dumps({"1": "note"}), json.dumps({"1": ["url"]})]
            values += ["V2", "", None, 14, 15]
            sheet.append(values)
            values[0] = "selected"
            values[31] = "not-a-number"
            sheet.append(values)
            workbook.save(workbook_path)

            records = convert_records(workbook_path, source_ids={"ignored"})

            self.assertEqual([record["id"] for record in records], ["ignored"])


if __name__ == "__main__":
    unittest.main()
