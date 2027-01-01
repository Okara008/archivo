export const DAY = 24 * 60 * 60 * 1000;

export const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

// Calendar math that stays correct across daylight saving changes.
export const addDays = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

// Local YYYY-MM-DD (toISOString() would give the UTC date).
export const dateKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const isSameDay = (value, day) =>
  Boolean(value) && dateKey(new Date(value)) === dateKey(day);

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const truncateText = (value, limit = 24) => {
  const characters = Array.from(String(value ?? '').trim());
  return characters.length > limit
    ? `${characters.slice(0, limit - 1).join('').trimEnd()}…`
    : characters.join('');
};

// Rules are [key, match, text]. The first rule whose match is truthy wins.
export function pickMessage(rules, ctx) {
  for (const [key, match, text] of rules) {
    const hit = match(ctx);
    if (hit) return { key, text: text(hit, ctx) };
  }
  return null;
}
