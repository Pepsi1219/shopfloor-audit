const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('auditSubmissionId is defined at top-level and submit calls it', () => {
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  const functionIndex = app.indexOf('function auditSubmissionId()');
  const draftSaveIndex = app.indexOf('function draftSave()');
  const submitIndex = app.indexOf('async function submit()');

  assert.ok(functionIndex > -1);
  assert.ok(functionIndex < draftSaveIndex);
  assert.ok(submitIndex > draftSaveIndex);
  assert.match(app.slice(submitIndex, submitIndex + 5000), /sourceId\s*=\s*auditSubmissionId\(\)/);
});
