// Pure round logic: builds multiple-choice rounds, applies hints, scores answers.

// levels: which item levels are asked (1 = direct, 2 = tricky). options: number of choices.
export const DIFFICULTIES = {
  easy: { levels: [1], options: 3 },
  medium: { levels: [1, 2], options: 3 },
  hard: { levels: [2], options: 4 },
};

function shuffle(arr, random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Items can list confusable ids; those are kept out of each other's rounds when possible.
function isConfusable(a, b) {
  return (a.confusable ?? []).includes(b.id) || (b.confusable ?? []).includes(a.id);
}

// Items may set langs (e.g. ['en']) when the clue is a pun that only works in that language.
// options.itemId: ask exactly this item (used by review and the daily puzzle).
// options.avoid: ids to skip as the answer, when enough other items remain.
export function buildRound(category, lang, random = Math.random, { avoid = [], difficulty = 'medium', itemId = null } = {}) {
  if (!category || category.items.length < 3) {
    throw new Error('category needs at least 3 items');
  }
  const { levels, options: optionCount } = DIFFICULTIES[difficulty];
  const inLang = category.items.filter(it => !it.langs || it.langs.includes(lang));
  const askable = inLang.filter(it => levels.includes(it.level ?? 1));
  let candidates = askable.filter(it => !avoid.includes(it.id));
  if (candidates.length === 0) candidates = askable;
  const fixed = itemId == null ? null : inLang.find(it => it.id === itemId);
  const item = fixed ?? candidates[Math.floor(random() * candidates.length)];
  const others = inLang.filter(it => it !== item);
  // Prefer distractors that are not confusable with the item (either direction).
  const safe = others.filter(it => !isConfusable(item, it));
  const pool = safe.length >= optionCount - 1 ? safe : others;
  const distractors = shuffle(pool, random).slice(0, optionCount - 1);
  const options = shuffle([item, ...distractors], random);
  return {
    item,
    options: options.map(o => o.answers[lang]),
    correctIndex: options.indexOf(item),
  };
}

// Picks one wrong option index to hide. Does not mutate the round.
export function applyHint(round, random = Math.random) {
  const wrong = round.options.map((_, i) => i).filter(i => i !== round.correctIndex);
  return { removedIndex: wrong[Math.floor(random() * wrong.length)] };
}

export function scoreAnswer(round, chosenIndex, hintsUsed) {
  if (chosenIndex !== round.correctIndex) return { correct: false, points: 0 };
  return { correct: true, points: hintsUsed > 0 ? 5 : 10 };
}
