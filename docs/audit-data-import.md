# Audit data and photo import

## Required layout

Keep each audit's source photos in its own local folder:

```text
data/
  audit-update.json
  audit_photos_update/
    <source-audit-id>/
      <photo-file>
    manifest.json
  audit_photos_update_webp_staging/
    <source-audit-id>/
      topic-<topic-number>-photo-<photo-index>.webp
```

`audit-update.json` is the source of truth for the relationship between an
audit, topic, and photo. Its `id` is the source audit ID; `photos` keys are
topic numbers and each array position is the photo index. Local photo paths
must remain inside that audit's folder. Do not flatten photos from multiple
audits into one directory.

The download tool supports this layout with `--group-by-audit`. Keep the
manifest beside the photo folders; it records each original file's source,
checksum, and relative path.

For a new workbook-derived batch whose photo entries still contain Google
Drive links, download and update the batch JSON with:

```powershell
python download_audit_photos.py --input data/audit-update.json --output-dir data/audit_photos_update --group-by-audit --update-json data/audit-update.json
```

Run this before generating the seed SQL. Do not run it again after the JSON
photo entries have already been replaced with local paths.

For a timestamped workbook update, use the dedicated converter instead:

```powershell
python convert_audit_update_workbook.py --timestamp 22122026_150519
```

It reads `Audit - update.xlsx`, filters blank audit rows, validates 73 binary
scores, creates `data/audit-update22122026_150519.json`, downloads and groups
photos by source audit ID under `data/audit_photos_update22122026_150519`,
then creates `data/audit_photos_update_webp_staging22122026_150519`.
The staging folder has one source-audit folder per audit and WebP files directly
inside it, named `topic-<topic>-photo-<index>.webp`; it does not contain topic
subfolders. Keep the source-photo folder and manifest for checksum
reconciliation.

## Supabase Storage mapping

The source audit ID is not the UUID generated for `public.audits.id`. Photo
records are linked using the stable source key
`audit-update:<source-audit-id>:photo:<topic>:<index>`. Use that key to resolve
the database-generated audit and attachment UUIDs; never infer or fabricate
them from the source JSON.

The established Storage object path is:

```text
audit-evidence/<audit UUID>/<attachment UUID>.webp
```

For manual folder upload, first export `source_id`, `audit_id`,
`attachment_id`, `source_key`, and `object_path` from
`public.audits` joined to `public.audit_attachments`. Use that mapping to build
one local folder per `audit_id`, with each converted image named
`<attachment_id>.webp`. The local source-ID folders are staging only; they
must not be uploaded as final Storage paths.

After saving the SQL result as
`data/audit_photos_update_storage_mapping.csv`, build the upload-ready folder
with:

```powershell
python prepare_audit_update_upload.py
```

The script verifies the UUID path, source key, WebP checksum, and byte size,
then creates `data/audit_photos_update_upload/<audit UUID>/<attachment UUID>.webp`.
It refuses to overwrite an existing output folder. Upload only this output
folder; it contains no topic subfolders or manifest file.

Convert images to WebP using the application constraints (maximum dimension
1,280 px, quality 82, and at most 5 MiB per file). Record the resulting MIME
type, dimensions, and byte size in attachment metadata. Leave records pending
until the object exists at the exact `object_path`; activate them only after
verifying every uploaded object against its attachment row.

After uploading the folder through Supabase Storage UI, run the generated
post-upload SQL for that batch. It verifies all expected objects and byte sizes
before changing pending attachment metadata to active; do not activate rows
manually before the verification succeeds.

## Safe incremental import

- Validate IDs, dates, scores, source links, photo counts, file checksums, and
  manifest status before generating a batch.
- Generate an append-only SQL seed with a distinct `source_system` and stable
  `source_id` for each record. Do not rerun cleanup statements for old test
  audits on production.
- Apply the SQL seed once, then resolve generated UUIDs by `source_key`.
- Keep original photos and the per-audit WebP staging package until Storage
  paths, MIME types, byte sizes, and active metadata have been reconciled.
- For a repeated batch, check existing source keys and attachment rows before
  inserting or changing anything; do not overwrite existing Storage objects.
