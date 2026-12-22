// Pure round logic: builds 3-option rounds, applies hints, scores answers.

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
// options.avoid: ids to skip as the answer, when enough other items remain.
export function buildRound(category, lang, random = Math.random, { avoid = [] } = {}) {
  if (!category || category.items.length < 3) {
    throw new Error('category needs at least 3 items');
  }
  const askable = category.items.filter(it => !it.langs || it.langs.includes(lang));
  let candidates = askable.filter(it => !avoid.includes(it.id));
  if (candidates.length === 0) candidates = askable;
  const item = candidates[Math.floor(random() * candidates.length)];
  const others = category.items.filter(it => it !== item);
  // Prefer distractors that are not confusable with the item (either direction).
  const safe = others.filter(it => !isConfusable(item, it));
  const pool = safe.length >= 2 ? safe : others;
  const distractors = shuffle(pool, random).slice(0, 2);
  const options = shuffle([item, ...distractors], random);
  return {
    item,
    options: options.map(o => o.answers[lang]),
    correctIndex: options.indexOf(item),
  };
}

// Picks one wrong option index to hide. Does not mutate the round.
export function applyHint(round, random = Math.random) {
  const wrong = [0, 1, 2].filter(i => i !== round.correctIndex);
  return { removedIndex: wrong[Math.floor(random() * wrong.length)] };
}

export function scoreAnswer(round, chosenIndex, hintsUsed) {
  if (chosenIndex !== round.correctIndex) return { correct: false, points: 0 };
  return { correct: true, points: hintsUsed > 0 ? 5 : 10 };
}
