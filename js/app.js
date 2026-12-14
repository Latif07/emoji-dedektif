import { loadContent } from './content.js';
import { buildRound, applyHint, scoreAnswer } from './round.js';
import { createProgress } from './progress.js';
import { t } from './i18n.js';

const $ = id => document.getElementById(id);
const state = {
  lang: 'tr',
  soundOn: true, // kept in memory only; resets on reload (see plan ruling)
  content: null,
  category: null,
  round: null,
  hintsUsed: 0,
  answered: false,
  sessionScore: 0,
};
const progress = createProgress();

function show(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.toggle('active', s.id === screenId));
}

function beep(freq) {
  if (!state.soundOn) return;
  try {
    const ctx = new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    const osc = ctx.createOscillator();
    osc.frequency.value = freq;
    osc.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch {
    // audio unavailable: stay silent
  }
}

function renderMenu() {
  const data = progress.load();
  $('title').textContent = t(state.lang, 'title');
  $('lang-btn').textContent = state.lang === 'tr' ? 'Dil: Türkçe' : 'Language: English';
  $('sound-btn').textContent = state.soundOn ? t(state.lang, 'sound_on') : t(state.lang, 'sound_off');
  $('cat-countries').textContent = t(state.lang, 'countries');
  $('cat-fruits').textContent = t(state.lang, 'fruits');
  $('stars-line').textContent = `${t(state.lang, 'stars')}: ${data.stars}`;
}

function renderRound() {
  const r = state.round;
  $('clue').textContent = r.item.clue;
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
  $('hint-btn').textContent = t(state.lang, 'hint');
  $('next-btn').textContent = t(state.lang, 'next');
  $('back-btn').textContent = t(state.lang, 'back');
  $('score-line').textContent = `${t(state.lang, 'stars')}: ${progress.load().stars} · ${state.sessionScore}`;
}

function startCategory(id) {
  state.category = state.content.categories.find(c => c.id === id);
  state.sessionScore = 0;
  newRound();
  show('game');
}

function newRound() {
  state.round = buildRound(state.category, state.lang);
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
  if (correct) {
    $('feedback').textContent = t(state.lang, 'correct');
    beep(880);
  } else {
    const it = state.round.item.answers;
    $('feedback').textContent = `${t(state.lang, 'answer_was')}: ${it.tr} / ${it.en}`;
    beep(220);
  }
  $('hint-btn').disabled = true;
  $('next-btn').hidden = false;
  $('score-line').textContent = `${t(state.lang, 'stars')}: ${data.stars} · ${state.sessionScore}`;
}

function useHint() {
  if (state.answered || state.hintsUsed >= 1) return;
  const { removedIndex } = applyHint(state.round);
  state.hintsUsed += 1;
  document.querySelectorAll('.opt')[removedIndex].classList.add('hidden');
  $('hint-btn').disabled = true;
}

function leaveGame() {
  const data = progress.load();
  const prev = data.bestScore[state.category.id] ?? 0;
  data.bestScore[state.category.id] = Math.max(prev, state.sessionScore);
  progress.save(data);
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
  $('sound-btn').addEventListener('click', () => {
    state.soundOn = !state.soundOn;
    renderMenu();
  });
  document.querySelectorAll('.cat').forEach(b =>
    b.addEventListener('click', () => startCategory(b.dataset.cat)));
  $('hint-btn').addEventListener('click', useHint);
  $('next-btn').addEventListener('click', newRound);
  $('back-btn').addEventListener('click', leaveGame);
  renderMenu();
}

init().catch(err => {
  document.body.insertAdjacentText('afterbegin', `Error: ${err.message}`);
});
