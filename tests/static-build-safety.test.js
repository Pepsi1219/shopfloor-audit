const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('static build retains the temporary Admin prototype for development', () => {
  assert.match(app, /form\.elements\.password\.value\s*!==\s*['\"]1234['\"]/);
  assert.match(app, /ADMIN\s*=\s*['\"]prototype-admin['\"]/);
  assert.match(html, /id=['\"]admin-btn['\"]/);
});
