import { settings } from './store.js';

let ctx;
/** Muss aus einem Tipp heraus aufgerufen werden, sonst bleibt iOS stumm. */
export function unlock() {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  } catch { /* kein Audio */ }
}

/** Ton-Ausgabe ruhen lassen: auf iOS blockiert sie sonst das Mikrofon. */
export const rest = () => Promise.race([
  Promise.resolve(ctx?.suspend()).catch(() => {}),
  new Promise(r => setTimeout(r, 500)),
]);
/** Nur beim allerersten Tipp freischalten; später würde es das Mikrofon stören. */
export const unlockOnce = () => { if (!ctx) unlock(); };

function tone(freq, at, len, { type = 'sine', gain = 0.25, to } = {}) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + len + 0.02);
}

const SOUNDS = {
  right() { [784, 988, 1319].forEach((f, i) => { tone(f, i * 0.09, 0.45); tone(f * 2, i * 0.09, 0.25, { gain: 0.06 }); }); },
  wrong() { tone(262, 0, 0.22, { type: 'triangle', gain: 0.35 }); tone(196, 0.2, 0.42, { type: 'triangle', gain: 0.35, to: 165 }); },
  reveal() { tone(523, 0, 0.3, { gain: 0.15 }); tone(659, 0.12, 0.4, { gain: 0.15 }); },
  done() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.13, i === 5 ? 0.9 : 0.35)); },
};

export async function play(name) {
  if (!settings.sounds) return;
  unlock();
  if (!ctx) return;
  // Nach einer Mikrofonaufnahme ist der Kontext auf iOS kurz unterbrochen.
  if (ctx.state !== 'running') await Promise.race([ctx.resume().catch(() => {}), new Promise(r => setTimeout(r, 300))]);
  try { SOUNDS[name](); } catch { /* egal */ }
}
