const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');

const {buildSite} = require('../scripts/build-static-site.js');

function listFiles(directory, prefix = '') {
  return fs.readdirSync(directory, {withFileTypes: true}).flatMap(entry => {
    const relativePath = path.join(prefix, entry.name);
    return entry.isDirectory()
      ? listFiles(path.join(directory, entry.name), relativePath)
      : [relativePath];
  });
}

test('Cloudflare build contains only runtime assets and excludes source data and backend files', t => {
  const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'nise-pages-build-'));
  t.after(() => fs.rmSync(temporaryDirectory, {recursive: true, force: true}));

  const outputDirectory = buildSite(path.join(temporaryDirectory, 'dist'));
  const files = listFiles(outputDirectory).map(file => file.replace(/\\/g, '/'));

  for (const requiredFile of [
    '_headers',
    'index.html',
    'styles.css',
    'app.js',
    'supabase-config.js',
    'supabase-client.js',
    'supabase-data-reader.js',
    'locales/th.js',
    'locales/en.js',
    'locales/vi.js',
    'locales/lo.js'
  ]) {
    assert.ok(files.includes(requiredFile), `Expected ${requiredFile} in the Pages output`);
  }

  assert.ok(files.some(file => file.startsWith('locales/')));
  assert.ok(files.every(file => !file.startsWith('data/')));
  assert.ok(files.every(file => !/\.(json|sql|py|md|plan)$/i.test(file)));
  assert.ok(files.every(file => !file.startsWith('supabase/')));
  assert.ok(files.every(file => !file.startsWith('tests/')));
});
