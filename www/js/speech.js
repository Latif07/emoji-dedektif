// Reads text aloud with the device's own voice, for children who cannot read yet. No audio files, nothing is sent by the game.
const LOCALES = { tr: 'tr-TR', en: 'en-GB' };
const RATE = 0.9;

const engine = () => globalThis.speechSynthesis;
let turn = 0; // a newer reading, or a stop, makes the older one's events count for nothing
let clear = () => {};

export const canSpeak = () => Boolean(engine() && globalThis.SpeechSynthesisUtterance);

// False only when the device lists its voices and none of them speaks the language.
export function hasVoice(lang) {
  const voices = engine()?.getVoices?.() ?? [];
  return voices.length === 0 || voices.some(v => v.lang.toLowerCase().startsWith(lang));
}

export function stopSpeaking() {
  turn += 1;
  clear();
  clear = () => {};
  engine()?.cancel();
}

// parts: [{ text, el }]; el, if given, is marked while its text is being read.
export function speak(lang, parts) {
  if (!canSpeak()) return;
  stopSpeaking();
  const mine = turn;
  const mark = el => {
    if (mine !== turn) return;
    parts.forEach(p => p.el?.classList.toggle('reading', p.el === el));
  };
  clear = () => parts.forEach(p => p.el?.classList.remove('reading'));
  const voice = engine().getVoices?.().find(v => v.lang.toLowerCase().startsWith(lang));
  parts.forEach(({ text, el }, i) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LOCALES[lang];
    if (voice) u.voice = voice;
    u.rate = RATE;
    u.onstart = () => mark(el ?? null);
    if (i === parts.length - 1) u.onend = () => mark(null);
    u.onerror = () => mark(null);
    engine().speak(u);
  });
}
