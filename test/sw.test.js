import { test } from 'node:test';
import assert from 'node:assert/strict';

// The worker runs against fakes of the service worker globals.
const handlers = {};
const stored = new Map();
let online = true;
let status = 200;
let claimed = false;
let skipped = false;

Object.assign(globalThis, {
  self: {
    addEventListener: (name, fn) => { handlers[name] = fn; },
    skipWaiting: () => { skipped = true; },
    clients: { claim: async () => { claimed = true; } },
  },
  caches: { open: async () => ({
    put: async (req, res) => { stored.set(req.url, res); },
    match: async req => stored.get(req.url),
  }) },
  location: { origin: 'https://game.test' },
});
globalThis.fetch = async req => {
  if (!online) throw new Error('offline');
  return new Response(`live ${req.url}`, { status });
};

await import('../www/sw.js');

function request(url, method = 'GET') {
  let answer = null;
  handlers.fetch({ request: { url, method }, respondWith: p => { answer = p; } });
  return answer;
}

test('a new worker takes over at once', async () => {
  handlers.install({});
  handlers.activate({ waitUntil: p => p });
  await Promise.resolve();
  assert.ok(skipped);
  assert.ok(claimed);
});

test('other sites and non-GET requests are left to the browser', () => {
  assert.equal(request('https://elsewhere.test/a'), null);
  assert.equal(request('https://game.test/a', 'POST'), null);
});

test('the network is preferred and the copy is used when offline', async () => {
  const url = 'https://game.test/index.html';
  assert.equal(await (await request(url)).text(), `live ${url}`);
  online = false;
  assert.equal(await (await request(url)).text(), `live ${url}`);
  await assert.rejects(request('https://game.test/never-seen'), /offline/);
  online = true;
});

test('error answers are passed on but not cached', async () => {
  status = 404;
  const url = 'https://game.test/missing';
  assert.equal((await request(url)).status, 404);
  assert.equal(stored.has(url), false);
  status = 200;
});
