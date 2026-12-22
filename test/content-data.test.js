import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateContent } from '../www/js/content.js';

const content = JSON.parse(readFileSync('www/data/content.json', 'utf8'));

test('shipped content is valid', () => {
  assert.deepEqual(validateContent(content), []);
});

test('has eight categories with at least 10 items each', () => {
  const ids = content.categories.map(c => c.id).sort();
  assert.deepEqual(ids, ['animals', 'cities', 'countries', 'food', 'fruits', 'holidays', 'sports', 'vehicles']);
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

test('clues never show the answer emoji itself, per category', () => {
  const banned = {
    animals: ['🐶','🐕','🦮','🐱','🐈','🐠','🐟','🐎','🐴','🐮','🐄','🐷','🐖','🐑','🐏','🐔','🐓','🐇','🐰','🦁','🐘','🐒','🐵','🙊','🦉','🦆','🐸','🐧','🐬','🐳','🐋'],
    fruits: ['🍎','🍏','🍌','🍇','🍓','🍉','🍊','🍋','🍒','🍍','🍑','🍐','🥝','🥭','🥥','🫐'],
    food: ['🍕','🍔','🍦','🍨','🍫','🥚','🍚','🍲','🍰','🎂','🍯','🍿'],
    sports: ['⚽','🏀','🏊','🏃','🎿','🚴','🥊','🏐','🤸','⛳'],
    vehicles: ['🚗','🚌','🚆','✈️','🛫','⛵','🚲','🚁','🚀','🚢','🚜'],
  };
  for (const [id, set] of Object.entries(banned)) {
    const cat = content.categories.find(c => c.id === id);
    for (const it of cat.items) {
      for (const ch of [...it.clue]) assert.ok(!set.includes(ch), `${it.id} clue shows ${ch}`);
    }
  }
});

test('every category can fill a 10-round session without repeats in each language', () => {
  for (const cat of content.categories) {
    for (const lang of ['en', 'tr']) {
      const n = cat.items.filter(i => !i.langs || i.langs.includes(lang)).length;
      assert.ok(n >= 10, `${cat.id} has only ${n} items for ${lang}`);
    }
  }
});

test('no alcohol, weapon or wilted-flower emoji in any clue', () => {
  const banned = ['🍺','🍻','🍷','🍸','🍹','🍾','🥂','🥃','🍶','🗡️','🔪','🔫','💣','⚔️','🚬','🥀'];
  for (const cat of content.categories) {
    for (const it of cat.items) for (const b of banned) assert.ok(!it.clue.includes(b), `${it.id} shows ${b}`);
  }
});
