# NiSE Assessment Project

## Project summary

NiSE Assessment is a static, single-page shop-floor audit application for Naryang Integrated Shopfloor Excellence. It is a Vanilla JavaScript frontend hosted by Cloudflare Pages and uses Supabase for Auth, Postgres data, RPCs, and private audit evidence storage.

The browser is the runtime source of truth for UI behavior. Supabase is the runtime data source. Local JSON, workbooks, photos, and one-off import SQL are operational inputs only and must not be committed or exposed in the static build.

## Runtime architecture

- `index.html` owns the application shell and script load order.
- `app.js` owns routing, page rendering, UI state, and Supabase service calls.
- `domain-rules.js` owns score and KPI calculation rules.
- `data-reader.js` owns the static read-only adapter contract and legacy data validation helpers.
- `supabase-client.js` owns the Supabase client, Auth, role checks, and audit write workflow.
- `supabase-data-reader.js` owns report queries, RPC snapshots, REST fallback, and cache behavior.
- `i18n.js` and `locales/*.js` own localization for Thai, English, Vietnamese, and Lao.
- `scripts/build-static-site.js` creates the allowlisted Cloudflare Pages output in `dist/`.

Runtime report data must come from Supabase. Do not add a static JSON report reader to production pages.

## Data and security boundaries

- `data/` is ignored and may contain production or operational source data. Never commit it.
- `supabase/seeds/` is ignored and may contain one-off import SQL. Never commit it.
- `supabase/migrations/` and `supabase/tests/` are reviewed source code and are safe to commit.
- `supabase-config.js` may contain the browser-visible publishable key only.
- Never put a Supabase `service_role` key, database password, access token, or other secret in browser code or Git.
- Audit writes must use the existing authenticated Supabase RPC workflow and server-side RLS.
- Do not weaken RLS or bypass Auth to make a UI path work.

## Current project structure

```text
.
├── app.js                         # SPA routing and UI
├── index.html                     # application shell
├── styles.css                     # application styling
├── domain-rules.js                # score and KPI rules
├── data-reader.js                 # read adapter contract
├── supabase-client.js             # Auth and write service
├── supabase-data-reader.js        # report reader and cache
├── i18n.js                        # localization engine
├── locales/                       # th, en, vi, lo catalogs
├── scripts/build-static-site.js   # allowlisted static build
├── supabase/
│   ├── migrations/                # reviewed database changes
│   ├── tests/                     # SQL smoke/regression tests
│   └── seeds/                     # ignored local-only imports
├── tests/                         # Node and Python tests
└── docs/                          # current contracts and operations
```

## Commands

```powershell
npm test
npm run build
python -m unittest discover -s tests
```

- `npm test` runs the Node test suite.
- `npm run build` creates `dist/` using the static-file allowlist.
- `python -m unittest discover -s tests` runs the Python utility tests.
- Run the smallest relevant test set while iterating, then run the full suite before finishing.

## Change rules

- Read the relevant code and data contract before editing.
- Make surgical changes that preserve existing behavior and calculation rules.
- Keep score, date, locale, Auth, RLS, and data-reader behavior backward compatible unless the request explicitly changes it.
- Use existing helpers and naming patterns. Do not add dependencies for a small local problem.
- Escape dynamic text and attributes in HTML templates.
- Add focused regression tests for behavior changes.
- Validate with targeted tests, full tests when appropriate, `git diff --check`, and the static build.
- Do not revert unrelated dirty work.
- Do not delete local ignored operational data or secrets unless the user explicitly requests it.

## Operational import tools

The current audit update workflow uses:

- `seed_audit_update.py` to generate the incremental audit seed SQL.
- `download_audit_photos.py` to stage audit evidence.
- `prepare_audit_update_upload.py` to create upload-ready folders.
- `upload_audit_update_photos.py` to upload and activate evidence metadata.
- `migration_dry_run.py` and `migration_sql_export.py` for migration validation/export.

These tools are local operational utilities. Generated SQL, source workbooks, source JSON, and staged photos remain ignored.

## Documentation map

- `docs/data-contract.md`: report and Supabase data contract.
- `docs/audit-data-import.md`: audit update/photo import workflow.
- `docs/cloudflare-pages.md`: deployment and static build behavior.
- `docs/web-app-flow.md`: browser-to-Supabase runtime flow.
- `docs/score-calculation.md`: scoring contract.
- `docs/kpi-calculation.md`: KPI card calculations.
- `plan.md`: current project status and migration notes.
