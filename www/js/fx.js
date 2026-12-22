// Reward effects: confetti and tiny synthesized sounds. No audio files.

const COLORS = ['#ffc53d', '#ff6b6b', '#3ddc97', '#6cc6ff', '#c792ff'];

const reducedMotion = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function confetti(count = 28) {
  if (reducedMotion()) return;
  const layer = document.createElement('div');
  layer.className = 'confetti';
  layer.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('i');
    bit.style.cssText = `left:${Math.random() * 100}%;background:${COLORS[i % COLORS.length]};`
      + `--dx:${(Math.random() - 0.5) * 140}px;--turn:${Math.random() * 720 - 360}deg;`
      + `animation-delay:${Math.random() * 0.25}s`;
    layer.appendChild(bit);
  }
  document.body.appendChild(layer);
  setTimeout(() => layer.remove(), 1800);
}

const TUNES = {
  correct: [[660, 0], [880, 0.09], [1320, 0.18]],
  wrong: [[220, 0], [175, 0.14]],
  win: [[523, 0], [659, 0.12], [784, 0.24], [1047, 0.36]],
};

let audio = null;

export function playSound(name) {
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Ctx) return;
  try {
    audio ??= new Ctx();
    audio.resume?.();
    for (const [freq, at] of TUNES[name]) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      const start = audio.currentTime + at;
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain).connect(audio.destination);
      osc.start(start);
      osc.stop(start + 0.25);
    }
  } catch {
    // sound is a bonus; never break the game
  }
}
