// Pure progression rules: case star rating and the daily play streak.

// Points are out of 100 (10 questions, 10 points each).
export function caseStars(points) {
  if (points >= 90) return 3;
  if (points >= 70) return 2;
  if (points >= 40) return 1;
  return 0;
}

// The day before a 'YYYY-MM-DD' key.
export function previousKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(y, m - 1, d - 1);
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Days in a row still alive on `today`: the last play was today or yesterday.
export function currentStreak(streak, today) {
  if (!Number.isInteger(streak?.count) || streak.count < 1) return 0;
  return streak.last === today || streak.last === previousKey(today) ? streak.count : 0;
}

export function recordPlay(streak, today) {
  const alive = currentStreak(streak, today);
  if (streak?.last === today && alive > 0) return streak;
  return { last: today, count: alive + 1 };
}
