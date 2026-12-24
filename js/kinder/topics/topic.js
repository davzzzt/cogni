/**
 * Ein Thema (Autos, Alphabet, Zahlen …) für das gemeinsame Spiel.
 * packs: [{ id, name, color, items, ordered?, extra?, chips? }]
 *   ordered = der Reihe nach statt gemischt, extra = zählt nicht zur Gesamtstrecke,
 *   chips = ids für die Vorschau (sonst die ersten drei)
 * item:  { id, name, say, label?, explain?, note?, dots? }
 *   name = Auflösung, say = gesprochen, label = Kurzname in der Sammlung,
 *   explain = gesprochene Auflösung, note = Hinweis unter der Frage, dots = Punkte zum Mitzählen
 * face(item): HTML für die Karte
 */
export function topic(t) {
  const groups = t.packs.filter(p => !p.extra);
  const items = groups.flatMap(p => p.items);
  const all = { id: 'alle', name: t.allName, items };
  return {
    ...t,
    items,
    all,
    byId: Object.fromEntries(items.map(i => [i.id, i])),
    track: id => (id === all.id ? all : t.packs.find(p => p.id === id)),
    /** Blöcke, aus denen eine Strecke besteht. Gemischt wird nur innerhalb eines Blocks. */
    groups: id => (id === all.id ? groups : [t.packs.find(p => p.id === id)])
      .map(p => ({ ids: p.items.map(i => i.id), ordered: !!p.ordered })),
  };
}

/** Zeichen in der Schreiblernschrift, Größe passend zur Länge. */
export const glyph = text =>
  `<span class="glyph n${text.length}${/[gjpqyQ]/.test(text) ? ' low' : /[ÄÖÜ]/.test(text) ? ' high' : ''}"><b>${text}</b></span>`;
