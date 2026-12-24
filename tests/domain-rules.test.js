const assert = require('node:assert/strict');
const test = require('node:test');
const { topicScore, processScore, hitOf, totalOf, latestBy, latestPerAuditor } = require('../domain-rules.js');

test('keeps ratio scoring behavior for null and unanswered criteria', () => {
  const topic = { first: 0, n: 3, points: 6 };
  assert.equal(topicScore(topic, [1, 0, null], 'ratio'), 3);
  assert.equal(topicScore(topic, [null, null, null], 'ratio'), null);
});

test('keeps process score denominator and treats an all-null topic as zero in the report aggregate', () => {
  const result = processScore([
    { first: 0, n: 2, points: 6 },
    { first: 2, n: 3, points: 4 }
  ], [1, null, 0, 1, 1], 'ratio');
  assert.deepEqual(result, {
    topicScores: [6, 8 / 3],
    score: 6 + 8 / 3,
    maximum: 10,
    percent: (6 + 8 / 3) / 10 * 100
  });

  assert.deepEqual(processScore([{ first: 0, n: 2, points: 6 }], [null, null], 'ratio'), {
    topicScores: [null],
    score: 0,
    maximum: 6,
    percent: 0
  });
});

test('preserves KPI hit caps and weighted total behavior with missing KPI values', () => {
  const weights = [15, 15, 20, 50];
  assert.equal(hitOf('100', '110'), 100);
  assert.equal(hitOf('0', '0'), null);
  assert.equal(totalOf({
    effT: 100, effA: 80,
    qT: 100, qA: 90,
    ptpT: 100, ptpA: 50
  }, 100, false, weights), 85.5);
  assert.equal(totalOf({ effT: '', effA: '' }, 100, false, weights), 100);
  assert.equal(totalOf({ effT: '', effA: '' }, 100, true, weights), 50);
});

test('selects latest records by source timestamp within the date-based group', () => {
  const records = [
    { id: 'before-midnight', date: '2026-12-01', line: 'Line 1', auditor: 'A', ts: '2026-12-01 23:58:00' },
    { id: 'after-midnight', date: '2026-12-01', line: 'Line 1', auditor: 'A', ts: '2026-12-02 00:01:00' },
    { id: 'next-business-date', date: '2026-12-02', line: 'Line 1', auditor: 'A', ts: '2026-12-02 00:02:00' }
  ];
  const latest = latestBy(records, record => `${record.date}|${record.line}|${record.auditor}`);
  assert.deepEqual([...latest.values()].map(record => record.id), [
    'after-midnight',
    'next-business-date'
  ]);
});

test('selects the latest record per actual auditor, line, and date', () => {
  const records = [
    { id: 'old-a', date: '2026-12-01', line: 'Line 1', auditor: 'Auditor 1', auditorName: '  A Person ', ts: '2026-12-01 08:00:00' },
    { id: 'b', date: '2026-12-01', line: 'Line 1', auditor: 'Auditor 2', auditorName: 'B Person', ts: '2026-12-01 08:30:00' },
    { id: 'new-a', date: '2026-12-01', line: 'Line 1', auditor: 'Auditor 3', auditorName: 'a person', ts: '2026-12-01 09:00:00' },
    { id: 'next-day-a', date: '2026-12-02', line: 'Line 1', auditor: 'Auditor 1', auditorName: 'A Person', ts: '2026-12-02 08:00:00' }
  ];

  assert.deepEqual([...latestPerAuditor(records).values()].map(record => record.id), [
    'new-a',
    'b',
    'next-day-a'
  ]);
});
