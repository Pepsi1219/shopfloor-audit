const assert = require('node:assert/strict');
const test = require('node:test');
const { createDataReader } = require('../supabase-data-reader.js');

const audits = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    source_id: 'SELF-1',
    assessment_version_id: 'v1',
    assessment_date: '2026-12-10',
    source_timestamp: '2026-12-10T01:00:00Z',
    audit_type: 'Self',
    line_snapshot: 'NYG1 Line 01',
    auditor_snapshot: 'Primary Auditor',
    leader_snapshot: 'Leader',
    manager_snapshot: '',
    style: '',
    external_source: '',
    kpi_values: {effA: 90, h1: 95}
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    source_id: 'MASTER-1',
    assessment_version_id: 'v1',
    assessment_date: '2026-12-10',
    source_timestamp: '2026-12-10T02:00:00Z',
    audit_type: 'Master',
    line_snapshot: 'NYG1 Line 01',
    leader_snapshot: '',
    manager_snapshot: '',
    style: '',
    external_source: '',
    kpi_values: {}
  }
];

const criteria = [
  {assessment_version_id: 'v1', published_at: '2026-12-10T00:00:00Z', item_id: '1.1', section_code: '6S', topic_no: 1, sub_no: 1, topic_points: 2, sub_count: 2, sub_points: 1},
  {assessment_version_id: 'v1', published_at: '2026-12-10T00:00:00Z', item_id: '1.2', section_code: '6S', topic_no: 1, sub_no: 2, topic_points: 2, sub_count: 2, sub_points: 1},
  {assessment_version_id: 'v1', published_at: '2026-12-10T00:00:00Z', item_id: '2.1', section_code: '6S', topic_no: 2, sub_no: 1, topic_points: 2, sub_count: 1, sub_points: 2}
];

function createClient({
  restricted = false,
  viewer = false,
  pageSize = 2,
  includeDraft = false,
  rpcMode = false,
  rpcNotesAsStrings = false,
  authenticated = true,
  rpcError = null,
  dataVersion = 1
} = {}) {
  const rows = {
    audits: includeDraft ? [
      ...audits,
      {...audits[0], id: '00000000-0000-4000-8000-000000000003', source_id: 'DRAFT-1', assessment_date: '2026-12-11', workflow_status: 'draft'}
    ] : audits,
    audit_scores: [
      {audit_id: audits[0].id, assessment_version_id: 'v1', item_id: '1.1', score: 1},
      {audit_id: audits[0].id, assessment_version_id: 'v1', item_id: '1.2', score: 0},
      {audit_id: audits[0].id, assessment_version_id: 'v1', item_id: '2.1', score: 0},
      {audit_id: audits[1].id, assessment_version_id: 'v1', item_id: '1.1', score: 0}
    ],
    audit_topic_notes: [{audit_id: audits[0].id, topic_no: 1, note: 'Follow up'}],
    action_plans: [{
      id: 'action-1', audit_id: audits[0].id, topic_no: 2, owner: 'Owner', note: 'note',
      due_date: '2026-12-20', by_snapshot: 'Auditor', action_text: 'Action',
      after_references: [], source_updated_at: '', status: 'Open'
    }],
    audit_attachments: [{
      audit_id: audits[0].id, topic_no: 1, action_plan_id: null,
      source_reference: 'old-photo.jpg', bucket_name: null, object_path: null, mime_type: 'image/jpeg'
    }, {
      audit_id: audits[0].id, topic_no: 2, action_plan_id: null,
      source_reference: 'legacy-photo.jpg', bucket_name: 'audit-evidence',
      object_path: audits[0].id + '/attachment-1.webp', mime_type: 'image/webp'
    }, ...(includeDraft ? [{
      audit_id: '00000000-0000-4000-8000-000000000003', topic_no: 1, action_plan_id: null,
      source_reference: 'pending-photo.jpg', bucket_name: 'audit-evidence',
      object_path: '00000000-0000-4000-8000-000000000003/pending.webp',
      mime_type: 'image/webp', deletion_status: 'pending'
    }] : [])],
    public_assessment_structure: criteria,
    public_report_line_scope: [{line_snapshot: 'NYG1 Line 01', is_kpi: true}],
    public_assessment_line_choices: [{bu: 'NYG2', name: 'Line 52', leader: 'Leader 52'}],
    lines: [{id: 'line-1', bu: 'NYG1', name: 'Line 01', leader: 'Leader', h1: 95, active: true}],
    auditors: [{id: 'auditor-1', bu: 'G1', name: 'Name', position: 'QA', employee_id: 'E1', active: true}]
  };
  const calls = [];
  const signedUrlCalls = [];
  const rpcCalls = [];
  const client = {
    calls,
    signedUrlCalls,
    rpcCalls,
    client: {
      from(table) {
        let selected = [];
        let range = [0, pageSize - 1];
        const filters = [];
        const query = {
          select(columns) {
            calls.push(['select', table, columns]);
            selected = viewer && table === 'lines' ? [] : rows[table] || [];
            if (viewer && table === 'public_report_line_scope') {
              selected = [{line_snapshot: 'NYG1 Line 01', is_kpi: false}];
            }
            if (viewer && table === 'public_assessment_line_choices') {
              selected = rows.public_assessment_line_choices;
            }
            return this;
          },
          gte(column, value) {
            calls.push(['gte', table, column, value]);
            filters.push(row => row[column] >= value);
            return this;
          },
          lte(column, value) {
            calls.push(['lte', table, column, value]);
            filters.push(row => row[column] <= value);
            return this;
          },
          neq(column, value) {
            calls.push(['neq', table, column, value]);
            filters.push(row => row[column] !== value);
            return this;
          },
          in(column, values) {
            calls.push(['in', table, column, values]);
            filters.push(row => values.includes(row[column]));
            return this;
          },
          order(column, options) {
            if (column === 'assessment_date' && options?.ascending === false) {
              selected = selected.slice().sort((a, b) =>
                String(b[column] || '').localeCompare(String(a[column] || ''))
              );
            }
            return this;
          },
          limit(value) {
            calls.push(['limit', table, value]);
            range[1] = Math.min(range[1], range[0] + value - 1);
            return this;
          },
          range(from, to) { calls.push(['range', table, from, to]); range = [from, to]; return this; },
          then(resolve, reject) {
            if (restricted && table === 'auditors') {
              return Promise.resolve({data: null, error: {message: 'permission denied'}}).then(resolve, reject);
            }
            const filtered = selected.filter(row => filters.every(filter => filter(row)));
            return Promise.resolve({
              data: filtered.slice(range[0], range[1] + 1),
              error: null
            }).then(resolve, reject);
          }
        };
        return query;
      },
      storage: {
        from(bucket) {
          return {
            async createSignedUrls(paths, expiresIn) {
              signedUrlCalls.push({bucket, paths: paths.slice(), expiresIn});
              assert.equal(bucket, 'audit-evidence');
              assert.equal(expiresIn, 3600);
              return {
                data: paths.map(path => ({
                  path,
                  signedUrl: 'https://rndljghkfqgkqbvrchys.supabase.co/storage/v1/object/sign/' + bucket + '/' + path + '?token=test'
                })),
                error: null
              };
            }
          };
        }
      }
    }
  };
  if (rpcMode) {
    client.client.auth = {
      getSession: async () => ({
        data: authenticated ? {session: {user: {id: 'user-1'}}} : {session: null},
        error: null
      })
    };
    client.client.rpc = async (name, args) => {
      rpcCalls.push([name, args]);
      const error = typeof rpcError === 'function' ? rpcError(name, args) : rpcError;
      if (error) return {data: null, error};
      if (name === 'get_data_version') return {data: dataVersion, error: null};
      if (name === 'get_public_startup_bundle') {
        return {
          data: {
            version: dataVersion,
            latest_date: '2026-12-10',
            report_line_scope: rows.public_report_line_scope,
            assessment_line_choices: rows.public_assessment_line_choices,
            criteria: rows.public_assessment_structure
          },
          error: null
        };
      }
      if (name === 'get_role_startup_bundle') {
        return {
          data: {
            lines: rows.lines,
            auditors: rows.auditors
          },
          error: null
        };
      }
      if (name === 'get_report_snapshot') {
        const from = args.p_from;
        const to = args.p_to;
        const reportAudits = rows.audits.filter(row =>
          row.workflow_status !== 'draft' &&
          (from == null || row.assessment_date >= from) &&
          (to == null || row.assessment_date <= to)
        );
        return {
          data: {
            version: dataVersion,
            from,
            to,
            summary: args.p_summary,
            audits: reportAudits.map(row => ({
              database_id: row.id,
              source_id: row.source_id,
              assessment_version_id: row.assessment_version_id,
              assessment_date: row.assessment_date,
              source_timestamp: row.source_timestamp,
              audit_type: row.audit_type,
              line_snapshot: row.line_snapshot,
              style: row.style,
              external_source: row.external_source,
              kpi_values: row.kpi_values,
              scores: rows.public_assessment_structure
                .filter(item => item.assessment_version_id === row.assessment_version_id)
                .sort((a, b) => a.topic_no - b.topic_no || a.sub_no - b.sub_no)
                .map(item => {
                  const score = rows.audit_scores.find(scoreRow =>
                    scoreRow.audit_id === row.id && scoreRow.item_id === item.item_id
                  );
                  return score ? score.score : null;
                })
            })),
            criteria: rows.public_assessment_structure,
            scores: [],
            notes: rows.audit_topic_notes.filter(row =>
              reportAudits.some(audit => audit.id === row.audit_id)
            ).map(row => rpcNotesAsStrings ? row.note : row),
            actions: args.p_summary ? [] : rows.action_plans.filter(row =>
              reportAudits.some(audit => audit.id === row.audit_id)
            ),
            attachments: args.p_summary ? [] : rows.audit_attachments.filter(row =>
              reportAudits.some(audit => audit.id === row.audit_id)
            )
          },
          error: null
        };
      }
      throw new Error('Unexpected RPC: ' + name);
    };
  }
  return client;
}

function createMemoryCacheStore() {
  const values = new Map();
  return {
    get: async key => values.get(key),
    put: async (key, value) => values.set(key, value),
    clear: async () => values.clear()
  };
}

test('reads report records and their auditor name snapshots from Supabase', async () => {
  const {client, calls} = createClient({pageSize: 2});
  const reader = createDataReader(client, {pageSize: 2});

  const [records, config] = await Promise.all([
    reader.getAudits('2026-12-10', '2026-12-10'),
    reader.getConfig()
  ]);
  assert.equal(records.length, 1);
  assert.equal(records[0].id, 'SELF-1');
  assert.equal(records[0].auditorName, 'Primary Auditor');
  const auditReads = calls.filter(([type, table]) => type === 'select' && table === 'audits');
  assert.ok(auditReads.some(([, , columns]) => columns.includes('auditor_snapshot')));
  const reportAuditColumns = auditReads.find(([, , columns]) => columns.includes('source_id'))[2];
  assert.equal(reportAuditColumns.includes('leader_snapshot'), false);
  assert.equal(reportAuditColumns.includes('manager_snapshot'), false);
  assert.deepEqual(records[0].scores, [1, 0, 0]);
  assert.deepEqual(records[0].notes, {1: 'Follow up'});
  assert.equal(records[0].acts[2].action, 'Action');
  assert.deepEqual(records[0].photos[1], ['old-photo.jpg']);
  assert.equal(records[0].photos[2][0], 'storage://audit-evidence/' + audits[0].id + '/attachment-1.webp');
  assert.deepEqual(config.reportLines, [{name: 'NYG1 Line 01', bu: 'NYG1', line: 'Line 01', active: true}]);
  assert.deepEqual(config.auditors, [{id: 'auditor-1', bu: 'G1', bus: ['G1'], name: 'Name', position: 'QA', employeeId: 'E1'}]);
  assert.equal(config.latestDate, '2026-12-10');
  assert.ok(calls.some(([type, table]) => type === 'select' && table === 'audit_scores'));
});

test('exposes only active assessment choices and report lines to Viewer', async () => {
  const {client, calls} = createClient({viewer: true});
  const config = await createDataReader(client).getConfig();

  const line52 = config.lines.find(line => line.name === 'NYG2 Line 52');
  assert.deepEqual(
    {bu: line52.bu, line: line52.line, leader: line52.leader, h1: line52.h1, active: line52.active},
    {bu: 'NYG2', line: 'Line 52', leader: 'Leader 52', h1: '', active: true}
  );
  assert.equal(config.reportLines.some(line => line.name === 'NYG2 Line 52'), false);
  assert.equal(config.reportLines[0].active, false);
  assert.ok(calls.some(([type, table, columns]) =>
    type === 'select' && table === 'public_report_line_scope' && columns === 'line_snapshot,is_kpi'
  ));
  assert.ok(calls.some(([type, table, columns]) =>
    type === 'select' && table === 'public_assessment_line_choices' && columns === 'bu,name,leader'
  ));
});

test('preserves the legacy report line list when using the report scope view', async () => {
  const {client} = createClient({includeDraft: true});
  const reader = createDataReader(client);
  const config = await reader.getConfig();
  const legacyReportLines = [...new Set(
    [...audits, {
      ...audits[0],
      id: '00000000-0000-4000-8000-000000000003',
      source_id: 'DRAFT-1',
      workflow_status: 'draft'
    }]
      .filter(row => row.audit_type === 'Self' && row.workflow_status !== 'draft')
      .map(row => row.line_snapshot)
  )].map(name => {
    const match = name.match(/^([A-Z0-9]+)\s+(.+)$/i);
    return {
      name,
      bu: match ? match[1].toUpperCase() : '',
      line: match ? match[2] : name
    };
  });
  const optimizedReportLines = config.reportLines.map(({name, bu, line}) => ({name, bu, line}));

  assert.deepEqual(optimizedReportLines, legacyReportLines);
});

test('loads config and assessment criteria without reading audit details or signing photo URLs', async () => {
  const {client, calls, signedUrlCalls} = createClient();
  const reader = createDataReader(client);

  const [config, assessment] = await Promise.all([reader.getConfig(), reader.getAssessment()]);

  assert.ok(config.lines.length);
  assert.ok(assessment.length);
  const selectedTables = calls
    .filter(([type]) => type === 'select')
    .map(([, table]) => table);
  assert.ok(selectedTables.includes('audits'));
  assert.ok(selectedTables.includes('public_assessment_structure'));
  assert.equal(selectedTables.some(table =>
    ['audit_scores', 'audit_topic_notes', 'action_plans', 'audit_attachments'].includes(table)
  ), false);
  assert.ok(calls.some(([type, table, limit]) => type === 'limit' && table === 'audits' && limit === 1));
  assert.equal(calls.some(([type, table]) => type === 'range' && table === 'audits'), false);
  assert.deepEqual(signedUrlCalls, []);
  const initialCallCount = calls.length;
  await Promise.all([reader.getConfig(), reader.getAssessment()]);
  assert.equal(calls.length, initialCallCount);
});

test('loads summary audits with notes but without actions or attachments', async () => {
  const {client, calls} = createClient();
  const reader = createDataReader(client);

  const [records, kpiRows] = await Promise.all([
    reader.getAudits('2026-12-10', '2026-12-10', {summary: true}),
    reader.getKPI('2026-12-10', '2026-12-10', {summary: true})
  ]);

  assert.equal(records.length, 1);
  assert.equal(kpiRows.length, 1);
  const selectedTables = calls
    .filter(([type]) => type === 'select')
    .map(([, table]) => table);
  assert.ok(selectedTables.includes('audits'));
  assert.ok(selectedTables.includes('audit_scores'));
  assert.ok(selectedTables.includes('public_assessment_structure'));
  assert.ok(selectedTables.includes('audit_topic_notes'));
  assert.equal(selectedTables.includes('action_plans'), false);
  assert.equal(selectedTables.includes('audit_attachments'), false);
  assert.deepEqual(records[0].notes, {1: 'Follow up'});
  assert.equal(calls.filter(([type, table]) =>
    type === 'select' && table === 'audits'
  ).length, 2);
});

test('uses one RPC report request and reuses the versioned cache', async () => {
  const cacheStore = createMemoryCacheStore();
  const firstClient = createClient({rpcMode: true});
  const firstReader = createDataReader(firstClient.client, {cacheStore, useRpc: true});

  const first = await firstReader.getAudits('2026-12-10', '2026-12-10');
  assert.equal(first[0].auditorName, 'Primary Auditor');
  const second = await firstReader.getAudits('2026-12-10', '2026-12-10');
  const secondClient = createClient({rpcMode: true});
  const secondReader = createDataReader(secondClient.client, {cacheStore, useRpc: true});
  const third = await secondReader.getAudits('2026-12-10', '2026-12-10');
  await new Promise(resolve => setImmediate(resolve));

  assert.deepEqual(second, first);
  assert.deepEqual(third, first);
  assert.equal(firstClient.rpcCalls.filter(([name]) => name === 'get_report_snapshot').length, 1);
  assert.equal(firstClient.rpcCalls.filter(([name]) => name === 'get_public_startup_bundle').length, 1);
  assert.equal(firstClient.rpcCalls.filter(([name]) => name === 'get_role_startup_bundle').length, 1);
  assert.equal(secondClient.rpcCalls.filter(([name]) => name === 'get_report_snapshot').length, 0);
  assert.equal(secondClient.rpcCalls.filter(([name]) => name === 'get_public_startup_bundle').length, 0);
  assert.equal(secondClient.rpcCalls.filter(([name]) => name === 'get_role_startup_bundle').length, 1);
});

test('serves a saved report before refreshing it after the data version changes', async () => {
  const cacheStore = createMemoryCacheStore();
  const firstClient = createClient({rpcMode: true, dataVersion: 1});
  const firstReader = createDataReader(firstClient.client, {cacheStore, useRpc: true});
  const saved = await firstReader.getAudits('2026-12-10', '2026-12-10');

  const updatedClient = createClient({rpcMode: true, dataVersion: 2});
  const updatedReader = createDataReader(updatedClient.client, {cacheStore, useRpc: true});
  const immediatelyAvailable = await updatedReader.getAudits('2026-12-10', '2026-12-10');
  assert.deepEqual(immediatelyAvailable, saved);

  await new Promise(resolve => setImmediate(resolve));
  assert.equal(updatedClient.rpcCalls.filter(([name]) => name === 'get_report_snapshot').length, 1);
  const refreshed = await updatedReader.getAudits('2026-12-10', '2026-12-10');
  assert.deepEqual(refreshed, saved);
});

test('Executive can display the cached full Summary snapshot before its lighter refresh', async () => {
  const cacheStore = createMemoryCacheStore();
  const firstClient = createClient({rpcMode: true});
  const firstReader = createDataReader(firstClient.client, {cacheStore, useRpc: true});
  const full = await firstReader.getAudits('2026-12-10', '2026-12-10');
  const executiveClient = createClient({rpcMode: true});
  const executiveReader = createDataReader(executiveClient.client, {cacheStore, useRpc: true});

  const cached = await executiveReader.getAudits('2026-12-10', '2026-12-10', {summary: true});
  assert.equal(cached[0].id, full[0].id);
  assert.deepEqual(cached[0].notes, full[0].notes);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(executiveClient.rpcCalls.filter(([name]) => name === 'get_report_snapshot').length, 1);
});

test('splits long RPC report ranges into 30-day intervals', async () => {
  const {client, rpcCalls} = createClient({rpcMode: true});
  const reader = createDataReader(client, {useRpc: true, cacheStore: createMemoryCacheStore()});

  const records = await reader.getAudits('2026-01-01', '2026-03-31');

  assert.deepEqual(records, []);
  assert.deepEqual(
    rpcCalls.filter(([name]) => name === 'get_report_snapshot').map(([, args]) => [
      args.p_from,
      args.p_to
    ]),
    [
      ['2026-01-01', '2026-01-30'],
      ['2026-01-31', '2026-03-01'],
      ['2026-03-02', '2026-03-31']
    ]
  );
});

test('retries timed-out RPC ranges by splitting them in half', async () => {
  const {client, rpcCalls, calls} = createClient({
    rpcMode: true,
    rpcError: (name, args) => {
      if (name !== 'get_report_snapshot') return null;
      const rangeDays = (Date.parse(args.p_to + 'T00:00:00Z') -
        Date.parse(args.p_from + 'T00:00:00Z')) / (24 * 60 * 60 * 1000);
      return rangeDays > 14
        ? {code: '57014', message: 'canceling statement due to statement timeout'}
        : null;
    }
  });
  const reader = createDataReader(client, {useRpc: true});

  const records = await reader.getAudits('2026-01-01', '2026-01-30');

  assert.deepEqual(records, []);
  const reportCalls = rpcCalls.filter(([name]) => name === 'get_report_snapshot');
  assert.equal(reportCalls.length, 3);
  assert.deepEqual(reportCalls.map(([, args]) => [args.p_from, args.p_to]), [
    ['2026-01-01', '2026-01-30'],
    ['2026-01-01', '2026-01-15'],
    ['2026-01-16', '2026-01-30']
  ]);
  assert.equal(calls.some(([type, table]) =>
    type === 'select' && table === 'audit_scores'
  ), false);
});

test('does not fall back to the timed-out REST reader when an RPC query fails', async () => {
  const {client, calls} = createClient({
    rpcMode: true,
    rpcError: name => name === 'get_report_snapshot'
      ? {code: '57014', message: 'canceling statement due to statement timeout'}
      : null
  });
  const reader = createDataReader(client, {useRpc: true});

  await assert.rejects(
    reader.getAudits('2026-12-10', '2026-12-10'),
    /get_report_snapshot: canceling statement due to statement timeout/
  );
  assert.equal(calls.some(([type, table]) =>
    type === 'select' && table === 'audit_scores'
  ), false);
});

test('does not call the role bundle for an anonymous viewer', async () => {
  const {client, rpcCalls} = createClient({rpcMode: true, authenticated: false});
  const reader = createDataReader(client, {useRpc: true});

  await reader.getConfig();

  assert.equal(rpcCalls.filter(([name]) => name === 'get_public_startup_bundle').length, 1);
  assert.equal(rpcCalls.filter(([name]) => name === 'get_role_startup_bundle').length, 0);
});

test('RPC feature flag defaults off and never calls RPC', async () => {
  const {client, rpcCalls} = createClient({rpcMode: true});
  const reader = createDataReader(client);

  await reader.getConfig();

  assert.equal(rpcCalls.length, 0);
});

test('RPC errors fall back to REST once per reader session', async () => {
  const {client, rpcCalls} = createClient({
    rpcMode: true,
    rpcError: {code: 'PGRST202', message: 'function unavailable'}
  });
  const reader = createDataReader(client, {useRpc: true});

  const first = await reader.getConfig();
  const second = await reader.getConfig();
  const records = await reader.getAudits('2026-12-10', '2026-12-10');

  assert.equal(first.latestDate, '2026-12-10');
  assert.deepEqual(second, first);
  assert.equal(records.length, 1);
  assert.equal(rpcCalls.length, 1);
});

test('RPC report snapshot matches the REST golden result', async () => {
  const rest = await createDataReader(createClient().client)
    .getAudits('2026-12-10', '2026-12-10');
  const rpc = await createDataReader(createClient({rpcMode: true}).client, {useRpc: true})
    .getAudits('2026-12-10', '2026-12-10');

  assert.deepEqual(rpc, rest);
});

test('RPC snapshots with flattened note values reload structured notes from Supabase', async () => {
  const {client, calls} = createClient({rpcMode: true, rpcNotesAsStrings: true});
  const reader = createDataReader(client, {useRpc: true});

  const records = await reader.getAudits('2026-12-10', '2026-12-10');

  assert.deepEqual(records[0].notes, {1: 'Follow up'});
  assert.ok(calls.some(([type, table, columns]) =>
    type === 'select' && table === 'audit_topic_notes' && columns === 'audit_id,topic_no,note'
  ));
});

test('RPC startup bundle matches the REST config golden result', async () => {
  const rest = await createDataReader(createClient().client).getConfig();
  const rpc = await createDataReader(createClient({rpcMode: true}).client, {useRpc: true}).getConfig();

  assert.deepEqual(rpc, rest);
});

test('invalidates cached configuration and reloads after role changes', async () => {
  const {client, calls} = createClient();
  const reader = createDataReader(client);

  await reader.getConfig();
  reader.invalidateConfig();
  await reader.getConfig();

  assert.equal(calls.filter(([type, table]) => type === 'select' && table === 'auditors').length, 2);
});

test('gets the latest submitted date without including newer Draft audits', async () => {
  const {client} = createClient({includeDraft: true});
  const config = await createDataReader(client).getConfig();

  assert.equal(config.latestDate, '2026-12-10');
});

test('filters audits by date and reuses the loaded snapshot without signing photo URLs', async () => {
  const {client, calls, signedUrlCalls} = createClient();
  const reader = createDataReader(client);

  const first = await reader.getAudits('2026-12-10', '2026-12-10');
  const second = await reader.getAudits('2026-12-10', '2026-12-10');

  assert.equal(first.length, 1);
  assert.deepEqual(second, first);
  const auditSelects = calls.filter(([type, table]) => type === 'select' && table === 'audits');
  assert.equal(auditSelects.length, 2);
  assert.ok(calls.some(([type, table, column, value]) =>
    type === 'gte' && table === 'audits' && column === 'assessment_date' && value === '2026-12-10'
  ));
  assert.ok(calls.some(([type, table, column, value]) =>
    type === 'lte' && table === 'audits' && column === 'assessment_date' && value === '2026-12-10'
  ));
  assert.equal(signedUrlCalls.length, 0);
});

test('reads audit-id batches concurrently with bounded per-table workers', async () => {
  const auditRows = Array.from({length: 401}, (_, index) => ({
    ...audits[0],
    id: '00000000-0000-4000-8000-' + String(index + 1).padStart(12, '0'),
    source_id: 'BATCH-' + index,
    assessment_date: '2026-12-10'
  }));
  let activeChildRequests = 0;
  let maxActiveChildRequests = 0;
  let childRequests = 0;
  const client = {
    from(table) {
      const query = {
        select() { return this; },
        gte() { return this; },
        lte() { return this; },
        neq() { return this; },
        in() { return this; },
        order() { return this; },
        range() { return this; },
        limit() { return this; },
        then(resolve, reject) {
          if (table === 'audits') {
            return Promise.resolve({data: auditRows, error: null}).then(resolve, reject);
          }
          if (table === 'public_assessment_structure') {
            return Promise.resolve({data: [], error: null}).then(resolve, reject);
          }
          if (!['audit_scores', 'audit_topic_notes', 'action_plans', 'audit_attachments'].includes(table)) {
            return Promise.resolve({data: [], error: null}).then(resolve, reject);
          }
          activeChildRequests += 1;
          maxActiveChildRequests = Math.max(maxActiveChildRequests, activeChildRequests);
          childRequests += 1;
          return new Promise(resolveDelay => setTimeout(resolveDelay, 20))
            .then(() => {
              activeChildRequests -= 1;
              return {data: [], error: null};
            })
            .then(resolve, reject);
        }
      };
      return query;
    },
    storage: {from() { throw new Error('Storage is not used by this test.'); }}
  };

  const records = await createDataReader(client, {pageSize: 1000}).getAudits();

  assert.equal(records.length, 401);
  assert.equal(childRequests, 20);
  assert.ok(maxActiveChildRequests >= 8);
  assert.ok(maxActiveChildRequests <= 16);
});

test('signs only requested photo paths in batches and reuses signed URLs in memory', async () => {
  const {client, signedUrlCalls} = createClient();
  const reader = createDataReader(client);
  const firstRef = 'storage://audit-evidence/' + audits[0].id + '/one.webp';
  const secondRef = 'storage://audit-evidence/' + audits[0].id + '/two.webp';

  const first = await reader.resolvePhotoUrls([firstRef, secondRef, firstRef]);
  const second = await reader.resolvePhotoUrls([firstRef]);

  assert.equal(signedUrlCalls.length, 1);
  assert.deepEqual(signedUrlCalls[0].paths, [
    audits[0].id + '/one.webp',
    audits[0].id + '/two.webp'
  ]);
  assert.equal(first.get(firstRef).endsWith('?token=test'), true);
  assert.equal(second.get(firstRef), first.get(firstRef));
  assert.equal((await reader.resolvePhotoUrls(['legacy-photo.jpg'])).size, 0);
});

test('rejects signed URL failures without leaving callers waiting', async () => {
  const {client} = createClient();
  client.storage.from = () => ({
    async createSignedUrls() {
      return {data: null, error: {message: 'storage unavailable'}};
    }
  });
  const reader = createDataReader(client);
  const reference = 'storage://audit-evidence/' + audits[0].id + '/failed.webp';

  await assert.rejects(
    reader.resolvePhotoUrls([reference]),
    /Unable to read Supabase table storage bucket audit-evidence: storage unavailable/
  );
});

test('refreshes an expired signed URL once for concurrent callers', async () => {
  const {client, signedUrlCalls} = createClient();
  const reader = createDataReader(client);
  const reference = 'storage://audit-evidence/' + audits[0].id + '/expired.webp';
  const originalNow = Date.now;
  let now = 1000000000000;
  Date.now = () => now;
  try {
    await reader.resolvePhotoUrls([reference]);
    now += 56 * 60 * 1000;
    const [first, second] = await Promise.all([
      reader.resolvePhotoUrls([reference]),
      reader.resolvePhotoUrls([reference])
    ]);

    assert.equal(signedUrlCalls.length, 2);
    assert.equal(first.get(reference), second.get(reference));
  } finally {
    Date.now = originalNow;
  }
});

test('invalidates cached audit snapshots after a completed write', async () => {
  const {client, calls} = createClient();
  const reader = createDataReader(client);

  await reader.getAudits('2026-12-10', '2026-12-10');
  reader.invalidateSnapshots();
  await reader.getAudits('2026-12-10', '2026-12-10');

  assert.equal(calls.filter(([type, table]) => type === 'select' && table === 'audits').length, 3);
});

test('derives failed criteria and loads only assessment structure, not criterion text', async () => {
  const reader = createDataReader(createClient().client);
  const [assessment, findings] = await Promise.all([reader.getAssessment(), reader.getFindings()]);

  assert.equal(assessment.length, 3);
  assert.ok(assessment.every(row => row.assessment_version_id === 'v1'));
  assert.ok(assessment.every(row => row.criterion === '' && row.topic_title === ''));
  assert.deepEqual(findings.map(({auditId, itemCode}) => [auditId, itemCode]), [
    ['SELF-1', '6S-1.2'],
    ['SELF-1', '6S-2.1'],
    ['MASTER-1', '6S-1.1']
  ]);
  assert.equal(findings[0].note, 'Follow up');
  assert.deepEqual(findings[0].photos, ['old-photo.jpg']);
});

test('excludes Draft audits and pending attachments from report reads', async () => {
  const reader = createDataReader(createClient({includeDraft: true}).client);
  const records = await reader.getAudits();

  assert.deepEqual(records.map(record => record.id), ['SELF-1']);
  assert.deepEqual(records[0].photos[1], ['old-photo.jpg']);
  assert.equal(Object.values(records[0].photos).flat().some(url => url.includes('pending.webp')), false);
});

test('reports permission failures and rejects invalid date ranges', async () => {
  const reader = createDataReader(createClient({restricted: true}).client);
  await assert.rejects(reader.getConfig(), /Unable to read Supabase table auditors: permission denied/);
  await assert.rejects(reader.getAudits('2026-12-12', '2026-12-10'), /from must not be after to/);
});
