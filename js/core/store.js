// Alles bleibt lokal auf dem Gerät.
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch { /* privat/gesperrt */ } };

export const settings = { check: 'mic', auto: true, sounds: true, voice: true, size: 8, ...read('cogni.settings', {}) };
export const stats = read('cogni.automarken', {});
export const saveSettings = () => write('cogni.settings', settings);
export const saveStats = () => write('cogni.automarken', stats);
export const resetStats = () => { for (const k in stats) delete stats[k]; saveStats(); };

// Laufende Runde: übersteht ein Neuladen (z. B. nach der Mikrofon-Freigabe).
export const saveRound = round => write('cogni.runde', round && { at: Date.now(), round });
export const loadRound = () => {
  const s = read('cogni.runde', null);
  return s && Date.now() - s.at < 30 * 60e3 && s.round.queue.length ? s.round : null;
};
