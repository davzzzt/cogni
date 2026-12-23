import { settings } from './store.js';

const synth = window.speechSynthesis;
let current; // Referenz halten: Safari verwirft sonst die Events

const germanVoice = () => {
  const de = synth.getVoices().filter(v => v.lang.replace('_', '-').startsWith('de'));
  return de.find(v => /premium|enhanced|siri/i.test(v.name)) || de.find(v => /anna|petra|google/i.test(v.name)) || de[0];
};

// cancel() greift auf iOS in die Audio-Sitzung ein, daher nur wenn wirklich gesprochen wird.
export const hush = () => { try { if (synth?.speaking || synth?.pending) synth.cancel(); } catch { /* egal */ } };
/** Wartet, bis die Ansage wirklich verstummt ist. */
export async function silent() {
  for (let i = 0; i < 15 && synth?.speaking; i++) await new Promise(r => setTimeout(r, 100));
  hush();
}

/** Spricht und wartet, bis fertig gesprochen ist. Hängt nie, auch ohne Stimme. */
export function say(text, always = false) {
  if (!synth || !(settings.voice || always)) return Promise.resolve();
  return new Promise(done => {
    hush();
    const u = current = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    u.rate = 0.95;
    u.pitch = 1.1;
    const v = germanVoice();
    if (v) u.voice = v;
    u.onend = u.onerror = done;
    setTimeout(done, 1800 + text.length * 90);
    synth.speak(u);
  });
}

/** Erster, stummer Aufruf aus einem Tipp: erlaubt iOS spätere Ansagen. */
export function unlockVoice() {
  if (!synth || !settings.voice) return;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  try { synth.speak(u); synth.cancel(); } catch { /* egal */ }
}
