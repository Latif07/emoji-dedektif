import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContent, loadContent } from '../www/js/content.js';

test('valid content has no errors', () => {
  const c = { categories: [{ id: 'fruits', items: [
    { id: 'apple', clue: '🍎', answers: { en: 'Apple', tr: 'Elma' } },
    { id: 'banana', clue: '🍌', answers: { en: 'Banana', tr: 'Muz' } },
    { id: 'grape', clue: '🍇', answers: { en: 'Grape', tr: 'Üzüm' } },
  ]}]};
  assert.deepEqual(validateContent(c), []);
});

test('duplicate clue within a category is reported', () => {
  const c = { categories: [{ id: 'fruits', items: [
    { id: 'a', clue: '🍎', answers: { en: 'Apple', tr: 'Elma' } },
    { id: 'b', clue: '🍎', answers: { en: 'Red apple', tr: 'Kırmızı elma' } },
    { id: 'c', clue: '🍌', answers: { en: 'Banana', tr: 'Muz' } },
  ]}]};
  assert.ok(validateContent(c).some(e => e.includes('duplicate clue')));
});

test('category with fewer than 3 items is reported', () => {
  const c = { categories: [{ id: 'fruits', items: [
    { id: 'a', clue: '🍎', answers: { en: 'Apple', tr: 'Elma' } },
  ]}]};
  assert.ok(validateContent(c).some(e => e.includes('at least 3')));
});

test('missing Turkish answer is reported', () => {
  const c = { categories: [{ id: 'fruits', items: [
    { id: 'a', clue: '🍎', answers: { en: 'Apple' } },
    { id: 'b', clue: '🍌', answers: { en: 'Banana', tr: 'Muz' } },
    { id: 'c', clue: '🍇', answers: { en: 'Grape', tr: 'Üzüm' } },
  ]}]};
  assert.ok(validateContent(c).some(e => e.includes('tr')));
});

test('missing content, ids, clues and throwing loader are all reported', () => {
  assert.deepEqual(validateContent(null), ['no categories']);
  const errors = validateContent({ categories: [{ items: [{ answers: { en: ' ', tr: 'x' } }, {}, null] }] });
  for (const part of ['category without id', 'missing clue', 'missing answer for en']) {
    assert.ok(errors.some(e => e.includes(part)), part);
  }
  assert.throws(() => loadContent({}), /no categories/);
});
