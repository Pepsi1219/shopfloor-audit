import json
import tempfile
import unittest
from pathlib import Path

from migration_sql_export import generate_sql


class MigrationSqlExportTests(unittest.TestCase):
    def make_workspace(self, root: Path) -> None:
        data_dir = root / "data"
        photo_dir = data_dir / "audit_photos"
        photo_dir.mkdir(parents=True)

        audit = {
            "id": "audit-1",
            "date": "2026-12-16",
            "ts": "2026-12-16 10:00:00",
            "line": "TRM Line 01",
            "auditor": "Legacy group name",
            "type": "Self",
            "scores": [1],
            "notes": {"1": "source note"},
            "photos": {
                "1": [
                    "https://drive.google.com/file/d/missing-photo/view",
                ]
            },
            "k": {"effA": "61"},
            "acts": {
                "1": {
                    "owner": "Line leader",
                    "due": "",
                    "action": "Preserve source action",
                    "after": [],
                    "updated": "",
                    "status": "Open",
                }
            },
        }
        sources = {
            "manifest.json": {"files": ["g1.json"]},
            "g1.json": [audit],
            "assessment.json": [
                {
                    "item_id": "1.1",
                    "section_code": "6S",
                    "topic_no": 1,
                    "sub_no": 1,
                    "topic_title": "Topic",
                    "topic_subtitle": "Subtopic",
                    "criterion": "Keep the original criterion",
                    "topic_points": 1,
                    "sub_count": 1,
                    "sub_points": 1,
                }
            ],
            "line.json": [
                {
                    "bu": "TRM",
                    "line": "Line 01",
                    "leader": "Leader",
                    "h1": "",
                    "active": True,
                }
            ],
            "auditor.json": [{
                "bu": "TRM",
                "name": "Roster Name",
                "position": "Manager",
                "employee id": "001234",
            }],
            "audit-id-aliases.json": [],
        }
        for name, value in sources.items():
            (data_dir / name).write_text(
                json.dumps(value, ensure_ascii=False), encoding="utf-8"
            )
        (photo_dir / "manifest.json").write_text(
            json.dumps(
                [
                    {
                        "audit_id": "audit-1",
                        "photo_key": "1",
                        "drive_file_id": "missing-photo",
                        "status": "failed",
                        "file_name": None,
                    }
                ]
            ),
            encoding="utf-8",
        )

    def test_export_preserves_source_values_and_defers_external_photo(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            self.make_workspace(root)

            sql = generate_sql(root)

        self.assertIn("auditor_snapshot", sql)
        self.assertIn("'Legacy group name'", sql)
        self.assertIn("employee_id", sql)
        self.assertIn("'001234'", sql)
        self.assertIn("'Preserve source action'", sql)
        self.assertIn("'failed'", sql)
        self.assertIn("NULL::uuid", sql)
        self.assertIn("NULL::integer", sql)
        self.assertIn("NULL::timestamptz", sql)
        self.assertIn("Deferred photo: audit_id=audit-1, topic=1", sql)
        self.assertIn("migration_import_state", sql)
        self.assertIn("Audits: 1 (Self 1, Master 0); scores: 1", sql)
        self.assertTrue(sql.startswith("-- Generated from the current JSON snapshot."))
        self.assertTrue(sql.rstrip().endswith("COMMIT;"))

    def test_export_keeps_employee_id_optional_for_older_rosters(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            self.make_workspace(root)
            auditor_path = root / "data" / "auditor.json"
            auditors = json.loads(auditor_path.read_text(encoding="utf-8"))
            auditors[0].pop("employee id")
            auditor_path.write_text(json.dumps(auditors), encoding="utf-8")

            sql = generate_sql(root)

        self.assertIn("employee_id", sql)
        self.assertIn("'Roster Name', 'Manager', NULL, TRUE", sql)


if __name__ == "__main__":
    unittest.main()
