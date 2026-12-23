const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = !!SR;

/**
 * Hört einmal zu. `isRight(texte)` beendet sofort, sobald die Antwort stimmt.
 * → { done: Promise<{ texts } | { error }>, cancel() }
 */
export function listen({ isRight, onText, onStart }) {
  let rec, finish, quiet, limit, guard, over = false, texts = [];
  const done = new Promise(r => { finish = r; });
  const end = result => {
    if (over) return;
    over = true;
    clearTimeout(quiet); clearTimeout(limit); clearTimeout(guard);
    finish(result);
  };
  // Safari meldet das Ende nicht immer – deshalb mit Rückfallzeit.
  const stop = how => {
    clearTimeout(quiet); clearTimeout(limit); clearTimeout(guard);
    try { rec[how](); } catch { /* schon beendet */ }
    guard = setTimeout(() => end({ texts }), 900);
  };

  try {
    rec = new SR();
    rec.lang = 'de-DE';
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    let stopped = false;
    rec.onstart = () => {
      onStart?.();
      // Erst ab hier zählt die Zeit: vorher ist evtl. noch die Mikrofon-Abfrage offen.
      clearTimeout(limit);
      limit = setTimeout(() => stop('stop'), 9000);
    };
    rec.onresult = e => {
      if (over || stopped) return;
      const rows = [...e.results];
      const heard = rows.map(r => r[0].transcript).join(' ').trim();
      texts = [...new Set([heard, ...rows.flatMap(r => [...r].map(a => a.transcript.trim()))])].filter(Boolean);
      if (!texts.length) return;
      onText?.(heard);
      if (isRight(texts)) { stopped = true; stop('abort'); return; }
      clearTimeout(quiet);
      quiet = setTimeout(() => stop('stop'), 1500); // kurz Zeit zum Weiterreden
    };
    rec.onerror = e => {
      if (e.error === 'no-speech' || e.error === 'aborted') return; // onend folgt
      end({ error: e.error });
    };
    rec.onend = () => end({ texts });
    rec.start();
    limit ??= setTimeout(() => { try { rec.abort(); } catch { /* egal */ } end({ error: 'no-start' }); }, 25000);
  } catch (e) {
    end({ error: e.name });
  }
  return { done, cancel() { over = true; clearTimeout(quiet); clearTimeout(limit); clearTimeout(guard); try { rec.abort(); } catch { /* egal */ } } };
}
