import autos from './kinder/topics/autos.js';
import alphabet from './kinder/topics/alphabet.js';
import zahlen from './kinder/topics/zahlen.js';
import { art } from './kinder/art.js';
import { newRound, reconcile, solved } from './kinder/round.js';
import { startGame } from './kinder/play.js';
import { settings, statsOf, saveSettings, resetAll, loadTrack, clearTrack } from './core/store.js';
import { play as sound, unlock } from './core/sound.js';
import { say, unlockVoice, hush } from './core/voice.js';
import { icon } from './core/ui.js';

const TOPICS = [autos, alphabet, zahlen];
const topicOf = id => TOPICS.find(t => t.id === id);
const app = document.getElementById('app');

let tab = 'ueben';      // ueben | sammlung | einstellungen
let topic = null;       // geöffnetes Thema unter „Üben“
let shown = autos;      // Thema in der Sammlung
let stopGame = null, asking = null;

const known = (t, item) => (statsOf(t.store)[item.id]?.box ?? 0) > 0;
const count = (t, items) => items.filter(i => known(t, i)).length;
const key = (t, id) => `${t.id}/${id}`;
/** Angefangene Strecke oder undefined. */
const open = (t, id) => {
  const saved = loadTrack(key(t, id));
  return saved && reconcile(saved, t.track(id).items.map(i => i.id));
};

const TABS = [['ueben', 'Üben', icon.cards], ['sammlung', 'Sammlung', icon.grid], ['einstellungen', 'Einstellungen', icon.sliders]];
const page = (title, body, back = '') => `
  <main class="page">${back}<h1 class="large">${title}</h1>${body}</main>
  <nav class="tabs glass" aria-label="Bereiche">${TABS.map(([id, name, ic]) =>
    `<button data-tab="${id}" ${id === tab ? 'aria-current="page"' : ''}>${ic}<span>${name}</span></button>`).join('')}</nav>`;

/** Fortschritt einer Strecke: Text und Balken. */
function status(t, id) {
  const { items } = t.track(id), r = open(t, id), n = r ? solved(r) : 0, k = count(t, items);
  return r
    ? `<span class="status">${n} von ${items.length} geschafft</span><span class="meter"><i style="width:${(n / items.length) * 100}%"></i></span>`
    : `<span class="status">${items.length} ${t.plural}${k ? `, ${k} gemerkt` : ''}</span>`;
}

const tile = (t, i) => `<span class="tile">${t.face(i)}${known(t, i) ? `<i class="ok" role="img" aria-label="gemerkt">${icon.check}</i>` : ''}</span>`;

const views = {
  ueben: () => (topic ? topicPage(topic) : page('Kinder', `<div class="topics">${TOPICS.map(t => {
    const k = count(t, t.items);
    return `<button class="topic topic-${t.id}" data-topic="${t.id}">${art[t.id]}
      <span class="topic-text"><strong>${t.name}</strong><span>${t.about}</span>
      <span class="status">${k ? `${k} von ${t.items.length} gemerkt` : `${t.items.length} ${t.plural}`}</span></span></button>`;
  }).join('')}</div>`)),

  sammlung: () => page('Sammlung', `
    <div class="seg" role="group" aria-label="Thema">${TOPICS.map(t =>
      `<button data-shown="${t.id}" aria-pressed="${t === shown}">${t.name.replace('Das ', '')}</button>`).join('')}</div>
    <p class="lead">${count(shown, shown.items)} von ${shown.items.length} gemerkt. Antippen und anhören.</p>
    ${shown.packs.filter(p => !p.extra).map(p => `<h2>${p.name}</h2><div class="grid">${p.items.map(i =>
      `<button class="brand" data-say="${i.id}">${tile(shown, i)}<span>${i.label ?? i.name}</span></button>`).join('')}</div>`).join('')}
    <p class="note end">Gemerkt heißt: beim letzten Mal auf Anhieb gewusst.</p>`),

  einstellungen: () => {
    const toggle = (k, name) => `<label class="row"><span>${name}</span><input type="checkbox" role="switch" data-set="${k}" ${settings[k] ? 'checked' : ''}></label>`;
    return page('Einstellungen', `
      <div class="list">${toggle('sounds', 'Töne')}${toggle('voice', 'Stimme')}</div>
      <p class="note">Die Stimme lobt und spricht beim Auflösen die Antwort.</p>
      <div class="list"><button class="row danger" data-act="reset">Lernstand zurücksetzen</button></div>
      <p class="note">Der Lernstand liegt nur auf diesem Gerät. Alle Logos sind Marken ihrer jeweiligen Inhaber.</p>
      <dialog class="alert" aria-labelledby="rt"><h2 id="rt">Lernstand zurücksetzen?</h2><p>Autos, Alphabet und Zahlen beginnen wieder von vorn, auch angefangene Strecken.</p>
        <div class="pair"><button data-act="cancel">Abbrechen</button><button class="danger" data-act="reset-yes">Zurücksetzen</button></div></dialog>`);
  },
};

const topicPage = t => page(t.name, `
  <button class="hero topic-${t.id}" data-play="alle">
    ${art[t.id]}
    <span class="hero-text"><strong>${t.allName}</strong><span>Die ganze Strecke am Stück</span></span>
    <span class="hero-status">${status(t, 'alle')}</span>
    <span class="hero-go">${icon.play}${open(t, 'alle') ? 'Weiter' : 'Los geht’s'}</span>
  </button>
  <h2>Kategorien</h2>
  <div class="packs">${t.packs.map(p => `<button class="pack ${p.color}" data-play="${p.id}">
    <span class="trio">${(p.chips?.map(c => t.byId[c]) ?? p.items.slice(0, 3)).map(i => `<span class="chip">${t.face(i)}</span>`).join('')}</span>
    <strong>${p.name}</strong>${status(t, p.id)}</button>`).join('')}</div>
  <dialog class="alert" aria-labelledby="wt"><h2 id="wt"></h2><p></p>
    <div class="pair"><button data-act="restart">Von vorn</button><button class="main" data-act="resume">Weiter</button></div>
    <button class="cancel" data-act="cancel">Abbrechen</button></dialog>`,
`<button class="glass round back" data-act="back" aria-label="Zurück zu Kinder">${icon.back}</button>`);

function show(id = tab) {
  stopGame?.(); stopGame = null;
  hush();
  tab = id;
  document.body.className = '';
  app.innerHTML = views[id]();
  scrollTo(0, 0);
}

function play(id, resume) {
  hush();
  stopGame?.();
  if (!resume) clearTrack(key(topic, id));
  const round = resume ?? newRound(key(topic, id), topic.groups(id));
  document.body.className = 'playing';
  stopGame = startGame(app, topic, round, { onExit: () => show('ueben'), onDone: r => finished(r, id) });
}

/** Neue Strecke direkt starten; bei einer angefangenen erst fragen. */
function choose(id) {
  const r = open(topic, id), d = app.querySelector('dialog');
  if (!r || !d) return play(id);
  asking = id;
  d.querySelector('h2').textContent = topic.track(id).name;
  d.querySelector('p').textContent = `Schon geschafft: ${solved(r)} von ${r.all.length}.`;
  d.showModal();
  d.querySelector('.main').focus();
}

function finished(round, id) {
  stopGame?.(); stopGame = null;
  const all = round.all.length, first = all - round.missed.length;
  const missed = round.missed.map(m => topic.byId[m]);
  app.innerHTML = `<div class="play done topic-${topic.id}" data-state="done">
    <div class="confetti" aria-hidden="true">${Array.from({ length: 28 }, (_, i) =>
      `<i style="left:${(i * 37) % 100}%;--d:${(i % 7) * 0.12}s;--c:${['#ffcc00', '#ff375f', '#30d158', '#fff'][i % 4]};--r:${(i * 67) % 360}deg"></i>`).join('')}</div>
    <div class="stage"><h1 tabindex="-1">Geschafft!</h1>
      <p>${missed.length ? `${first} von ${all} auf Anhieb gewusst.<br>Noch schwer:` : `Alle ${all} ${topic.plural} auf Anhieb gewusst.`}</p>
      ${missed.length ? `<div class="result">${missed.map(i => `<span class="brand"><span class="tile">${topic.face(i)}</span><span>${i.label ?? i.name}</span></span>`).join('')}</div>` : art[topic.id]}</div>
    <footer><button class="solid wide" data-tab="ueben">Fertig</button><button class="glass wide" data-play="${id}">Nochmal von vorn</button></footer></div>`;
  app.querySelector('h1').focus();
  sound('done');
  setTimeout(() => { if (app.querySelector('.done')) say(missed.length ? 'Geschafft!' : 'Geschafft! Alles gewusst!'); }, 1100);
}

// Ein geöffnetes Thema steht im Hash (#autos), damit Zurück-Wischen und Lesezeichen funktionieren.
function route() {
  topic = topicOf(location.hash.slice(1)) ?? null;
  show('ueben');
}
function home() {
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  topic = null;
}

app.addEventListener('click', e => {
  const el = e.target.closest('button');
  if (!el) return;
  const { tab: t, topic: open_, shown: s, play: p, say: word, act } = el.dataset;
  const dialog = app.querySelector('dialog');
  if (t) {
    // Nochmal auf „Üben“ tippen führt wie in iOS zurück zur ersten Ebene.
    if (t === 'ueben' && tab === 'ueben' && el.closest('.tabs')) home();
    show(t);
  } else if (open_) location.hash = open_;
  else if (s) { shown = topicOf(s); show(); }
  else if (p) { unlock(); unlockVoice(); choose(p); }
  else if (word) { const i = shown.byId[word]; say(i.explain ?? i.say, true); }
  else if (act === 'back') { home(); show(); }
  else if (act === 'reset') dialog.showModal();
  else if (act === 'cancel') dialog.close();
  else if (act === 'resume') play(asking, open(topic, asking));
  else if (act === 'restart') play(asking);
  else if (act === 'reset-yes') { resetAll(TOPICS.map(x => x.store)); dialog.close(); }
});
app.addEventListener('change', e => {
  const { set } = e.target.dataset;
  if (!set) return;
  settings[set] = e.target.checked;
  saveSettings();
});
addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(({ active }) => {
    const loaded = performance.getEntriesByType('resource').map(r => r.name).filter(u => u.startsWith(location.origin));
    const files = ['assets/fonts/andika.woff2', ...autos.items.map(b => b.file)].map(f => new URL(f, document.baseURI).href);
    active.postMessage([...new Set(['./', ...loaded, ...files])]);
  }).catch(() => {});
}
