const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { createI18n, validateCatalogs, SUPPORTED_LOCALES } = require('../i18n.js');

function makeCatalogs(overrides) {
  return Object.assign({
    th: { common: { save: 'บันทึก', count: 'ทั้งหมด {count}', greeting: 'สวัสดี {name}' } },
    en: { common: { save: 'Save', count: 'Total {count}', greeting: 'Hello {name}' } },
    vi: { common: { save: 'Lưu', count: 'Tổng {count}', greeting: 'Xin chào {name}' } },
    lo: { common: { save: 'ບັນທຶກ', count: 'ທັງໝົດ {count}', greeting: 'ສະບາຍດີ {name}' } }
  }, overrides || {});
}

function catalogLeafKeys(catalog, prefix) {
  return Object.entries(catalog).flatMap(([key, value]) => {
    const fullKey = prefix + '.' + key;
    return value && typeof value === 'object' && !Array.isArray(value)
      ? catalogLeafKeys(value, fullKey)
      : [fullKey];
  });
}

function makeLogger() {
  const errors = [];
  return { errors, error: (...args) => errors.push(args) };
}

function makeStorage(initial) {
  const values = new Map(Object.entries(initial || {}));
  return {
    values,
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value))
  };
}

test('resolves nested keys and interpolates scalar parameters', () => {
  const i18n = createI18n({ catalogs: makeCatalogs(), logger: makeLogger() });

  i18n.setLocale('en');
  assert.equal(i18n.t('common.save'), 'Save');
  assert.equal(i18n.t('common.count', { count: 0 }), 'Total 0');
  assert.equal(i18n.t('common.greeting', { name: 'Ari' }), 'Hello Ari');
});

test('falls back to the default locale and reports a missing translation once', () => {
  const logger = makeLogger();
  const catalogs = makeCatalogs({
    en: { common: { save: 'Save', count: 'Total {count}' } }
  });
  const i18n = createI18n({ catalogs, logger });

  i18n.setLocale('en');
  assert.equal(i18n.t('common.greeting', { name: 'Ari' }), 'สวัสดี Ari');
  assert.equal(i18n.t('common.greeting', { name: 'Bo' }), 'สวัสดี Bo');
  assert.equal(logger.errors.filter(([message]) => message === 'Translation missing; using the default locale.').length, 1);
});

test('uses and persists a supported locale and updates document language and translated nodes', () => {
  const textElement = {
    nodeType: 1,
    hasAttribute: name => name === 'data-i18n',
    getAttribute: name => name === 'data-i18n' ? 'common.save' : null,
    setAttribute() {},
    textContent: ''
  };
  const labelElement = {
    nodeType: 1,
    hasAttribute: name => name === 'data-i18n-aria-label',
    getAttribute: name => name === 'data-i18n-aria-label' ? 'common.save' : null,
    setAttribute(name, value) { this[name] = value; }
  };
  const document = {
    documentElement: { lang: '' },
    querySelectorAll: () => [textElement, labelElement]
  };
  const storage = makeStorage({ 'nise-lang': 'th' });
  const i18n = createI18n({ catalogs: makeCatalogs(), document, storage, logger: makeLogger() });

  assert.equal(document.documentElement.lang, 'th');
  i18n.setLocale('vi');
  assert.equal(document.documentElement.lang, 'vi');
  assert.equal(storage.values.get('nise-lang'), 'vi');
  assert.equal(textElement.textContent, 'Lưu');
  assert.equal(labelElement['aria-label'], 'Lưu');
});

test('interpolates data-i18n-params and rejects malformed parameter JSON', () => {
  const attributes = new Map([
    ['data-i18n', 'common.count'],
    ['data-i18n-params', '{"count":3}']
  ]);
  const textElement = {
    nodeType: 1,
    hasAttribute: name => attributes.has(name),
    getAttribute: name => attributes.get(name) || null,
    setAttribute: (name, value) => attributes.set(name, value),
    textContent: ''
  };
  const document = {
    documentElement: { lang: '' },
    querySelectorAll: () => [textElement]
  };
  const i18n = createI18n({ catalogs: makeCatalogs(), document, logger: makeLogger() });

  assert.equal(textElement.textContent, 'ทั้งหมด 3');
  i18n.setLocale('en');
  assert.equal(textElement.textContent, 'Total 3');
  attributes.set('data-i18n-params', '{invalid');
  assert.throws(() => i18n.translateDOM(document), /Invalid JSON in data-i18n-params/);
});

test('falls back to Thai for an unsupported locale', () => {
  const logger = makeLogger();
  const storage = makeStorage();
  const i18n = createI18n({ catalogs: makeCatalogs(), storage, logger });

  assert.equal(i18n.setLocale('xx'), 'th');
  assert.equal(i18n.getLocale(), 'th');
  assert.equal(storage.values.get('nise-lang'), 'th');
  assert.ok(logger.errors.some(([message]) => message === 'Unsupported language requested; using the default locale.'));
});

test('validates missing and extra keys and mismatched placeholders', () => {
  const catalogs = makeCatalogs({
    en: { common: { save: 'Save', count: 'Total', extra: 'Unused' } }
  });
  const issues = validateCatalogs(catalogs);

  assert.ok(issues.some(issue => issue.type === 'placeholder-mismatch' && issue.locale === 'en' && issue.key === 'common.count'));
  assert.ok(issues.some(issue => issue.type === 'extra-key' && issue.locale === 'en' && issue.key === 'common.extra'));
  assert.ok(issues.some(issue => issue.type === 'missing-key' && issue.locale === 'en' && issue.key === 'common.greeting'));
  assert.deepEqual(SUPPORTED_LOCALES, ['th', 'en', 'vi', 'lo']);
});

test('reports invalid catalog values and missing locales', () => {
  const issues = validateCatalogs({
    th: { common: { save: 'บันทึก', invalid: 1 } },
    en: { common: { save: 'Save' } }
  });

  assert.ok(issues.some(issue => issue.type === 'invalid-entry' && issue.locale === 'th' && issue.key === 'common.invalid'));
  assert.ok(issues.some(issue => issue.type === 'missing-locale' && issue.locale === 'vi'));
  assert.ok(issues.some(issue => issue.type === 'missing-locale' && issue.locale === 'lo'));
});

test('returns a visible marker and logs when a key is missing in every locale', () => {
  const logger = makeLogger();
  const i18n = createI18n({ catalogs: makeCatalogs(), logger });

  assert.equal(i18n.t('missing.key'), '[[missing.key]]');
  assert.ok(logger.errors.some(([message]) => message === 'Translation key is missing from all available locales.'));
});

test('rejects invalid keys and non-scalar interpolation parameters', () => {
  const i18n = createI18n({ catalogs: makeCatalogs(), logger: makeLogger() });

  assert.throws(() => i18n.t(''), /Translation key/);
  assert.throws(() => i18n.t('common.count', { count: { value: 1 } }), /parameters must be strings/);
});

test('classic locale files register before the browser i18n engine initializes', () => {
  const logger = makeLogger();
  const storage = makeStorage({ 'nise-lang': 'vi' });
  const sandbox = {
    console: logger,
    document: { documentElement: { lang: '' }, querySelectorAll: () => [] },
    localStorage: storage
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);

  SUPPORTED_LOCALES.forEach(locale => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'locales', locale + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: 'locales/' + locale + '.js' });
  });
  const engineSource = fs.readFileSync(path.join(__dirname, '..', 'i18n.js'), 'utf8');
  vm.runInContext(engineSource, sandbox, { filename: 'i18n.js' });

  assert.deepEqual(Object.keys(sandbox.NISE_LOCALES), SUPPORTED_LOCALES);
  assert.equal(sandbox.I18N.getLocale(), 'vi');
  assert.equal(sandbox.document.documentElement.lang, 'vi');
  assert.equal(sandbox.I18N.getValidationIssues().length, 0);
});

test('shared shell translation markers and app lookups resolve in every locale', () => {
  const sandbox = { window: null };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  SUPPORTED_LOCALES.forEach(locale => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'locales', locale + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: 'locales/' + locale + '.js' });
  });
  const catalogs = JSON.parse(JSON.stringify(sandbox.NISE_LOCALES));
  const i18n = createI18n({ catalogs, logger: makeLogger() });
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  const keys = new Set([
    ...Array.from(html.matchAll(/data-i18n(?:-[a-z-]+)?="([^"]+)"/g), match => match[1]),
    ...Array.from(app.matchAll(/I18N\.t\(['"]([^'"]+)['"]/g), match => match[1]),
    'common.loading',
    'common.loadFailed',
    'common.noData',
    'common.noDataInPeriod',
    'common.globalError',
    'common.staticDataLoadFailed',
    'common.assessmentLoadFailed',
    'common.weekNumber',
    'common.weekTitle',
    'common.weekHint',
    'common.previousWeek',
    'common.nextWeek',
    'common.chooseWeek',
    'common.selectDate',
    'common.today',
    'common.selectWeek',
    'common.draftRestored',
    'common.weekdays.monday',
    'common.weekdaysShort.monday',
    'common.months.november',
    'common.monthsShort.november',
    'common.openToolsMenu',
    'common.closeToolsMenu',
    'common.switchToDarkTheme',
    'common.switchToLightTheme',
    'nav.openActionsCount',
    'nav.closedActionsCount',
    'home.selectBU',
    'home.selectLine',
    'home.selectAuditor',
    'home.noActiveProductionLines',
    'home.noLinesInBU',
    'home.noLinesYet',
    'home.noRegisteredAuditors',
    'home.buAssessments',
    'home.showAllAuditLines',
    'home.showKpiLines',
    'home.webResult',
    'home.lineNotAssessed',
    'home.excludedFromKpi',
    'home.dayAuditSummary',
    'home.assessmentCount',
    'home.assessmentCountSingular',
    'home.lineUnit',
    'home.lineUnitSingular',
    'home.submitted',
    'home.notSubmitted',
    'home.whoHint',
    'home.lineNotActive',
    'home.lineNotFound',
    'home.qrCode'
  ].filter(key => key && !key.endsWith('.')));

  SUPPORTED_LOCALES.forEach(locale => {
    i18n.setLocale(locale);
    keys.forEach(key => assert.notEqual(i18n.t(key), '[[' + key + ']]', locale + ': ' + key));
  });
  assert.deepEqual(i18n.getValidationIssues(), []);
});

test('Home translations retain BU, line, and date values interpolated from data', () => {
  const sandbox = { window: null };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  SUPPORTED_LOCALES.forEach(locale => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'locales', locale + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: 'locales/' + locale + '.js' });
  });
  const catalogs = JSON.parse(JSON.stringify(sandbox.NISE_LOCALES));
  const i18n = createI18n({ catalogs, logger: makeLogger() });

  SUPPORTED_LOCALES.forEach(locale => {
    i18n.setLocale(locale);
    const buStatus = i18n.t('home.buAssessments', { n: 2, m: 5 });
    const webStatus = i18n.t('home.webResult', { bu:'NYG3' });
    const whoHint = i18n.t('home.whoHint', { line:'NYG1 Line 04', date:'15/12/2569' });

    assert.match(buStatus, /2/);
    assert.match(buStatus, /5/);
    assert.ok(webStatus.includes('NYG3'));
    assert.ok(whoHint.includes('NYG1 Line 04'));
    assert.ok(whoHint.includes('15/12/2569'));
  });
});

test('calendar labels are localized in every supported language', () => {
  const sandbox = { window: null };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  SUPPORTED_LOCALES.forEach(locale => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'locales', locale + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: 'locales/' + locale + '.js' });
  });
  const catalogs = JSON.parse(JSON.stringify(sandbox.NISE_LOCALES));
  const i18n = createI18n({ catalogs, logger: makeLogger() });

  i18n.setLocale('lo');
  assert.equal(i18n.t('common.weekdays.monday'), 'ວັນຈັນ');
  assert.equal(i18n.t('common.months.november'), 'ພະຈິກ');
  i18n.setLocale('vi');
  assert.equal(i18n.t('common.weekdays.monday'), 'Thứ hai');
  assert.equal(i18n.t('common.months.november'), 'tháng 11');
});

test('formats dates and decimal values for the active locale', () => {
  const sandbox = { window: null };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  SUPPORTED_LOCALES.forEach(locale => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'locales', locale + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: 'locales/' + locale + '.js' });
  });
  const i18n = createI18n({ catalogs: JSON.parse(JSON.stringify(sandbox.NISE_LOCALES)), logger: makeLogger() });
  const date = new Date(2026, 11, 15);
  const expectedDates = {
    th: 'อังคาร 15 ธ.ค. 2569',
    en: 'Tue, 15 Dec 2026',
    vi: 'Thứ 3, 15 thg 12, 2026',
    lo: 'ຄ., 15 ທ.ວ. 2026'
  };
  const expectedDecimals = { th: '1234.5', en: '1234.5', vi: '1234,5', lo: '1234,5' };

  SUPPORTED_LOCALES.forEach(locale => {
    i18n.setLocale(locale);
    assert.equal(i18n.formatDate(date, {weekday:'short', day:'numeric', month:'short', year:'numeric'}), expectedDates[locale]);
    assert.equal(i18n.formatNumber(1234.5, {
      minimumFractionDigits:1,
      maximumFractionDigits:1,
      useGrouping:false
    }), expectedDecimals[locale]);
  });
  assert.throws(() => i18n.formatDate(new Date('invalid'), {year:'numeric'}), /valid date/);
});

test('replaces obsolete UI and TR lookups with complete locale catalog entries', () => {
  const legacy = fs.readFileSync(path.join(__dirname, '..', 'locales.js'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const sandbox = { window: null };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  SUPPORTED_LOCALES.forEach(locale => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'locales', locale + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: 'locales/' + locale + '.js' });
  });
  const i18n = createI18n({ catalogs: JSON.parse(JSON.stringify(sandbox.NISE_LOCALES)), logger: makeLogger() });

  assert.doesNotMatch(legacy, /\bconst\s+(?:UI|TR)\s*=/);
  assert.doesNotMatch(app, /\bT\s*\(/);
  assert.doesNotMatch(html, /\bdata-t="/);
  SUPPORTED_LOCALES.forEach(locale => {
    i18n.setLocale(locale);
    assert.ok(i18n.t('common.otherBU'));
    assert.ok(i18n.t('common.saving'));
    assert.ok(i18n.t('assessment.ui.pickLine'));
  });
});

test('assessment translations cover stable section, topic, and criterion IDs in every locale', () => {
  const sandbox = { window: null };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  SUPPORTED_LOCALES.forEach(locale => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'locales', locale + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: 'locales/' + locale + '.js' });
  });
  const catalogs = JSON.parse(JSON.stringify(sandbox.NISE_LOCALES));
  const i18n = createI18n({ catalogs, logger: makeLogger() });
  const assessmentCatalog = catalogs.en.assessment;
  const topicNumbers = Object.keys(assessmentCatalog.topics);
  const sectionCodes = Object.keys(assessmentCatalog.sections);
  const itemKeys = Object.keys(assessmentCatalog.items);
  const departmentLabels = {
    th: 'แผนก',
    en: 'Department',
    vi: 'Bộ phận',
    lo: 'ພະແນກ'
  };

  assert.ok(itemKeys.length > 0, 'assessment catalog must define criterion translations');
  SUPPORTED_LOCALES.forEach(locale => {
    i18n.setLocale(locale);
    assert.equal(i18n.t('assessment.ui.department'), departmentLabels[locale]);
    assert.ok(!i18n.t('assessment.ui.guideText').includes('<'));
    assert.ok(i18n.t('assessment.print.foot').length > 0);
    sectionCodes.forEach(code => {
      assert.notEqual(i18n.t('assessment.sections.' + code), '[[' + 'assessment.sections.' + code + ']]', locale + ': ' + code);
    });
    topicNumbers.forEach(number => {
      ['title', 'subtitle'].forEach(field => {
        const key = 'assessment.topics.' + number + '.' + field;
        assert.notEqual(i18n.t(key), '[[' + key + ']]', locale + ': ' + key);
      });
    });
    itemKeys.forEach(itemKey => {
      const key = 'assessment.items.' + itemKey + '.criterion';
      assert.notEqual(i18n.t(key), '[[' + key + ']]', locale + ': ' + key);
    });
    [
      'resultTitle', 'resultSaved', 'findingsCount', 'kpiIncompleteWarning',
      'todayReport', 'nextLine', 'teamMemberTitle', 'teamHint', 'syncing',
      'synced', 'syncFailed', 'syncOffline', 'savedByOtherTitle',
      'savedByOtherMessage', 'lineSelection', 'calculationNote'
    ].forEach(key => {
      const translationPath = 'assessment.ui.' + key;
      assert.notEqual(i18n.t(translationPath), '[[' + translationPath + ']]', locale + ': ' + translationPath);
    });
  });
  const indexHtml = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(indexHtml, /data-i18n="assessment\.ui\.calculationNote"/);
  i18n.setLocale('en');
  assert.match(i18n.t('assessment.items.item_1_1.criterion'), /^Loading table clean/);
  i18n.setLocale('vi');
  assert.match(i18n.t('assessment.items.item_1_1.criterion'), /^Bàn cấp hàng sạch/);
  i18n.setLocale('lo');
  assert.match(i18n.t('assessment.items.item_1_1.criterion'), /^ໂຕະປ້ອນວຽກສະອາດ/);
  assert.deepEqual(i18n.getValidationIssues(), []);
});

test('report translations cover app lookups and preserve dynamic line data in every locale', () => {
  const sandbox = { window: null };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  SUPPORTED_LOCALES.forEach(locale => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'locales', locale + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: 'locales/' + locale + '.js' });
  });
  const catalogs = JSON.parse(JSON.stringify(sandbox.NISE_LOCALES));
  const i18n = createI18n({ catalogs, logger: makeLogger() });
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  const helperSource = app.match(/const rT = ([^\n]+);/);
  assert.ok(helperSource, 'report translation helper should be present');
  const reportTranslate = vm.runInNewContext(`(${helperSource[1]})`, { I18N: { t: key => key } });
  assert.equal(reportTranslate('reports.common.allLines'), 'reports.common.allLines');
  assert.equal(reportTranslate('common.allLines'), 'reports.common.allLines');
  const gradeSource = app.match(/const reportGrade = ([^\n]+);/);
  assert.ok(gradeSource, 'report grade labels should be localized');
  const gradeLabel = vm.runInNewContext(`(${gradeSource[1]})`, { rT: key => key });
  assert.equal(gradeLabel('ผ่าน'), 'reports.daily.pass');
  assert.equal(gradeLabel('ไม่ผ่าน'), 'reports.daily.fail');
  const keys = new Set([
    ...Array.from(app.matchAll(/(?:rT|I18N\.t)\(['"]([^'"]+)['"]/g), match => match[1]),
    ...Array.from(app.matchAll(/(?:text|attr)\([^,\n]+,\s*['"]([^'"]+)['"]/g), match => match[1]),
    ...Array.from(app.matchAll(/periodText\(['"]([^'"]+)['"]/g), match => 'reports.period.' + match[1]),
    ...catalogLeafKeys(catalogs.th.reports.action, 'reports.action'),
    ...catalogLeafKeys(catalogs.th.reports.period, 'reports.period')
  ].filter(key => key.startsWith('reports.') && !key.endsWith('.')));

  assert.ok(keys.size > 0, 'report translation lookups should be present in app.js');
  const lineLabels = { th:'ไลน์', en:'Line', vi:'Chuyền', lo:'ສາຍ' };
  SUPPORTED_LOCALES.forEach(locale => {
    i18n.setLocale(locale);
    keys.forEach(key => assert.notEqual(i18n.t(key), '[[' + key + ']]', locale + ': ' + key));
    assert.equal(i18n.t('reports.period.line'), lineLabels[locale]);
    const tooltip = i18n.t('reports.daily.weeklyPointTitle', {
      line: 'NYG1 Line 04',
      date: '15/12/2569',
      score: '95.5'
    });
    assert.ok(tooltip.includes('NYG1 Line 04'), locale + ': tooltip should retain the line name');
    assert.ok(tooltip.includes('15/12/2569'), locale + ': tooltip should retain the date');
    assert.ok(tooltip.includes('95.5'), locale + ': tooltip should retain the score');
    assert.ok(i18n.t('reports.action.viewFindingPhotos', { count: 2 }).includes('2'), locale + ': photo count should be interpolated');
    assert.ok(i18n.t('reports.period.slide.lines', { n: 4 }).includes('4'), locale + ': slide line count should be interpolated');
    assert.ok(i18n.t('reports.period.slide.vs', { p: 'Week 50' }).includes('Week 50'), locale + ': slide comparison period should be interpolated');
    assert.ok(i18n.t('reports.period.scopeSubtitle', {
      buPrefix: 'BU NYG1 · ',
      lineCount: i18n.t('reports.period.lineCount', { count: 4 }),
      assessmentCount: i18n.t('reports.period.assessmentCount', { count: 12 })
    }).includes('NYG1'), locale + ': selected BU should be retained');
  });
  assert.deepEqual(i18n.getValidationIssues(), []);
});

test('Executive and admin translations cover app lookups and markup in every locale', () => {
  const sandbox = { window: null };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  SUPPORTED_LOCALES.forEach(locale => {
    const source = fs.readFileSync(path.join(__dirname, '..', 'locales', locale + '.js'), 'utf8');
    vm.runInContext(source, sandbox, { filename: 'locales/' + locale + '.js' });
  });
  const catalogs = JSON.parse(JSON.stringify(sandbox.NISE_LOCALES));
  const i18n = createI18n({ catalogs, logger: makeLogger() });
  const app = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  const keys = new Set([
    ...Array.from(app.matchAll(/\bXT\(\s*['"]([^'"]+)['"]/g), match => 'executive.' + match[1]),
    ...Array.from(app.matchAll(/\bMT\(\s*['"]([^'"]+)['"]/g), match => 'manage.' + match[1]),
    ...Array.from(app.matchAll(/\btop\(['"]([^'"]+)['"]\)/g), match => 'executive.' + match[1]),
    ...Array.from(html.matchAll(/data-i18n(?:-[\w-]+)?="((?:executive|manage)\.[^"]+)"/g), match => match[1]),
    'executive.modal.zeroInCalculation',
    'executive.modal.hasAuditData',
    'manage.admin.authenticatedTitle',
    'manage.admin.signInHint',
    'manage.admin.authenticatedAs',
    'manage.admin.signInFailed',
    'manage.lineModel.active',
    'manage.lineModel.inactive'
  ]);

  assert.ok(keys.size > 0, 'Executive and admin lookups should be present');
  SUPPORTED_LOCALES.forEach(locale => {
    i18n.setLocale(locale);
    keys.forEach(key => assert.notEqual(i18n.t(key), '[[' + key + ']]', locale + ': ' + key));
    assert.ok(i18n.t('executive.ui.weekShort', {number: 51}).includes('51'), locale + ': chart week labels should interpolate');
  });
  assert.match(html, /data-i18n="executive\.ui\.export"/);
  assert.deepEqual(i18n.getValidationIssues(), []);
});
