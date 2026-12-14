// Pure round logic: builds 3-option rounds, applies hints, scores answers.

function shuffle(arr, random) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function buildRound(category, lang, random = Math.random) {
  if (!category || category.items.length < 3) {
    throw new Error('category needs at least 3 items');
  }
  const pick = Math.floor(random() * category.items.length);
  const item = category.items[pick];
  const others = category.items.filter((_, i) => i !== pick);
  const distractors = shuffle(others, random).slice(0, 2);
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
