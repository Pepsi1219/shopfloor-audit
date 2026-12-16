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
| `getFindings` | optional `date` | Finding rows, filtered by exact business date when supplied |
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
- The current `g1.json` snapshot contains 366 records, including 346 Self
  records; the Self records currently have no missing `date`/`ts` values and no
  mismatch between `date` and the date portion of `ts`. Recheck before import.

## Calculation and version requirements

The static scoring baseline is `TOPIC_RULE = 'ratio'`: null criteria are
excluded from a topic denominator, an all-null topic returns null, and the
existing report aggregate treats that topic result as zero while retaining its
maximum points. See [score-calculation.md](./score-calculation.md).

Every audit in the future backend must reference an immutable
`assessment_version` and its criteria/calculation snapshot. The current static
reader serves the active assessment and does not provide historical version
snapshots; this contract does not claim that migration feature is implemented.

## Access and writes

This adapter is a frontend boundary, not an authorization mechanism. Static
JSON and browser code cannot enforce Viewer field restrictions. The retained
Admin prototype is for development UI only and its client-side password/state
is not authentication or an authorization signal. The future
backend must enforce public Viewer data scope and Auditor/Admin permissions
server-side with authenticated identity, RLS, validation, and audit history.
No write operation is exposed here. Production data import, backend writes,
storage migration, and deployment remain separate approval gates.
