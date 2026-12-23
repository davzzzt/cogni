import { BRANDS, PACKS, byId } from './kinder/automarken/brands.js';
import { pick, newRound, KNOWN_AT } from './kinder/automarken/round.js';
import { startGame } from './kinder/automarken/play.js';
import { settings, stats, saveSettings, resetStats, loadRound } from './core/store.js';
import { canListen, log } from './core/listen.js';
import { play as sound, unlock } from './core/sound.js';
import { say, unlockVoice, hush } from './core/voice.js';
import { icon, logo } from './core/ui.js';

const app = document.getElementById('app');
const known = b => (stats[b.id]?.box ?? 0) >= KNOWN_AT;
const inPack = id => BRANDS.filter(b => id === 'mix' || b.pack === id);
let tab = 'ueben', stopGame = null;

const TABS = [['ueben', 'Üben', icon.car], ['marken', 'Marken', icon.grid], ['einstellungen', 'Einstellungen', icon.sliders]];
const page = (title, body) => `
  <main class="page"><h1 class="large">${title}</h1>${body}</main>
  <nav class="tabs glass" aria-label="Bereiche">${TABS.map(([id, name, ic]) =>
    `<button data-tab="${id}" ${id === tab ? 'aria-current="page"' : ''}>${ic}<span>${name}</span></button>`).join('')}</nav>`;

const heroCar = `<svg class="hero-car" viewBox="0 0 320 190" aria-hidden="true">
  <ellipse cx="160" cy="178" rx="142" ry="9" fill="#000" opacity=".18"/>
  <rect x="38" y="138" width="42" height="40" rx="12" fill="#1c1c1e"/><rect x="240" y="138" width="42" height="40" rx="12" fill="#1c1c1e"/>
  <path d="M84 24c4-11 12-16 24-16h104c12 0 20 5 24 16l18 48H66z" fill="#e0a800"/>
  <path d="M96 30c2-6 6-9 13-9h102c7 0 11 3 13 9l14 40H82z" fill="#17324d"/>
  <path d="M112 21h34L118 70H86z" fill="#fff" opacity=".16"/>
  <rect x="36" y="62" width="30" height="16" rx="8" fill="#e0a800"/><rect x="254" y="62" width="30" height="16" rx="8" fill="#e0a800"/>
  <path d="M30 104c0-22 16-36 38-36h184c22 0 38 14 38 36v36c0 10-7 16-16 16H46c-9 0-16-6-16-16z" fill="#ffcc00"/>
  <path d="M30 128h260v12c0 10-7 16-16 16H46c-9 0-16-6-16-16z" fill="#e0a800"/>
  <circle cx="66" cy="104" r="17" fill="#fff"/><circle cx="66" cy="104" r="10" fill="#cfe8ff"/><circle cx="254" cy="104" r="17" fill="#fff"/><circle cx="254" cy="104" r="10" fill="#cfe8ff"/>
  <rect x="98" y="134" width="124" height="12" rx="6" fill="#1c1c1e" opacity=".75"/>
  <circle cx="160" cy="98" r="30" fill="#fff"/><text x="160" y="112" text-anchor="middle" font-size="40" font-weight="800" fill="#0a5fd1">?</text></svg>`;

const views = {
  ueben: () => page('Kinder', `
    <button class="hero" data-play="mix">
      ${heroCar}
      <span class="hero-text"><strong>Automarken erkennen</strong><span>Logo anschauen, Marke laut sagen</span></span>
      <span class="hero-go">${icon.play}Los geht’s</span>
    </button>
    <h2>Pakete</h2>
    <div class="packs">${PACKS.map(p => {
      const all = inPack(p.id), n = all.filter(known).length;
      return `<button class="pack ${p.color}" data-play="${p.id}">
        <span class="trio">${all.slice(0, 3).map(b => `<span class="chip">${logo(b)}</span>`).join('')}</span>
        <strong>${p.name}</strong><span>${n} von ${all.length} gemerkt</span></button>`;
    }).join('')}</div>`),

  marken: () => page('Marken', `
    <p class="lead">${BRANDS.filter(known).length} von ${BRANDS.length} gemerkt. Tippe auf ein Logo, um den Namen zu hören.</p>
    ${PACKS.map(p => `<h2>${p.name}</h2><div class="grid">${inPack(p.id).map(b =>
      `<button class="brand" data-say="${b.id}"><span class="tile">${logo(b)}${known(b) ? `<i class="ok" role="img" aria-label="gemerkt">${icon.check}</i>` : ''}</span>${b.name}</button>`).join('')}</div>`).join('')}
    <p class="note">Gemerkt ist eine Marke, wenn sie in zwei Runden auf Anhieb richtig war.</p>`),

  einstellungen: () => {
    const toggle = (key, name) => `<label class="row"><span>${name}</span><input type="checkbox" role="switch" data-set="${key}" ${settings[key] ? 'checked' : ''}></label>`;
    const seg = (key, name, opts) => `<fieldset class="row"><legend>${name}</legend><span class="seg">${opts.map(([v, l]) =>
      `<label><input type="radio" name="${key}" data-set="${key}" value="${v}" ${String(settings[key]) === String(v) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</span></fieldset>`;
    return page('Einstellungen', `
      <div class="list">${seg('check', 'Wer prüft?', [['mic', 'Mikrofon'], ['keyboard', 'Tastatur'], ['adult', 'Erwachsene']])}
        ${toggle('auto', 'Automatisch zuhören')}</div>
      <p class="note">${canListen
        ? 'Zum Erkennen der Antwort kann der Browser die Aufnahme an seinen Sprachdienst senden, zum Beispiel an Apple oder Google. Cogni selbst speichert keine Aufnahmen.'
        : 'Dieser Browser hat keine Spracherkennung. Nutze das Mikrofon der Tastatur oder lass einen Erwachsenen prüfen.'}</p>
      <div class="list">${seg('size', 'Logos pro Runde', [[5, '5'], [8, '8'], [12, '12']])}
        ${toggle('sounds', 'Töne')}${toggle('voice', 'Stimme')}</div>
      <div class="list"><button class="row danger" data-act="reset">Lernstand zurücksetzen</button></div>
      ${log.length ? `<details class="list"><summary class="row">Mikrofon-Protokoll</summary><pre></pre></details>` : ''}
      <p class="note">Der Lernstand liegt nur auf diesem Gerät. Alle Logos sind Marken ihrer jeweiligen Inhaber.</p>
      <dialog class="alert" aria-labelledby="rt"><h2 id="rt">Lernstand zurücksetzen?</h2><p>Alle gemerkten Marken beginnen wieder von vorn.</p>
        <div class="pair"><button data-act="cancel">Abbrechen</button><button class="danger" data-act="reset-yes">Zurücksetzen</button></div></dialog>`);
  },
};

function show(id = tab) {
  stopGame?.(); stopGame = null;
  tab = id;
  document.body.className = '';
  app.innerHTML = views[id]();
  const pre = app.querySelector('pre');
  if (pre) pre.textContent = log.join('\n');
  scrollTo(0, 0);
}

function play(pack, resume) {
  hush();
  const round = resume ?? newRound(pick(inPack(pack).map(b => b.id), stats, settings.size), pack);
  document.body.className = 'playing';
  stopGame?.();
  stopGame = startGame(app, round, { onExit: () => show('ueben'), onDone: finished, autoStart: !resume });
}

function finished(round) {
  stopGame?.(); stopGame = null;
  const first = round.all.length - round.missed.length;
  document.body.className = 'playing';
  app.innerHTML = `<div class="play done" data-state="done">
    <div class="confetti" aria-hidden="true">${Array.from({ length: 28 }, (_, i) =>
      `<i style="left:${(i * 37) % 100}%;--d:${(i % 7) * 0.12}s;--c:${['#ffcc00', '#ff375f', '#30d158', '#fff'][i % 4]};--r:${(i * 67) % 360}deg"></i>`).join('')}</div>
    <div class="stage"><h1 tabindex="-1">Geschafft!</h1>
      <p>${first === round.all.length ? `Alle ${first} Marken auf Anhieb gewusst.` : `${first} von ${round.all.length} auf Anhieb gewusst, den Rest beim Wiederholen.`}</p>
      <div class="result">${round.all.map(id => `<span class="tile" role="img" aria-label="${byId[id].name}: ${round.missed.includes(id) ? 'beim Wiederholen' : 'auf Anhieb'}">${logo(byId[id])}${round.missed.includes(id) ? '' : `<i class="ok">${icon.check}</i>`}</span>`).join('')}</div></div>
    <footer><button class="solid wide" data-play="${round.pack}">Noch eine Runde</button><button class="glass wide" data-tab="ueben">Fertig</button></footer></div>`;
  app.querySelector('h1').focus();
  sound('done');
  setTimeout(() => { if (app.querySelector('.done')) say(first === round.all.length ? 'Geschafft! Alles gewusst!' : 'Geschafft!'); }, 1100);
}

app.addEventListener('click', e => {
  const el = e.target.closest('button');
  if (!el) return;
  const { tab: t, play: p, say: s, act } = el.dataset;
  if (t) { hush(); show(t); }
  else if (p) { unlock(); unlockVoice(); play(p); }
  else if (s) say(byId[s].say, true);
  else if (act === 'reset') app.querySelector('dialog').showModal();
  else if (act === 'cancel') app.querySelector('dialog').close();
  else if (act === 'reset-yes') { resetStats(); app.querySelector('dialog').close(); }
});
app.addEventListener('change', e => {
  const { set } = e.target.dataset;
  if (!set) return;
  settings[set] = e.target.type === 'checkbox' ? e.target.checked : set === 'size' ? Number(e.target.value) : e.target.value;
  saveSettings();
});

const open = loadRound();
if (open) play(open.pack, open); else show();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(({ active }) => {
    const loaded = performance.getEntriesByType('resource').map(r => r.name).filter(u => u.startsWith(location.origin));
    active.postMessage([...new Set(['./', ...loaded, ...BRANDS.map(b => new URL(b.file, location).href)])]);
  }).catch(() => {});
}
