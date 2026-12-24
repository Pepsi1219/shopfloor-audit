(function(root) {
  'use strict';

  function topicScore(topic, scores, rule) {
    let pass = 0, answered = 0;
    for (let index = 0; index < topic.n; index++) {
      const value = scores[topic.first + index];
      if (value != null) {
        answered++;
        if (+value === 1) pass++;
      }
    }
    if (!answered) return null;
    return rule === 'all' ? (pass === answered ? topic.points : 0) : topic.points * pass / answered;
  }

  function processScore(topics, scores, rule) {
    const topicScores = topics.map(topic => topicScore(topic, scores, rule));
    const score = topicScores.reduce((total, value) => total + (value || 0), 0);
    const maximum = topics.reduce((total, topic) => total + topic.points, 0);
    return { topicScores, score, maximum, percent: score / maximum * 100 };
  }

  function hitOf(target, actual) {
    target = parseFloat(target);
    actual = parseFloat(actual);
    return target > 0 && actual >= 0 ? Math.min(100, actual / target * 100) : null;
  }

  function totalOf(kpi, processPercent, zeroMissing, weights) {
    const [efficiencyWeight, qualityWeight, ptpWeight, processWeight] = weights;
    const parts = [
      [hitOf(kpi.effT, kpi.effA), efficiencyWeight],
      [hitOf(kpi.qT, kpi.qA), qualityWeight],
      [hitOf(kpi.ptpT, kpi.ptpA), ptpWeight],
      [processPercent, processWeight]
    ].map(part => zeroMissing && part[0] == null ? [0, part[1]] : part).filter(part => part[0] != null);
    const totalWeight = parts.reduce((total, part) => total + part[1], 0);
    return totalWeight ? parts.reduce((total, part) => total + part[0] * part[1], 0) / totalWeight : null;
  }

  function latestBy(records, keyFn) {
    const latest = new Map();
    records.forEach(record => {
      const key = keyFn(record);
      const previous = latest.get(key);
      if (!previous || record.ts > previous.ts) latest.set(key, record);
    });
    return latest;
  }

  function latestPerAuditor(records) {
    return latestBy(records, audit => {
      const auditor = String(audit.auditorName || audit.auditor || '').trim().toLowerCase();
      return `${audit.date}|${audit.line}|${auditor}`;
    });
  }

  const api = Object.freeze({ topicScore, processScore, hitOf, totalOf, latestBy, latestPerAuditor });
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.NiseRules = api;
})(typeof globalThis === 'undefined' ? this : globalThis);
