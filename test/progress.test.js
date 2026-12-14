import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgress } from '../www/js/progress.js';

function memStore() {
  const m = new Map();
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v) };
}

test('default progress when nothing stored', () => {
  assert.deepEqual(createProgress(memStore()).load(), { stars: 0, bestScore: {} });
});

test('save then load round-trips', () => {
  const store = memStore();
  const p = createProgress(store);
  p.save({ stars: 3, bestScore: { fruits: 40 } });
  assert.deepEqual(createProgress(store).load(), { stars: 3, bestScore: { fruits: 40 } });
});

test('corrupted JSON falls back to defaults', () => {
  const store = memStore();
  store.setItem('emoji-tahmin-v1', '{not json');
  assert.deepEqual(createProgress(store).load(), { stars: 0, bestScore: {} });
});

test('throwing store falls back to in-memory progress', () => {
  const broken = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  const p = createProgress(broken);
  p.save({ stars: 1, bestScore: {} });
  assert.deepEqual(p.load(), { stars: 1, bestScore: {} });
});
