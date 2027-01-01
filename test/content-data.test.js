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

test('every category can fill a 10-round session without repeats in each language and level', () => {
  for (const cat of content.categories) {
    for (const lang of ['en', 'tr']) {
      const mine = cat.items.filter(i => !i.langs || i.langs.includes(lang));
      assert.ok(mine.length >= 25, `${cat.id} has only ${mine.length} items for ${lang}`);
      for (const level of [1, 2]) {
        const n = mine.filter(i => i.level === level).length;
        assert.ok(n >= 10, `${cat.id} has only ${n} level ${level} items for ${lang}`);
      }
      const labels = mine.map(i => i.answers[lang]);
      assert.equal(new Set(labels).size, labels.length, `${cat.id} has a repeated ${lang} answer`);
    }
  }
});

test('no alcohol, weapon or wilted-flower emoji in any clue', () => {
  const banned = ['🍺','🍻','🍷','🍸','🍹','🍾','🥂','🥃','🍶','🗡️','🔪','🔫','💣','⚔️','🚬','🥀'];
  for (const cat of content.categories) {
    for (const it of cat.items) for (const b of banned) assert.ok(!it.clue.includes(b), `${it.id} shows ${b}`);
  }
});

test('Halloween, Valentine\'s Day, Easter and Diwali are asked in English only, and the wedding clue shows no church', () => {
  const items = content.categories.find(c => c.id === 'holidays').items;
  for (const id of ['halloween', 'valentines', 'easter', 'diwali']) assert.deepEqual(items.find(i => i.id === id).langs, ['en']);
  assert.ok(!items.some(i => i.clue.includes('💒')));
});
