import json
import tempfile
import unittest
from datetime import datetime
from pathlib import Path

from openpyxl import Workbook

from convert_audit_workbook import REQUIRED_COLUMNS, convert_workbook


def make_workbook(path, rows):
    workbook = Workbook()
    worksheet = workbook.active
    worksheet.title = "Audits"
    worksheet.append(REQUIRED_COLUMNS)
    for row in rows:
        worksheet.append([row.get(column) for column in REQUIRED_COLUMNS])
    workbook.save(path)
    workbook.close()


def make_row(audit_id, audit_date, scores, notes, photos):
    return {
        "ID": audit_id,
        "Timestamp": datetime.fromisoformat(audit_date + " 08:15:00"),
        "Date": datetime.fromisoformat(audit_date),
        "Line": "NYG3 Line 04",
        "Type": "Self",
        "Auditor": "Synthetic Auditor",
        "Leader": "",
        "Style": None,
        "Eff_T": 10,
        "Eff_A": 9,
        "Q_T": 10,
        "Q_A": 9,
        "PTP_T": 10,
        "PTP_A": 9,
        "Scores": ",".join(str(score) for score in scores),
        "Notes": json.dumps(notes),
        "Photos": json.dumps(photos),
        "Form": "V2",
        "Manager": None,
        "H1_Eff": 0.9,
        "MS_Actual": None,
        "Headcount": 10,
    }


class ConvertAuditWorkbookTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary_directory.name)
        self.data_dir = self.root / "data"
        self.data_dir.mkdir()
        scores = [index % 2 for index in range(73)]
        self.scores = scores
        self.notes = {"1": "synthetic note"}
        (self.data_dir / "g1.json").write_text(
            json.dumps(
                [
                    {
                        "id": "existing-audit",
                        "date": "2026-12-01",
                        "line": "NYG3 Line 04",
                        "type": "Self",
                        "scores": scores,
                        "notes": self.notes,
                    }
                ]
            ),
            encoding="utf-8",
        )
        (self.data_dir / "assessment.json").write_text(
            json.dumps([{} for _ in range(73)]),
            encoding="utf-8",
        )
        (self.data_dir / "manifest.json").write_text(
            json.dumps({"files": ["g1.json"]}),
            encoding="utf-8",
        )
        self.source = self.root / "Audit - Copy.xlsx"

    def tearDown(self):
        self.temporary_directory.cleanup()

    def test_maps_matching_source_ids_and_imports_only_new_audits(self):
        rows = [
            make_row("G3S-20261201-01", "2026-12-01", self.scores, self.notes, {}),
            make_row("G3S-20261202-02", "2026-12-02", self.scores, self.notes, {}),
        ]
        make_workbook(self.source, rows)

        result = convert_workbook(self.source, self.data_dir)

        supplement = json.loads((self.data_dir / "g3-supplement.json").read_text(encoding="utf-8"))
        aliases = json.loads((self.data_dir / "audit-id-aliases.json").read_text(encoding="utf-8"))
        manifest = json.loads((self.data_dir / "manifest.json").read_text(encoding="utf-8"))
        self.assertEqual(result["mappedAliases"], 1)
        self.assertEqual(result["addedRecords"], 1)
        self.assertEqual(supplement[0]["id"], "G3S-20261202-02")
        self.assertEqual(aliases[0]["sourceId"], "G3S-20261201-01")
        self.assertEqual(aliases[0]["auditId"], "existing-audit")
        self.assertEqual(manifest["files"], ["g1.json", "g3-supplement.json"])

    def test_rejects_overlapping_records_with_different_scores(self):
        different_scores = self.scores.copy()
        different_scores[0] = 1 - different_scores[0]
        make_workbook(
            self.source,
            [
                make_row(
                    "G3S-20261201-01",
                    "2026-12-01",
                    different_scores,
                    self.notes,
                    {},
                )
            ],
        )

        with self.assertRaisesRegex(ValueError, "Overlapping audit content differs"):
            convert_workbook(self.source, self.data_dir)

        self.assertFalse((self.data_dir / "g3-supplement.json").exists())
        self.assertEqual(
            json.loads((self.data_dir / "manifest.json").read_text(encoding="utf-8")),
            {"files": ["g1.json"]},
        )


if __name__ == "__main__":
    unittest.main()
