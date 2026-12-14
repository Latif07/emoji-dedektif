// Flag emoji render as letters on Windows, so flags are shown as bundled SVG images.
const BASE = 0x1f1e6; // regional indicator A

export function flagCodeOf(clue) {
  const cps = [...clue].map(c => c.codePointAt(0));
  if (cps.length !== 2) return null;
  if (!cps.every(cp => cp >= BASE && cp < BASE + 26)) return null;
  return cps.map(cp => String.fromCharCode(97 + cp - BASE)).join('');
}

export function flagImageName(clue) {
  const cps = [...clue].map(c => c.codePointAt(0).toString(16));
  return `${cps.join('-')}.svg`;
}
