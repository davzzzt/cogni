import { topic, glyph } from './topic.js';

// Buchstabe, gesprochener Name, Merkwort
const ABC = [
  ['A', 'A', 'Apfel'], ['B', 'Be', 'Ball'], ['C', 'Zeh', 'Clown'], ['D', 'De', 'Drache'], ['E', 'E', 'Elefant'],
  ['F', 'Eff', 'Fisch'], ['G', 'Ge', 'Giraffe'], ['H', 'Ha', 'Hund'], ['I', 'I', 'Igel'], ['J', 'Jott', 'Jacke'],
  ['K', 'Ka', 'Katze'], ['L', 'Ell', 'Löwe'], ['M', 'Emm', 'Maus'], ['N', 'Enn', 'Nase'], ['O', 'O', 'Oma'],
  ['P', 'Pe', 'Pinguin'], ['Q', 'Ku', 'Qualle'], ['R', 'Err', 'Rakete'], ['S', 'Ess', 'Sonne'], ['T', 'Te', 'Tiger'],
  ['U', 'U', 'Uhu'], ['V', 'Vau', 'Vogel'], ['W', 'Weh', 'Wal'], ['X', 'Ix', 'Xylofon'], ['Y', 'Ypsilon', 'Yak'],
  ['Z', 'Zett', 'Zebra'],
];
const UMLAUTE = [['Ä', 'Ä', 'Äffchen'], ['Ö', 'Ö', 'Öl'], ['Ü', 'Ü', 'Überraschung']];

const letter = (char, say, word, note) =>
  ({ id: char, char, say, name: `${char} wie ${word}`, label: word, explain: `${say}. Wie ${word}.`, note });
const big = ([c, say, word]) => letter(c, say, word, 'Ein großer Buchstabe');
const small = ([c, say, word]) => letter(c.toLowerCase(), say, word, 'Ein kleiner Buchstabe');

const gross = ABC.map(big);

export default topic({
  id: 'alphabet',
  name: 'Das Alphabet',
  about: 'Buchstaben erkennen',
  allName: 'Alle Buchstaben',
  plural: 'Buchstaben',
  ask: 'Welcher Buchstabe ist das?',
  store: 'cogni.alphabet',
  packs: [
    { id: 'abc', name: 'ABC der Reihe nach', color: 'blue', items: gross, ordered: true, extra: true },
    { id: 'gross', name: 'Große Buchstaben', color: 'pink', items: gross, chips: ['M', 'S', 'K'] },
    { id: 'klein', name: 'Kleine Buchstaben', color: 'teal', items: ABC.map(small), chips: ['a', 'e', 'h'] },
    { id: 'umlaute', name: 'Umlaute und ß', color: 'orange', items: [
      ...UMLAUTE.map(big), ...UMLAUTE.map(small),
      { id: 'ß', char: 'ß', say: 'Eszett', name: 'ß wie in Fuß', label: 'Fuß', explain: 'Eszett. Wie in Fuß.', note: 'Ein kleiner Buchstabe' },
    ] },
  ],
  face: l => glyph(l.char),
});
