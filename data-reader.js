(function (root) {
  const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
  const FILE_PATTERN = /^[a-z0-9_-]+\.json$/i;

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function stableStringify(value) {
    if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
    if (isObject(value)) {
      return '{' + Object.keys(value).sort().map(key =>
        JSON.stringify(key) + ':' + stableStringify(value[key])
      ).join(',') + '}';
    }
    return JSON.stringify(value);
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function groupFindings(rows) {
    const groups = new Map();
    rows.forEach(finding => {
      const trimmedNote = typeof finding.note === 'string' ? finding.note.trim() : '';
      const note = trimmedNote && trimmedNote !== '.' ? trimmedNote : null;
      const groupType = note == null ? 'topic' : 'note';
      const groupValue = note == null ? finding.topicNo : note;
      const key = JSON.stringify([finding.auditId, groupType, groupValue]);
      let group = groups.get(key);
      if (!group) {
        group = {
          auditId: finding.auditId,
          note,
          topicNo: note == null ? finding.topicNo : null,
          topicNos: [],
          findings: []
        };
        groups.set(key, group);
      }
      if (!group.topicNos.includes(finding.topicNo)) group.topicNos.push(finding.topicNo);
      group.findings.push(finding);
    });
    return [...groups.values()];
  }

  function matchFindings(rows, auditIds, topicCode) {
    const auditIdSet = new Set(auditIds.map(String));
    const itemPrefix = topicCode + '.';
    return rows.filter(finding =>
      auditIdSet.has(String(finding.auditId)) &&
      typeof finding.itemCode === 'string' &&
      finding.itemCode.startsWith(itemPrefix)
    );
  }

  function getLatestIssueStatuses(issues, asOfDate) {
    if (!Array.isArray(issues)) throw new Error('issues must be an array');
    if (asOfDate != null) validateDate(asOfDate, 'asOfDate');
    const latestByIssue = new Map();
    issues.forEach((issue, index) => {
      const label = 'issue state ' + (index + 1);
      if (!isObject(issue)) throw new Error(label + ' must be an object');
      validateDate(issue.date, label + '.date');
      if (typeof issue.line !== 'string' || !issue.line.trim()) {
        throw new Error(label + ' has no valid line');
      }
      if (!Number.isInteger(issue.topic) || issue.topic < 1) {
        throw new Error(label + ' has no valid topic');
      }
      if (typeof issue.status !== 'string' || !issue.status.trim()) {
        throw new Error(label + ' has no valid status');
      }
      if (asOfDate != null && issue.date > asOfDate) return;

      const key = JSON.stringify([issue.line, issue.topic]);
      const previous = latestByIssue.get(key);
      if (!previous || issue.date >= previous.date) latestByIssue.set(key, issue);
    });

    return [...latestByIssue.values()];
  }

  function countLatestIssueStatuses(issues, asOfDate) {
    const counts = { open: 0, close: 0, previousOpen: 0 };
    getLatestIssueStatuses(issues, asOfDate).forEach(issue => {
      if (issue.status === 'Done') counts.close++;
      else {
        counts.open++;
        if (asOfDate != null && issue.date < asOfDate) counts.previousOpen++;
      }
    });
    return counts;
  }

  function validateDate(value, label) {
    if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
      throw new Error(label + ' must be a valid YYYY-MM-DD date');
    }
    const parsed = new Date(value + 'T00:00:00Z');
    if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
      throw new Error(label + ' must be a valid YYYY-MM-DD date');
    }
  }

  function validateRecord(record, file, index) {
    const label = file + ' record ' + (index + 1);
    if (!isObject(record)) throw new Error(label + ' must be a JSON object');
    if (typeof record.id !== 'string' || !record.id.trim()) throw new Error(label + ' has no valid id');
    validateDate(record.date, label + '.date');
    if (typeof record.ts !== 'string' || !record.ts.trim()) throw new Error(label + ' has no valid ts');
    if (typeof record.line !== 'string' || !record.line.trim()) throw new Error(label + ' has no valid line');
    if (typeof record.auditor !== 'string' || !record.auditor.trim()) throw new Error(label + ' has no valid auditor');
    if (typeof record.type !== 'string' || !record.type.trim()) throw new Error(label + ' has no valid type');
    if (!Array.isArray(record.scores) || !record.scores.length ||
        record.scores.some(score => score !== 0 && score !== 1)) {
      throw new Error(label + '.scores must contain binary scores');
    }
    if (record.assessment_item_ids != null) {
      if (!Array.isArray(record.assessment_item_ids) ||
          record.assessment_item_ids.length !== record.scores.length ||
          record.assessment_item_ids.some(id => typeof id !== 'string' || !id.trim()) ||
          new Set(record.assessment_item_ids).size !== record.assessment_item_ids.length) {
        throw new Error(label + '.assessment_item_ids must be unique non-empty IDs matching scores');
      }
    } else if (record.scores.length !== 73) {
      throw new Error(label + '.scores must contain exactly 73 binary scores unless assessment_item_ids are provided');
    }
    if (!isObject(record.notes)) throw new Error(label + '.notes must be an object');
    if (!isObject(record.photos)) throw new Error(label + '.photos must be an object');
    if (!isObject(record.k)) throw new Error(label + '.k must be an object');
    if (record.acts != null && !isObject(record.acts)) throw new Error(label + '.acts must be an object');
  }

  function createDataReader(options) {
    options = options || {};
    const fetchJson = options.fetch || root.fetch.bind(root);
    const manifestPath = options.manifestPath || 'data/manifest.json';
    const lineConfigPath = options.lineConfigPath || 'data/line.json';
    const auditorConfigPath = options.auditorConfigPath || 'data/auditor.json';
    const assessmentPath = options.assessmentPath || 'data/assessment.json';
    const findingsPath = options.findingsPath || 'data/audit-findings.json';
    let snapshotPromise = null;
    let findingsPromise = null;

    async function readJson(path) {
      const response = await fetchJson(path, { cache: 'no-store' });
      if (!response || !response.ok) {
        const status = response && response.status ? ' (HTTP ' + response.status + ')' : '';
        throw new Error('Unable to load ' + path + status);
      }
      try {
        return await response.json();
      } catch (error) {
        throw new Error('Invalid JSON in ' + path + ': ' + error.message);
      }
    }

    async function loadSnapshot() {
      const manifest = await readJson(manifestPath);
      if (!isObject(manifest) || !Array.isArray(manifest.files) || !manifest.files.length) {
        throw new Error(manifestPath + ' must contain a non-empty files array');
      }

      const files = manifest.files;
      if (files.some(file => typeof file !== 'string' || !FILE_PATTERN.test(file)) ||
          new Set(files).size !== files.length) {
        throw new Error(manifestPath + ' contains an invalid or duplicate filename');
      }

      const recordsById = new Map();
      const firstSourceById = new Map();

      for (const file of files) {
        const rows = await readJson('data/' + file);
        if (!Array.isArray(rows)) throw new Error('data/' + file + ' must contain a JSON array');

        rows.forEach((record, index) => {
          validateRecord(record, file, index);
          if (record.type !== 'Self') return;
          const previous = recordsById.get(record.id);
          if (previous) {
            if (stableStringify(previous) !== stableStringify(record)) {
              throw new Error('Conflicting duplicate audit id in ' + firstSourceById.get(record.id) + ' and ' + file);
            }
            return;
          }
          recordsById.set(record.id, record);
          firstSourceById.set(record.id, file);
        });
      }

      return {
        records: [...recordsById.values()],
        sourceFiles: files.slice()
      };
    }

    function load() {
      if (!snapshotPromise) {
        snapshotPromise = loadSnapshot().catch(error => {
          snapshotPromise = null;
          throw error;
        });
      }
      return snapshotPromise.then(snapshot => ({
        records: clone(snapshot.records),
        sourceFiles: snapshot.sourceFiles.slice()
      }));
    }

    async function getAudits(from, to) {
      if (from != null) validateDate(from, 'from');
      if (to != null) validateDate(to, 'to');
      if (from != null && to != null && from > to) throw new Error('from must not be after to');
      const { records } = await load();
      return records.filter(record =>
        (from == null || record.date >= from) &&
        (to == null || record.date <= to)
      );
    }

    async function getKPI(from, to) {
      const records = await getAudits(from, to);
      return records.map(record => ({
        date: record.date,
        line: record.line,
        ts: record.ts,
        eff: record.k.effA,
        h1: record.k.h1,
        ms: record.k.ms,
        hc: record.k.hc
      }));
    }

    async function getAssessment() {
      const rows = await readJson(assessmentPath);
      if (!Array.isArray(rows) || !rows.length) {
        throw new Error(assessmentPath + ' must contain a non-empty assessment array');
      }

      const seenIds = new Set();
      const topics = new Map();
      rows.forEach((item, index) => {
        const label = assessmentPath + ' item ' + (index + 1);
        if (!isObject(item)) throw new Error(label + ' must be a JSON object');
        if (typeof item.item_id !== 'string' || !/^\d+\.\d+$/.test(item.item_id)) {
          throw new Error(label + ' has no valid item_id');
        }
        if (seenIds.has(item.item_id)) throw new Error(assessmentPath + ' contains duplicate item_id ' + item.item_id);
        seenIds.add(item.item_id);
        if (typeof item.section_code !== 'string' || !item.section_code.trim()) throw new Error(label + ' has no valid section_code');
        if (!Number.isInteger(item.topic_no) || item.topic_no < 1) throw new Error(label + ' has no valid topic_no');
        if (!Number.isInteger(item.sub_no) || item.sub_no < 1) throw new Error(label + ' has no valid sub_no');
        if (item.item_id !== item.topic_no + '.' + item.sub_no) throw new Error(label + '.item_id must match topic_no and sub_no');
        if (typeof item.topic_title !== 'string' || !item.topic_title.trim()) throw new Error(label + ' has no valid topic_title');
        if (typeof item.topic_subtitle !== 'string' || !item.topic_subtitle.trim()) throw new Error(label + ' has no valid topic_subtitle');
        if (typeof item.criterion !== 'string' || !item.criterion.trim()) throw new Error(label + ' has no valid criterion');
        if (typeof item.topic_points !== 'number' || !Number.isFinite(item.topic_points) || item.topic_points <= 0) {
          throw new Error(label + ' has no valid topic_points');
        }
        if (item.sub_count != null && (!Number.isInteger(item.sub_count) || item.sub_count < 1)) {
          throw new Error(label + ' has no valid sub_count');
        }
        if (item.sub_points != null &&
            (typeof item.sub_points !== 'number' || !Number.isFinite(item.sub_points) || item.sub_points <= 0)) {
          throw new Error(label + ' has no valid sub_points');
        }

        const topic = topics.get(item.topic_no);
        if (topic) {
          if (topic.section_code !== item.section_code || topic.topic_title !== item.topic_title ||
              topic.topic_subtitle !== item.topic_subtitle || topic.topic_points !== item.topic_points) {
            throw new Error(assessmentPath + ' has inconsistent topic metadata for topic ' + item.topic_no);
          }
          if (topic.subNos.has(item.sub_no)) throw new Error(assessmentPath + ' contains duplicate sub_no in topic ' + item.topic_no);
          topic.subNos.add(item.sub_no);
        } else {
          topics.set(item.topic_no, {
            section_code: item.section_code,
            topic_title: item.topic_title,
            topic_subtitle: item.topic_subtitle,
            topic_points: item.topic_points,
            subNos: new Set([item.sub_no])
          });
        }
      });

      return rows.map(clone);
    }

    async function getFindings(date) {
      if (date != null) validateDate(date, 'date');
      if (!findingsPromise) {
        findingsPromise = readJson(findingsPath).then(rows => {
          if (!Array.isArray(rows)) throw new Error(findingsPath + ' must contain a JSON array');

          const seenIds = new Set();
          rows.forEach((finding, index) => {
            const label = findingsPath + ' record ' + (index + 1);
            if (!isObject(finding)) throw new Error(label + ' must be a JSON object');
            if (typeof finding.findingId !== 'string' || !finding.findingId.trim()) {
              throw new Error(label + ' has no valid findingId');
            }
            if (seenIds.has(finding.findingId)) {
              throw new Error(findingsPath + ' contains duplicate findingId ' + finding.findingId);
            }
            seenIds.add(finding.findingId);
            if (typeof finding.auditId !== 'string' || !finding.auditId.trim()) {
              throw new Error(label + ' has no valid auditId');
            }
            validateDate(finding.date, label + '.date');
            if (typeof finding.line !== 'string' || !finding.line.trim()) {
              throw new Error(label + ' has no valid line');
            }
            if (typeof finding.type !== 'string' || !finding.type.trim()) {
              throw new Error(label + ' has no valid type');
            }
            if (!Number.isInteger(finding.topicNo) || finding.topicNo < 1) {
              throw new Error(label + ' has no valid topicNo');
            }
            if (typeof finding.itemCode !== 'string' || !finding.itemCode.trim()) {
              throw new Error(label + ' has no valid itemCode');
            }
            if (finding.findingId !== finding.auditId + ':' + finding.itemCode) {
              throw new Error(label + '.findingId must match auditId and itemCode');
            }
            if (typeof finding.category !== 'string' || !finding.category.trim()) {
              throw new Error(label + ' has no valid category');
            }
            if (typeof finding.criteria !== 'string' || !finding.criteria.trim()) {
              throw new Error(label + ' has no valid criteria');
            }
            if (finding.note != null && typeof finding.note !== 'string') {
              throw new Error(label + '.note must be a string or null');
            }
            if (!Array.isArray(finding.photos) ||
                finding.photos.some(photo => typeof photo !== 'string' || !photo.trim())) {
              throw new Error(label + '.photos must contain non-empty strings');
            }
            if (finding.sourceRow != null &&
                (!Number.isInteger(finding.sourceRow) || finding.sourceRow < 2)) {
              throw new Error(label + ' has no valid sourceRow');
            }
          });
          return rows;
        }).catch(error => {
          findingsPromise = null;
          throw error;
        });
      }

      const rows = await findingsPromise;
      return rows.filter(finding => date == null || finding.date === date).map(clone);
    }

    async function getConfig() {
      const [{ records }, lineModels, auditorModels] = await Promise.all([
        load(),
        readJson(lineConfigPath),
        readJson(auditorConfigPath)
      ]);
      if (!Array.isArray(lineModels)) {
        throw new Error(lineConfigPath + ' must contain a JSON array');
      }
      if (!Array.isArray(auditorModels)) {
        throw new Error(auditorConfigPath + ' must contain a JSON array');
      }
      const seenLines = new Set();
      const lines = lineModels.map((model, index) => {
        const label = lineConfigPath + ' record ' + (index + 1);
        if (!isObject(model)) throw new Error(label + ' must be a JSON object');
        const bu = typeof model.bu === 'string' ? model.bu.trim().toUpperCase() : '';
        const line = typeof model.line === 'string' ? model.line.trim() : '';
        const leader = model.leader == null ? '' : model.leader;
        const image = model.image == null ? '' : model.image;
        if (!bu) throw new Error(label + ' has no valid bu');
        if (!line) throw new Error(label + ' has no valid line');
        if (typeof leader !== 'string') throw new Error(label + '.leader must be a string');
        if (typeof image !== 'string') throw new Error(label + '.image must be a string');
        if (typeof model.active !== 'boolean') throw new Error(label + '.active must be a boolean');
        const key = bu + ' ' + line.replace(/\s+/g, ' ').toUpperCase();
        if (seenLines.has(key)) throw new Error(lineConfigPath + ' contains duplicate lines');
        seenLines.add(key);
        return {
          name: bu + ' ' + line,
          bu,
          line,
          leader,
          image: image.trim(),
          h1: model.h1 ?? '',
          active: model.active
        };
      });
      const auditors = auditorModels.map((model, index) => {
        const label = auditorConfigPath + ' record ' + (index + 1);
        if (!isObject(model)) throw new Error(label + ' must be a JSON object');
        const bu = typeof model.bu === 'string' ? model.bu.trim().toUpperCase() : '';
        const name = typeof model.name === 'string' ? model.name.trim() : '';
        const position = typeof model.position === 'string' ? model.position.trim() : '';
        const employeeId = model['employee id'] == null ? '' : model['employee id'];
        if (!bu) throw new Error(label + ' has no valid bu');
        if (!name) throw new Error(label + ' has no valid name');
        if (!position) throw new Error(label + ' has no valid position');
        if (typeof employeeId !== 'string') throw new Error(label + '.employee id must be a string');
        return { bu, name, position, employeeId: employeeId.trim() };
      });
      const latestDate = records.reduce((latest, record) =>
        record.date > latest ? record.date : latest, '');
      return {
        lines,
        auditors,
        bus: [...new Set(lines.map(line => line.bu).filter(Boolean))],
        ext: [],
        latestDate
      };
    }

    async function getActions(date) {
      validateDate(date, 'date');
      const records = await getAudits(date, date);
      const latestByKey = new Map();
      records.forEach(record => {
        Object.entries(record.acts || {}).forEach(([topic, action]) => {
          const key = [date, record.line, topic].join('|');
          const previous = latestByKey.get(key);
          if (!previous || record.ts > previous.ts) {
            latestByKey.set(key, {
              ...action,
              key,
              ext: record.ext || '',
              ts: record.ts
            });
          }
        });
      });
      return [...latestByKey.values()].map(({ ts, ...action }) => action);
    }

    return Object.freeze({ load, getAudits, getKPI, getAssessment, getFindings, getConfig, getActions });
  }

  const READ_OPERATIONS = Object.freeze([
    'getConfig',
    'getAudits',
    'getKPI',
    'getAssessment',
    'getFindings',
    'getActions'
  ]);

  function createReadOnlyAdapter(reader) {
    const operations = Object.create(null);
    READ_OPERATIONS.forEach(name => {
      if (!reader || typeof reader[name] !== 'function') {
        throw new TypeError('Read adapter is missing required operation "' + name + '".');
      }
      operations[name] = (...args) => reader[name](...args);
    });

    return Object.freeze({
      operationNames: READ_OPERATIONS,
      call(operation, ...args) {
        if (!Object.prototype.hasOwnProperty.call(operations, operation)) {
          return Promise.reject(new Error('Read-only mode does not allow "' + operation + '".'));
        }
        return operations[operation](...args);
      }
    });
  }

  const api = Object.freeze({
    createDataReader,
    createReadOnlyAdapter,
    groupFindings,
    matchFindings,
    getLatestIssueStatuses,
    countLatestIssueStatuses
  });
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.NiseDataReader = api;
})(typeof globalThis === 'undefined' ? this : globalThis);
