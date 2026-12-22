import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RANKS, rankFor, nextRank } from '../www/js/ranks.js';

test('rank changes exactly at its star threshold', () => {
  assert.equal(rankFor(0), RANKS[0]);
  assert.equal(rankFor(24), RANKS[0]);
  assert.equal(rankFor(25), RANKS[1]);
  assert.equal(rankFor(9999), RANKS.at(-1));
});

test('next rank is null at the top', () => {
  assert.equal(nextRank(0), RANKS[1]);
  assert.equal(nextRank(300), null);
});
