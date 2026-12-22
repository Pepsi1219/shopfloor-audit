const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const headers = fs.readFileSync(path.join(root, '_headers'), 'utf8');
const auditWriteMigration = fs.readFileSync(
  path.join(root, 'supabase', 'migrations', '20261218100000_audit_writes.sql'),
  'utf8'
);
const workflowStatusMigration = fs.readFileSync(
  path.join(root, 'supabase', 'migrations', '20261218090000_public_audit_workflow_status.sql'),
  'utf8'
);
const publicDraftScopeMigration = fs.readFileSync(
  path.join(root, 'supabase', 'migrations', '20261217160000_public_draft_scope_and_roster.sql'),
  'utf8'
);
const phase2Migration = fs.readFileSync(
  path.join(root, 'supabase', 'migrations', '20261218120000_phase2_report_snapshot.sql'),
  'utf8'
);
const compactReportSnapshotMigration = fs.readFileSync(
  path.join(root, 'supabase', 'migrations', '20261218150000_compact_report_snapshot_scores.sql'),
  'utf8'
);
const employeeLoginMigration = fs.readFileSync(
  path.join(root, 'supabase', 'migrations', '20261218140000_auditor_employee_login.sql'),
  'utf8'
);
const phase2SqlTest = fs.readFileSync(
  path.join(root, 'supabase', 'tests', 'phase2_report_snapshot.sql'),
  'utf8'
);

test('Cloudflare revalidates the app shell and bundles while not caching JSON data', () => {
  assert.match(headers, /^\/\*\r?\n\s+X-Frame-Options: DENY/m);
  assert.match(headers, /^\s+X-Content-Type-Options: nosniff/m);
  assert.match(headers, /^\s+Referrer-Policy: strict-origin-when-cross-origin/m);
  assert.match(headers, /^\s+Permissions-Policy: camera=\(\), microphone=\(\), geolocation=\(\)/m);
  assert.match(headers, /^\/\r?\n\s+Cache-Control: no-cache/m);
  assert.match(headers, /^\/index\.html\r?\n\s+Cache-Control: no-cache/m);
  assert.match(headers, /^\/\*\.js\r?\n\s+Cache-Control: no-cache/m);
  assert.match(headers, /^\/\*\.css\r?\n\s+Cache-Control: no-cache/m);
  assert.match(headers, /^\/data\/\*\.json\r?\n\s+Cache-Control: no-store/m);
});

test('Admin access uses Supabase Auth and never trusts a client-side prototype credential', () => {
  assert.match(app, /window\.NiseSupabase\.signInAdmin/);
  assert.match(app, /window\.NiseSupabase\.getCurrentAdmin/);
  assert.match(app, /role\?\.role\s*===\s*['\"]admin['\"]/);
  assert.doesNotMatch(app, /prototype-admin|['\"]1234['\"]/);
  assert.match(html, /id=['\"]admin-btn['\"]/);
});

test('Auditor assessments require Supabase Auth and enable server-side saving only for a signed-in Auditor', () => {
  assert.match(html, /supabase-config\.js/);
  assert.match(html, /supabase-client\.js/);
  assert.match(app, /window\.NiseSupabase\.signInAuditor/);
  assert.match(app, /window\.NiseSupabase\.getCurrentAuditor/);
  assert.match(app, /saveButton\.disabled = !AUDITOR_SESSION/);
  assert.match(app, /window\.NiseSupabase\.saveAudit\(writePayload\)/);
  assert.doesNotMatch(html, /value=['\"]__other['\"]/);
  assert.doesNotMatch(html, /id=['\"]f-auditor['\"][^>]*type=['\"]text['\"]/);
});

test('Assessment route shows the save bar and other routes hide it', () => {
  assert.match(app, /\$\('#bar'\)\.hidden = p !== 'assess';/);
});

test('Line registry preserves Supabase UUIDs and save label is not derived from disabled state', () => {
  assert.match(app, /id:String\(o\.id \|\| name \|\| line\)/);
  assert.match(app, /if \(!saveButton\.dataset\.savingPhotoCount\) saveButton\.textContent = I18N\.t\('assessment\.ui\.save'\)/);
  assert.match(app, /saveButton\.textContent = photoCount[\s\S]*?I18N\.t\('assessment\.ui\.save'\)/);
});

test('Action Plan loads findings only for its selected date', () => {
  assert.match(app, /call\('getFindings',\s*date\)/);
});

test('Summary strengths handle topics without passing criteria', () => {
  assert.match(app, /bestItem:bestItem == null \? null : Number\(bestItem\)/);
});

test('report loading uses the clean text loader without the connection-status probe', () => {
  assert.doesNotMatch(html, /app-boot-loader/);
  assert.doesNotMatch(app, /reportLoadingMarkup|REPORT_LOADER_MASCOT/);
  assert.doesNotMatch(html, /supabase-status/);
  assert.doesNotMatch(app, /checkConnection\(/);
  assert.match(app, /nise:report-snapshot-updated/);
  assert.match(app, /nise:report-refresh-failed/);
});

test('Action Plan reads only its selected date and Summary requests the compact snapshot', () => {
  assert.match(app, /Promise\.all\(\[audits\(date,\s*date\),\s*call\('getActions',\s*date\),\s*call\('getFindings',\s*date\)\]\)/);
  assert.match(app, /const queryFrom = prev \? prev\.from : p\.from/);
  assert.match(app, /const queryFrom = SHOW_ALL_AUDIT_LINES \? fullTrendFrom : prev \? prev\.from : p\.from/);
  assert.match(app, /audits\(queryFrom,\s*p\.to,\s*summaryOptions\)/);
  assert.match(compactReportSnapshotMigration, /'notes',\s*coalesce\(/);
  assert.match(compactReportSnapshotMigration, /'actions',\s*case\s+when p_summary then '\[\]'::jsonb/s);
  assert.match(compactReportSnapshotMigration, /'attachments',\s*case\s+when p_summary then '\[\]'::jsonb/s);
});

test('Home, Summary, and Executive week pickers cannot select a future week', () => {
  assert.match(app, /const isWeekPickerBounded = prefix => prefix === 'home' \|\| prefix === 'w' \|\| prefix === 'ex'/);
  assert.match(app, /el\('next'\)\.disabled = bounded && monday\(state\.selectedDate \|\| today\) >= latestWeek/);
  assert.match(app, /menuNext\.disabled = bounded && draftFrom >= latestWeek/);
  assert.match(app, /bounded && date > today\?' disabled':''/);
  assert.match(app, /if \(bounded && monday\(candidate\) > monday\(today\)\) return/);
  assert.match(app, /for \(let i=0;i<18;i\+\+\)/);
  assert.match(app, /d\.setMonth\(mo-1\)/);
});

test('Auditor list renders the Employee ID from its roster model', () => {
  assert.match(app, /MT\('auditors\.employeeId'\)/);
  assert.match(app, /employeeId:String\(x\.employeeId\s*\?\?\s*x\['employee id'\]/);
  assert.match(app, /esc\(model\.employeeId\)/);
});

test('Audit writes normalize auditor G1-G4 BU codes before matching NYG lines', () => {
  for (const [auditorBu, lineBu] of [
    ['G1', 'NYG1'],
    ['G2', 'NYG2'],
    ['G3', 'NYG3'],
    ['G4', 'NYG4']
  ]) {
    assert.match(
      auditWriteMigration,
      new RegExp(`when '${auditorBu}' then '${lineBu}'`, 'i')
    );
  }
  assert.match(auditWriteMigration, /upper\(btrim\(v_line_bu\)\)\s*<>\s*\(\s*case/i);
});

test('public report status access is granted separately without exposing Draft rows', () => {
  assert.match(
    workflowStatusMigration,
    /grant\s+select\s*\(\s*workflow_status\s*\)\s+on\s+table\s+public\.audits\s+to\s+anon,\s*authenticated/i
  );
  assert.match(
    publicDraftScopeMigration,
    /create policy audits_public_read[\s\S]*?using\s*\(workflow_status\s*<>\s*'draft'\)/i
  );
  assert.doesNotMatch(
    workflowStatusMigration,
    /grant\s+select\s+on\s+public\.audits\s+to\s+anon/i
  );
});

test('Phase 2 migration uses transaction-level version bumps and attachment visibility transitions', () => {
  assert.match(phase2Migration, /end if;/);
  assert.match(phase2Migration, /should_bump := old\.workflow_status <> 'draft'[\s\S]*?or new\.workflow_status <> 'draft';\s*end if;/);
  assert.match(phase2Migration, /last_txid is distinct from pg_catalog\.txid_current\(\)/);
  assert.match(phase2Migration, /coalesce\(old\.deletion_status, 'active'\)/);
  assert.match(phase2Migration, /coalesce\(new\.deletion_status, 'active'\)/);
  assert.match(phase2Migration, /drop trigger if exists data_version_audit_scores_trigger/);
  assert.match(phase2Migration, /create trigger data_version_audit_scores_trigger/);
  assert.match(phase2Migration, /\r?\n        \)\);\r?\n    end;/);
});

test('Phase 2 separates public and role startup bundles and filters criteria', () => {
  assert.match(phase2Migration, /create or replace function public\.get_public_startup_bundle/);
  assert.match(phase2Migration, /create or replace function public\.get_role_startup_bundle/);
  assert.match(phase2Migration, /alter table public\.data_version enable row level security/);
  assert.match(phase2Migration, /create policy data_version_read/);
  assert.match(phase2Migration, /where criteria\.assessment_version_id = \([\s\S]*?order by latest\.published_at desc[\s\S]*?limit 1/);
  assert.match(phase2Migration, /where criteria\.assessment_version_id in \([\s\S]*?select distinct audit\.assessment_version_id[\s\S]*?from report_audits/);
  assert.match(phase2Migration, /grant execute on function public\.get_role_startup_bundle\(\) to authenticated/);
  assert.doesNotMatch(phase2Migration, /grant execute on function public\.get_role_startup_bundle\(\) to anon/);
});

test('compact report snapshots return ordered score vectors without changing RPC permissions', () => {
  assert.match(compactReportSnapshotMigration, /jsonb_agg\(\s*score\.score\s*order by criterion\.topic_no, criterion\.sub_no\s*\)/);
  assert.match(compactReportSnapshotMigration, /'scores', '\[\]'::jsonb/);
  assert.match(compactReportSnapshotMigration, /security invoker/);
  assert.match(compactReportSnapshotMigration, /grant execute on function public\.get_report_snapshot\(date, date, boolean\) to anon, authenticated/);
});

test('Phase 2 SQL test uses unique UUIDs and identifiers', () => {
  assert.match(phase2SqlTest, /aaaaaa12-0000-4000-8000-000000000001/);
  assert.match(phase2SqlTest, /aaaaaa12-phase2-old-v1/);
  assert.doesNotMatch(phase2SqlTest, /60000000-0000-4000-8000/);
  assert.doesNotMatch(phase2SqlTest, /70000000-0000-4000-8000/);
  assert.doesNotMatch(phase2SqlTest, /80000000-0000-4000-8000/);
});

test('RPC report reader is enabled in the app config and passed to the reader', () => {
  assert.match(
    fs.readFileSync(path.join(root, 'supabase-config.js'), 'utf8'),
    /useRpc:\s*true/
  );
  assert.match(
    fs.readFileSync(path.join(root, 'supabase-client.js'), 'utf8'),
    /useRpc:\s*root\.NISE_SUPABASE_CONFIG\?\.useRpc\s*===\s*true/
  );
});

test('Auditor login uses Employee ID only and derives the email in a backend RPC', () => {
  assert.match(app, /auditorAuth\.employeeId/);
  assert.match(app, /signInAuditorByEmployeeId/);
  assert.doesNotMatch(app, /auditor-email/);
  assert.match(employeeLoginMigration, /get_auditor_login_email/);
  assert.match(employeeLoginMigration, /regexp_replace\(btrim\(v_name\), '\\s\+', '\.', 'g'\)/);
  assert.match(employeeLoginMigration, /grant execute on function public\.get_auditor_login_email\(text\)/);
});
