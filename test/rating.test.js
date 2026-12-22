import { test } from 'node:test';
import assert from 'node:assert/strict';
import { caseStars, previousKey, currentStreak, recordPlay } from '../www/js/rating.js';

test('case stars follow the point thresholds', () => {
  assert.deepEqual([0, 35, 40, 65, 70, 85, 90, 100].map(caseStars), [0, 0, 1, 1, 2, 2, 3, 3]);
});

test('previousKey crosses month and year borders', () => {
  assert.equal(previousKey('2027-01-01'), '2026-12-31');
  assert.equal(previousKey('2028-03-01'), '2028-02-29');
});

test('streak grows day by day, counts a day once and restarts after a gap', () => {
  let s = recordPlay(undefined, '2026-12-20');
  assert.deepEqual(s, { last: '2026-12-20', count: 1 });
  assert.equal(recordPlay(s, '2026-12-20'), s);
  s = recordPlay(s, '2026-12-21');
  assert.equal(s.count, 2);
  assert.equal(currentStreak(s, '2026-12-22'), 2);
  assert.equal(currentStreak(s, '2026-12-23'), 0);
  assert.equal(recordPlay(s, '2026-12-25').count, 1);
});

test('a broken saved streak is treated as none', () => {
  assert.equal(currentStreak({ last: '2026-12-22', count: 'x' }, '2026-12-22'), 0);
});
