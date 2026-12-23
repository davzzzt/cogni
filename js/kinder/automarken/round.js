// Reine Spiellogik ohne DOM: Auswahl, Wiedervorlage, Lernstand.
export const GAP = 3;       // nach so vielen anderen Logos kommt ein verpasstes wieder
export const KNOWN_AT = 2;  // so oft auf Anhieb gewusst = „gemerkt“

/** Erst Wackelkandidaten, dann neue, dann gut bekannte – mit etwas Zufall. */
export function pick(ids, stats, size, rnd = Math.random) {
  const weight = id => {
    const s = stats[id];
    return (!s ? 1 : s.box < KNOWN_AT ? 0 : 1 + s.box) + rnd() * 1.6;
  };
  const chosen = ids.map(id => [weight(id), id]).sort((a, b) => a[0] - b[0]).slice(0, size).map(x => x[1]);
  for (let i = chosen.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [chosen[i], chosen[j]] = [chosen[j], chosen[i]];
  }
  return chosen;
}

export const newRound = (ids, pack) => ({ pack, all: [...ids], queue: [...ids], missed: [] });
export const solved = r => r.all.length - r.queue.length;

/** answer: right | wrong | unknown. Verändert Runde und Lernstand. */
export function answer(round, stats, result) {
  const id = round.queue.shift();
  const s = (stats[id] ??= { box: 0, seen: 0 });
  s.seen++;
  if (result === 'right') {
    if (!round.missed.includes(id)) s.box = Math.min(5, s.box + 1);
  } else {
    s.box = 0;
    if (!round.missed.includes(id)) round.missed.push(id);
    round.queue.splice(Math.min(GAP, round.queue.length), 0, id);
  }
  return id;
}
