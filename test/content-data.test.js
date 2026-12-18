import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateContent } from '../www/js/content.js';

const content = JSON.parse(readFileSync('www/data/content.json', 'utf8'));

test('shipped content is valid', () => {
  assert.deepEqual(validateContent(content), []);
});

test('has animals, countries and fruits with at least 10 items each', () => {
  const ids = content.categories.map(c => c.id).sort();
  assert.deepEqual(ids, ['animals', 'countries', 'fruits']);
  for (const c of content.categories) assert.ok(c.items.length >= 10, c.id);
});

test('no emoji is used by two different items anywhere in the pool', () => {
  const seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
  const seen = new Map();
  for (const cat of content.categories) {
    for (const it of cat.items) {
      for (const { segment } of seg.segment(it.clue)) {
        if (segment.trim() === '') continue;
        const owner = seen.get(segment);
        assert.ok(!owner || owner === it.id, `emoji ${segment} used by ${owner} and ${it.id}`);
        seen.set(segment, it.id);
      }
    }
  }
});

test('every item has an explanation in both languages', () => {
  for (const cat of content.categories) {
    for (const it of cat.items) {
      assert.ok(it.why?.en, `${it.id} missing why.en`);
      assert.ok(it.why?.tr, `${it.id} missing why.tr`);
    }
  }
});

test('confusable references point to existing items', () => {
  const ids = new Set(content.categories.flatMap(c => c.items.map(i => i.id)));
  for (const cat of content.categories) {
    for (const it of cat.items) {
      for (const other of it.confusable ?? []) assert.ok(ids.has(other), `${it.id} -> ${other}`);
    }
  }
});

test('animal and fruit clues never show the answer emoji itself', () => {
  const banned = new Set(['🐶','🐕','🦮','🐱','🐈','🐠','🐟','🐎','🐴','🐮','🐄','🐷','🐖','🐑','🐏','🐔','🐓','🐇','🐰','🦁','🐘','🐒','🐵','🙊','🦉','🦆','🐸','🐧','🐬','🐳','🐋','🍎','🍏','🍌','🍇','🍓','🍉','🍊','🍋','🍒','🍍','🍑','🍐','🥝','🥭','🥥','🫐','🍑','🍅']);
  for (const id of ['animals','fruits']) {
    const cat = content.categories.find(c => c.id === id);
    for (const it of cat.items) {
      const chars = [...it.clue];
      for (const ch of chars) assert.ok(!banned.has(ch), `${it.id} clue shows ${ch}`);
    }
  }
});
