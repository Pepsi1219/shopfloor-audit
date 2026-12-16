# Static Read Contract v1

Updated: 2026-12-16

The current frontend reads through `createReadOnlyAdapter()` in `data-reader.js`.
The adapter exposes only the read operations below, rejects unknown/write
operations, and propagates errors from the underlying reader. The Supabase
implementation is not part of this change; it must implement this contract or
introduce an explicitly versioned contract.

## Operations

| Operation | Request | Response |
|---|---|---|
| `getConfig` | none | `{ lines, auditors, bus, ext, latestDate }`; line and auditor records are normalized from the JSON masters |
| `getAudits` | optional `from`, `to` | Self audit records whose `date` falls inclusively in the requested range; null bounds are unbounded |
| `getKPI` | optional `from`, `to` | Rows `{ date, line, ts, eff, h1, ms, hc }` derived from matching audits |
| `getAssessment` | none | Assessment criteria rows in stable topic/item order |
| `getFindings` | optional `date` | Legacy Static reader returns sidecar rows filtered by exact business date; the future backend should return a derived issue view, not import `audit-findings.json` as a separate entity |
| `getActions` | required `date` | Flattened action rows for that date, latest source record per `date + line + topic` |

Invalid filters, malformed source records, missing manifest files, and failed
reads are errors; callers must not treat them as successful empty responses.
Dates use the date-only format `YYYY-MM-DD`; range bounds are inclusive and
ordering is lexical on that normalized format.

## Date, timestamp, and latest-record rules

- `date` is the Auditor-selected business date. In the future schema use one
  `assessment_date` column of SQL `date`; never convert it to an instant or
  derive it from a timestamp.
- Legacy `ts` is the Google source timestamp used by the current UI to select a
  latest record within a business-date group. Its current string format has no
  timezone offset. Preserve the source value for migration traceability and do
  not invent a timezone or convert it to UTC. The current comparison uses
  `record.ts > previous.ts`, so the timestamp format must remain consistently
  sortable or be reconciled explicitly during migration.
- New records should use a backend-generated `created_at` (`timestamptz`) for
  system creation time. It is not a second assessment date.
- The current `g1.json` snapshot contains 379 records: 359 Self and 20 Master,
  with unique IDs. Among the Self records, none currently have missing `date`/`ts`
  values or a mismatch between `date` and the date portion of `ts`. Recheck
  before import.

## Calculation and version requirements

The static scoring baseline is `TOPIC_RULE = 'ratio'`: null criteria are
excluded from a topic denominator, an all-null topic returns null, and the
existing report aggregate treats that topic result as zero while retaining its
maximum points. See [score-calculation.md](./score-calculation.md).

Every audit in the future backend must reference an immutable
`assessment_version` and its criteria/calculation snapshot. The current static
reader serves the active assessment and does not provide historical version
snapshots; this contract does not claim that migration feature is implemented.

## Source updates during migration

Until cutover, the JSON files listed in the latest manifest remain the source
of truth and may continue to change. Do not continuously sync production data
while implementation is in progress. Each dry-run must identify its exact
source snapshot using SHA-256 checksums and report added, changed, unchanged,
and missing source IDs. Use `(source_system, source_id)` as the idempotency key:
unchanged records are no-ops, changed records are reported and revisioned before
apply, and missing records are never deleted automatically.

The recommended cutover is a short source freeze followed by one complete,
checksummed snapshot, dry-run, reconciliation, and approved import. If source
data changes during the freeze, regenerate the snapshot and repeat validation.
After cutover, the backend becomes authoritative and the JSON source must no
longer be edited in parallel.

## Derived issue/finding display

Per the owner decision on 2026-12-16, `data/audit-findings.json` is not a
migration source and must not be imported or reconciled as a separate table.
The current Static UI still reads this legacy sidecar until its data source is
switched. In the backend, derive failed-criterion issue rows from audit score
values of `0`, criteria in the referenced assessment version, and
topic-level `audit.notes`. Keep Action Plan and attachments associated with
the audit/topic/action rather than a sidecar `findingId`.

## Access and writes

This adapter is a frontend boundary, not an authorization mechanism. Static
JSON and browser code cannot enforce Viewer field restrictions. The retained
Admin prototype is for development UI only and its client-side password/state
is not authentication or an authorization signal. The future
backend must enforce public Viewer data scope and Auditor/Admin permissions
server-side with authenticated identity, RLS, validation, and audit history.
No write operation is exposed here. Production data import, backend writes,
storage migration, and deployment remain separate approval gates.
