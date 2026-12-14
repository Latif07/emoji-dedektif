# Emoji Tahmin Oyunu Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a children's emoji guessing game (countries and fruits, English and Turkish) that runs in a browser and as an Android APK.

**Architecture:** A static web app (plain HTML, CSS, JavaScript, no framework) with pure-logic modules for round building, scoring and storage, tested with Node's built-in test runner. Content lives in one JSON file. Capacitor wraps the same `www/` folder into an Android project and builds the APK.

**Tech Stack:** HTML/CSS/vanilla JS (ES modules), Node 18+ with `node:test` for unit tests, Capacitor (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`), Android Studio / Gradle for the APK.

**Spec:** `docs/superpowers/specs/2026-12-14-emoji-tahmin-design.md` (the approved design, as summarised in the conversation of 2026-12-14; write it to this path at the start of Task 1).

## Global Constraints

- No ads, no analytics, no third-party scripts, no network calls at runtime.
- No accounts, no login, no personal data collected or sent anywhere.
- Progress is stored only on the device (`localStorage`), with a fallback to memory if storage is unavailable.
- Two languages only: English (`en`) and Turkish (`tr`). Every visible string exists in both.
- Every round offers exactly 3 answer options, one correct.
- Categories in the first release: `countries`, `fruits`.
- Tests run with `node --test`; no test framework dependency.
- Do not commit to git unless the person asks.

## Review Focus

1. **Duplicate or ambiguous clues:** two items sharing the same emoji clue (e.g. 🍎 for apple and red apple) produce two correct answers. The content validator must reject duplicate clue strings within one category.
2. **Flag emoji not rendering:** some older Android versions show flag emoji as two letters. The game must still work; the flag item is kept, and a text fallback (the country name in the clue area) is shown when the emoji is not a recognised flag.
3. **Too few distractors:** a category with fewer than 3 items cannot build a 3-option round. The round builder must throw a clear error that the content test catches.
4. **Turkish casing and special letters:** answers like `İsviçre`, `Çin`, `Ürdün` must match and display correctly; comparisons use the same normalised form the content file stores, never raw user input.
5. **Storage unavailable or corrupted:** `localStorage` may be blocked (private mode, WebView restrictions) or hold invalid JSON. The game must start with default progress instead of crashing.

---

### Task 1: Project scaffold and content validator

**Files:**
- Create: `package.json`
- Create: `www/data/content.json`
- Create: `src/content.js`
- Test: `test/content.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `loadContent(json: object) -> Content` and `validateContent(content: object) -> string[]` (array of error messages, empty when valid). `Content = { categories: Category[] }`, `Category = { id: string, items: Item[] }`, `Item = { id: string, clue: string, answers: { en: string, tr: string } }`.

- [ ] **Step 1: Write the failing test**

```javascript
// test/content.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateContent } from '../src/content.js';

test('valid content has no errors', () => {
  const c = { categories: [{ id: 'fruits', items: [
    { id: 'apple', clue: '🍎', answers: { en: 'Apple', tr: 'Elma' } },
    { id: 'banana', clue: '🍌', answers: { en: 'Banana', tr: 'Muz' } },
    { id: 'grape', clue: '🍇', answers: { en: 'Grape', tr: 'Üzüm' } },
  ]}]};
  assert.deepEqual(validateContent(c), []);
});

test('duplicate clue within a category is reported', () => {
  const c = { categories: [{ id: 'fruits', items: [
    { id: 'a', clue: '🍎', answers: { en: 'Apple', tr: 'Elma' } },
    { id: 'b', clue: '🍎', answers: { en: 'Red apple', tr: 'Kırmızı elma' } },
    { id: 'c', clue: '🍌', answers: { en: 'Banana', tr: 'Muz' } },
  ]}]};
  assert.ok(validateContent(c).some(e => e.includes('duplicate clue')));
});

test('category with fewer than 3 items is reported', () => {
  const c = { categories: [{ id: 'fruits', items: [
    { id: 'a', clue: '🍎', answers: { en: 'Apple', tr: 'Elma' } },
  ]}]};
  assert.ok(validateContent(c).some(e => e.includes('at least 3')));
});

test('missing Turkish answer is reported', () => {
  const c = { categories: [{ id: 'fruits', items: [
    { id: 'a', clue: '🍎', answers: { en: 'Apple' } },
    { id: 'b', clue: '🍌', answers: { en: 'Banana', tr: 'Muz' } },
    { id: 'c', clue: '🍇', answers: { en: 'Grape', tr: 'Üzüm' } },
  ]}]};
  assert.ok(validateContent(c).some(e => e.includes('tr')));
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/content.test.js`
Expected: FAIL with "Cannot find module '../src/content.js'"

- [ ] **Step 3: Implement `validateContent(content: object) -> string[]` and `loadContent(json: object) -> Content` in `src/content.js`**

`validateContent` checks, per category: id is non-empty; at least 3 items; each item has `clue` and both `answers.en` and `answers.tr` non-empty strings; no duplicate `clue` within the category. `loadContent` calls `validateContent` and throws `Error` with the joined messages when the result is non-empty. Create `www/data/content.json` with at least 3 countries and 3 fruits (the real list is filled in Task 2).

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/content.test.js`
Expected: PASS, 4 tests

---

### Task 2: Content data (countries and fruits)

**Files:**
- Modify: `www/data/content.json`
- Test: `test/content-data.test.js`

**Interfaces:**
- Consumes: `validateContent` from Task 1.
- Produces: a complete `www/data/content.json` with categories `countries` and `fruits`.

- [ ] **Step 1: Write the failing test**

```javascript
// test/content-data.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateContent } from '../src/content.js';

const content = JSON.parse(readFileSync('www/data/content.json', 'utf8'));

test('shipped content is valid', () => {
  assert.deepEqual(validateContent(content), []);
});

test('has countries and fruits with at least 10 items each', () => {
  const ids = content.categories.map(c => c.id).sort();
  assert.deepEqual(ids, ['countries', 'fruits']);
  for (const c of content.categories) assert.ok(c.items.length >= 10, c.id);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/content-data.test.js`
Expected: FAIL, the content has only the Task 1 sample items (fewer than 10 per category).

- [ ] **Step 3: Fill `www/data/content.json`**

Write at least 12 countries and 12 fruits. Countries use the flag emoji plus one familiar object clue where it helps (for Turkey: 🇹🇷; for Japan: 🇯🇵 🍣 is allowed). Fruits use the fruit emoji, one per item, no duplicates. Both `en` and `tr` names are required, with Turkish spelled correctly (for example `İsviçre`, `Çin`, `Ürdün`, `Güney Kore`). Use only the clue strings the validator accepts.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/content-data.test.js`
Expected: PASS, 2 tests

---

### Task 3: Round builder and scoring (pure logic)

**Files:**
- Create: `src/round.js`
- Test: `test/round.test.js`

**Interfaces:**
- Consumes: `Category`, `Item` from Task 1.
- Produces:
  - `buildRound(category: Category, lang: 'en' | 'tr', random?: () => number) -> Round`
  - `Round = { item: Item, options: string[], correctIndex: number }`. `options` has exactly 3 distinct strings in `lang`; `options[correctIndex]` is the item's answer in `lang`.
  - `applyHint(round: Round) -> { removedIndex: number }` picks one wrong option index and removes it from the visible set (returns the index; the UI hides it).
  - `scoreAnswer(round: Round, chosenIndex: number, hintsUsed: number) -> { correct: boolean, points: number }`. Points: 10 when correct and no hint, 5 when correct after a hint, 0 when wrong.

- [ ] **Step 1: Write the failing test**

```javascript
// test/round.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRound, applyHint, scoreAnswer } from '../src/round.js';

const category = { id: 'fruits', items: [
  { id: 'apple', clue: '🍎', answers: { en: 'Apple', tr: 'Elma' } },
  { id: 'banana', clue: '🍌', answers: { en: 'Banana', tr: 'Muz' } },
  { id: 'grape', clue: '🍇', answers: { en: 'Grape', tr: 'Üzüm' } },
  { id: 'pear', clue: '🍐', answers: { en: 'Pear', tr: 'Armut' } },
]};

test('round has 3 distinct options and the correct answer in the chosen language', () => {
  const r = buildRound(category, 'tr', () => 0);
  assert.equal(r.options.length, 3);
  assert.equal(new Set(r.options).size, 3);
  assert.equal(r.options[r.correctIndex], r.item.answers.tr);
});

test('English language uses English answers', () => {
  const r = buildRound(category, 'en', () => 0.5);
  assert.ok(r.options.includes(r.item.answers.en));
});

test('hint removes one wrong option index', () => {
  const r = buildRound(category, 'en', () => 0);
  const { removedIndex } = applyHint(r);
  assert.notEqual(removedIndex, r.correctIndex);
  assert.ok(removedIndex >= 0 && removedIndex < 3);
});

test('scoring: correct no hint 10, correct after hint 5, wrong 0', () => {
  const r = buildRound(category, 'en', () => 0);
  assert.deepEqual(scoreAnswer(r, r.correctIndex, 0), { correct: true, points: 10 });
  assert.deepEqual(scoreAnswer(r, r.correctIndex, 1), { correct: true, points: 5 });
  const wrong = (r.correctIndex + 1) % 3;
  assert.deepEqual(scoreAnswer(r, wrong, 0), { correct: false, points: 0 });
});

test('category with fewer than 3 items throws', () => {
  assert.throws(() => buildRound({ id: 'x', items: category.items.slice(0, 2) }, 'en'), /at least 3/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/round.test.js`
Expected: FAIL with "Cannot find module '../src/round.js'"

- [ ] **Step 3: Implement `buildRound`, `applyHint`, `scoreAnswer` in `src/round.js`**

`buildRound` picks an item using `random()` (defaults to `Math.random`), picks 2 distinct other items for distractors, shuffles the three options with the same `random`, and records `correctIndex`. Throw `Error('category needs at least 3 items')` when the category is too small. `applyHint` returns `{ removedIndex }` where `removedIndex` is a random wrong index, and does not mutate the round. Use the Fisher–Yates shuffle with the injected `random` so tests are deterministic.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/round.test.js`
Expected: PASS, 5 tests

---

### Task 4: Progress storage with safe fallback

**Files:**
- Create: `src/progress.js`
- Test: `test/progress.test.js`

**Interfaces:**
- Consumes: nothing.
- Produces:
  - `createProgress(store?: { getItem(k): string|null, setItem(k, v): void }) -> Progress`
  - `Progress = { stars: number, bestScore: Record<string, number>, load(): ProgressData, save(data: ProgressData): void }`, where `ProgressData = { stars: number, bestScore: Record<string, number> }`.
  - Storage key: `emoji-tahmin-v1`.

- [ ] **Step 1: Write the failing test**

```javascript
// test/progress.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createProgress } from '../src/progress.js';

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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/progress.test.js`
Expected: FAIL with "Cannot find module '../src/progress.js'"

- [ ] **Step 3: Implement `createProgress` in `src/progress.js`**

Wrap every store call in `try/catch`. Keep an in-memory copy used when the store throws or returns invalid data. `load` validates that `stars` is a non-negative integer and `bestScore` is an object of numbers; otherwise it returns defaults. When no store is passed, default to `globalThis.localStorage` if it exists, otherwise use an in-memory store.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/progress.test.js`
Expected: PASS, 4 tests

---

### Task 5: Web UI (menu, game screen, feedback)

**Files:**
- Create: `www/index.html`
- Create: `www/css/style.css`
- Create: `src/app.js`
- Create: `src/i18n.js`
- Test: `test/i18n.test.js`

**Interfaces:**
- Consumes: `loadContent` (Task 1), `buildRound`, `applyHint`, `scoreAnswer` (Task 3), `createProgress` (Task 4).
- Produces: `t(lang: 'en' | 'tr', key: string) -> string` in `src/i18n.js`; every key used in `app.js` must exist in both languages.

- [ ] **Step 1: Write the failing test**

```javascript
// test/i18n.test.js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { t, KEYS } from '../src/i18n.js';

test('every key has an English and a Turkish string', () => {
  for (const k of KEYS) {
    assert.ok(t('en', k), `en missing ${k}`);
    assert.ok(t('tr', k), `tr missing ${k}`);
  }
});

test('unknown key returns the key itself', () => {
  assert.equal(t('tr', 'nope'), 'nope');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/i18n.test.js`
Expected: FAIL with "Cannot find module '../src/i18n.js'"

- [ ] **Step 3: Implement `src/i18n.js`, `www/index.html`, `www/css/style.css`, `src/app.js`**

`src/i18n.js` exports `KEYS` (array) and `t`. Keys cover: title, play, countries, fruits, language, sound_on, sound_off, hint, next, correct, wrong, answer_was, stars, best, back. `index.html` has a menu screen (language toggle, category buttons, sound toggle) and a game screen (clue emoji in a large box, three option buttons, hint button, score line, feedback line). Buttons are at least 56px tall. `app.js` wires them: it loads `./data/content.json`, builds rounds with `buildRound`, shows feedback with `scoreAnswer`, updates stars through `createProgress`, and plays a short tone via WebAudio when sound is on. The app works with the file served from any static server; it uses relative paths only.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test test/i18n.test.js`
Expected: PASS, 2 tests

- [ ] **Step 5: Manual check in a browser**

Run: `npx --yes serve www` (or any static server), open the printed URL.
Expected: menu shows both languages; choosing Countries shows an emoji and three options; a wrong answer shows the correct name in the chosen language; the stars counter increases after a correct answer and survives a page reload.

---

### Task 6: Capacitor Android wrapper and APK build

**Files:**
- Create: `capacitor.config.json`
- Modify: `package.json` (add Capacitor dependencies and an `android` script)
- Create: `android/` (generated by `npx cap add android`)

**Interfaces:**
- Consumes: the `www/` folder from Tasks 1–5.
- Produces: a debug APK at `android/app/build/outputs/apk/debug/app-debug.apk`.

- [ ] **Step 1: Write the failing check**

Run: `test -f android/app/build/outputs/apk/debug/app-debug.apk && echo OK || echo MISSING`
Expected: MISSING

- [ ] **Step 2: Add Capacitor**

Create `capacitor.config.json` with `appId: "com.example.emojitahmin"` (change to the person's own reverse-domain id before any store release), `appName: "Emoji Tahmin"`, `webDir: "www"`. Install `@capacitor/core`, `@capacitor/cli`, `@capacitor/android` at the current stable major version (verify it on the npm registry at execution time). Run `npx cap add android` and `npx cap sync android`.

- [ ] **Step 3: Build the debug APK**

Run: `cd android && ./gradlew assembleDebug`
Expected: `BUILD SUCCESSFUL` and the APK path from Step 1 exists. Requires Java 17 and the Android SDK; if they are missing, stop and report which one.

- [ ] **Step 4: Verify on a device or emulator**

Install with `adb install -r android/app/build/outputs/apk/debug/app-debug.apk`, open the app, and play one round in each language. The app must not make network requests (check that the manifest has no `INTERNET` permission beyond what Capacitor adds by default, and remove it if the game does not need it).

---

### Task 7: Final check

**Files:** none changed unless a check fails.

- [ ] **Step 1: Run all unit tests**

Run: `node --test test/`
Expected: all tests PASS (about 15 tests across 6 files).

- [ ] **Step 2: Confirm the Global Constraints**

Run: `grep -rn "http" www/ src/ | grep -v "w3.org"`
Expected: no runtime URLs in the game code or content (only the W3C namespace in SVG if any).

- [ ] **Step 3: Report to the person**

Report: what was built, the test count, where the APK is, the `appId` that must be changed before a Play Store release, and what was not tested (for example, a device with flag emoji rendered as letters).
