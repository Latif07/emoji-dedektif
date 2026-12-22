// Detective ranks unlocked by stars. `key` is the i18n key of the name.
export const RANKS = [
  { stars: 0, icon: '🔍', key: 'rank_rookie' },
  { stars: 25, icon: '🧢', key: 'rank_apprentice' },
  { stars: 75, icon: '🔦', key: 'rank_detective' },
  { stars: 150, icon: '🕵️', key: 'rank_master' },
  { stars: 300, icon: '🏆', key: 'rank_chief' },
];

export function rankFor(stars) {
  return RANKS.filter(r => stars >= r.stars).at(-1);
}

export function nextRank(stars) {
  return RANKS.find(r => stars < r.stars) ?? null;
}
