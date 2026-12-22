// Daily puzzle: everyone gets the same questions on the same calendar day, with no server.
export const DAILY_COUNT = 5;

export function dateKey(d = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Small deterministic random generator (mulberry32) seeded from text.
export function seededRandom(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let x = Math.imul(h ^ (h >>> 15), 1 | h);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// Picks one question from each of DAILY_COUNT different categories. Language-only puns are left out,
// so switching language keeps the same puzzle.
export function dailyQuestions(content, key) {
  const random = seededRandom(key);
  const cats = content.categories.slice();
  const picked = [];
  while (picked.length < DAILY_COUNT && cats.length > 0) {
    const [cat] = cats.splice(Math.floor(random() * cats.length), 1);
    const items = cat.items.filter(it => !it.langs);
    picked.push({ categoryId: cat.id, itemId: items[Math.floor(random() * items.length)].id });
  }
  return picked;
}

export function shareText(title, key, results) {
  const right = results.filter(Boolean).length;
  const [y, m, d] = key.split('-');
  return `${title} ${d}.${m}.${y}\n${results.map(r => (r ? '🟩' : '🟥')).join('')} ${right}/${results.length}`;
}
