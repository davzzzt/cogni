import { BRANDS } from './brands.js';

const UNKNOWN = ['weiss nicht', 'weiss ich nicht', 'weiss es nicht', 'weiss ich doch nicht', 'weiss net',
  'weiss ich net', 'keine ahnung', 'kenn ich nicht', 'kenne ich nicht', 'kenn i net', 'weiter'];

export const norm = s => s.toLowerCase().replace(/ß/g, 'ss')
  .normalize('NFD').replace(/\p{M}/gu, '')
  .replace(/[^a-z0-9]+/g, ' ').trim();

const names = BRANDS.map(b => ({ id: b.id, keys: [...new Set([b.name, ...b.alt].map(a => norm(a).replace(/ /g, '')))] }));

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++)
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}

// Kurze Namen müssen exakt passen (sonst wird aus „Auto“ ein Audi), lange dürfen leicht abweichen.
const tolerance = len => (len >= 9 ? 2 : len >= 6 ? 1 : 0);

/** Alle Marken, die im Text vorkommen: Map id → Abstand (0 = exakt). */
export function brandsIn(text) {
  const words = norm(text).split(' ').filter(Boolean);
  const found = new Map();
  for (let i = 0; i < words.length; i++) {
    for (let n = 1, joined = ''; n <= 4 && i + n <= words.length; n++) {
      joined += words[i + n - 1];
      for (const { id, keys } of names) for (const key of keys) {
        const tol = tolerance(key.length);
        if (Math.abs(key.length - joined.length) > tol) continue;
        const d = key === joined ? 0 : tol ? distance(key, joined) : 9;
        if (d <= tol && d < (found.get(id) ?? 9)) found.set(id, d);
      }
    }
  }
  return found;
}

/**
 * Bewertet, was die Spracherkennung gehört hat (mehrere Alternativen möglich).
 * → right | wrong (andere Marke) | unknown („weiß nicht“) | unclear (keine Marke) | silence
 */
export function judge(alternatives, targetId) {
  const texts = alternatives.filter(t => norm(t));
  if (!texts.length) return { result: 'silence' };
  const hits = texts.map(brandsIn);
  for (const h of hits) {
    if (!h.has(targetId)) continue;
    const d = h.get(targetId);
    // Eine exakt genannte andere Marke schlägt einen nur ungefähren Treffer.
    if (d === 0 || ![...h.values()].some(o => o < d)) return { result: 'right' };
  }
  if (texts.some(t => UNKNOWN.some(u => ` ${norm(t)} `.includes(` ${u} `)))) return { result: 'unknown' };
  const other = hits.find(h => h.size);
  if (other) return { result: 'wrong', heardId: [...other].sort((a, b) => a[1] - b[1])[0][0] };
  return { result: 'unclear', text: texts[0] };
}
