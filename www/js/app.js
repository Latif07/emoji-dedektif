import { loadContent } from './content.js';
import { buildRound, applyHint, scoreAnswer } from './round.js';
import { createProgress } from './progress.js';
import { t } from './i18n.js';
import { flagCodeOf, flagImageName } from './flags.js';

const $ = id => document.getElementById(id);
const RECENT_LIMIT = 3;
const state = {
  lang: 'tr',
  soundOn: true, // kept in memory only; resets on reload
  content: null,
  category: null,
  round: null,
  hintsUsed: 0,
  answered: false,
  sessionScore: 0,
  recent: [],
};
const progress = createProgress();
let audioCtx = null; // one shared context; creating one per answer leaks them

function show(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === screenId));
}

function beep(freq) {
  if (!state.soundOn) return;
  try {
    audioCtx ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    osc.frequency.value = freq;
    osc.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.15);
  } catch {
    // audio unavailable: stay silent
  }
}

// Reads text aloud when the browser supports speech synthesis.
function speak(text) {
  if (!state.soundOn || !globalThis.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = state.lang === 'tr' ? 'tr-TR' : 'en-US';
  u.rate = 0.9;
  speechSynthesis.speak(u);
}

function renderMenu() {
  const data = progress.load();
  $('title').textContent = t(state.lang, 'title');
  $('lang-btn').textContent = state.lang === 'tr' ? 'Dil: Türkçe' : 'Language: English';
  $('sound-btn').textContent = state.soundOn ? '🔊 açık' : '🔇 kapalı';
  $('stars-line').textContent = `⭐ ${data.stars}`;
  const grid = $('cat-grid');
  grid.innerHTML = '';
  for (const cat of state.content.categories) {
    const b = document.createElement('button');
    b.className = 'cat';
    const best = data.bestScore[cat.id];
    b.innerHTML = `${t(state.lang, cat.id)}<small>🏅 ${best ?? 0}</small>`;
    b.addEventListener('click', () => startCategory(cat.id));
    grid.appendChild(b);
  }
}

function renderClue(clue) {
  const box = $('clue');
  box.innerHTML = '';
  const code = flagCodeOf(clue);
  if (code) {
    const img = document.createElement('img');
    img.className = 'flag';
    img.src = `img/twemoji/${flagImageName(clue)}`;
    img.alt = 'bayrak';
    box.appendChild(img);
  } else {
    box.textContent = clue;
  }
}

function renderRound() {
  const r = state.round;
  renderClue(r.item.clue);
  $('options').innerHTML = '';
  r.options.forEach((label, i) => {
    const b = document.createElement('button');
    b.className = 'opt';
    b.textContent = label;
    b.dataset.index = String(i);
    b.addEventListener('click', () => choose(i));
    $('options').appendChild(b);
  });
  $('feedback').textContent = '';
  $('next-btn').hidden = true;
  $('hint-btn').disabled = false;
  updateScoreLine();
}

function updateScoreLine() {
  const data = progress.load();
  $('score-line').textContent = `⭐ ${data.stars} · 🏅 ${state.sessionScore}`;
  $('game-sound-btn').textContent = state.soundOn ? '🔊' : '🔇';
}

function startCategory(id) {
  state.category = state.content.categories.find(c => c.id === id);
  state.sessionScore = 0;
  state.recent = [];
  newRound();
  show('game');
}

function newRound() {
  state.round = buildRound(state.category, state.lang, Math.random, { avoid: state.recent });
  state.recent = [...state.recent, state.round.item.id].slice(-RECENT_LIMIT);
  state.hintsUsed = 0;
  state.answered = false;
  renderRound();
}

function choose(index) {
  if (state.answered) return;
  state.answered = true;
  const { correct, points } = scoreAnswer(state.round, index, state.hintsUsed);
  const buttons = [...document.querySelectorAll('.opt')];
  buttons[state.round.correctIndex].classList.add('correct');
  if (!correct) buttons[index].classList.add('wrong');
  state.sessionScore += points;
  const data = progress.load();
  if (correct) data.stars += 1;
  progress.save(data);
  const answer = state.round.options[state.round.correctIndex];
  if (correct) {
    $('feedback').textContent = `🎉 ${t(state.lang, 'correct')}`;
    beep(880);
  } else {
    const it = state.round.item.answers;
    $('feedback').textContent = `${t(state.lang, 'answer_was')}: ${it.tr} / ${it.en}`;
    beep(220);
  }
  speak(answer);
  $('hint-btn').disabled = true;
  $('next-btn').hidden = false;
  updateScoreLine();
}

function useHint() {
  if (state.answered || state.hintsUsed >= 1) return;
  const { removedIndex } = applyHint(state.round);
  state.hintsUsed += 1;
  document.querySelectorAll('.opt')[removedIndex].classList.add('hidden');
  $('hint-btn').disabled = true;
}

function listenOptions() {
  speak(state.round.options.join(', '));
}

function toggleSound() {
  state.soundOn = !state.soundOn;
  if (!state.soundOn && globalThis.speechSynthesis) speechSynthesis.cancel();
  renderMenu();
  updateScoreLine();
}

function leaveGame() {
  const data = progress.load();
  const prev = data.bestScore[state.category.id] ?? 0;
  data.bestScore[state.category.id] = Math.max(prev, state.sessionScore);
  progress.save(data);
  if (globalThis.speechSynthesis) speechSynthesis.cancel();
  renderMenu();
  show('menu');
}

async function init() {
  const res = await fetch('data/content.json');
  state.content = loadContent(await res.json());

  $('lang-btn').addEventListener('click', () => {
    state.lang = state.lang === 'tr' ? 'en' : 'tr';
    renderMenu();
  });
  $('sound-btn').addEventListener('click', toggleSound);
  $('game-sound-btn').addEventListener('click', toggleSound);
  $('hint-btn').addEventListener('click', useHint);
  $('listen-btn').addEventListener('click', listenOptions);
  $('next-btn').addEventListener('click', newRound);
  $('back-btn').addEventListener('click', leaveGame);
  renderMenu();
}

// Android hardware back: inside a game return to the menu; on the menu, leave the app.
function wireBackButton() {
  const App = globalThis.Capacitor?.Plugins?.App;
  if (!App) return;
  App.addListener('backButton', () => {
    if ($('game').classList.contains('active')) leaveGame();
    else App.exitApp();
  });
}

init().then(wireBackButton).catch(err => {
  const msg = document.createElement('p');
  msg.textContent = `Oyun yüklenemedi / The game could not load: ${err.message}`;
  document.body.prepend(msg);
});
