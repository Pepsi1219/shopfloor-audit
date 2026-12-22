# Cloudflare Pages and public-repository release checklist

The app is a static HTML/CSS/JavaScript site. `npm run build` creates an
allowlisted deployment in `dist/`; it includes the app shell, runtime scripts,
locale files, and Cloudflare headers. It intentionally excludes all local data
files and images, SQL seeds/migrations, tests, documentation, and Python tools.

## Current release state

As of 2026-12-22, the owner confirmed the Pages settings, pushed the current
changes, and completed a Cloudflare deployment. The owner tested the deployed
domain: report data loads, Admin and Auditor sign-in work, and a submitted
Audit was saved to Supabase. These are owner-reported production smoke-test
results; this workspace did not independently access the Cloudflare dashboard
or production database.

The deployment does not apply Supabase migrations. Successful sign-in and
Audit save verify the tested paths, not every migration, role, Storage photo,
mobile layout, or backup/restore scenario.

The local checks currently pass:

```powershell
npm test
python -m unittest discover -s tests
npm run build
```

Latest results: 113 Node tests, 23 Python tests, and the allowlisted static
build completed successfully. Re-run them after any further changes.

## Pages project settings

Set the existing Cloudflare Pages Git project to:

| Setting | Value |
|---|---|
| Root directory | `/` |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node.js version | `22` (read from `.nvmrc`) |

No build-time secrets are required. `supabase-config.js` contains only the
browser-safe Supabase publishable key; never put a `service_role` key in the
Pages variables, frontend, or build output.

Cloudflare Pages project settings live in the Cloudflare dashboard and are not
stored in this repository. The owner confirmed the existing project's settings
match the table above on 2026-12-22.

## Public GitHub data boundary

The `/data/` directory and `/supabase/seeds/` are local-only and ignored because
they contain operational audit data, roster identifiers, evidence, or
one-off imports. The Cloudflare allowlist also excludes them from `dist/`.
Do not force-add them. Keep source workbooks, evidence photos, credentials, and
production exports out of a public repository. `.gitignore` does not remove
files already tracked by Git; verify that no such paths remain in the index
before pushing. Removing files from the latest commit also does not erase them
from earlier public Git history.

The locale scripts are part of the public Cloudflare artifact. They currently
contain assessment criterion translations. Therefore criterion text is
downloadable even when the Viewer UI hides the assessment screen; do not treat
that UI restriction as confidentiality. The owner accepted public availability
of criterion text on 2026-12-21; do not claim that criteria are hidden from
public viewers.

**Git history warning:** operational JSON, roster identifiers, audit evidence,
and SQL import snapshots were tracked in commits that have already been pushed
to the public repository. This work removes them only from the current index;
the owner chose not to rewrite history. Anyone can still retrieve historical
versions through GitHub until the repository is made private or its history is
rewritten. Do not assume the current `.gitignore` fixes prior exposure.

## Release status and follow-up checks

The owner reports that pushing and deployment completed successfully and
verified the deployed domain for report reads, Admin/Auditor sign-in, and Audit
submission to Supabase. Remaining checks not covered by that report: verify
the 217 supplemental photo objects and their attachment status, test mobile
layouts, and review operational monitoring/backup.

The public Git history exposure is separate from deployment. The owner chose
not to rewrite history; old data snapshots may remain retrievable from earlier
public commits.
