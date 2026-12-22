// Original inline SVG artwork: the mascot "Mercek" (a magnifying glass in a hat) and case icons.

// The mood is switched with data-mood on the <svg>: idle, happy or oops.
export const MASCOT = `
<svg class="mascot" data-mood="idle" viewBox="0 0 120 130" aria-hidden="true">
  <g class="m-body">
    <path d="M82 92l22 24" stroke="#8a4b2a" stroke-width="15" stroke-linecap="round"/>
    <path d="M84 94l8 9" stroke="#ffc53d" stroke-width="17"/>
    <circle cx="56" cy="68" r="39" fill="#d9f4ff" stroke="#ffc53d" stroke-width="10"/>
    <path d="M30 60a28 28 0 0 1 16-18" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>
    <g class="m-eyes" fill="#1b1e4b">
      <ellipse cx="43" cy="66" rx="6" ry="8"/><ellipse cx="70" cy="66" rx="6" ry="8"/>
      <circle cx="45" cy="63" r="2.2" fill="#fff"/><circle cx="72" cy="63" r="2.2" fill="#fff"/>
    </g>
    <circle cx="33" cy="80" r="5" fill="#ff9d9d" opacity=".7"/><circle cx="80" cy="80" r="5" fill="#ff9d9d" opacity=".7"/>
    <path class="m-idle" d="M47 82q9 8 19 0" stroke="#1b1e4b" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path class="m-happy" d="M45 80q12 22 23 0z" fill="#1b1e4b" stroke="#1b1e4b" stroke-width="3" stroke-linejoin="round"/>
    <circle class="m-oops" cx="57" cy="87" r="5" fill="#1b1e4b"/>
  </g>
  <g class="m-hat">
    <path d="M32 31q3-27 25-24q22-3 26 24z" fill="#ff6b6b"/>
    <path d="M33 25q24 6 49 0l1 8q-25 7-51 0z" fill="#1b1e4b"/>
    <ellipse cx="57" cy="33" rx="43" ry="6" fill="#e2524f"/>
  </g>
</svg>`;

const icon = body => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="currentColor">${body}</svg>`;
const line = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';

export const CASE_ICONS = {
  animals: icon('<ellipse cx="24" cy="32" rx="11" ry="9"/><circle cx="9" cy="23" r="5"/><circle cx="18" cy="12" r="5"/><circle cx="30" cy="12" r="5"/><circle cx="39" cy="23" r="5"/>'),
  countries: icon(`<g ${line}><circle cx="24" cy="24" r="18"/><ellipse cx="24" cy="24" rx="8" ry="18"/><path d="M7 24h34"/></g>`),
  fruits: icon(`<path d="M24 15c-6-5-17-2-16 10c1 10 8 18 12 17c3-1 5-1 8 0c4 1 11-7 12-17c1-12-10-15-16-10z"/><path ${line} d="M24 15q0-7 6-10"/><path d="M23 9q-9 2-10-6q9-2 10 6z"/>`),
  food: icon(`<path ${line} d="M13 6v36M7 6v10q0 6 6 6t6-6V6M36 42V6q-8 4-8 18h8"/>`),
  sports: icon(`<g ${line}><circle cx="24" cy="24" r="18"/><path d="M11 12q14 12 0 25M37 12q-14 12 0 25"/></g>`),
  vehicles: icon('<path d="M7 27l4-12q1-3 4-3h18q3 0 4 3l4 12q3 1 3 4v7H4v-7q0-3 3-4zm8-10l-3 9h24l-3-9z"/><circle cx="13" cy="39" r="5"/><circle cx="35" cy="39" r="5"/>'),
  cities: icon('<path d="M4 43V22h10v-6h4V5h4v11h8v10h14v17zm5-16v4h4v-4zm11-6v4h6v-4zm0 9v4h6v-4zm15 2v4h4v-4z" fill-rule="evenodd"/>'),
  holidays: icon('<path d="M6 16h36v9H6zm3 12h13v15H9zm17 0h13v15H26z"/><path fill="none" stroke="currentColor" stroke-width="4" d="M24 15q-14 2-12-7q6-7 12 7q6-14 12-7q2 9-12 7z"/>'),
};

const STAR = 'M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.5 5.800 21.1l1.4-7L2 9.300l7-.8z';

// Three stars, the first `count` lit.
export function starRow(count) {
  return [0, 1, 2].map(i =>
    `<svg class="star${i < count ? ' on' : ''}" style="--i:${i}" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg>`).join('');
}

export const SPEAKER = on => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/>${
  on ? '<path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`;
