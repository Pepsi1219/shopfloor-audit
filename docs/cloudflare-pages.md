# Cloudflare Pages and public-repository release checklist

The app is a static HTML/CSS/JavaScript site. `npm run build` creates an
allowlisted deployment in `dist/`; it includes the app shell, runtime scripts,
locale files, and Cloudflare headers. It intentionally excludes all local data
files and images, SQL seeds/migrations, tests, documentation, and Python tools.

## Current release state

As of 2026-12-22, the owner has checked the actual Cloudflare Pages settings and
confirmed they are correct. The owner reports that the existing deployment
predates the Supabase backend integration; the current worktree has not been
pushed or verified as a new deployment on Cloudflare. A successful local build
only validates the static artifact; it does not deploy the site, apply
Supabase migrations, or verify production Auth/RLS/Storage behavior.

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

## Release sequence

1. Confirm the GitHub repository and Cloudflare Pages project are the intended
   public deployment targets, and review `git status` for accidental local data.
2. Run the tests and build commands above. Inspect `dist/`; it should contain
   only the allowlisted runtime files.
3. Check the existing Pages project settings and production Supabase
   configuration. Cloudflare deployment does not run SQL migrations.
4. Resolve the public Git history exposure separately. Push only after the
   intended repository visibility and data-retention decision are accepted.
   Wait for the Pages build/deployment to succeed, then smoke-test Viewer
   reports, authenticated Auditor assessment save, photos, and mobile layouts
   against the intended environment.
