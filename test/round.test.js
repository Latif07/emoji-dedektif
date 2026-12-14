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
