import { topic, glyph } from './topic.js';

const ONES = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf',
  'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn'];
const TENS = [, , 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig'];

/** Deutsches Zahlwort für 0 bis 100. */
export function word(n) {
  if (n === 100) return 'hundert';
  if (n < 20) return ONES[n];
  const one = n % 10, ten = TENS[Math.floor(n / 10)];
  return one ? `${one === 1 ? 'ein' : ONES[one]}und${ten}` : ten;
}

const number = n => ({ id: String(n), char: String(n), say: word(n), name: word(n), dots: n <= 20 ? n : 0 });
const range = (from, to, step = 1) => Array.from({ length: (to - from) / step + 1 }, (_, i) => number(from + i * step));

export default topic({
  id: 'zahlen',
  name: 'Zahlen',
  about: 'Zahlen von 0 bis 100 erkennen',
  allName: 'Alle Zahlen bis 100',
  plural: 'Zahlen',
  ask: 'Welche Zahl ist das?',
  store: 'cogni.zahlen',
  packs: [
    { id: 'zaehlen', name: 'Zählen bis 20', color: 'blue', items: range(0, 20), chips: ['1', '2', '3'], ordered: true, extra: true },
    { id: 'bis10', name: '0 bis 10', color: 'orange', items: range(0, 10), chips: ['7', '4', '9'] },
    { id: 'bis20', name: '11 bis 20', color: 'pink', items: range(11, 20) },
    { id: 'zehner', name: 'Zehner bis 100', color: 'teal', items: range(30, 100, 10) },
    { id: 'bis99', name: '21 bis 99', color: 'indigo', items: range(21, 99).filter(z => z.char % 10), chips: ['25', '48', '73'] },
  ],
  face: z => glyph(z.char),
});
