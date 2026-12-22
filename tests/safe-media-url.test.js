const assert = require('node:assert/strict');
const test = require('node:test');
const { safeMediaUrl, cssImageUrl } = require('../safe-media-url.js');

const baseUrl = 'https://audit.example/';

test('allows same-origin media, approved Google image hosts, and raster data images', () => {
  assert.equal(safeMediaUrl('data/audit_photos/photo.jpg', baseUrl), 'data/audit_photos/photo.jpg');
  assert.equal(safeMediaUrl('https://drive.google.com/file/d/123/view', baseUrl), 'https://drive.google.com/file/d/123/view');
  assert.equal(safeMediaUrl('https://lh3.googleusercontent.com/photo', baseUrl), 'https://lh3.googleusercontent.com/photo');
  assert.equal(safeMediaUrl('data:image/jpeg;base64,AAAA', baseUrl), 'data:image/jpeg;base64,AAAA');
});

test('allows HTTPS media from the configured Supabase project only', () => {
  globalThis.NISE_SUPABASE_CONFIG = {url: 'https://rndljghkfqgkqbvrchys.supabase.co'};
  try {
    assert.equal(
      safeMediaUrl('https://rndljghkfqgkqbvrchys.supabase.co/storage/v1/object/sign/audit-evidence/file.webp?token=abc', baseUrl),
      'https://rndljghkfqgkqbvrchys.supabase.co/storage/v1/object/sign/audit-evidence/file.webp?token=abc'
    );
    assert.equal(safeMediaUrl('https://other-project.supabase.co/storage/file.webp', baseUrl), '');
  } finally {
    delete globalThis.NISE_SUPABASE_CONFIG;
  }
});

test('rejects unsafe schemes, unapproved hosts, traversal, and CSS-breaking URLs', () => {
  [
    'javascript:alert(1)',
    'data:text/html;base64,AAAA',
    'data:image/svg+xml;base64,AAAA',
    'http://drive.google.com/photo.jpg',
    'https://evil.example/photo.jpg',
    'https://evilgoogleusercontent.com/photo.jpg',
    '../private/photo.jpg',
    'data/audit_photos/\" onerror=\"alert(1).jpg'
  ].forEach(value => assert.equal(safeMediaUrl(value, baseUrl), '', value));
  assert.equal(cssImageUrl('javascript:alert(1)', baseUrl), 'none');
});

test('uses quoted CSS URLs only after URL validation', () => {
  assert.equal(cssImageUrl('data/images/line.jpg', baseUrl), 'url(\"data/images/line.jpg\")');
});
