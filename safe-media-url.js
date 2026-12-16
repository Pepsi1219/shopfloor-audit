(function(root) {
  'use strict';

  const DATA_IMAGE = /^data:image\/(?:avif|bmp|gif|jpe?g|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/i;
  const ALLOWED_HOST = hostname =>
    hostname === 'drive.google.com' ||
    hostname === 'drive.usercontent.google.com' ||
    hostname.endsWith('.googleusercontent.com');

  function safeMediaUrl(value, baseUrl) {
    if (typeof value !== 'string') return '';
    const url = value.trim();
    if (!url || /[\u0000-\u001f\u007f]/.test(url)) return '';
    if (DATA_IMAGE.test(url)) return url;

    if (/^https:\/\//i.test(url)) {
      try {
        const parsed = new URL(url);
        if (parsed.protocol !== 'https:' || parsed.username || parsed.password || !ALLOWED_HOST(parsed.hostname)) return '';
        return parsed.href;
      } catch (error) {
        return '';
      }
    }

    if (/^[A-Za-z][A-Za-z\d+.-]*:/.test(url) || url.startsWith('//') || url.startsWith('\\') ||
        /[\\'"]/.test(url) || url.split(/[/?#]/).includes('..')) return '';

    try {
      const base = baseUrl || (root && root.location && root.location.href) || 'https://localhost/';
      const resolved = new URL(url, base);
      if (resolved.origin !== new URL(base).origin) return '';
      return url;
    } catch (error) {
      return '';
    }
  }

  function cssImageUrl(value, baseUrl) {
    const url = safeMediaUrl(value, baseUrl);
    return url ? `url("${url}")` : 'none';
  }

  const api = Object.freeze({ safeMediaUrl, cssImageUrl });
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.NiseUrlSafety = api;
})(typeof globalThis === 'undefined' ? this : globalThis);
