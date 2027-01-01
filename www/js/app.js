import { loadContent } from './content.js';
import { DIFFICULTIES, buildRound, applyHint, scoreAnswer } from './round.js';
import { createProgress } from './progress.js';
import { createCountdown } from './timer.js';
import { dateKey, dailyQuestions, shareText } from './daily.js';
import { rankFor, nextRank } from './ranks.js';
import { t } from './i18n.js';
import { caseStars, currentStreak, recordPlay } from './rating.js';
import { MASCOT, CASE_ICONS, SPEAKER, starRow } from './art.js';
import { confetti, playSound } from './fx.js';
import { canSpeak, hasVoice, speak, stopSpeaking } from './speech.js';

const $ = id => document.getElementById(id);
const ROUNDS_PER_SESSION = 10;
const TIMER_CHOICES = [0, 30, 20]; // seconds per question; 0 = no timer (default)
const LOW_TIME_MS = 5000;
const PLAYER_MARKS = ['🔵', '🟠'];

const state = {
  lang: 'tr',
  content: null,
  players: 1,
  game: null, // the running game, see startGame
  round: null,
  roundCategoryId: null,
  hintsUsed: 0,
  answered: false,
  lastCorrect: false,
  countdown: null,
  resetArmed: false,
  combo: 0, // correct answers in a row in the running game
};
const progress = createProgress();
const tr = key => t(state.lang, key);
const categoryById = id => state.content.categories.find(c => c.id === id);

function show(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === screenId));
  window.scrollTo(0, 0);
  syncHistory(screenId);
}

// Browser back returns to the menu instead of leaving the game: one history entry while away from the menu
function syncHistory(screenId) {
  const inner = history.state?.inner === true;
  if (screenId !== 'menu' && !inner) history.pushState({ inner: true }, '');
  else if (screenId === 'menu' && inner) history.back();
}

function isShowing(screenId) {
  return $(screenId).classList.contains('active');
}

// ---------- settings ----------

function timerSeconds() {
  const s = progress.load().timer;
  return TIMER_CHOICES.includes(s) ? s : 0;
}

function cycleTimer() {
  const i = TIMER_CHOICES.indexOf(timerSeconds());
  progress.save({ ...progress.load(), timer: TIMER_CHOICES[(i + 1) % TIMER_CHOICES.length] });
  renderParents();
}

function difficulty() {
  const d = progress.load().difficulty;
  return Object.hasOwn(DIFFICULTIES, d ?? '') ? d : 'medium';
}

function cycleDifficulty() {
  const all = Object.keys(DIFFICULTIES);
  const next = all[(all.indexOf(difficulty()) + 1) % all.length];
  progress.save({ ...progress.load(), difficulty: next });
  renderMenu();
}

// ---------- sound, mascot ----------

// Off unless switched on.
function soundOn() {
  return progress.load().sound === true;
}

function toggleSound() {
  progress.save({ ...progress.load(), sound: !soundOn() });
  renderSoundButtons();
  if (soundOn()) playSound('correct');
}

function renderSoundButtons() {
  document.querySelectorAll('.sound-btn').forEach(b => {
    b.innerHTML = SPEAKER(soundOn());
    b.setAttribute('aria-label', tr(soundOn() ? 'sound_on' : 'sound_off'));
    b.setAttribute('aria-pressed', String(soundOn()));
  });
}

function sfx(name) {
  if (soundOn()) playSound(name);
}

// ---------- reading aloud ----------

const autoRead = () => canSpeak() && progress.load().read === true;

function toggleRead() {
  progress.save({ ...progress.load(), read: !autoRead() });
  renderMenu();
  if (!autoRead()) stopSpeaking();
  else if (hasVoice(state.lang)) speak(state.lang, [{ text: tr('read_demo') }]);
  else $('read-btn').textContent = tr('no_voice');
}

// Before the answer: the choices, one by one. After it: the answer and the reason.
function readRound() {
  if (!hasVoice(state.lang)) return;
  if (state.answered) {
    const { answers, why } = state.round.item;
    const parts = [`${tr(state.lastCorrect ? 'correct' : 'answer_was')} ${answers[state.lang]}.`, why?.[state.lang]];
    speak(state.lang, parts.filter(Boolean).map(text => ({ text })));
    return;
  }
  const choices = [...document.querySelectorAll('.opt')].filter(b => !b.classList.contains('hidden'));
  speak(state.lang, [{ text: tr('which') }, ...choices.map(el => ({ text: el.textContent, el }))]);
}

function listen() {
  if (hasVoice(state.lang)) readRound();
  else $('listen-btn').textContent = tr('no_voice');
}

function setMood(screenId, mood) {
  $(screenId).querySelector('.mascot').dataset.mood = mood;
}

const streakText = days => `🔥 ${days} ${tr('day_streak')}`;

// Each level keeps its own best score; medium uses the plain category id, as older saves did.
function bestKey(categoryId) {
  const d = difficulty();
  return d === 'medium' ? categoryId : `${categoryId}:${d}`;
}

// Today's saved daily results; empty when nothing was played today.
function dailyResults() {
  const d = progress.load().daily;
  return d?.date === dateKey() && Array.isArray(d.results) ? d.results : [];
}

// ---------- menu ----------

function renderMenu() {
  const data = progress.load();
  $('lang-btn').textContent = state.lang === 'tr' ? '🌐 TR' : '🌐 EN';
  $('lang-btn').setAttribute('aria-label', `${tr('language')}: ${state.lang === 'tr' ? 'Türkçe' : 'English'}`);
  $('level-btn').textContent = `🎯 ${tr('level')}: ${tr(difficulty())}`;
  $('players-btn').textContent = `👥 ${tr('players')}: ${state.players}`;
  $('read-btn').hidden = !canSpeak();
  $('read-btn').textContent = `👂 ${tr(autoRead() ? 'read_on' : 'read_off')}`;
  $('read-btn').setAttribute('aria-pressed', String(autoRead()));
  $('logo').innerHTML = tr('title').split(' ').map(w => `<span>${w}</span>`).join(' ');
  $('tagline').textContent = tr('tagline');
  $('cases-title').textContent = tr('cases');
  document.title = tr('title');
  document.documentElement.lang = state.lang;
  renderSoundButtons();

  const days = currentStreak(data.streak, dateKey());
  $('streak').textContent = days > 0 ? streakText(days) : '';

  const rank = rankFor(data.stars);
  const next = nextRank(data.stars);
  $('stars-line').textContent = `${rank.icon} ${tr(rank.key)} · ⭐ ${data.stars}`;
  $('rank-next').textContent = next ? `${next.icon} ${tr(next.key)}: ${next.stars - data.stars} ⭐ ${tr('to_next')}` : '';
  $('rank-bar').style.width = next ? `${((data.stars - rank.stars) / (next.stars - rank.stars)) * 100}%` : '100%';

  const done = dailyResults();
  const total = dailyQuestions(state.content, dateKey()).length;
  const finished = done.length >= total;
  const note = finished ? `✅ ${done.filter(Boolean).length}/${total} · ${tr('daily_tomorrow')}` : tr('daily_hook');
  $('daily-btn').innerHTML = `<span class="stamp" aria-hidden="true">${new Date().getDate()}</span>`
    + `<span><strong>${tr('daily')}</strong><small>${note}</small></span><span class="go" aria-hidden="true">›</span>`;
  $('parents-btn').textContent = tr('parents');

  const grid = $('cat-grid');
  grid.innerHTML = '';
  for (const cat of state.content.categories) {
    const best = data.bestScore[bestKey(cat.id)] ?? 0;
    const b = document.createElement('button');
    b.className = 'cat';
    b.dataset.id = cat.id;
    b.innerHTML = `${CASE_ICONS[cat.id] ?? ''}<span class="name">${tr(cat.id)}</span>`
      + `<span class="stars">${starRow(caseStars(best))}</span>`;
    b.setAttribute('aria-label', `${tr(cat.id)}, ${tr('best')} ${best}, ${caseStars(best)}/3 ${tr('stars')}`);
    b.addEventListener('click', () => startCategory(cat.id));
    grid.appendChild(b);
  }
}

// ---------- starting games ----------

// mode: 'solo' | 'duo' | 'review' | 'daily'.
// queue: fixed questions [{ categoryId, itemId }], or null to draw from categoryId at random.
function startGame({ mode, categoryId = null, queue = null, results = [] }) {
  state.game = {
    mode,
    categoryId,
    queue,
    total: queue ? queue.length : ROUNDS_PER_SESSION,
    results: results.slice(), // one boolean per finished question
    scores: [0, 0],
    asked: [],
    missed: [],
    date: dateKey(), // fixed at the start, so a daily game played past midnight stays one puzzle
    startStars: progress.load().stars,
    lang: state.lang,
    level: difficulty(),
  };
  state.combo = 0;
  if (state.game.results.length >= state.game.total) showEnd();
  else {
    newRound();
    show('game');
  }
}

function startCategory(id) {
  const mode = state.players === 2 ? 'duo' : 'solo';
  if (canResume(mode, id)) resumeGame();
  else startGame({ mode, categoryId: id });
}

// A game left halfway (a stray tap on back) continues when the same case is opened again.
function canResume(mode, categoryId) {
  const g = state.game;
  return g !== null && g.mode === mode && g.categoryId === categoryId
    && g.lang === state.lang && g.level === difficulty()
    && g.results.length > 0 && g.results.length < g.total;
}

function resumeGame() {
  show('game');
  if (state.answered) newRound();
  else {
    startTimer();
    if (autoRead()) readRound();
  }
}

function startDaily() {
  startGame({ mode: 'daily', queue: dailyQuestions(state.content, dateKey()), results: dailyResults() });
}

function startReview() {
  startGame({ mode: 'review', categoryId: state.game.categoryId, queue: state.game.missed });
}

// ---------- a question ----------

function turnPlayer() {
  return state.game.mode === 'duo' ? state.game.results.length % 2 : 0;
}

function newRound() {
  const g = state.game;
  const fixed = g.queue?.[g.results.length];
  const category = categoryById(fixed?.categoryId ?? g.categoryId);
  state.round = buildRound(category, state.lang, Math.random, {
    avoid: g.asked,
    difficulty: fixed ? 'medium' : difficulty(),
    itemId: fixed?.itemId ?? null,
  });
  state.roundCategoryId = category.id;
  g.asked.push(state.round.item.id);
  state.hintsUsed = 0;
  state.answered = false;
  renderRound();
  startTimer();
  if (autoRead()) readRound();
}

function renderRound() {
  const g = state.game;
  renderClue(state.round.item.clue);
  setMood('game', 'idle');
  $('combo').hidden = true;
  $('clue-label').textContent = tr('evidence');
  $('case-name').textContent = tr(g.mode === 'daily' ? 'daily' : g.mode === 'review' ? 'review' : g.categoryId);
  renderTrail();
  renderSoundButtons();
  $('options').innerHTML = '';
  state.round.options.forEach((label, i) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.textContent = label;
    b.addEventListener('click', () => finishRound(i));
    $('options').appendChild(b);
  });
  $('feedback').textContent = '';
  $('why').textContent = '';
  $('next-btn').hidden = true;
  $('next-btn').textContent = `${tr('next')} ➡`;
  $('hint-btn').textContent = `💡 ${tr('hint')}`;
  $('hint-btn').hidden = false;
  $('hint-btn').disabled = false;
  $('listen-btn').hidden = !canSpeak();
  $('listen-btn').textContent = `👂 ${tr('listen')}`;
  $('round-line').textContent = `${tr('question')} ${g.results.length + 1}/${g.total}`;
  const p = turnPlayer();
  $('turn-line').hidden = g.mode !== 'duo';
  $('turn-line').classList.toggle('p2', p === 1);
  $('turn-line').textContent = `${PLAYER_MARKS[p]} ${tr('turn')}: ${playerName(p)}`;
  updateScoreLine();
}

// Each emoji of the clue pops in on its own.
function renderClue(clue) {
  const parts = globalThis.Intl?.Segmenter
    ? [...new Intl.Segmenter().segment(clue)].map(s => s.segment)
    : [clue];
  $('clue').replaceChildren(...parts.map((part, i) => {
    const span = document.createElement('span');
    span.textContent = part;
    span.style.setProperty('--i', i);
    return span;
  }));
}

// One dot per question: green or red once answered.
function renderTrail() {
  const { results, total } = state.game;
  $('trail').replaceChildren(...Array.from({ length: total }, (_, i) => {
    const dot = document.createElement('i');
    if (i < results.length) dot.className = results[i] ? 'hit' : 'miss';
    else if (i === results.length) dot.className = 'now';
    return dot;
  }));
}

function playerName(p) {
  return state.lang === 'tr' ? `${p + 1}. ${tr('player').toLowerCase()}` : `${tr('player')} ${p + 1}`;
}

function updateScoreLine() {
  const [a, b] = state.game.scores;
  $('score-line').textContent = state.game.mode === 'duo'
    ? `${PLAYER_MARKS[0]} ${a} · ${PLAYER_MARKS[1]} ${b}`
    : `⭐ ${progress.load().stars} · 🏅 ${a}`;
}

function startTimer() {
  stopTimer();
  const ms = timerSeconds() * 1000;
  $('timer').hidden = ms === 0;
  if (ms === 0) return;
  state.countdown = createCountdown({
    ms,
    onTick: left => {
      const bar = $('timer-bar');
      bar.style.width = `${(left / ms) * 100}%`;
      bar.classList.toggle('low', left <= LOW_TIME_MS);
      $('timer-text').textContent = `⏱ ${Math.ceil(left / 1000)}`;
    },
    onEnd: () => finishRound(-1),
  });
  state.countdown.start();
}

function stopTimer() {
  state.countdown?.stop();
}

// index is the option the player picked, or -1 when time ran out.
function finishRound(index) {
  if (state.answered) return;
  state.answered = true;
  stopTimer();
  stopSpeaking();
  const g = state.game;
  const { correct, points } = scoreAnswer(state.round, index, state.hintsUsed);
  g.scores[turnPlayer()] += points;
  g.results.push(correct);
  if (!correct) g.missed.push({ categoryId: state.roundCategoryId, itemId: state.round.item.id });
  saveAnswer(correct);

  const { tr: inTurkish, en: inEnglish } = state.round.item.answers;
  const answer = `${tr('answer_was')}: ${inTurkish} / ${inEnglish}`;
  state.lastCorrect = correct;
  state.combo = correct ? state.combo + 1 : 0;
  setMood('game', correct ? 'happy' : 'oops');
  sfx(correct ? 'correct' : 'wrong');
  if (correct) confetti();
  $('combo').hidden = g.mode === 'duo' || state.combo < 3;
  $('combo').textContent = `🔥 ${state.combo} ${tr('combo')}`;
  renderTrail();

  if (correct) $('feedback').textContent = `🎉 ${tr('correct')} +${points}`;
  else $('feedback').textContent = index < 0 ? `⏰ ${tr('time_up')} ${answer}` : answer;

  const buttons = [...document.querySelectorAll('.opt')];
  buttons[state.round.correctIndex].classList.add('correct');
  if (index >= 0 && !correct) buttons[index].classList.add('wrong');
  $('why').textContent = state.round.item.why?.[state.lang] ?? '';
  $('hint-btn').hidden = true;
  $('next-btn').hidden = false;
  updateScoreLine();
  $('next-btn').scrollIntoView({ block: 'nearest' }); // small screens with every option on
  if (autoRead()) readRound();
}

// Saved after every answer, so closing the app loses nothing.
// Practice gives no stars (the answer was just shown); only solo games set best scores.
function saveAnswer(correct) {
  const g = state.game;
  const data = progress.load();
  if (correct && g.mode !== 'review') data.stars += 1;
  if (g.mode === 'solo') {
    const key = bestKey(g.categoryId);
    data.bestScore[key] = Math.max(data.bestScore[key] ?? 0, g.scores[0]);
  }
  if (g.mode === 'daily') data.daily = { date: g.date, results: g.results };
  progress.save(data);
}

function useHint() {
  if (state.answered || state.hintsUsed >= 1) return;
  const { removedIndex } = applyHint(state.round);
  state.hintsUsed += 1;
  document.querySelectorAll('.opt')[removedIndex].classList.add('hidden');
  $('hint-btn').disabled = true;
}

function nextRound() {
  if (state.game.results.length >= state.game.total) showEnd();
  else newRound();
}

// ---------- end of a game ----------

function showEnd() {
  stopTimer();
  stopSpeaking();
  const g = state.game;
  const right = g.results.filter(Boolean).length;
  const stars = progress.load().stars;
  const lowScore = g.mode !== 'review' && g.mode !== 'duo' && right * 2 < g.total;
  $('end-title').textContent = tr(g.mode === 'review' ? 'review_done' : lowScore ? 'try_again' : 'session_done');
  $('end-score').textContent = `✅ ${right}/${g.total}`;
  if (g.mode === 'solo') $('end-score').textContent += ` · 🏅 ${g.scores[0]}`;
  if (g.mode === 'daily') $('end-score').textContent += ` ${g.results.map(r => (r ? '🟩' : '🟥')).join('')}`;
  if (g.mode === 'duo') {
    const [a, b] = g.scores;
    const winner = a > b ? 0 : 1;
    $('end-title').textContent = a === b ? `🤝 ${tr('draw')}` : `🏆 ${playerName(winner)} ${tr('wins')}`;
    $('end-score').textContent = `${PLAYER_MARKS[0]} ${a} · ${PLAYER_MARKS[1]} ${b}`;
  }
  // Star rating: one player only, and not for mistake practice.
  const rated = g.mode === 'solo' || g.mode === 'daily';
  const rating = rated ? caseStars(g.mode === 'solo' ? g.scores[0] : (right / g.total) * 100) : 0;
  $('end-stars').hidden = !rated;
  $('end-stars').innerHTML = starRow(rating);
  $('end-stars').setAttribute('role', 'img');
  $('end-stars').setAttribute('aria-label', `${rating}/3 ${tr('stars')}`);

  const data = progress.load();
  const streak = recordPlay(data.streak, dateKey());
  progress.save({ ...data, streak });
  $('end-streak').hidden = false;
  $('end-streak').textContent = streakText(streak.count);

  const happy = !rated || rating > 0;
  setMood('end', happy ? 'happy' : 'idle');
  if (happy) {
    confetti(rating === 3 ? 60 : 30);
    sfx('win');
  }

  const rank = rankFor(stars);
  $('end-rank').hidden = rank === rankFor(g.startStars);
  $('end-rank').textContent = `🎉 ${tr('new_rank')}: ${rank.icon} ${tr(rank.key)}`;

  $('end-review').hidden = g.missed.length === 0;
  $('end-review').textContent = `🔁 ${tr('review')} (${g.missed.length})`;
  $('end-copy').hidden = g.mode !== 'daily';
  $('end-copy').textContent = `📋 ${tr('copy')}`;
  $('end-again').hidden = g.categoryId === null;
  $('end-again').textContent = tr('play_again');
  $('end-menu').textContent = tr('menu');
  show('end');
}

async function copyResult() {
  const g = state.game;
  const text = shareText(tr('title'), g.date, g.results);
  try {
    await navigator.clipboard.writeText(text);
    $('end-copy').textContent = `✅ ${tr('copied')}`;
  } catch {
    $('end-copy').textContent = tr('copy_failed');
  }
}

function goMenu() {
  stopTimer();
  stopSpeaking();
  renderMenu();
  show('menu');
}

// ---------- parents ----------

function openParents(wrong) {
  $('gate').hidden = false;
  $('parents-body').hidden = true;
  $('parents-back').setAttribute('aria-label', tr('back'));
  $('parents-title').textContent = tr('parents');
  $('gate-text').textContent = tr(wrong === true ? 'gate_wrong' : 'gate');
  const pick = () => 6 + Math.floor(Math.random() * 4);
  const [a, b] = [pick(), pick()];
  $('gate-question').textContent = `${a} × ${b} = ?`;
  const answers = [a * b, a * b + a, a * b - b, a * b + 10].sort((x, y) => x - y);
  $('gate-options').innerHTML = '';
  for (const n of answers) {
    const btn = document.createElement('button');
    btn.className = 'pill';
    btn.textContent = String(n);
    btn.addEventListener('click', () => (n === a * b ? unlockParents() : openParents(true)));
    $('gate-options').appendChild(btn);
  }
  show('parents');
}

function unlockParents() {
  $('gate').hidden = true;
  $('parents-body').hidden = false;
  state.resetArmed = false;
  $('reset-btn').textContent = `🗑️ ${tr('reset')}`;
  renderParents();
}

function renderParents() {
  const secs = timerSeconds();
  $('timer-btn').textContent = `⏱ ${tr('timer')}: ${secs ? `${secs} ${tr('seconds')}` : tr('timer_off')}`;
  $('privacy-text').textContent = tr('privacy');
  $('feedback-btn').textContent = `💬 ${tr('feedback')}`;
}

function resetProgress() {
  if (!state.resetArmed) {
    state.resetArmed = true;
    $('reset-btn').textContent = `⚠️ ${tr('reset_sure')}`;
    return;
  }
  state.resetArmed = false;
  const { timer, difficulty: level, sound, read, lang, players } = progress.load(); // settings are kept
  progress.save({ stars: 0, bestScore: {}, timer, difficulty: level, sound, read, lang, players });
  state.game = null; // a half-played game must not come back after a reset
  $('reset-btn').textContent = `✅ ${tr('reset_done')}`;
}

// ---------- start-up ----------

async function init() {
  const res = await fetch('data/content.json');
  state.content = loadContent(await res.json());
  const saved = progress.load();
  if (saved.lang === 'en') state.lang = 'en';
  if (saved.players === 2) state.players = 2;

  const on = (id, fn) => $(id).addEventListener('click', fn);
  document.querySelectorAll('[data-mascot]').forEach(el => { el.innerHTML = MASCOT; });
  document.querySelectorAll('.sound-btn').forEach(b => b.addEventListener('click', toggleSound));
  on('lang-btn', () => {
    state.lang = state.lang === 'tr' ? 'en' : 'tr';
    progress.save({ ...progress.load(), lang: state.lang });
    renderMenu();
  });
  on('level-btn', cycleDifficulty);
  on('players-btn', () => {
    state.players = state.players === 1 ? 2 : 1;
    progress.save({ ...progress.load(), players: state.players });
    renderMenu();
  });
  on('read-btn', toggleRead);
  on('listen-btn', listen);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopSpeaking(); });
  on('daily-btn', startDaily);
  on('hint-btn', useHint);
  on('next-btn', nextRound);
  on('back-btn', goMenu);
  on('end-review', startReview);
  on('end-copy', copyResult);
  on('end-again', () => startCategory(state.game.categoryId));
  on('end-menu', goMenu);
  on('parents-btn', openParents);
  window.addEventListener('popstate', () => { if (!history.state?.inner && !isShowing('menu')) goMenu(); });
  on('parents-back', goMenu);
  on('timer-btn', cycleTimer);
  on('reset-btn', resetProgress);
  renderMenu();
}

// Android hardware back: anywhere inside return to the menu; on the menu, leave the app.
function wireBackButton() {
  const App = globalThis.Capacitor?.Plugins?.App;
  if (!App) return;
  App.addListener('backButton', () => (isShowing('menu') ? App.exitApp() : goMenu()));
}

// Installable and playable offline on the web; the Android app already ships its files
if ('serviceWorker' in navigator && !globalThis.Capacitor?.isNativePlatform?.()) navigator.serviceWorker.register('sw.js').catch(() => {});

init().then(wireBackButton).catch(err => {
  const msg = document.createElement('p');
  msg.textContent = `Oyun yüklenemedi / The game could not load: ${err.message}`;
  document.body.prepend(msg);
});
