import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRound, applyHint, scoreAnswer } from '../www/js/round.js';

const category = { id: 'fruits', items: [
  { id: 'apple', clue: '🍎', answers: { en: 'Apple', tr: 'Elma' } },
  { id: 'banana', clue: '🍌', answers: { en: 'Banana', tr: 'Muz' } },
  { id: 'grape', clue: '🍇', answers: { en: 'Grape', tr: 'Üzüm' } },
  { id: 'pear', clue: '🍐', answers: { en: 'Pear', tr: 'Armut' } },
]};

test('round has 3 distinct options and the correct answer in the chosen language', () => {
  const r = buildRound(category, 'tr', () => 0);
  assert.equal(r.options.length, 3);
  assert.equal(new Set(r.options).size, 3);
  assert.equal(r.options[r.correctIndex], r.item.answers.tr);
});

test('English language uses English answers', () => {
  const r = buildRound(category, 'en', () => 0.5);
  assert.ok(r.options.includes(r.item.answers.en));
});

test('hint removes one wrong option index', () => {
  const r = buildRound(category, 'en', () => 0);
  const { removedIndex } = applyHint(r);
  assert.notEqual(removedIndex, r.correctIndex);
  assert.ok(removedIndex >= 0 && removedIndex < 3);
});

test('scoring: correct no hint 10, correct after hint 5, wrong 0', () => {
  const r = buildRound(category, 'en', () => 0);
  assert.deepEqual(scoreAnswer(r, r.correctIndex, 0), { correct: true, points: 10 });
  assert.deepEqual(scoreAnswer(r, r.correctIndex, 1), { correct: true, points: 5 });
  const wrong = (r.correctIndex + 1) % 3;
  assert.deepEqual(scoreAnswer(r, wrong, 0), { correct: false, points: 0 });
});

test('category with fewer than 3 items throws', () => {
  assert.throws(() => buildRound({ id: 'x', items: category.items.slice(0, 2) }, 'en'), /at least 3/);
});

test('avoid option skips recently shown items when enough remain', () => {
  for (let i = 0; i < 20; i++) {
    const r = buildRound(category, 'en', Math.random, { avoid: ['apple', 'banana'] });
    assert.ok(!['apple', 'banana'].includes(r.item.id));
  }
});

test('avoid falls back to all items when too few remain', () => {
  const r = buildRound(category, 'en', () => 0, { avoid: ['apple', 'banana', 'grape', 'pear'] });
  assert.equal(r.options.length, 3);
});

test('confusable items are not used as distractors for each other', () => {
  const cat = { id: 'c', items: [
    { id: 'france', clue: 'a', answers: { en: 'France', tr: 'Fransa' }, confusable: ['portugal'] },
    { id: 'portugal', clue: 'b', answers: { en: 'Portugal', tr: 'Portekiz' }, confusable: ['france'] },
    { id: 'japan', clue: 'c', answers: { en: 'Japan', tr: 'Japonya' } },
    { id: 'chile', clue: 'd', answers: { en: 'Chile', tr: 'Şili' } },
  ]};
  for (let i = 0; i < 50; i++) {
    const r = buildRound(cat, 'en');
    if (r.item.id === 'france' || r.item.id === 'portugal') {
      const other = r.item.id === 'france' ? 'Portugal' : 'France';
      assert.ok(!r.options.includes(other), `${r.item.id} round offered ${other}`);
    }
  }
});

test('confusable rule falls back when too few safe distractors remain', () => {
  const cat = { id: 'c', items: [
    { id: 'a', clue: 'a', answers: { en: 'A', tr: 'A' }, confusable: ['b', 'c'] },
    { id: 'b', clue: 'b', answers: { en: 'B', tr: 'B' } },
    { id: 'c', clue: 'c', answers: { en: 'C', tr: 'C' } },
  ]};
  const r = buildRound(cat, 'en', () => 0);
  assert.equal(r.options.length, 3);
});

test('avoiding every shown item gives a session without repeats', () => {
  const cat = { id: 'c', items: Array.from({ length: 10 }, (_, i) => ({ id: `i${i}`, clue: `${i}`, answers: { en: `E${i}`, tr: `T${i}` } })) };
  for (let n = 0; n < 50; n++) {
    const seen = [];
    for (let i = 0; i < 10; i++) seen.push(buildRound(cat, 'tr', Math.random, { avoid: seen }).item.id);
    assert.equal(new Set(seen).size, 10);
  }
});

test('items limited to one language are never asked in the other', () => {
  const cat = { id: 'c', items: [
    { id: 'pun', clue: 'p', langs: ['en'], answers: { en: 'Pun', tr: 'Espri' } },
    { id: 'a', clue: 'a', answers: { en: 'A', tr: 'A' } },
    { id: 'b', clue: 'b', answers: { en: 'B', tr: 'B' } },
  ] };
  const asked = lang => new Set(Array.from({ length: 200 }, () => buildRound(cat, lang).item.id));
  assert.ok(!asked('tr').has('pun'));
  assert.ok(asked('en').has('pun'));
});

const levelled = { id: 'c', items: Array.from({ length: 12 }, (_, i) => ({ id: `i${i}`, clue: `${i}`, level: i < 6 ? 1 : 2, answers: { en: `E${i}`, tr: `T${i}` } })) };

test('easy asks level 1, hard asks level 2 with four options, medium asks both', () => {
  const asked = difficulty => Array.from({ length: 200 }, () => buildRound(levelled, 'tr', Math.random, { difficulty }));
  assert.ok(asked('easy').every(r => r.item.level === 1 && r.options.length === 3));
  assert.ok(asked('hard').every(r => r.item.level === 2 && r.options.length === 4));
  const medium = asked('medium');
  assert.ok(medium.every(r => r.options.length === 3));
  assert.equal(new Set(medium.map(r => r.item.level)).size, 2);
});

test('hint can remove any wrong option of a four-option round, never the right one', () => {
  const r = buildRound(levelled, 'tr', Math.random, { difficulty: 'hard' });
  const removed = new Set(Array.from({ length: 200 }, () => applyHint(r).removedIndex));
  assert.equal(removed.size, 3);
  assert.ok(!removed.has(r.correctIndex));
});

test('distractors never come from another language, so no label appears twice', () => {
  const cat = { id: 'c', items: [
    { id: 't-en', clue: 'p', langs: ['en'], answers: { en: 'Turkey', tr: 'Türkiye' } },
    { id: 't-tr', clue: 'q', langs: ['tr'], answers: { en: 'Turkey', tr: 'Türkiye' } },
    { id: 'a', clue: 'a', answers: { en: 'A', tr: 'A' } },
    { id: 'b', clue: 'b', answers: { en: 'B', tr: 'B' } },
  ] };
  for (let i = 0; i < 100; i++) assert.equal(new Set(buildRound(cat, 'tr').options).size, 3);
});

test('itemId asks exactly that item whatever the level', () => {
  for (let i = 0; i < 20; i++) {
    assert.equal(buildRound(levelled, 'tr', Math.random, { difficulty: 'easy', itemId: 'i9' }).item.id, 'i9');
  }
});
