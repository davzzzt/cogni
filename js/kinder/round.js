// Reine Spiellogik ohne DOM: eine Strecke enthält jede Karte ihrer Kategorie genau einmal.
export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** `groups`: Blöcke { ids, ordered }. Gemischt wird nur innerhalb eines Blocks, geordnete bleiben in Reihenfolge. */
export function newRound(key, groups, rnd) {
  const all = groups.flatMap(g => (g.ordered ? g.ids : shuffle(g.ids, rnd)));
  return { key, all, queue: [...all], missed: [] };
}

export const solved = r => r.all.length - r.queue.length;
/** Kommt die aktuelle Karte zum wiederholten Mal? */
export const isRepeat = r => r.missed.includes(r.queue[0]);

/** Gewusst: Karte ist geschafft. Nicht gewusst: sie kommt ganz am Schluss wieder. */
export function answer(round, stats, knew) {
  const id = round.queue.shift();
  const s = (stats[id] ??= { box: 0, seen: 0 });
  s.seen++;
  if (knew) {
    if (!round.missed.includes(id)) s.box = Math.min(5, s.box + 1);
  } else {
    s.box = 0;
    if (!round.missed.includes(id)) round.missed.push(id);
    round.queue.push(id);
  }
  return id;
}

/** Gespeicherte Strecke an die aktuelle Kartenliste anpassen (Karten kamen dazu oder fielen weg). */
export function reconcile(round, ids) {
  const keep = list => list.filter(id => ids.includes(id));
  const added = ids.filter(id => !round.all.includes(id));
  return { ...round, all: [...keep(round.all), ...added], queue: [...keep(round.queue), ...added], missed: keep(round.missed) };
}
