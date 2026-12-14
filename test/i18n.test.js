import { test } from 'node:test';
import assert from 'node:assert/strict';
import { t, KEYS } from '../www/js/i18n.js';

test('every key has an English and a Turkish string', () => {
  for (const k of KEYS) {
    assert.ok(t('en', k), `en missing ${k}`);
    assert.ok(t('tr', k), `tr missing ${k}`);
  }
});

test('unknown key returns the key itself', () => {
  assert.equal(t('tr', 'nope'), 'nope');
});
