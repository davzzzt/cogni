import { answer, solved, isRepeat } from './round.js';
import { statsOf, saveStats, saveTrack, clearTrack } from '../core/store.js';
import { play as sound, unlock } from '../core/sound.js';
import { say, hush } from '../core/voice.js';
import { icon, wait } from '../core/ui.js';

const PRAISE = ['Richtig!', 'Super!', 'Genau!', 'Toll!', 'Stimmt!'];

/**
 * Spielbildschirm: Das Kind sagt, was es sieht, ein Erwachsener tippt.
 * `onExit()` = Pause, der Stand bleibt gespeichert. `onDone(round)` = alles gewusst.
 */
export function startGame(root, topic, round, { onExit, onDone }) {
  root.innerHTML = `
    <div class="play topic-${topic.id}">
      <header>
        <button class="glass round" data-act="exit" aria-label="Pause, zurück zur Übersicht">${icon.close}</button>
        <div class="bar" role="progressbar" aria-label="Geschafft" aria-valuemin="0" aria-valuemax="${round.all.length}"><i></i></div>
        <span class="count"></span>
      </header>
      <div class="stage">
        <div class="card"></div>
        <div class="say" role="status" aria-live="polite"><h1></h1><p></p></div>
      </div>
      <footer>
        <button class="glass wide" data-act="reveal">${icon.eye}Auflösen</button>
        <div class="pair">
          <button class="solid" data-act="next">${icon.next}Nächste</button>
          <button class="solid yes" data-act="right">${icon.check}Richtig</button>
        </div>
      </footer>
    </div>`;
  const $ = s => root.querySelector(s);
  const view = $('.play'), card = $('.card'), reveal = $('[data-act=reveal]');
  let item, turn = 0, since = 0;

  const text = (a, b = '') => { $('h1').textContent = a; $('.say p').textContent = b; };
  const state = s => { view.dataset.state = s; since = Date.now(); };
  function progress() {
    const n = solved(round);
    $('.bar i').style.width = `${(n / round.all.length) * 100}%`;
    $('.bar').setAttribute('aria-valuenow', n);
    $('.count').textContent = `${n}/${round.all.length}`;
  }

  function show() {
    turn++;
    if (!round.queue.length) return onDone(round);
    item = topic.byId[round.queue[0]];
    card.innerHTML = topic.face(item);
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    // Bilder der nächsten Karten vorladen
    for (const id of round.queue.slice(1, 4)) if (topic.byId[id].file) new Image().src = topic.byId[id].file;
    state('ask');
    reveal.disabled = false;
    text(topic.ask, isRepeat(round) ? 'Das hatten wir schon einmal.' : item.note);
    progress();
  }

  function save(knew) {
    answer(round, statsOf(topic.store), knew);
    saveStats(topic.store);
    if (round.queue.length) saveTrack(round); else clearTrack(round.key);
  }

  async function right() {
    const t = ++turn;
    save(true);
    hush();
    state('right');
    progress();
    const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)];
    text(item.name, praise);
    sound('right');
    await wait(500);
    if (t !== turn) return;
    await Promise.all([say(`${praise} ${item.say}.`), wait(900)]);
    if (t === turn) show();
  }

  const acts = {
    exit() { onExit(); },
    reveal() {
      reveal.disabled = true;
      if (item.dots) card.insertAdjacentHTML('beforeend', `<span class="dots" style="--n:${Math.min(10, item.dots)}" aria-hidden="true">${'<i></i>'.repeat(item.dots)}</span>`);
      text(item.name, 'Gewusst? Dann „Richtig“, sonst „Nächste“.');
      state('reveal');
      say(item.explain ?? `Das ist ${item.say}.`);
    },
    next() { save(false); hush(); sound('next'); show(); },
    right,
  };
  const click = e => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    unlock();
    if (act === 'exit') return acts.exit();
    // Während der grünen Bestätigung springt jeder Tipp sofort weiter (nicht der Doppeltipp auf „Richtig“).
    if (view.dataset.state === 'right') { if (Date.now() - since > 450) { hush(); show(); } return; }
    // Schutz vor versehentlichem Doppeltipp auf die nächste Karte
    if (act && (act === 'reveal' || Date.now() - since > 250 || view.dataset.state === 'reveal')) acts[act]();
  };
  view.addEventListener('click', click);
  show();
  return () => { turn++; hush(); view.removeEventListener('click', click); };
}
