import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import autos from '../js/kinder/topics/autos.js';
import alphabet from '../js/kinder/topics/alphabet.js';
import zahlen, { word } from '../js/kinder/topics/zahlen.js';
import { newRound, answer, solved, isRepeat, reconcile } from '../js/kinder/round.js';

test('jede Marke hat ein Logo, jedes Logo eine Marke', () => {
  for (const b of autos.items) assert.ok(existsSync(b.file), b.file);
  assert.equal(readdirSync('assets/logos').length, autos.items.length);
  assert.ok(autos.track('strasse').items.some(b => b.name === 'BMW'));
});

test('jedes Thema: ids eindeutig, Strecken vollständig, gesamt in Reihenfolge der Kategorien', () => {
  for (const t of [autos, alphabet, zahlen]) {
    assert.equal(Object.keys(t.byId).length, t.items.length, t.id);
    for (const p of [...t.packs, t.all]) {
      const r = newRound('k', t.groups(p.id));
      assert.deepEqual([...r.all].sort(), p.items.map(i => i.id).sort(), `${t.id}/${p.id}`);
      assert.ok(r.all.every(id => t.byId[id]?.name && t.byId[id].say), p.id);
      if (p.ordered) assert.deepEqual(r.all, p.items.map(i => i.id));
    }
    const first = t.packs.find(p => !p.extra).items.map(i => i.id).sort();
    assert.deepEqual(newRound('k', t.groups('alle')).all.slice(0, first.length).sort(), first);
  }
});

test('Alphabet: 26 große, 26 kleine, Umlaute und ß; Merkwort beginnt mit dem Buchstaben', () => {
  assert.equal(alphabet.items.length, 59);
  assert.equal(alphabet.track('abc').items.map(l => l.char).join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  for (const l of alphabet.items) if (l.char !== 'ß') assert.equal(l.label[0], l.char.toUpperCase());
});

test('Zahlen: 0 bis 100 vollständig, Zahlwörter stimmen', () => {
  assert.deepEqual(zahlen.items.map(z => +z.char).sort((a, b) => a - b), Array.from({ length: 101 }, (_, i) => i));
  const w = { 0: 'null', 1: 'eins', 12: 'zwölf', 16: 'sechzehn', 17: 'siebzehn', 20: 'zwanzig', 21: 'einundzwanzig', 30: 'dreißig', 66: 'sechsundsechzig', 77: 'siebenundsiebzig', 99: 'neunundneunzig', 100: 'hundert' };
  for (const n in w) assert.equal(word(+n), w[n]);
});

test('„Nächste“ kommt ganz am Schluss wieder, bis alles gewusst ist', () => {
  const r = newRound('x', [{ ids: ['a', 'b', 'c', 'd'], ordered: true }]), stats = {};
  answer(r, stats, false);
  answer(r, stats, true);
  answer(r, stats, false);
  assert.deepEqual(r.queue, ['d', 'a', 'c']);
  assert.equal(solved(r), 1);
  assert.equal(isRepeat(r), false);
  answer(r, stats, true);
  assert.equal(isRepeat(r), true);
  answer(r, stats, false);
  assert.deepEqual(r.queue, ['c', 'a']);
  answer(r, stats, true);
  answer(r, stats, true);
  assert.equal(r.queue.length, 0);
  assert.deepEqual(r.missed, ['a', 'c']);
  assert.equal(stats.a.box, 0);
  assert.equal(stats.b.box, 1);
});

test('gespeicherte Strecke verträgt neue und entfernte Karten', () => {
  const r = { key: 'x', all: ['a', 'b', 'c'], queue: ['c', 'b'], missed: ['b'] };
  assert.deepEqual(reconcile(r, ['a', 'c', 'neu']), { key: 'x', all: ['a', 'c', 'neu'], queue: ['c', 'neu'], missed: [] });
});
