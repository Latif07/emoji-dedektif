import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DAILY_COUNT, dateKey, dailyQuestions, shareText } from '../www/js/daily.js';

const content = JSON.parse(readFileSync('www/data/content.json', 'utf8'));

test('same day gives the same questions, other days differ', () => {
  assert.deepEqual(dailyQuestions(content, '2026-12-22'), dailyQuestions(content, '2026-12-22'));
  const year = new Set(Array.from({ length: 365 }, (_, i) => JSON.stringify(dailyQuestions(content, dateKey(new Date(2027, 0, 1 + i))))));
  assert.equal(year.size, 365);
});

test('daily uses different categories and only items that work in both languages', () => {
  for (let i = 0; i < 365; i++) {
    const qs = dailyQuestions(content, dateKey(new Date(2027, 0, 1 + i)));
    assert.equal(qs.length, DAILY_COUNT);
    assert.equal(new Set(qs.map(q => q.categoryId)).size, DAILY_COUNT);
    for (const q of qs) {
      const it = content.categories.find(c => c.id === q.categoryId).items.find(x => x.id === q.itemId);
      assert.ok(it && !it.langs);
    }
  }
});

test('date key uses the local calendar day with padding', () => {
  assert.equal(dateKey(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
});

test('share text shows date, squares and total without giving answers', () => {
  assert.equal(shareText('Emoji Dedektif', '2026-12-22', [true, false, true]), 'Emoji Dedektif 22.12.2026\n🟩🟥🟩 2/3');
});
