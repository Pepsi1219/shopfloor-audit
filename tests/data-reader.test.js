 const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { createDataReader, createReadOnlyAdapter, groupFindings, matchFindings, getLatestIssueStatuses, countLatestIssueStatuses } = require('../data-reader.js');

const dataDir = path.join(__dirname, '..', 'data');
const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, 'manifest.json'), 'utf8'));

test('identifies latest open issues that remain from before the selected date', () => {
  const counts = countLatestIssueStatuses([
    { date: '2026-12-08', line: 'Line 1', topic: 1, status: 'Open' },
    { date: '2026-12-09', line: 'Line 1', topic: 1, status: 'Done' },
    { date: '2026-12-08', line: 'Line 1', topic: 2, status: 'In progress' },
    { date: '2026-12-10', line: 'Line 1', topic: 3, status: 'Done' },
    { date: '2026-12-11', line: 'Line 2', topic: 1, status: 'Open' }
  ], '2026-12-10');

  assert.deepEqual(counts, { open: 1, close: 2, previousOpen: 1 });
  assert.deepEqual(getLatestIssueStatuses([
    { date: '2026-12-08', line: 'Line 1', topic: 1, status: 'Open' },
    { date: '2026-12-10', line: 'Line 1', topic: 1, status: 'Done' },
    { date: '2026-12-08', line: 'Line 1', topic: 2, status: 'Open' }
  ], '2026-12-10').map(({line, topic, date, status}) => ({line, topic, date, status})), [
    { line: 'Line 1', topic: 1, date: '2026-12-10', status: 'Done' },
    { line: 'Line 1', topic: 2, date: '2026-12-08', status: 'Open' }
  ]);
});

test('exposes only the static reader contract and propagates read errors', async () => {
  const readError = new Error('source unavailable');
  const adapter = createReadOnlyAdapter({
    getConfig: async () => ({ lines: [] }),
    getAudits: async (from, to) => ({ from, to }),
    getKPI: async () => [],
    getAssessment: async () => [],
    getFindings: async () => [],
    getActions: async () => { throw readError; }
  });

  assert.deepEqual(adapter.operationNames, [
    'getConfig', 'getAudits', 'getKPI', 'getAssessment', 'getFindings', 'getActions'
  ]);
  assert.deepEqual(await adapter.call('getAudits', '2026-12-01', '2026-12-02'), {
    from: '2026-12-01',
    to: '2026-12-02'
  });
  await assert.rejects(adapter.call('saveAudit', {}), /Read-only mode does not allow "saveAudit"/);
  await assert.rejects(adapter.call('adminCheck', 'token'), /Read-only mode does not allow "adminCheck"/);
  await assert.rejects(adapter.call('toString'), /Read-only mode does not allow "toString"/);
  await assert.rejects(adapter.call('getActions', '2026-12-01'), error => error === readError);
  assert.throws(() => createReadOnlyAdapter({}), /missing required operation "getConfig"/);
});

function fileFetch(overrides) {
  return async requestPath => {
    const override = overrides && overrides[requestPath];
    if (override) return { ok: true, status: 200, json: async () => override };
    const absolutePath = path.join(__dirname, '..', requestPath);
    if (!fs.existsSync(absolutePath)) return { ok: false, status: 404 };
    return {
      ok: true,
      status: 200,
      json: async () => JSON.parse(fs.readFileSync(absolutePath, 'utf8'))
    };
  };
}

test('loads unique Self audits from the canonical manifest source', async () => {
  const reader = createDataReader({ fetch: fileFetch() });
  const snapshot = await reader.load();
  const ids = new Set(snapshot.records.map(record => record.id));
  const supplementFile = 'g3-supplement.json';
  const sourceSelfIds = manifest.files.flatMap(file =>
    JSON.parse(fs.readFileSync(path.join(dataDir, file), 'utf8'))
      .filter(record => record.type === 'Self')
      .map(record => record.id)
  );
  const expectedSelfIds = new Set(sourceSelfIds);

  assert.ok(manifest.files.includes(supplementFile));
  assert.deepEqual(snapshot.sourceFiles, manifest.files);
  assert.equal(sourceSelfIds.length, expectedSelfIds.size);
  assert.equal(snapshot.records.length, expectedSelfIds.size);
  assert.deepEqual(ids, expectedSelfIds);
  assert.ok(snapshot.records.every(record => record.type === 'Self'));
  assert.ok(snapshot.records.every(record => record.scores.length === 73));

  const refreshedAudit = snapshot.records.find(record => record.id === 'G3S-20261202-04');
  assert.equal(refreshedAudit.ts, '2026-12-02 14:48:05');
  assert.equal(refreshedAudit.k.ms, '10.7');
  assert.equal(refreshedAudit.form, 'V2');
});

test('filters audits inclusively by date and returns isolated records', async () => {
  const reader = createDataReader({ fetch: fileFetch() });
  const all = await reader.getAudits();
  const date = all[0].date;
  const filtered = await reader.getAudits(date, date);

  assert.ok(filtered.length > 0);
  assert.ok(filtered.every(record => record.date === date));
  filtered[0].line = 'changed by caller';
  assert.notEqual((await reader.getAudits(date, date))[0].line, 'changed by caller');
});

test('derives read-only KPI rows from audit records', async () => {
  const reader = createDataReader({ fetch: fileFetch() });
  const record = (await reader.getAudits())[0];
  const kpis = await reader.getKPI(record.date, record.date);
  const row = kpis.find(item => item.ts === record.ts && item.line === record.line);

  assert.ok(row);
  assert.equal(row.eff, record.k.effA);
  assert.equal(row.h1, record.k.h1);
  assert.equal(row.ms, record.k.ms);
  assert.equal(row.hc, record.k.hc);
});

test('loads assessment criteria in stable topic and criterion order', async () => {
  const reader = createDataReader({ fetch: fileFetch() });
  const rows = await reader.getAssessment();
  const topics = new Set(rows.map(item => item.topic_no));

  assert.ok(rows.length > 0);
  assert.ok(topics.size > 0);
  assert.ok(rows.every(item => item.item_id === `${item.topic_no}.${item.sub_no}`));
  assert.deepEqual(rows.map(item => item.item_id), rows.slice().sort((a, b) =>
    a.topic_no - b.topic_no || a.sub_no - b.sub_no
  ).map(item => item.item_id));
});

test('accepts assessment row additions and removals while preserving unique item IDs', async () => {
  const rows = JSON.parse(fs.readFileSync(path.join(dataDir, 'assessment.json'), 'utf8'));
  const deletedRows = rows.slice(1);
  const deletedReader = createDataReader({
    fetch: fileFetch({ 'data/assessment.json': deletedRows })
  });
  const deletedAssessment = await deletedReader.getAssessment();
  assert.equal(deletedAssessment.length, rows.length - 1);
  assert.equal(deletedAssessment[0].item_id, rows[1].item_id);

  const addedRows = JSON.parse(JSON.stringify(rows));
  const newTopicNo = Math.max(...rows.map(item => item.topic_no)) + 1;
  addedRows.push({
    item_id: `${newTopicNo}.1`,
    section_code: 'KN',
    topic_no: newTopicNo,
    sub_no: 1,
    topic_title: 'New topic',
    topic_subtitle: 'New subtitle',
    criterion: 'New criterion',
    topic_points: 2,
    sub_count: 1,
    sub_points: 2
  });
  const addedReader = createDataReader({
    fetch: fileFetch({ 'data/assessment.json': addedRows })
  });
  assert.equal((await addedReader.getAssessment()).length, rows.length + 1);

  const duplicateItemRows = JSON.parse(JSON.stringify(rows));
  duplicateItemRows[1].item_id = duplicateItemRows[0].item_id;
  const duplicateItemReader = createDataReader({
    fetch: fileFetch({ 'data/assessment.json': duplicateItemRows })
  });
  await assert.rejects(duplicateItemReader.getAssessment(), /duplicate item_id/);
});

test('loads Line model config and embedded actions', async () => {
  const reader = createDataReader({ fetch: fileFetch() });
  const config = await reader.getConfig();
  const audits = await reader.getAudits();
  const lineFile = JSON.parse(fs.readFileSync(path.join(dataDir, 'line.json'), 'utf8'));
  const auditorFile = JSON.parse(fs.readFileSync(path.join(dataDir, 'auditor.json'), 'utf8'));
  const recordWithActions = audits.find(record => Object.keys(record.acts || {}).length);
  const actions = await reader.getActions(recordWithActions.date);
  const latestDate = audits.reduce((latest, record) => record.date > latest ? record.date : latest, '');

  assert.equal(config.lines.length, lineFile.length);
  assert.equal(config.latestDate, latestDate);
  assert.ok(config.lines.every(line => line.name && line.bu && line.line));
  assert.deepEqual(config.lines.map(({ name, ...line }) => line), lineFile.map(line => ({
    bu: line.bu,
    line: line.line,
    leader: line.leader,
    image: line.image || '',
    h1: line.h1,
    active: line.active
  })));
  assert.equal(config.lines.find(line => line.name === 'NYG3 Line 04').image, 'data/images/NYG3_Line_04.jpg');
  assert.deepEqual(config.auditors, auditorFile.map(({ bu, name, position }) => ({
    bu,
    name,
    position
  })));
  assert.ok(actions.some(action => action.key.startsWith(recordWithActions.date + '|')));
});

test('loads normalized audit findings and filters them by date', async () => {
  const reader = createDataReader({ fetch: fileFetch() });
  const findings = await reader.getFindings();
  const date = '2026-11-20';
  const datedFindings = await reader.getFindings(date);

  assert.ok(findings.length > 0);
  assert.equal(new Set(findings.map(finding => finding.findingId)).size, findings.length);
  assert.ok(findings.every(finding =>
    finding.findingId === `${finding.auditId}:${finding.itemCode}` &&
    Array.isArray(finding.photos)
  ));
  assert.ok(datedFindings.length > 0);
  assert.ok(datedFindings.every(finding => finding.date === date));
  const sampleFinding = matchFindings(findings, ['a1a5a430'], '6S-1');
  assert.equal(sampleFinding.length, 1);
  assert.equal(sampleFinding[0].itemCode, '6S-1.2');
  assert.equal(sampleFinding[0].criteria, 'จุดโหลดมีป้ายระบุชัดเจน และชิ้นงานตรงตาม Visual');
  const photoFinding = matchFindings(findings, ['a1a5a430'], '6S-2');
  assert.equal(photoFinding.length, 1);
  assert.equal(photoFinding[0].itemCode, '6S-2.3');
  assert.deepEqual(photoFinding[0].photos, []);
});

test('groups finding rows by AuditID and Note with topic fallback for blank notes', () => {
  const groups = groupFindings([
    { auditId: 'A1', topicNo: 1, note: ' shared note ', itemCode: '6S-1.1' },
    { auditId: 'A1', topicNo: 2, note: 'shared note', itemCode: 'LM-2.1' },
    { auditId: 'A1', topicNo: 1, note: null, itemCode: '6S-1.2' },
    { auditId: 'A1', topicNo: 1, note: '.', itemCode: '6S-1.3' },
    { auditId: 'A1', topicNo: 2, note: null, itemCode: 'LM-2.2' },
    { auditId: 'A2', topicNo: 1, note: 'shared note', itemCode: '6S-1.1' }
  ]);
  const sharedNote = groups.find(group => group.auditId === 'A1' && group.note === 'shared note');
  const blankTopic = groups.find(group => group.auditId === 'A1' && group.topicNo === 1);

  assert.equal(groups.length, 4);
  assert.deepEqual(sharedNote.topicNos, [1, 2]);
  assert.equal(sharedNote.findings.length, 2);
  assert.equal(blankTopic.findings.length, 2);
});

test('matches finding item codes to a topic only for selected AuditIDs', () => {
  const rows = [
    { auditId: 'a1a5a430', itemCode: '6S-1.2' },
    { auditId: 'a1a5a430', itemCode: '6S-10.1' },
    { auditId: 'different-audit', itemCode: '6S-1.1' }
  ];

  assert.deepEqual(
    matchFindings(rows, ['a1a5a430'], '6S-1'),
    [rows[0]]
  );
});

test('validates the auditor JSON schema', async () => {
  const reader = createDataReader({
    fetch: fileFetch({ 'data/auditor.json': [{ bu: 'G1', name: 'Auditor', position: '' }] })
  });

  await assert.rejects(reader.getConfig(), /data\/auditor.json record 1 has no valid position/);
});

test('reads Line model fields from line.json and validates its records', async () => {
  const lines = [{ bu: 'g1', line: 'Line 01', leader: 'Leader', image: ' data/images/g1-line01.jpg ', h1: 80, active: false }];
  const reader = createDataReader({
    fetch: fileFetch({ 'data/line.json': lines })
  });
  const config = await reader.getConfig();

  assert.deepEqual(config.lines, [{
    name: 'G1 Line 01',
    bu: 'G1',
    line: 'Line 01',
    leader: 'Leader',
    image: 'data/images/g1-line01.jpg',
    h1: 80,
    active: false
  }]);

  const invalidReader = createDataReader({
    fetch: fileFetch({ 'data/line.json': [{ bu: 'G1', line: 'Line 01', active: 'false' }] })
  });
  await assert.rejects(invalidReader.getConfig(), /active must be a boolean/);

  const invalidImageReader = createDataReader({
    fetch: fileFetch({ 'data/line.json': [{ bu: 'G1', line: 'Line 01', leader: '', image: 42, active: true }] })
  });
  await assert.rejects(invalidImageReader.getConfig(), /image must be a string/);
});

test('rereads line.json on each config request', async () => {
  let lines = [{ bu: 'G1', line: 'Line 01', leader: '', active: true }];
  const reader = createDataReader({
    fetch: async requestPath => {
      if (requestPath === 'data/line.json') return { ok: true, status: 200, json: async () => lines };
      return fileFetch()(requestPath);
    }
  });

  assert.equal((await reader.getConfig()).lines.length, 1);
  lines = [
    { bu: 'G1', line: 'Line 01', leader: '', active: true },
    { bu: 'G1', line: 'Line 02', leader: '', active: true }
  ];
  assert.equal((await reader.getConfig()).lines.length, 2);
});

test('rejects conflicting duplicate IDs instead of choosing a snapshot silently', async () => {
  const records = JSON.parse(fs.readFileSync(path.join(dataDir, 'g1.json'), 'utf8'));
  const conflict = JSON.parse(JSON.stringify(records));
  const selfRecord = conflict.find(record => record.type === 'Self');
  selfRecord.scores[0] = selfRecord.scores[0] === 1 ? 0 : 1;
  const customManifest = { files: ['g1.json', 'conflict.json'] };
  const conflictReader = createDataReader({
    fetch: fileFetch({
      'data/manifest.json': customManifest,
      'data/g1.json': records,
      'data/conflict.json': conflict
    })
  });

  await assert.rejects(conflictReader.load(), /Conflicting duplicate audit id/);
});

test('rejects invalid score arrays and unsafe manifest paths', async () => {
  const records = JSON.parse(fs.readFileSync(path.join(dataDir, 'g1.json'), 'utf8'));
  records[0].scores.pop();
  const invalidRecordsReader = createDataReader({
    fetch: fileFetch({
      'data/manifest.json': { files: ['g1.json'] },
      'data/g1.json': records
    })
  });
  await assert.rejects(invalidRecordsReader.load(), /exactly 73 binary scores/);

  const versionedRecord = JSON.parse(fs.readFileSync(path.join(dataDir, 'g1.json'), 'utf8'))
    .find(record => record.type === 'Self');
  versionedRecord.scores = [1];
  versionedRecord.assessment_item_ids = ['1.1'];
  const versionedReader = createDataReader({
    fetch: fileFetch({
      'data/manifest.json': { files: ['g1.json'] },
      'data/g1.json': [versionedRecord]
    })
  });
  assert.equal((await versionedReader.load()).records.length, 1);

  const invalidManifestReader = createDataReader({
    fetch: fileFetch({ 'data/manifest.json': { files: ['..\\secret.json'] } })
  });
  await assert.rejects(invalidManifestReader.load(), /invalid or duplicate filename/);
});

test('reports missing manifest-listed files instead of treating them as empty data', async () => {
  const reader = createDataReader({
    fetch: fileFetch({ 'data/manifest.json': { files: ['missing.json'] } })
  });

  await assert.rejects(reader.load(), /Unable to load data\/missing.json \(HTTP 404\)/);
});

test('reports malformed JSON and incomplete record schemas', async () => {
  const malformedJsonReader = createDataReader({
    fetch: async requestPath => ({
      ok: true,
      status: 200,
      json: async () => {
        if (requestPath === 'data/manifest.json') return { files: ['g1.json'] };
        throw new SyntaxError('Unexpected token');
      }
    })
  });
  await assert.rejects(malformedJsonReader.load(), /Invalid JSON in data\/g1.json/);

  const records = JSON.parse(fs.readFileSync(path.join(dataDir, 'g1.json'), 'utf8'));
  records[0].line = '';
  const incompleteSchemaReader = createDataReader({
    fetch: fileFetch({
      'data/manifest.json': { files: ['g1.json'] },
      'data/g1.json': records
    })
  });
  await assert.rejects(incompleteSchemaReader.load(), /has no valid line/);
});

test('accepts a valid empty JSON dataset without inventing report data', async () => {
  const reader = createDataReader({
    fetch: fileFetch({
      'data/manifest.json': { files: ['g1.json'] },
      'data/g1.json': [],
      'data/line.json': [],
      'data/auditor.json': []
    })
  });

  assert.deepEqual(await reader.getAudits(), []);
  assert.deepEqual(await reader.getConfig(), {
    lines: [],
    auditors: [],
    bus: [],
    ext: [],
    latestDate: ''
  });
});
