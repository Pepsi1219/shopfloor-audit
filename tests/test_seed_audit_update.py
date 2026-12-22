import json
import tempfile
import unittest
from pathlib import Path

from seed_audit_update import DELETE_AUDIT_IDS, generate_sql


class SeedAuditUpdateTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary_directory.name)
        data_dir = self.root / "data"
        photo_dir = data_dir / "audit_photos_update"
        photo_dir.mkdir(parents=True)
        staged_photo = photo_dir / "new-source-id" / "evidence.jpg"
        staged_photo.parent.mkdir()
        staged_photo.write_bytes(b"photo")
        (data_dir / "assessment.json").write_text(
            json.dumps([{"item_id": f"criterion-{index}"} for index in range(73)]),
            encoding="utf-8",
        )
        (data_dir / "line.json").write_text(
            json.dumps([{"bu": "NYG3", "line": "Line 04"}]), encoding="utf-8"
        )
        (data_dir / "auditor.json").write_text(
            json.dumps(
                [
                    {
                        "bu": "G3",
                        "name": "Roster Auditor",
                        "position": "Auditor",
                    }
                ]
            ),
            encoding="utf-8",
        )
        (photo_dir / "manifest.json").write_text(
            json.dumps(
                [
                    {
                        "file_name": staged_photo.name,
                        "content_type": "image/jpeg",
                        "bytes": staged_photo.stat().st_size,
                        "status": "recovered_existing",
                    }
                ]
            ),
            encoding="utf-8",
        )
        record = {
            "id": "new-source-id",
            "date": "2026-12-19",
            "ts": "2026-12-19 08:15:00",
            "line": "NYG3 Line 04",
            "auditor": "Roster Auditor",
            "type": "Self",
            "scores": [index % 2 for index in range(73)],
            "notes": {"1": "note"},
            "photos": {
                "1": ["data/audit_photos_update/new-source-id/evidence.jpg"]
            },
            "k": {"effT": 10, "effA": 9},
        }
        (data_dir / "audit-update.json").write_text(
            json.dumps([record]), encoding="utf-8"
        )

    def tearDown(self):
        self.temporary_directory.cleanup()

    def test_generates_incremental_seed_and_exact_test_audit_deletion(self):
        sql = generate_sql(self.root)

        self.assertIn("'audit-update'", sql)
        self.assertIn("'new-source-id'", sql)
        self.assertIn("INSERT INTO public.audit_scores", sql)
        self.assertIn("JOIN public.auditors AS auditor", sql)
        self.assertIn("INSERT INTO public.audit_attachments", sql)
        self.assertIn("'pending'", sql)
        self.assertIn("storage://audit-evidence/audit-update/", sql)
        self.assertIn("'audit-evidence'", sql)
        self.assertIn("'pending'", sql)
        self.assertIn("DELETE FROM public.audit_change_history", sql)
        self.assertIn("DELETE FROM public.audit_workflow_history", sql)
        self.assertIn("DELETE FROM public.audits", sql)
        self.assertLess(
            sql.index("DELETE FROM public.audit_workflow_history"),
            sql.index("DELETE FROM public.audits"),
        )
        self.assertIn("found_audits NOT IN (0, cardinality(test_audit_ids))", sql)
        for audit_id in DELETE_AUDIT_IDS:
            self.assertIn(audit_id, sql)
        self.assertIn("this SQL does not upload files", sql)
        self.assertIn("ON CONFLICT (source_system, source_id) DO NOTHING", sql)

    def test_adds_unmatched_names_as_inactive_historical_auditors_and_links_them(self):
        source = self.root / "data" / "audit-update.json"
        records = json.loads(source.read_text(encoding="utf-8"))
        records[0]["auditor"] = "Historical Auditor"
        source.write_text(json.dumps(records), encoding="utf-8")

        sql = generate_sql(self.root)

        self.assertIn("-- Historical inactive Auditors added: 1.", sql)
        self.assertIn("'G3', 'Historical Auditor', 'Legacy import', NULL, FALSE", sql)
        self.assertIn(
            "'new-source-id', 'G3', 'Historical Auditor', 'Historical Auditor'",
            sql,
        )

    def test_generates_timestamped_batch_without_test_audit_cleanup(self):
        custom_dir = self.root / "data" / "audit_photos_update22122026_150519"
        custom_dir.mkdir()
        custom_photo = custom_dir / "new-source-id" / "evidence.jpg"
        custom_photo.parent.mkdir()
        custom_photo.write_bytes(b"photo")
        (custom_dir / "manifest.json").write_text(
            json.dumps(
                [
                    {
                        "file_name": custom_photo.name,
                        "content_type": "image/jpeg",
                        "bytes": custom_photo.stat().st_size,
                        "status": "recovered_existing",
                    }
                ]
            ),
            encoding="utf-8",
        )
        custom_json = self.root / "data" / "audit-update22122026_150519.json"
        records = json.loads(
            (self.root / "data" / "audit-update.json").read_text(encoding="utf-8")
        )
        records[0]["photos"] = {
            "1": [
                "data/audit_photos_update22122026_150519/"
                "new-source-id/evidence.jpg"
            ]
        }
        custom_json.write_text(json.dumps(records), encoding="utf-8")

        sql = generate_sql(
            self.root,
            input_path=custom_json,
            photo_dir=custom_dir,
            include_test_cleanup=False,
        )

        self.assertIn("audit-update22122026_150519.json", sql)
        self.assertIn("'new-source-id'", sql)
        self.assertNotIn("test_audit_ids", sql)
        self.assertNotIn("DELETE FROM public.audits", sql)
