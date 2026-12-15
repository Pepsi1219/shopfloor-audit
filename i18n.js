(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
    return;
  }
  root.I18N = api.createI18n({
    catalogs: root.NISE_LOCALES || {},
    document: root.document,
    storage: getStorage(root, root.console),
    logger: root.console
  });

  function getStorage(global, logger) {
    try {
      return global.localStorage;
    } catch (error) {
      if (logger && typeof logger.error === 'function') {
        logger.error('Unable to access localStorage for language preference.', error);
      }
      return null;
    }
  }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const SUPPORTED_LOCALES = Object.freeze(['th', 'en', 'vi', 'lo']);
  const DEFAULT_LOCALE = 'th';
  const LOCALE_TAGS = Object.freeze({
    th: 'th-TH-u-ca-buddhist-nu-latn',
    en: 'en-GB-u-nu-latn',
    vi: 'vi-VN-u-nu-latn',
    lo: 'lo-LA-u-nu-latn'
  });
  const STORAGE_KEY = 'nise-lang';
  const I18N_ATTRIBUTES = Object.freeze({
    'data-i18n-aria-label': 'aria-label',
    'data-i18n-title': 'title',
    'data-i18n-placeholder': 'placeholder',
    'data-i18n-alt': 'alt'
  });

  function isPlainObject(value) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
  }

  function flattenCatalog(catalog, locale) {
    const values = Object.create(null);
    const issues = [];

    function visit(value, prefix) {
      if (typeof value === 'string') {
        if (!prefix) issues.push({ type: 'invalid-key', locale, key: prefix });
        else values[prefix] = value;
        return;
      }
      if (!isPlainObject(value)) {
        issues.push({ type: 'invalid-entry', locale, key: prefix });
        return;
      }
      Object.keys(value).forEach(key => {
        if (!key || key.indexOf('.') !== -1) {
          issues.push({ type: 'invalid-key', locale, key: prefix ? prefix + '.' + key : key });
          return;
        }
        visit(value[key], prefix ? prefix + '.' + key : key);
      });
    }

    if (!isPlainObject(catalog)) {
      issues.push({ type: 'invalid-catalog', locale });
      return { values, issues };
    }

    visit(catalog, '');
    return { values, issues };
  }

  function placeholders(value) {
    return [...new Set(value.match(/\{([A-Za-z0-9_]+)\}/g) || [])].sort();
  }

  function validateCatalogs(catalogs, options) {
    const config = options || {};
    const locales = config.locales || SUPPORTED_LOCALES;
    const baseLocale = config.baseLocale || DEFAULT_LOCALE;
    const issues = [];
    const flattened = Object.create(null);

    if (!isPlainObject(catalogs)) {
      return [{ type: 'invalid-catalog-registry' }];
    }

    locales.forEach(locale => {
      const catalog = catalogs[locale];
      if (catalog === undefined) {
        issues.push({ type: 'missing-locale', locale });
        flattened[locale] = Object.create(null);
        return;
      }
      const result = flattenCatalog(catalog, locale);
      issues.push(...result.issues);
      flattened[locale] = result.values;
    });

    const base = flattened[baseLocale] || Object.create(null);
    const baseKeys = Object.keys(base);
    locales.forEach(locale => {
      if (locale === baseLocale) return;
      const translated = flattened[locale] || Object.create(null);
      const translatedKeys = Object.keys(translated);
      baseKeys.forEach(key => {
        if (!Object.prototype.hasOwnProperty.call(translated, key)) {
          issues.push({ type: 'missing-key', locale, key });
          return;
        }
        const expected = placeholders(base[key]);
        const actual = placeholders(translated[key]);
        if (expected.join('|') !== actual.join('|')) {
          issues.push({ type: 'placeholder-mismatch', locale, key, expected, actual });
        }
      });
      translatedKeys.forEach(key => {
        if (!Object.prototype.hasOwnProperty.call(base, key)) {
          issues.push({ type: 'extra-key', locale, key });
        }
      });
    });
    return issues;
  }

  function createI18n(options) {
    const config = options || {};
    const catalogs = config.catalogs || {};
    const locales = config.locales || SUPPORTED_LOCALES;
    const defaultLocale = config.defaultLocale || DEFAULT_LOCALE;
    const storage = config.storage || null;
    const document = config.document || null;
    const logger = config.logger || null;
    const reported = new Set();
    let locale;

    if (!locales.includes(defaultLocale)) {
      throw new RangeError('The default locale must be included in the supported locales.');
    }

    function reportOnce(signature, message, details) {
      if (reported.has(signature)) return;
      reported.add(signature);
      if (logger && typeof logger.error === 'function') logger.error(message, details || '');
    }

    function readStoredLocale() {
      if (!storage || typeof storage.getItem !== 'function') return defaultLocale;
      let stored;
      try {
        stored = storage.getItem(STORAGE_KEY);
      } catch (error) {
        reportOnce('storage-read', 'Unable to read the saved language preference.', error);
        return defaultLocale;
      }
      if (stored == null || stored === '') return defaultLocale;
      if (locales.includes(stored)) return stored;
      reportOnce('invalid-stored-locale', 'Unsupported saved language; using the default locale.', stored);
      writeStoredLocale(defaultLocale);
      return defaultLocale;
    }

    function writeStoredLocale(value) {
      if (!storage || typeof storage.setItem !== 'function') return;
      try {
        storage.setItem(STORAGE_KEY, value);
      } catch (error) {
        reportOnce('storage-write', 'Unable to save the language preference.', error);
      }
    }

    function lookup(catalog, key) {
      const parts = key.split('.');
      let value = catalog;
      for (const part of parts) {
        if (!isPlainObject(value) || !Object.prototype.hasOwnProperty.call(value, part)) return undefined;
        value = value[part];
      }
      return typeof value === 'string' ? value : undefined;
    }

    function interpolate(value, params, key) {
      if (params == null) return value;
      if (!isPlainObject(params)) throw new TypeError('Translation parameters must be a plain object.');
      return value.replace(/\{([A-Za-z0-9_]+)\}/g, (match, name) => {
        if (!Object.prototype.hasOwnProperty.call(params, name)) {
          reportOnce('missing-param:' + locale + ':' + key + ':' + name,
            'Missing interpolation parameter for translation.', { locale, key, name });
          return match;
        }
        const parameter = params[name];
        if (parameter == null) return '';
        if (typeof parameter !== 'string' && typeof parameter !== 'number' && typeof parameter !== 'boolean') {
          throw new TypeError('Translation parameters must be strings, numbers, booleans, or null.');
        }
        return String(parameter);
      });
    }

    function t(key, params) {
      if (typeof key !== 'string' || !key.trim() || key.split('.').some(part => !part)) {
        throw new TypeError('Translation key must be a non-empty dotted key.');
      }
      const current = lookup(catalogs[locale], key);
      if (current !== undefined) return interpolate(current, params, key);
      const fallback = locale === defaultLocale ? undefined : lookup(catalogs[defaultLocale], key);
      if (fallback !== undefined) {
        reportOnce('fallback:' + locale + ':' + key, 'Translation missing; using the default locale.', { locale, key });
        return interpolate(fallback, params, key);
      }
      reportOnce('missing:' + locale + ':' + key, 'Translation key is missing from all available locales.', { locale, key });
      return '[[' + key + ']]';
    }

    function formatNumber(value, options) {
      const numberLocale = locale === 'lo' ? LOCALE_TAGS.vi : LOCALE_TAGS[locale] || LOCALE_TAGS[defaultLocale];
      return new Intl.NumberFormat(numberLocale, options).format(value);
    }

    function formatDate(value, options) {
      const date = value instanceof Date ? value : new Date(value);
      if (Number.isNaN(date.getTime())) throw new RangeError('A valid date is required for locale formatting.');
      const dateLocale = locale === 'lo' ? LOCALE_TAGS.en : LOCALE_TAGS[locale] || LOCALE_TAGS[defaultLocale];
      const formatter = new Intl.DateTimeFormat(dateLocale, options);
      if (locale !== 'lo') return formatter.format(date);
      const weekdayKeys = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
      const monthKeys = ['january','february','march','april','may','june','july','august','september','october','november','december'];
      const weekdayStyle = options && (options.weekday || (options.dateStyle === 'full' ? 'long' : null));
      const monthStyle = options && (options.month || (options.dateStyle === 'long' || options.dateStyle === 'full' ? 'long' : options.dateStyle === 'medium' ? 'short' : null));
      return formatter.formatToParts(date).map(part => {
        if (part.type === 'weekday' && weekdayStyle) {
          const key = weekdayKeys[date.getDay()];
          return t(`common.${weekdayStyle === 'short' ? 'weekdaysShort' : 'weekdays'}.${key}`);
        }
        if (part.type === 'month' && monthStyle && !/^\d+$/.test(part.value)) {
          const key = monthKeys[date.getMonth()];
          return t(`common.${monthStyle === 'short' ? 'monthsShort' : 'months'}.${key}`);
        }
        return part.value;
      }).join('');
    }

    function matchesI18n(element) {
      return element && element.nodeType === 1 && typeof element.hasAttribute === 'function' &&
        (element.hasAttribute('data-i18n') || Object.keys(I18N_ATTRIBUTES).some(name => element.hasAttribute(name)));
    }

    function translateElement(element) {
      if (element.hasAttribute('data-i18n')) {
        const key = element.getAttribute('data-i18n');
        let params;
        if (element.hasAttribute('data-i18n-params')) {
          try {
            params = JSON.parse(element.getAttribute('data-i18n-params'));
          } catch (error) {
            throw new SyntaxError('Invalid JSON in data-i18n-params: ' + error.message);
          }
        }
        element.textContent = t(key, params);
      }
      Object.keys(I18N_ATTRIBUTES).forEach(dataAttribute => {
        if (element.hasAttribute(dataAttribute)) {
          element.setAttribute(I18N_ATTRIBUTES[dataAttribute], t(element.getAttribute(dataAttribute)));
        }
      });
    }

    function translateDOM(root) {
      const target = root || document;
      if (!target) return 0;
      const elements = [];
      if (matchesI18n(target)) elements.push(target);
      if (typeof target.querySelectorAll === 'function') {
        elements.push(...target.querySelectorAll('[data-i18n], [data-i18n-aria-label], [data-i18n-title], [data-i18n-placeholder], [data-i18n-alt]'));
      }
      elements.forEach(translateElement);
      return elements.length;
    }

    function updateDocument() {
      if (document && document.documentElement) document.documentElement.lang = locale;
      translateDOM(document);
    }

    locale = readStoredLocale();
    updateDocument();

    const validationIssues = validateCatalogs(catalogs, { locales, baseLocale: defaultLocale });
    validationIssues.forEach(issue =>
      reportOnce('catalog:' + JSON.stringify(issue), 'Invalid translation catalog.', issue)
    );

    return Object.freeze({
      t,
      formatNumber,
      formatDate,
      getLocale: () => locale,
      setLocale(nextLocale) {
        const next = locales.includes(nextLocale) ? nextLocale : defaultLocale;
        if (next !== nextLocale) {
          reportOnce('invalid-locale:' + String(nextLocale), 'Unsupported language requested; using the default locale.', nextLocale);
        }
        locale = next;
        writeStoredLocale(locale);
        updateDocument();
        return locale;
      },
      translateDOM,
      validateCatalogs: () => validateCatalogs(catalogs, { locales, baseLocale: defaultLocale }),
      getValidationIssues: () => validationIssues.slice()
    });
  }

  return Object.freeze({
    SUPPORTED_LOCALES,
    DEFAULT_LOCALE,
    validateCatalogs,
    createI18n
  });
});
