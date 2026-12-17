import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from migration_dry_run import build_report


class MigrationDryRunTests(unittest.TestCase):
    def make_workspace(self, root: Path) -> None:
        (root / "data").mkdir()
        (root / "data" / "manifest.json").write_text(
            json.dumps({"files": ["g1.json"]}), encoding="utf-8"
        )
        audit = {
            "id": "audit-1",
            "date": "2026-12-16",
            "ts": "2026-12-16 10:00:00",
            "line": "TRM Line 01",
            "auditor": "Legacy group name",
            "type": "Self",
            "scores": [1] * 73,
            "notes": {},
            "photos": {"1": ["data/audit_photos/missing.jpg"]},
            "k": {},
            "acts": {},
        }
        (root / "data" / "g1.json").write_text(json.dumps([audit]), encoding="utf-8")
        (root / "data" / "assessment.json").write_text(
            json.dumps([{"item_id": str(index)} for index in range(73)]),
            encoding="utf-8",
        )
        (root / "data" / "line.json").write_text(
            json.dumps([{"bu": "TRM", "line": "Line 01"}]), encoding="utf-8"
        )
        (root / "data" / "auditor.json").write_text(
            json.dumps([{"name": "Roster Name"}]), encoding="utf-8"
        )
        (root / "data" / "audit-id-aliases.json").write_text("[]", encoding="utf-8")
        (root / "data" / "audit_photos").mkdir()
        (root / "data" / "audit_photos" / "manifest.json").write_text("[]", encoding="utf-8")

    def test_dry_run_preserves_unmatched_auditor_and_reports_missing_photo(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            self.make_workspace(root)

            report = build_report(root, None)

        self.assertEqual(report["database_writes"], 0)
        self.assertEqual(report["summary"]["self_audits_preserving_unmatched_auditor_snapshot"], 1)
        self.assertEqual(report["summary"]["photo_references"]["missing_local"], 1)
        self.assertEqual(report["errors"], ["1 local photo references are missing"])
        self.assertEqual(report["warnings"], [])

    def test_dry_run_flags_date_timestamp_mismatch(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            self.make_workspace(root)
            audit_path = root / "data" / "g1.json"
            audit = json.loads(audit_path.read_text(encoding="utf-8"))
            audit[0]["ts"] = "2026-12-15 10:00:00"
            audit_path.write_text(json.dumps(audit), encoding="utf-8")

            report = build_report(root, None)

        self.assertIn("audit-1: date/ts mismatch", report["invalid_records"])
        self.assertEqual(report["errors"], ["1 invalid audit records", "1 local photo references are missing"])

    def test_diff_reports_unchanged_records_without_deleting_missing_ids(self):
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            self.make_workspace(root)
            current = json.loads((root / "data" / "g1.json").read_text(encoding="utf-8"))[0]
            baseline = {
                "audit-1": current,
                "old-audit": {"id": "old-audit"},
            }
            with patch("migration_dry_run.load_baseline", return_value=baseline):
                report = build_report(root, "HEAD")

        self.assertEqual(report["diff"]["unchanged_count"], 1)
        self.assertEqual(report["diff"]["missing_from_current_ids"], ["old-audit"])
        self.assertEqual(report["database_writes"], 0)


if __name__ == "__main__":
    unittest.main()
