// Alles bleibt lokal auf dem Gerät.
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privat/gesperrt */ } };

const saved = read('cogni.settings', {});
export const settings = { sounds: saved.sounds ?? true, voice: saved.voice ?? true };
export const saveSettings = () => write('cogni.settings', settings);

// Lernstand je Thema, unter dem Schlüssel des Themas
const stats = {};
export const statsOf = key => (stats[key] ??= read(key, {}));
export const saveStats = key => write(key, stats[key]);

// Angefangene Strecken, Schlüssel „thema/kategorie“: man kann jederzeit aufhören und später weitermachen.
const tracks = read('cogni.strecken', {});
export const loadTrack = key => tracks[key];
export const saveTrack = round => { tracks[round.key] = round; write('cogni.strecken', tracks); };
export const clearTrack = key => { delete tracks[key]; write('cogni.strecken', tracks); };

export function resetAll(keys) {
  for (const o of [tracks, ...keys.map(statsOf)]) for (const k in o) delete o[k];
  keys.forEach(saveStats);
  write('cogni.strecken', tracks);
}
