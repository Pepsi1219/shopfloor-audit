const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const STATIC_FILES = [
  '_headers',
  'app.js',
  'data-reader.js',
  'domain-rules.js',
  'i18n.js',
  'index.html',
  'locales.js',
  'safe-media-url.js',
  'styles.css',
  'supabase-client.js',
  'supabase-config.js',
  'supabase-data-reader.js'
];
const STATIC_DIRECTORIES = ['locales'];

function copyRequiredFile(relativePath, outputDirectory) {
  const source = path.join(ROOT, relativePath);
  if (!fs.statSync(source, {throwIfNoEntry: false})?.isFile()) {
    throw new Error(`Required static file is missing: ${relativePath}`);
  }
  const destination = path.join(outputDirectory, relativePath);
  fs.mkdirSync(path.dirname(destination), {recursive: true});
  fs.copyFileSync(source, destination);
}

function copyRequiredDirectory(relativePath, outputDirectory) {
  const source = path.join(ROOT, relativePath);
  if (!fs.statSync(source, {throwIfNoEntry: false})?.isDirectory()) {
    throw new Error(`Required static directory is missing: ${relativePath}`);
  }
  fs.cpSync(source, path.join(outputDirectory, relativePath), {recursive: true});
}

function verifyHtmlAssets(outputDirectory) {
  const html = fs.readFileSync(path.join(outputDirectory, 'index.html'), 'utf8');
  const references = [...html.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)];
  for (const [, reference] of references) {
    if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) continue;
    const localPath = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
    if (!fs.existsSync(path.join(outputDirectory, localPath))) {
      throw new Error(`index.html references a missing static asset: ${reference}`);
    }
  }
}

function buildSite(outputDirectory) {
  const output = path.resolve(outputDirectory || DIST);
  if (output === ROOT) throw new Error('The static build output cannot be the repository root.');
  fs.mkdirSync(output, {recursive: true});

  STATIC_FILES.forEach(file => copyRequiredFile(file, output));
  STATIC_DIRECTORIES.forEach(directory => copyRequiredDirectory(directory, output));
  verifyHtmlAssets(output);
  return output;
}

if (require.main === module) {
  fs.rmSync(DIST, {recursive: true, force: true});
  buildSite(DIST);
}

module.exports = {buildSite};
