import csv
import hashlib
import json
import tempfile
import unittest
from pathlib import Path

from prepare_audit_update_upload import build_upload_folders


class PrepareAuditUpdateUploadTests(unittest.TestCase):
    def test_builds_uuid_folders_with_one_level_of_images(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            stage = root / "stage"
            source_folder = stage / "source-audit"
            source_folder.mkdir(parents=True)
            photo = source_folder / "topic-04-photo-01.webp"
            photo.write_bytes(b"RIFF\x04\x00\x00\x00WEBPimage")
            source_key = "audit-update:source-audit:photo:4:1"
            digest = hashlib.sha256(photo.read_bytes()).hexdigest()
            (stage / "manifest.json").write_text(
                json.dumps(
                    [
                        {
                            "source_id": "source-audit",
                            "source_key": source_key,
                            "staged_file": "source-audit/topic-04-photo-01.webp",
                            "file_size_bytes": photo.stat().st_size,
                            "sha256": digest,
                        }
                    ]
                ),
                encoding="utf-8",
            )
            mapping_path = root / "mapping.csv"
            with mapping_path.open("w", encoding="utf-8", newline="") as mapping_file:
                writer = csv.DictWriter(
                    mapping_file,
                    fieldnames=[
                        "source_id",
                        "audit_id",
                        "attachment_id",
                        "source_key",
                        "object_path",
                        "file_size_bytes",
                    ],
                )
                writer.writeheader()
                writer.writerow(
                    {
                        "source_id": "source-audit",
                        "audit_id": "1255e47d-dab3-47a8-a02d-1a821a1fc0cf",
                        "attachment_id": "0d8e20aa-5d7e-4281-bd50-adc1d8ea6151",
                        "source_key": source_key,
                        "object_path": (
                            "1255e47d-dab3-47a8-a02d-1a821a1fc0cf/"
                            "0d8e20aa-5d7e-4281-bd50-adc1d8ea6151.webp"
                        ),
                        "file_size_bytes": str(photo.stat().st_size),
                    }
                )

            output = root / "upload"
            count = build_upload_folders(stage, mapping_path, output)

            self.assertEqual(count, 1)
            self.assertEqual(
                (output / "1255e47d-dab3-47a8-a02d-1a821a1fc0cf" /
                 "0d8e20aa-5d7e-4281-bd50-adc1d8ea6151.webp").read_bytes(),
                photo.read_bytes(),
            )
            self.assertEqual(len(list(output.rglob("*.webp"))), 1)
            audit_folders = [path for path in output.rglob("*") if path.is_dir()]
            self.assertEqual(len(audit_folders), 1)
            self.assertEqual(
                audit_folders[0].name,
                "1255e47d-dab3-47a8-a02d-1a821a1fc0cf",
            )

    def test_rejects_mapping_path_that_does_not_match_uuid_columns(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            stage = root / "stage"
            stage.mkdir()
            mapping = root / "mapping.csv"
            mapping.write_text(
                "source_id,audit_id,attachment_id,source_key,object_path,file_size_bytes\n"
                "source,not-a-uuid,not-a-uuid,key,wrong/path.webp,1\n",
                encoding="utf-8",
            )

            with self.assertRaisesRegex(ValueError, "not a UUID"):
                build_upload_folders(stage, mapping, root / "upload")


if __name__ == "__main__":
    unittest.main()
