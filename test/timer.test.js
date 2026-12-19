import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCountdown } from '../www/js/timer.js';

function fakeClock() {
  let time = 0;
  let timer = null;
  return {
    now: () => time,
    advance: ms => { time += ms; },
    setTimer: fn => { timer = fn; return 1; },
    clearTimer: () => { timer = null; },
    fire: () => timer && timer(),
    active: () => timer !== null,
  };
}

test('reports the full time on start and counts down', () => {
  const clock = fakeClock();
  const ticks = [];
  const cd = createCountdown({ ms: 1000, every: 100, onTick: r => ticks.push(r), onEnd: () => {}, ...clock });
  cd.start();
  assert.equal(ticks[0], 1000);
  clock.advance(400);
  clock.fire();
  assert.equal(ticks.at(-1), 600);
});

test('calls onEnd exactly once when time runs out', () => {
  const clock = fakeClock();
  let ends = 0;
  const cd = createCountdown({ ms: 500, every: 100, onTick: () => {}, onEnd: () => ends++, ...clock });
  cd.start();
  clock.advance(600);
  clock.fire();
  clock.fire();
  assert.equal(ends, 1);
  assert.equal(clock.active(), false);
});

test('stop prevents onEnd from firing later', () => {
  const clock = fakeClock();
  let ends = 0;
  const cd = createCountdown({ ms: 500, every: 100, onTick: () => {}, onEnd: () => ends++, ...clock });
  cd.start();
  cd.stop();
  clock.advance(1000);
  clock.fire();
  assert.equal(ends, 0);
});

test('restarting resets the deadline', () => {
  const clock = fakeClock();
  const cd = createCountdown({ ms: 1000, every: 100, onTick: () => {}, onEnd: () => {}, ...clock });
  cd.start();
  clock.advance(900);
  cd.start();
  assert.equal(cd.remaining(), 1000);
});
