const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = !!SR;

// Kurzes Protokoll nur im Speicher, zum Finden von Gerätefehlern (Einstellungen).
export const log = [];
const t0 = Date.now();
export const note = what => { log.push(`${((Date.now() - t0) / 1000).toFixed(1)} ${what}`); if (log.length > 60) log.shift(); };

let audioSeen = false; // meldet dieser Browser überhaupt „audiostart“?

/** Zweiter Anlauf auf iOS: Audio-Sitzung ausdrücklich auf Aufnahme stellen. */
export const claimMic = () => { try { if (navigator.audioSession) { navigator.audioSession.type = 'play-and-record'; note('play-and-record'); } } catch { /* egal */ } };

/**
 * Hört einmal zu. `isRight(texte)` beendet sofort, sobald die Antwort stimmt.
 * `patience`: ms ohne jedes Wort bis zum Aufgeben, `startWait`: ms bis zum Startsignal.
 * → { done: Promise<{ texts } | { error }>, cancel() }
 */
export function listen({ isRight, onText, onStart, patience = 9000, startWait = 25000 }) {
  let rec, finish, quiet, limit, dead, guard, over = false, texts = [];
  const done = new Promise(r => { finish = r; });
  const end = result => {
    if (over) return;
    over = true;
    note(result.error ? `Fehler ${result.error}` : `Ende: ${result.texts[0] ?? 'nichts'}`);
    clearTimeout(quiet); clearTimeout(limit); clearTimeout(dead); clearTimeout(guard);
    finish(result);
  };
  // Safari meldet das Ende nicht immer – deshalb mit Rückfallzeit.
  const stop = how => {
    clearTimeout(quiet); clearTimeout(limit); clearTimeout(dead); clearTimeout(guard);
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
      limit = setTimeout(() => stop('stop'), patience);
      note('start');
      // Gestartet, aber es kommt kein Ton an: nicht lange warten, sondern neu versuchen.
      if (audioSeen) dead = setTimeout(() => { note('kein Ton'); stop('abort'); }, 2000);
    };
    rec.onaudiostart = () => { audioSeen = true; clearTimeout(dead); note('audiostart'); };
    rec.onspeechstart = () => {
      if (over || stopped || texts.length) return;
      note('Stimme');
      clearTimeout(limit);
      limit = setTimeout(() => stop('stop'), 6000); // mitten im Wort nicht abbrechen
    };
    rec.onresult = e => {
      if (over || stopped) return;
      const rows = [...e.results];
      const heard = rows.map(r => r[0].transcript).join(' ').trim();
      texts = [...new Set([heard, ...rows.flatMap(r => [...r].map(a => a.transcript.trim()))])].filter(Boolean);
      if (!texts.length) return;
      clearTimeout(dead); clearTimeout(limit);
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
    limit ??= setTimeout(() => { try { rec.abort(); } catch { /* egal */ } end({ error: 'no-start' }); }, startWait);
  } catch (e) {
    end({ error: e.name });
  }
  return { done, cancel() { over = true; clearTimeout(quiet); clearTimeout(limit); clearTimeout(dead); clearTimeout(guard); try { rec.abort(); } catch { /* egal */ } } };
}
