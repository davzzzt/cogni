import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { BRANDS, PACKS } from '../js/kinder/automarken/brands.js';
import { judge, brandsIn } from '../js/kinder/automarken/match.js';
import { newRound, answer, pick, solved, GAP } from '../js/kinder/automarken/round.js';

test('jede Marke hat Logo und Paket', () => {
  for (const b of BRANDS) {
    assert.ok(existsSync(b.file), b.file);
    assert.ok(PACKS.some(p => p.id === b.pack));
  }
});

test('jede Schreibweise trifft genau ihre Marke', () => {
  for (const b of BRANDS) for (const t of [b.name, ...b.alt, `das ist ein ${b.name}`]) {
    assert.equal(judge([t], b.id).result, 'right', `${b.name}: ${t}`);
    const exact = [...brandsIn(t)].filter(([, d]) => d === 0).map(([id]) => id);
    assert.deepEqual(exact, [b.id], t);
  }
});

test('Bewertung', () => {
  assert.equal(judge(['Audi'], 'bmw').result, 'wrong');
  assert.equal(judge(['Audi'], 'bmw').heardId, 'audi');
  assert.equal(judge(['Auto'], 'audi').result, 'unclear');
  assert.equal(judge(['das weiß ich nicht'], 'bmw').result, 'unknown');
  assert.equal(judge(['Keine Ahnung'], 'bmw').result, 'unknown');
  assert.equal(judge(['', ' '], 'bmw').result, 'silence');
  assert.equal(judge(['bin weg', 'BMW'], 'bmw').result, 'right');
  assert.equal(judge(['Mercedess'], 'mercedes').result, 'right');
});

test('Verpasstes kommt nach GAP anderen Logos wieder, Runde endet erst wenn alles sitzt', () => {
  for (const miss of ['wrong', 'unknown']) {
    const r = newRound(['a', 'b', 'c', 'd', 'e']), stats = {};
    answer(r, stats, miss);
    assert.equal(r.queue[GAP], 'a');
    assert.equal(solved(r), 0);
    let n = 0;
    while (r.queue.length) { answer(r, stats, 'right'); n++; }
    assert.equal(n, 5);
    assert.deepEqual(r.missed, ['a']);
    assert.equal(stats.a.box, 0);
    assert.equal(stats.b.box, 1);
  }
});

test('letztes verpasstes Logo bleibt in der Runde', () => {
  const r = newRound(['a']);
  answer(r, {}, 'wrong');
  assert.deepEqual(r.queue, ['a']);
});

test('Auswahl bevorzugt Wackelkandidaten', () => {
  const ids = [...'abcdefghij'];
  const stats = Object.fromEntries(ids.map(i => [i, { box: 5, seen: 5 }]));
  stats.c.box = 0;
  const p = pick(ids, stats, 4);
  assert.equal(p.length, 4);
  assert.ok(p.includes('c'));
});
