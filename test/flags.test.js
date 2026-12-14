import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flagCodeOf, flagImageName } from '../www/js/flags.js';

test('flag emoji maps to lowercase ISO code', () => {
  assert.equal(flagCodeOf('🇹🇷'), 'tr');
  assert.equal(flagCodeOf('🇨🇭'), 'ch');
});

test('non-flag clues return null', () => {
  assert.equal(flagCodeOf('🍎'), null);
  assert.equal(flagCodeOf('TR'), null);
  assert.equal(flagCodeOf(''), null);
});

test('flag image name is the Twemoji codepoint filename', () => {
  assert.equal(flagImageName('🇹🇷'), '1f1f9-1f1f7.svg');
});
