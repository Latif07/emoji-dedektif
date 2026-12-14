// Validates the game content structure. Returns an array of error messages (empty when valid).
export function validateContent(content) {
  const errors = [];
  const categories = Array.isArray(content?.categories) ? content.categories : [];
  if (categories.length === 0) errors.push('no categories');
  for (const cat of categories) {
    const where = `category ${cat?.id ?? '?'}`;
    if (!cat?.id) errors.push('category without id');
    const items = Array.isArray(cat?.items) ? cat.items : [];
    if (items.length < 3) errors.push(`${where} needs at least 3 items`);
    const clues = new Set();
    for (const item of items) {
      const iw = `${where} item ${item?.id ?? '?'}`;
      if (typeof item?.clue !== 'string' || item.clue.length === 0) errors.push(`${iw}: missing clue`);
      else if (clues.has(item.clue)) errors.push(`${where}: duplicate clue ${item.clue}`);
      else clues.add(item.clue);
      for (const lang of ['en', 'tr']) {
        if (typeof item?.answers?.[lang] !== 'string' || item.answers[lang].trim() === '') {
          errors.push(`${iw}: missing answer for ${lang}`);
        }
      }
    }
  }
  return errors;
}

// Validates and returns the content, or throws listing every problem.
export function loadContent(json) {
  const errors = validateContent(json);
  if (errors.length > 0) throw new Error(errors.join('; '));
  return json;
}
