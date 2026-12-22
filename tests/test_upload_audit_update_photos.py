import hashlib
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from seed_audit_update import photo_object_path, photo_source_key
from upload_audit_update_photos import api_request, filter_for_keys, load_uploads


class UploadAuditUpdatePhotosTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        self.root = Path(self.temporary_directory.name)
        data_dir = self.root / "data"
        photo_dir = data_dir / "audit_photos_update"
        photo_dir.mkdir(parents=True)
        self.photo = photo_dir / "update-audit-1" / "evidence.jpg"
        self.photo.parent.mkdir()
        self.photo.write_bytes(b"image-bytes")
        digest = hashlib.sha256(self.photo.read_bytes()).hexdigest()
        record = {
            "id": "update-audit-1",
            "photos": {
                "4": ["data/audit_photos_update/update-audit-1/evidence.jpg"]
            },
        }
        (data_dir / "audit-update.json").write_text(
            json.dumps([record]), encoding="utf-8"
        )
        (photo_dir / "manifest.json").write_text(
            json.dumps(
                [
                    {
                        "file_name": self.photo.name,
                        "status": "recovered_existing",
                        "sha256": digest,
                        "bytes": self.photo.stat().st_size,
                        "content_type": "image/jpeg",
                    }
                ]
            ),
            encoding="utf-8",
        )

    def tearDown(self):
        self.temporary_directory.cleanup()

    def test_builds_upload_paths_consistent_with_seed_metadata(self):
        uploads = load_uploads(self.root)

        self.assertEqual(len(uploads), 1)
        self.assertEqual(
            uploads[0].source_key,
            photo_source_key("update-audit-1", "4", 1),
        )
        self.assertEqual(
            uploads[0].object_path,
            photo_object_path("update-audit-1", "4", 1, "evidence.jpg"),
        )
        self.assertIn(uploads[0].source_key, filter_for_keys(uploads))

    def test_rejects_changed_photo_bytes(self):
        self.photo.write_bytes(b"changed")

        with self.assertRaisesRegex(ValueError, "integrity validation"):
            load_uploads(self.root)

    def test_rejects_photos_flattened_outside_their_audit_folder(self):
        flat_photo = self.photo.parent.parent / self.photo.name
        flat_photo.write_bytes(self.photo.read_bytes())
        data_path = self.root / "data" / "audit-update.json"
        records = json.loads(data_path.read_text(encoding="utf-8"))
        records[0]["photos"]["4"][0] = "data/audit_photos_update/evidence.jpg"
        data_path.write_text(json.dumps(records), encoding="utf-8")

        with self.assertRaisesRegex(ValueError, "audit folder"):
            load_uploads(self.root)

    @patch("upload_audit_update_photos.urlopen")
    def test_patch_requests_representation_for_attachment_activation(self, urlopen):
        response = urlopen.return_value.__enter__.return_value
        response.read.return_value = b'[{"id":"attachment-1"}]'

        result = api_request(
            "https://example.supabase.co",
            "service-key",
            "PATCH",
            "/rest/v1/audit_attachments",
            [{"deletion_status": "active"}],
        )

        request = urlopen.call_args.args[0]
        self.assertEqual(request.get_header("Prefer"), "return=representation")
        self.assertEqual(result, [{"id": "attachment-1"}])
