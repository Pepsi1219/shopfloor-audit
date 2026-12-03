const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const { createDataReader } = require('../data-reader.js');

const dataDir = path.join(__dirname, '..', 'data');
const manifest = JSON.parse(fs.readFileSync(path.join(dataDir, 'manifest.json'), 'utf8'));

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

test('loads only Self audits from the canonical manifest source', async () => {
  const reader = createDataReader({ fetch: fileFetch() });
  const snapshot = await reader.load();
  const ids = new Set(snapshot.records.map(record => record.id));

  assert.deepEqual(snapshot.sourceFiles, manifest.files);
  assert.deepEqual(snapshot.sourceFiles, ['g1.json']);
  assert.equal(snapshot.records.length, 93);
  assert.equal(ids.size, 93);
  assert.ok(snapshot.records.every(record => record.type === 'Self'));
  assert.ok(snapshot.records.every(record => record.scores.length === 73));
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

test('loads Line model config and embedded actions', async () => {
  const reader = createDataReader({ fetch: fileFetch() });
  const config = await reader.getConfig();
  const audits = await reader.getAudits();
  const lineFile = JSON.parse(fs.readFileSync(path.join(dataDir, 'line.json'), 'utf8'));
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
    h1: line.h1,
    active: line.active
  })));
  assert.ok(actions.some(action => action.key.startsWith(recordWithActions.date + '|')));
});

test('reads Line model fields from line.json and validates its records', async () => {
  const lines = [{ bu: 'g1', line: 'Line 01', leader: 'Leader', h1: 80, active: false }];
  const reader = createDataReader({
    fetch: fileFetch({ 'data/line.json': lines })
  });
  const config = await reader.getConfig();

  assert.deepEqual(config.lines, [{
    name: 'G1 Line 01',
    bu: 'G1',
    line: 'Line 01',
    leader: 'Leader',
    h1: 80,
    active: false
  }]);

  const invalidReader = createDataReader({
    fetch: fileFetch({ 'data/line.json': [{ bu: 'G1', line: 'Line 01', active: 'false' }] })
  });
  await assert.rejects(invalidReader.getConfig(), /active must be a boolean/);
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
      'data/line.json': []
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
