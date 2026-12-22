import hashlib
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from download_audit_photos import (
    collect_photo_references,
    extract_drive_file_id,
    image_extension,
    make_filename,
    migrate_photos,
    photo_relative_path,
    resolve_local_photo,
    update_dataset_photo_paths,
    write_manifest,
)


class DownloadAuditPhotosTests(unittest.TestCase):
    def test_extracts_file_id_from_drive_view_url(self):
        self.assertEqual(
            extract_drive_file_id(
                "https://drive.google.com/file/d/1-9t9E5BbiuwmISv9BjEVkZfSLnyyNJfA/view?usp=drivesdk"
            ),
            "1-9t9E5BbiuwmISv9BjEVkZfSLnyyNJfA",
        )

    def test_accepts_bare_drive_file_id(self):
        self.assertEqual(
            extract_drive_file_id("1EuD_AIZxpgD30GedxdA6HrXGxPVyfilN"),
            "1EuD_AIZxpgD30GedxdA6HrXGxPVyfilN",
        )

    def test_collects_photo_reference_with_record_metadata(self):
        record = {
            "id": "2328a0ba",
            "date": "2026-12-05",
            "line": "Line 08",
            "type": "Self",
            "photos": {
                "4": [
                    "https://drive.google.com/file/d/1-9t9E5BbiuwmISv9BjEVkZfSLnyyNJfA/view?usp=drivesdk"
                ]
            },
        }
        with tempfile.TemporaryDirectory() as temporary_directory:
            source = Path(temporary_directory) / "g1.json"
            source.write_text(json.dumps([record]), encoding="utf-8")
            references = collect_photo_references(source)

        self.assertEqual(len(references), 1)
        self.assertEqual(references[0]["audit_id"], "2328a0ba")
        self.assertEqual(references[0]["photo_key"], "4")
        self.assertEqual(references[0]["photo_index"], 1)
        self.assertIn("audit-2328a0ba", make_filename(references[0], ".jpg"))
        self.assertIn("item-4", make_filename(references[0], ".jpg"))

    def test_recognizes_jpeg_by_content_signature(self):
        self.assertEqual(image_extension("application/octet-stream", b"\xff\xd8\xffdata"), ".jpg")

    def test_groups_staged_photo_paths_by_source_audit_id(self):
        reference = {"audit_id": "audit-1"}

        self.assertEqual(
            photo_relative_path(reference, "evidence.webp", group_by_audit=True).as_posix(),
            "audit-1/evidence.webp",
        )
        self.assertEqual(
            photo_relative_path(reference, "evidence.webp").as_posix(),
            "evidence.webp",
        )

    def test_incremental_download_reuses_photo_and_preserves_manifest(self):
        record = {
            "id": "audit-1",
            "date": "2026-12-05",
            "line": "Line 08",
            "type": "Self",
            "photos": {
                "4": [
                    "https://drive.google.com/file/d/file-1/view"
                ]
            },
        }
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            source = root / "audits_5_items.json"
            source.write_text(json.dumps([record]), encoding="utf-8")
            output_dir = root / "data" / "audit_photos"
            output_dir.mkdir(parents=True)
            photo = output_dir / "existing.jpg"
            photo.write_bytes(b"existing photo bytes")
            old_entry = {
                "source_file": "g1.json",
                "audit_id": "audit-1",
                "date": "2026-12-05",
                "line": "Line 08",
                "type": "Self",
                "photo_key": "4",
                "photo_index": 1,
                "source_url": record["photos"]["4"][0],
                "drive_file_id": "file-1",
                "status": "downloaded",
                "file_name": photo.name,
                "relative_path": photo.name,
                "content_type": "image/jpeg",
                "bytes": photo.stat().st_size,
                "sha256": hashlib.sha256(photo.read_bytes()).hexdigest(),
                "error": None,
            }
            write_manifest(output_dir / "manifest.json", [old_entry])

            with patch("download_audit_photos.download_photo") as download:
                results = migrate_photos(source, output_dir)

            download.assert_not_called()
            self.assertEqual(results[0]["status"], "reused_existing")
            saved_manifest = json.loads((output_dir / "manifest.json").read_text(encoding="utf-8"))
            self.assertEqual(len(saved_manifest), 2)
            self.assertEqual(saved_manifest[0]["source_file"], "g1.json")
            self.assertEqual(saved_manifest[1]["source_file"], "audits_5_items.json")
            self.assertEqual(saved_manifest[1]["relative_path"], photo.name)

    def test_recovers_a_verified_image_left_by_an_interrupted_download(self):
        record = {
            "id": "audit-1",
            "date": "2026-12-05",
            "line": "Line 08",
            "type": "Self",
            "photos": {"4": ["https://drive.google.com/file/d/file-1/view"]},
        }
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            source = root / "audit-update.json"
            source.write_text(json.dumps([record]), encoding="utf-8")
            output_dir = root / "data" / "audit_photos_update"
            output_dir.mkdir(parents=True)
            reference = {
                "source_file": source.name,
                "audit_id": "audit-1",
                "date": "2026-12-05",
                "line": "Line 08",
                "type": "Self",
                "photo_key": "4",
                "photo_index": 1,
                "source_url": record["photos"]["4"][0],
                "drive_file_id": "file-1",
            }
            photo = output_dir / make_filename(reference, ".jpg")
            photo.write_bytes(b"\xff\xd8\xffvalid-image-signature")

            with patch("download_audit_photos.download_photo") as download:
                results = migrate_photos(source, output_dir)

            download.assert_not_called()
            self.assertEqual(results[0]["status"], "recovered_existing")
            self.assertEqual(results[0]["sha256"], hashlib.sha256(photo.read_bytes()).hexdigest())
            saved_manifest = json.loads(
                (output_dir / "manifest.json").read_text(encoding="utf-8")
            )
            self.assertEqual(saved_manifest[0]["status"], "recovered_existing")

    def test_updates_merged_dataset_to_local_photo_path(self):
        record = {
            "id": "audit-1",
            "date": "2026-12-05",
            "line": "Line 08",
            "type": "Self",
            "photos": {
                "4": ["https://drive.google.com/file/d/file-1/view"]
            },
        }
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            output_dir = root / "data" / "audit_photos"
            output_dir.mkdir(parents=True)
            grouped_photo = output_dir / "audit-1" / "photo.jpg"
            grouped_photo.parent.mkdir()
            grouped_photo.write_bytes(b"photo bytes")
            dataset = root / "data" / "g1.json"
            dataset.write_text(json.dumps([record]), encoding="utf-8")
            entry = {
                "audit_id": "audit-1",
                "photo_key": "4",
                "photo_index": 1,
                "drive_file_id": "file-1",
                "status": "downloaded",
                "relative_path": "audit-1/photo.jpg",
            }

            with patch("download_audit_photos.ROOT", root):
                updated = update_dataset_photo_paths(dataset, [entry], output_dir)

            saved_records = json.loads(dataset.read_text(encoding="utf-8"))

        self.assertEqual(updated, 1)
        self.assertEqual(
            saved_records[0]["photos"]["4"][0],
            "data/audit_photos/audit-1/photo.jpg",
        )

    def test_rejects_non_drive_photo_urls(self):
        with self.assertRaises(ValueError):
            extract_drive_file_id("https://example.com/image.jpg")

    def test_accepts_local_photo_paths_from_the_update_folder(self):
        with tempfile.TemporaryDirectory() as temporary_directory:
            root = Path(temporary_directory)
            photo_dir = root / "data" / "audit_photos_update"
            photo_dir.mkdir(parents=True)
            photo = photo_dir / "audit-1" / "evidence.jpg"
            photo.parent.mkdir()
            photo.write_bytes(b"image")

            with patch("download_audit_photos.ROOT", root):
                self.assertEqual(
                    resolve_local_photo(
                        "data/audit_photos_update/audit-1/evidence.jpg"
                    ),
                    photo.resolve(),
                )
                with self.assertRaisesRegex(ValueError, "missing or unsafe"):
                    resolve_local_photo("data/audit_photos_update/missing.jpg")
                with self.assertRaisesRegex(ValueError, "missing or unsafe"):
                    resolve_local_photo(
                        "data/audit_photos_update/../other.json"
                    )


if __name__ == "__main__":
    unittest.main()
