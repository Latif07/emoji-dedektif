import { test, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { startApp } from './harness.mjs';

const content = JSON.parse(readFileSync(new URL('../../www/data/content.json', import.meta.url), 'utf8'));
const items = content.categories.flatMap(c => c.items);

let app;
before(async () => { app = await startApp(); });
afterEach(() => app.closePages());
after(() => app.stop());

const text = (page, sel) => page.locator(sel).textContent();
const saved = page => page.evaluate(() => JSON.parse(localStorage.getItem('emoji-tahmin-v1')));
const active = page => page.evaluate(() => document.querySelector('.screen.active').id);
const openCase = (page, id) => page.click(`.cat[data-id="${id}"]`);
const lang = async page => (await page.evaluate(() => document.documentElement.lang));

async function open(opts) {
  const page = await app.open(opts);
  if (!opts?.expectFailure) await page.waitForSelector('.cat');
  return page;
}

// The right answer of the question on screen, looked up from the shipped content by its clue.
async function answer(page, correct = true) {
  const clue = await text(page, '#clue');
  const l = await lang(page);
  const options = await page.locator('.opt').allTextContents();
  const item = items.find(i => i.clue === clue && options.includes(i.answers[l]));
  assert.ok(item, `unknown clue ${clue}`);
  const right = options.indexOf(item.answers[l]);
  const index = correct ? right : (right + 1) % options.length;
  await page.locator('.opt').nth(index).click();
  return item;
}

async function play(page, pattern) {
  for (const correct of pattern) {
    await answer(page, correct);
    await page.click('#next-btn');
  }
}

const all = (n, v) => Array(n).fill(v);

async function unlockParents(page) {
  await page.click('#parents-btn');
  const [a, b] = (await text(page, '#gate-question')).match(/\d+/g).map(Number);
  await page.locator('#gate-options button', { hasText: new RegExp(`^${a * b}$`) }).click();
}

test('first visit shows the Turkish menu with eight cases and no progress', async () => {
  const page = await open();
  assert.equal(await page.locator('.cat').count(), 8);
  assert.equal(await text(page, '#lang-btn'), '🌐 TR');
  assert.equal(await page.title(), 'Emoji Dedektif');
  assert.match(await text(page, '#stars-line'), /Çaylak · ⭐ 0/);
  assert.match(await text(page, '#rank-next'), /Çırak: 25 ⭐ kaldı/);
  assert.equal(await text(page, '#streak'), '');
  assert.equal(await text(page, '#daily-btn small'), '5 ipucu, her gün yeni');
  assert.deepEqual(page.errors, []);
});

test('language, level and player choices survive a reload', async () => {
  const page = await open();
  await page.click('#lang-btn');
  await page.click('#level-btn');
  await page.click('#players-btn');
  await page.reload();
  await page.waitForSelector('.cat');
  assert.equal(await lang(page), 'en');
  assert.equal(await page.title(), 'Emoji Detective');
  assert.match(await text(page, '#level-btn'), /Level: Hard/);
  assert.match(await text(page, '#players-btn'), /Players: 2/);
  await page.click('#lang-btn');
  await page.click('#players-btn');
  await page.click('#level-btn');
  assert.match(await text(page, '#level-btn'), /Seviye: Kolay/);
  assert.match(await text(page, '#players-btn'), /Oyuncu: 1/);
  assert.equal((await saved(page)).difficulty, 'easy');
});

test('a perfect solo case gives 100 points, three stars, a streak and a best score', async () => {
  const page = await open();
  await openCase(page, 'animals');
  assert.equal(await text(page, '#round-line'), 'Soru 1/10');
  const item = await answer(page);
  assert.match(await text(page, '#feedback'), /Aferin! \+10/);
  assert.equal(await text(page, '#why'), item.why.tr);
  assert.equal(await page.locator('.opt.correct').textContent(), item.answers.tr);
  assert.ok(await page.locator('#combo').isHidden());
  await page.click('#next-btn');
  await play(page, all(2, true));
  await answer(page);
  assert.ok(await page.locator('#combo').isHidden() === false);
  await page.click('#next-btn');
  await play(page, all(6, true));
  assert.equal(await active(page), 'end');
  assert.equal(await text(page, '#end-title'), 'Tebrikler!');
  assert.equal(await text(page, '#end-score'), '✅ 10/10 · 🏅 100');
  assert.equal(await page.getAttribute('#end-stars', 'aria-label'), '3/3 Yıldız');
  assert.equal(await text(page, '#end-streak'), '🔥 1 gün seri');
  assert.ok(await page.locator('#end-review').isHidden());
  assert.ok(await page.locator('#end-copy').isHidden());
  const data = await saved(page);
  assert.equal(data.stars, 10);
  assert.equal(data.bestScore.animals, 100);
  await page.click('#end-menu');
  assert.equal(await active(page), 'menu');
  assert.equal(await text(page, '#streak'), '🔥 1 gün seri');
  assert.match(await page.getAttribute('.cat[data-id="animals"]', 'aria-label'), /En iyi 100, 3\/3/);
});

test('ten different questions are asked in one case', async () => {
  const page = await open();
  await openCase(page, 'food');
  const clues = [];
  for (let i = 0; i < 10; i++) {
    clues.push(await text(page, '#clue'));
    await answer(page);
    await page.click('#next-btn');
  }
  assert.equal(new Set(clues).size, 10);
});

test('crossing a star threshold announces the new rank; play again restarts the case', async () => {
  const page = await open({ storage: { stars: 20, bestScore: {} } });
  await openCase(page, 'fruits');
  await play(page, all(10, true));
  assert.equal(await text(page, '#end-rank'), '🎉 Yeni rütbe: 🧢 Çırak');
  await page.click('#end-again');
  assert.equal(await active(page), 'game');
  assert.equal(await text(page, '#round-line'), 'Soru 1/10');
});

test('the top rank shows a full bar and no next rank', async () => {
  const page = await open({ storage: { stars: 400, bestScore: {} } });
  assert.match(await text(page, '#stars-line'), /Baş Dedektif/);
  assert.equal(await text(page, '#rank-next'), '');
  assert.equal(await page.locator('#rank-bar').getAttribute('style'), 'width: 100%;');
});

test('a poor case says keep looking and the mistakes can be practised without earning stars', async () => {
  const page = await open();
  await openCase(page, 'sports');
  await answer(page, false);
  assert.equal(await page.locator('.opt.wrong').count(), 1);
  assert.match(await text(page, '#feedback'), /^Doğru cevap: .+ \/ .+/);
  await page.click('#next-btn');
  await play(page, all(2, false));
  await play(page, all(7, true));
  assert.equal(await text(page, '#end-title'), 'Tebrikler!');
  assert.equal(await text(page, '#end-review'), '🔁 Yanlışları tekrar et (3)');
  await page.click('#end-review');
  assert.equal(await text(page, '#case-name'), 'Yanlışları tekrar et');
  assert.equal(await text(page, '#round-line'), 'Soru 1/3');
  const before = (await saved(page)).stars;
  await play(page, all(3, true));
  assert.equal(await text(page, '#end-title'), 'Tekrar bitti!');
  assert.ok(await page.locator('#end-stars').isHidden());
  assert.equal((await saved(page)).stars, before);
});

test('all wrong answers end with no stars and encouragement', async () => {
  const page = await open();
  await openCase(page, 'cities');
  await play(page, all(10, false));
  assert.equal(await text(page, '#end-title'), 'İz sürmeye devam!');
  assert.equal(await page.getAttribute('#end-stars', 'aria-label'), '0/3 Yıldız');
  assert.equal((await saved(page)).stars, 0);
});

test('a hint hides one wrong option, works once and halves the points', async () => {
  const page = await open();
  await openCase(page, 'vehicles');
  await page.click('#hint-btn');
  assert.equal(await page.locator('.opt.hidden').count(), 1);
  assert.ok(await page.locator('#hint-btn').isDisabled());
  await page.$eval('#hint-btn', b => { b.disabled = false; b.click(); });
  assert.equal(await page.locator('.opt.hidden').count(), 1);
  await answer(page);
  assert.match(await text(page, '#feedback'), /\+5/);
});

test('only the first tap on a question counts', async () => {
  const page = await open();
  await openCase(page, 'vehicles');
  await answer(page);
  await page.$$eval('.opt', buttons => buttons.forEach(b => b.click()));
  assert.equal(await page.locator('.opt.wrong').count(), 0);
  assert.equal((await saved(page)).stars, 1);
});

test('hard level offers four options and keeps its own best score', async () => {
  const page = await open({ storage: { stars: 0, bestScore: {}, difficulty: 'hard' } });
  await openCase(page, 'animals');
  assert.equal(await page.locator('.opt').count(), 4);
  await answer(page);
  assert.deepEqual((await saved(page)).bestScore, { 'animals:hard': 10 });
});

test('an unknown saved level or timer falls back to medium and no timer', async () => {
  const page = await open({ storage: { stars: 0, bestScore: {}, difficulty: 'insane', timer: 7 } });
  assert.match(await text(page, '#level-btn'), /Orta/);
  await openCase(page, 'animals');
  assert.ok(await page.locator('#timer').isHidden());
});

test('broken saved data starts from zero instead of crashing', async () => {
  const page = await open({ storage: '{oops' });
  assert.match(await text(page, '#stars-line'), /⭐ 0/);
  assert.deepEqual(page.errors, []);
});

test('two players take turns and the higher score wins', async () => {
  const page = await open({ storage: { stars: 0, bestScore: {}, players: 2 } });
  await openCase(page, 'animals');
  assert.equal(await text(page, '#turn-line'), '🔵 Sıra: 1. oyuncu');
  await answer(page);
  assert.equal(await text(page, '#score-line'), '🔵 10 · 🟠 0');
  await page.click('#next-btn');
  assert.equal(await text(page, '#turn-line'), '🟠 Sıra: 2. oyuncu');
  await answer(page, false);
  await page.click('#next-btn');
  await play(page, [true, false, true, false, true, false, true, false]);
  assert.equal(await text(page, '#end-title'), '🏆 1. oyuncu kazandı!');
  assert.equal(await text(page, '#end-score'), '🔵 50 · 🟠 0');
  assert.ok(await page.locator('#end-stars').isHidden());
  assert.deepEqual((await saved(page)).bestScore, {});
});

test('two players: the second can win, and equal scores are a draw (English)', async () => {
  const page = await open({ storage: { stars: 0, bestScore: {}, players: 2, lang: 'en' } });
  await openCase(page, 'animals');
  assert.equal(await text(page, '#turn-line'), '🔵 Turn: Player 1');
  await play(page, [false, true, ...all(8, false)]);
  assert.equal(await text(page, '#end-title'), '🏆 Player 2 wins!');
  await page.click('#end-again');
  await play(page, all(10, true));
  assert.equal(await text(page, '#end-title'), "🤝 It's a draw!");
});

test('leaving a case and opening it again resumes where it was left', async () => {
  const page = await open();
  await openCase(page, 'animals');
  await answer(page);
  await page.click('#next-btn');
  const clue = await text(page, '#clue');
  await page.click('#back-btn');
  await openCase(page, 'animals');
  assert.equal(await text(page, '#round-line'), 'Soru 2/10');
  assert.equal(await text(page, '#clue'), clue);
  // left after answering: comes back on the next question
  await answer(page);
  await page.click('#back-btn');
  await openCase(page, 'animals');
  assert.equal(await text(page, '#round-line'), 'Soru 3/10');
});

test('changing the level or choosing another case starts fresh instead of resuming', async () => {
  const page = await open();
  await openCase(page, 'animals');
  await play(page, [true]);
  await page.click('#back-btn');
  await page.click('#level-btn');
  await openCase(page, 'animals');
  assert.equal(await text(page, '#round-line'), 'Soru 1/10');
  await page.click('#back-btn');
  await openCase(page, 'fruits');
  assert.equal(await text(page, '#round-line'), 'Soru 1/10');
});

test('the browser back button returns to the menu without leaving the game page', async () => {
  const page = await open();
  await openCase(page, 'animals');
  await page.goBack();
  await page.waitForSelector('#menu.active');
  assert.equal(new URL(page.url()).pathname, '/');
});

test('the daily puzzle has five questions, is marked done and can be shared', async () => {
  const page = await open({
    permissions: ['clipboard-read', 'clipboard-write'],
    setup: p => p.clock.setFixedTime(new Date(2027, 2, 5, 12)),
  });
  assert.equal(await text(page, '#daily-btn .stamp'), '5');
  await page.click('#daily-btn');
  assert.equal(await text(page, '#case-name'), 'Günün bulmacası');
  await play(page, [true, false, true, true, true]);
  assert.equal(await text(page, '#end-score'), '✅ 4/5 🟩🟥🟩🟩🟩');
  assert.ok(await page.locator('#end-again').isHidden());
  await page.click('#end-copy');
  await page.waitForSelector('#end-copy:has-text("Kopyalandı")');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'Emoji Dedektif 05.03.2027\n🟩🟥🟩🟩🟩 4/5');
  await page.click('#end-menu');
  assert.equal(await text(page, '#daily-btn small'), '✅ 4/5 · Yarın yeni dosya');
  await page.click('#daily-btn');
  assert.equal(await active(page), 'end');
  assert.equal(await text(page, '#end-score'), '✅ 4/5 🟩🟥🟩🟩🟩');
  assert.equal((await saved(page)).stars, 4);
});

test('a half-played daily puzzle continues, and yesterday does not count', async () => {
  const page = await open({
    storage: { stars: 2, bestScore: {}, daily: { date: '2027-03-05', results: [true, true] } },
    setup: p => p.clock.setFixedTime(new Date(2027, 2, 5, 12)),
  });
  await page.click('#daily-btn');
  assert.equal(await text(page, '#round-line'), 'Soru 3/5');
  await page.clock.setFixedTime(new Date(2027, 2, 6, 12));
  await page.click('#back-btn');
  await page.click('#daily-btn');
  assert.equal(await text(page, '#round-line'), 'Soru 1/5');
});

test('a refused clipboard is reported on the button', async () => {
  const page = await open({
    setup: p => p.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) } });
    }),
  });
  await page.click('#daily-btn');
  await play(page, all(5, true));
  await page.click('#end-copy');
  await page.waitForSelector('#end-copy:has-text("Kopyalanamadı")');
});

test('the parents page is gated and a wrong answer asks a new question', async () => {
  const page = await open();
  await page.click('#parents-btn');
  const [a, b] = (await text(page, '#gate-question')).match(/\d+/g).map(Number);
  assert.ok(a >= 6 && a <= 9 && b >= 6 && b <= 9);
  assert.ok(await page.locator('#parents-body').isHidden());
  await page.locator('#gate-options button').filter({ hasNotText: new RegExp(`^${a * b}$`) }).first().click();
  assert.match(await text(page, '#gate-text'), /Yanlış cevap/);
  assert.ok(await page.locator('#parents-body').isHidden());
  await page.click('#parents-back');
  await unlockParents(page);
  assert.ok(await page.locator('#parents-body').isVisible());
  assert.match(await text(page, '#privacy-text'), /Reklam, hesap ve satın alma yok/);
});

test('the timer can be set by parents and running out counts as a wrong answer', async () => {
  const page = await open({ setup: p => p.clock.install() });
  await unlockParents(page);
  await page.click('#timer-btn');
  assert.equal(await text(page, '#timer-btn'), '⏱ Süre: 30 sn');
  await page.click('#timer-btn');
  assert.equal(await text(page, '#timer-btn'), '⏱ Süre: 20 sn');
  await page.click('#parents-back');
  await openCase(page, 'animals');
  assert.equal(await text(page, '#timer-text'), '⏱ 20');
  await page.clock.runFor(16000);
  assert.ok(await page.locator('#timer-bar.low').count());
  await page.clock.runFor(5000);
  assert.match(await text(page, '#feedback'), /⏰ Süre doldu! Doğru cevap/);
  assert.equal(await page.locator('.opt.correct').count(), 1);
  assert.equal(await page.locator('.opt.wrong').count(), 0);
  await page.click('#next-btn');
  assert.equal(await text(page, '#timer-text'), '⏱ 20');
  await page.click('#back-btn');
  await unlockParents(page);
  await page.click('#timer-btn');
  assert.equal(await text(page, '#timer-btn'), '⏱ Süre: Kapalı');
});

test('deleting progress needs two taps, keeps settings and drops a half-played game', async () => {
  const page = await open({ storage: { stars: 30, bestScore: { animals: 80 }, lang: 'en', players: 1, difficulty: 'easy', sound: false, timer: 30 } });
  await openCase(page, 'animals');
  await play(page, [true]);
  await page.click('#back-btn');
  await unlockParents(page);
  await page.click('#reset-btn');
  assert.equal(await text(page, '#reset-btn'), '⚠️ Tap again to delete everything');
  assert.equal((await saved(page)).stars, 31);
  await page.click('#reset-btn');
  assert.equal(await text(page, '#reset-btn'), '✅ Deleted');
  assert.deepEqual(await saved(page), { stars: 0, bestScore: {}, timer: 30, difficulty: 'easy', sound: false, lang: 'en', players: 1 });
  await page.click('#parents-back');
  await openCase(page, 'animals');
  assert.equal(await text(page, '#round-line'), 'Question 1/10');
});

// Records oscillator starts instead of making noise.
const fakeAudio = p => p.addInitScript(() => {
  window.notes = [];
  const node = () => ({ connect: () => node(), gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} } });
  window.AudioContext = class {
    currentTime = 0;
    destination = {};
    createGain() { return node(); }
    createOscillator() {
      const osc = { frequency: {}, connect: () => node(), start: () => window.notes.push(osc.frequency.value), stop() {} };
      return osc;
    }
  };
});

test('sound is off by default and plays distinct tunes once switched on', async () => {
  const page = await open({ setup: fakeAudio });
  const notes = () => page.evaluate(() => window.notes.splice(0));
  await openCase(page, 'animals');
  await answer(page);
  assert.deepEqual(await notes(), []);
  await page.click('#game .sound-btn');
  assert.equal(await page.getAttribute('#game .sound-btn', 'aria-pressed'), 'true');
  assert.equal(await page.getAttribute('#game .sound-btn', 'aria-label'), 'Ses: açık');
  assert.deepEqual(await notes(), [660, 880, 1320]);
  await page.click('#next-btn');
  await answer(page, false);
  assert.deepEqual(await notes(), [220, 175]);
  await page.click('#next-btn');
  await play(page, all(8, true));
  assert.deepEqual((await notes()).slice(-4), [523, 659, 784, 1047]);
  await page.click('#end-menu');
  await page.click('#menu .sound-btn');
  assert.equal(await page.getAttribute('#menu .sound-btn', 'aria-pressed'), 'false');
});

test('a browser without audio, or with failing audio, keeps the game working', async () => {
  for (const setup of [
    () => { window.AudioContext = undefined; window.webkitAudioContext = undefined; },
    () => { window.AudioContext = class { constructor() { throw new Error('blocked'); } }; },
  ]) {
    const page = await open({ storage: { stars: 0, bestScore: {}, sound: true }, setup: p => p.addInitScript(setup) });
    await openCase(page, 'animals');
    await answer(page);
    assert.match(await text(page, '#feedback'), /Aferin/);
    assert.deepEqual(page.errors, []);
  }
});

// A stand-in for the device's voice: keeps what was asked for, and the test ends each sentence itself.
const fakeVoice = (voices = ['tr-TR', 'en-GB']) => page => page.addInitScript(langs => {
  window.queue = [];
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  Object.defineProperty(window, 'speechSynthesis', { value: {
    getVoices: () => langs.map(l => ({ lang: l })),
    speak: u => window.queue.push(u),
    cancel: () => { const old = window.queue.splice(0); window.cancelled = (window.cancelled || 0) + old.length; old.forEach(u => u.onerror?.()); },
  } });
}, voices);
const queue = page => page.evaluate(() => window.queue.map(u => u.text));
const say = (page, i, event) => page.evaluate(([n, e]) => window.queue[n][e]?.(), [i, event]);

test('listen reads the choices one by one and marks the one being read', async () => {
  const page = await open({ setup: fakeVoice() });
  await openCase(page, 'animals');
  assert.deepEqual(await queue(page), [], 'nothing is read until asked');
  const options = await page.locator('.opt').allTextContents();
  await page.click('#listen-btn');
  assert.deepEqual(await queue(page), ['Sence hangisi?', ...options]);
  assert.equal(await page.evaluate(() => window.queue[0].lang), 'tr-TR');
  await say(page, 2, 'onstart');
  assert.deepEqual(await page.locator('.opt.reading').allTextContents(), [options[1]]);
  await say(page, 3, 'onstart');
  assert.deepEqual(await page.locator('.opt.reading').allTextContents(), [options[2]]);
  await say(page, 3, 'onend');
  assert.equal(await page.locator('.opt.reading').count(), 0);

  await page.click('#hint-btn');
  const left = await page.locator('.opt:not(.hidden)').allTextContents();
  await page.click('#listen-btn');
  assert.deepEqual(await queue(page), ['Sence hangisi?', ...left], 'the choice removed by the hint is not read');
  await say(page, 1, 'onstart');
  const item = await answer(page);
  assert.deepEqual(await queue(page), [], 'answering stops the reading');
  assert.equal(await page.locator('.opt.reading').count(), 0);
  await page.click('#listen-btn');
  assert.equal((await queue(page))[0], `Aferin! ${item.answers.tr}.`);
  await page.click('#back-btn');
  assert.deepEqual(await queue(page), [], 'leaving stops the reading');
});

test('read aloud, once switched on, reads every question and answer, and survives a reset of progress', async () => {
  const page = await open({ setup: fakeVoice() });
  assert.match(await text(page, '#read-btn'), /kapalı/);
  await page.click('#read-btn');
  assert.match(await text(page, '#read-btn'), /açık/);
  assert.deepEqual(await queue(page), ['Şıkları sana ben okuyacağım.']);
  await openCase(page, 'animals');
  assert.equal((await queue(page))[0], 'Sence hangisi?');
  const item = await answer(page, false);
  assert.equal((await queue(page))[0], `Doğru cevap ${item.answers.tr}.`);
  await page.click('#next-btn');
  assert.equal((await queue(page))[0], 'Sence hangisi?');
  await page.click('#back-btn');
  await openCase(page, 'animals');
  assert.equal((await queue(page))[0], 'Sence hangisi?', 'a resumed question is read again');
  await page.click('#back-btn');
  await unlockParents(page);
  await page.click('#reset-btn');
  await page.click('#reset-btn');
  assert.equal((await saved(page)).read, true);
  await page.click('#parents-back');
  await page.click('#read-btn');
  assert.match(await text(page, '#read-btn'), /kapalı/);
  assert.deepEqual(await queue(page), []);
  assert.deepEqual(page.errors, []);
});

test('a device without a Turkish voice says so; without any speech the buttons are not shown', async () => {
  const page = await open({ setup: fakeVoice(['en-GB']) });
  await page.click('#read-btn');
  assert.equal(await text(page, '#read-btn'), 'Bu cihazda Türkçe ses yok');
  await openCase(page, 'animals');
  await page.click('#listen-btn');
  assert.equal(await text(page, '#listen-btn'), 'Bu cihazda Türkçe ses yok');
  assert.deepEqual(await queue(page), [], 'no foreign accent');

  const silent = await open({ storage: { stars: 0, bestScore: {}, read: true }, setup: p => p.addInitScript(() => { Object.defineProperty(window, 'speechSynthesis', { value: undefined }); }) });
  assert.equal(await silent.locator('#read-btn').isVisible(), false);
  await openCase(silent, 'animals');
  assert.equal(await silent.locator('#listen-btn').isVisible(), false);
  await answer(silent);
  assert.deepEqual(silent.errors, []);
});

test('confetti appears for a correct answer, is removed, and respects reduced motion', async () => {
  const page = await open({ setup: p => p.clock.install() });
  await openCase(page, 'animals');
  await answer(page);
  assert.equal(await page.locator('.confetti i').count(), 28);
  await page.clock.runFor(2000);
  assert.equal(await page.locator('.confetti').count(), 0);
  const calm = await open({ reducedMotion: 'reduce' });
  await openCase(calm, 'animals');
  await answer(calm);
  assert.equal(await calm.locator('.confetti').count(), 0);
});

test('the Android back key returns to the menu and leaves the app from the menu', async () => {
  const page = await open({
    setup: p => p.addInitScript(() => {
      window.exits = 0;
      window.Capacitor = {
        isNativePlatform: () => true,
        Plugins: { App: { addListener: (name, fn) => { window.back = fn; }, exitApp: () => { window.exits++; } } },
      };
    }),
  });
  await page.waitForFunction(() => window.back);
  await openCase(page, 'animals');
  await page.evaluate(() => window.back());
  assert.equal(await active(page), 'menu');
  assert.equal(await page.evaluate(() => window.exits), 0);
  await page.evaluate(() => window.back());
  assert.equal(await page.evaluate(() => window.exits), 1);
});

test('content that cannot be used shows a load error in both languages', async () => {
  const page = await open({
    expectFailure: true,
    setup: p => p.route('**/data/content.json', r => r.fulfill({ json: { categories: [] } })),
  });
  await page.waitForSelector('body > p');
  assert.equal(await text(page, 'body > p'), 'Oyun yüklenemedi / The game could not load: no categories');
});

test('the web version registers its offline worker', async () => {
  const page = await open({
    serviceWorkers: 'allow',
  });
  await page.evaluate(() => navigator.serviceWorker.ready);
  assert.equal(await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), 1);
});

test('comments: an empty one is refused, a failed one is kept, a sent one names the app', async () => {
  const page = await open();
  await unlockParents(page);
  const sent = []; let status = 403;
  await page.route('https://firestore.googleapis.com/**', (r) => { sent.push(r.request().postDataJSON().writes[0].update.fields); return r.fulfill({ status, json: {}, headers: { 'access-control-allow-origin': '*' } }); });
  await page.click('#feedback-btn');
  await page.click('.lt-fb .fb-go');
  assert.match(await page.textContent('.lt-fb .fb-say'), /Önce/);
  assert.equal(sent.length, 0);
  await page.fill('.lt-fb textarea', 'Deneme yorumu');
  await page.click('.lt-fb .fb-go');
  await page.waitForSelector('.lt-fb .fb-say.bad');
  assert.equal(await page.inputValue('.lt-fb textarea'), 'Deneme yorumu'); // kept when sending fails
  status = 200;
  await page.click('.lt-fb .fb-go');
  await page.waitForSelector('.lt-fb .fb-say.good');
  assert.deepEqual([sent.at(-1).app.stringValue, sent.at(-1).text.stringValue], ['Emoji Dedektifi', 'Deneme yorumu']);
  await page.click('.lt-fb .fb-x');
  assert.equal(await page.locator('.lt-fb').count(), 0);
});
