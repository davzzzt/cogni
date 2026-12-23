import { byId } from './brands.js';
import { judge } from './match.js';
import { answer, solved } from './round.js';
import { settings, stats, saveStats, saveRound, saveSettings } from '../../core/store.js';
import { listen, canListen, claimMic } from '../../core/listen.js';
import { play as sound, unlock, unlockOnce, rest } from '../../core/sound.js';
import { say, hush, silent } from '../../core/voice.js';
import { icon, logo, wait } from '../../core/ui.js';

const PRAISE = ['Richtig!', 'Super!', 'Genau!', 'Toll!', 'Stimmt!'];

/** Spielbildschirm. `onExit()` = abgebrochen, `onDone(round)` = alles gewusst. */
export function startGame(root, round, { onExit, onDone, autoStart }) {
  root.innerHTML = `
    <div class="play" data-state="idle">
      <header>
        <button class="glass round" data-act="exit" aria-label="Runde beenden">${icon.close}</button>
        <div class="bar" role="progressbar" aria-label="Fortschritt" aria-valuemin="0" aria-valuemax="${round.all.length}"><i></i></div>
        <span class="count"></span>
      </header>
      <div class="stage">
        <div class="card"></div>
        <div class="say" role="status" aria-live="polite"><h1></h1><p></p></div>
      </div>
      <footer></footer>
    </div>`;
  const $ = s => root.querySelector(s);
  const view = $('.play'), card = $('.card'), title = $('h1'), sub = $('.say p'), foot = $('footer');
  let turn = 0;          // jede neue Karte/Aktion macht ältere Abläufe ungültig
  let ear = null, unclear = 0, worked = false, brand;

  const mode = () => (settings.check === 'mic' && !canListen ? 'keyboard' : settings.check);
  const state = s => { view.dataset.state = s; };
  const text = (a, b = '') => { title.textContent = a; sub.textContent = b; };
  const quiet = () => { ear?.cancel(); ear = null; hush(); };

  function progress() {
    const n = solved(round);
    $('.bar i').style.width = `${(n / round.all.length) * 100}%`;
    $('.bar').setAttribute('aria-valuenow', n);
    $('.count').textContent = `${n}/${round.all.length}`;
  }

  const unknownBtn = '<button class="glass wide" data-act="unknown">Weiß ich nicht</button>';
  function controls(kind) {
    foot.innerHTML = {
      mic: `<button class="mic" data-act="mic" aria-label="Antwort sprechen"><span></span>${icon.mic}</button>${unknownBtn}`,
      adult: `<button class="solid wide" data-act="reveal">Auflösen</button>${unknownBtn}`,
      verdict: `<div class="pair"><button class="solid no" data-act="wrong">${icon.cross}Falsch</button><button class="solid yes" data-act="right">${icon.check}Richtig</button></div>`,
      silent: `<button class="mic" data-act="mic" aria-label="Antwort sprechen"><span></span>${icon.mic}</button><div class="pair"><button class="glass wide" data-act="help">Mikro geht nicht</button><button class="glass wide" data-act="unknown">Weiß ich nicht</button></div>`,
      keyboard: `<input class="field" type="text" lang="de" enterkeyhint="done" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Antwort" placeholder="Hier tippen, dann Tastatur-Mikrofon">${unknownBtn}`,
      denied: `<button class="solid wide" data-act="keyboard">Tastatur-Mikrofon benutzen</button><div class="pair"><button class="glass wide" data-act="retry">Nochmal</button><button class="glass wide" data-act="adult">Erwachsener prüft</button></div>`,
      wrong: '<button class="glass wide" data-act="override">War doch richtig</button>',
      none: '',
    }[kind];
  }

  // Diktat über die iPhone-Tastatur: braucht keine Mikrofon-Freigabe der Seite.
  let typing;
  foot.addEventListener('input', e => {
    clearTimeout(typing);
    if (view.dataset.state !== 'idle') return;
    const said = e.target.value, t = turn;
    if (judge([said], brand.id).result === 'right') return typed(said);
    typing = setTimeout(() => { if (t === turn) typed(said); }, 2000);
  });
  foot.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.value) { clearTimeout(typing); typed(e.target.value); } });
  function typed(said) {
    const v = judge([said], brand.id);
    if (v.result === 'silence' || view.dataset.state !== 'idle') return;
    if (v.result === 'unclear' && ++unclear < 2) {
      foot.querySelector('.field').value = '';
      return text('Sag es nochmal', `Verstanden habe ich „${said.trim()}“.`);
    }
    resolve(v.result === 'unclear' ? 'wrong' : v.result, v.heardId ? byId[v.heardId].name : said.trim());
  }
  const vv = window.visualViewport;
  const fit = () => {
    const open = vv && innerHeight - vv.height > 120;
    view.classList.toggle('kb', !!open);
    view.style.height = open ? `${vv.height}px` : '';
    view.style.top = open ? `${vv.offsetTop}px` : '';
  };
  vv?.addEventListener('resize', fit);
  vv?.addEventListener('scroll', fit);

  function next(listenNow) {
    turn++;
    unclear = 0;
    if (!round.queue.length) { saveRound(null); quiet(); return onDone(round); }
    saveRound(round);
    brand = byId[round.queue[0]];
    card.innerHTML = logo(brand, 'Logo einer Automarke');
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    const following = byId[round.queue[1]];
    if (following) new Image().src = following.file;
    progress();
    ask(listenNow);
  }

  function ask(listenNow) {
    state('idle');
    if (mode() === 'mic') {
      text('Welche Marke ist das?', 'Tippe auf das Mikrofon und sag es laut.');
      controls('mic');
      if (listenNow) hear(!worked);
    } else if (mode() === 'keyboard') {
      text('Welche Marke ist das?', 'Tippe ins Feld, dann auf das Mikrofon der Tastatur.');
      controls('keyboard');
    } else {
      text('Welche Marke ist das?', 'Sag es laut. Ein Erwachsener prüft mit.');
      controls('adult');
    }
  }

  const TRIES = 5;
  const FATAL = ['not-allowed', 'service-not-allowed', 'audio-capture', 'network', 'language-not-supported'];

  async function hear(tapped = false) {
    quiet();
    const t = ++turn;
    controls('mic');
    state('listening');
    text('Welche Marke ist das?', 'Einen Moment …');
    // iOS gibt das Mikrofon erst frei, wenn Ton und Ansage ganz beendet sind.
    // Nach einem Tipp muss der Start dagegen sofort erfolgen.
    const resting = rest();
    if (!tapped) {
      await Promise.all([resting, silent()]);
      await wait(350);
      if (t !== turn) return;
    }
    let texts = [];
    for (let i = 0; i < TRIES; i++) {
      if (i) {
        if (i > 1) claimMic();
        await wait(300);
        if (t !== turn) return;
      }
      ear = listen({
        isRight: heard => judge(heard, brand.id).result === 'right',
        onStart: () => { if (t === turn) sub.textContent = 'Ich höre zu …'; },
        onText: heard => { worked = true; if (t === turn) sub.textContent = `„${heard}“`; },
        patience: worked || i ? 5000 : 9000,
        startWait: worked ? 2500 : 25000, // beim ersten Mal ist evtl. die Mikrofon-Abfrage offen
      });
      const r = await ear.done;
      if (t !== turn) return;
      ear = null;
      if (r.error && (FATAL.includes(r.error) || !worked)) return micFailed(r.error, tapped && !i);
      texts = r.texts ?? [];
      if (texts.length) break;
    }
    const v = judge(texts, brand.id);
    if (v.result === 'silence') {
      state('idle');
      text('Ich habe nichts gehört', 'Tippe auf das Mikrofon und sag es laut.');
      return controls('silent');
    }
    if (v.result === 'unclear' && ++unclear < 2) {
      // Keine Marke erkannt: Kinder werden oft missverstanden, also erst nachfragen.
      state('idle');
      text('Sag es nochmal', `Verstanden habe ich „${v.text}“.`);
      await say('Sag es nochmal.');
      if (t === turn) hear();
      return;
    }
    resolve(v.result === 'unclear' ? 'wrong' : v.result, v.heardId ? byId[v.heardId].name : v.text);
  }

  const HELP = {
    'not-allowed': 'Das Mikrofon ist hier gesperrt. In der Claude-App geht es nicht, dort bitte in Safari öffnen.',
    'service-not-allowed': 'Schalte auf dem iPhone die Diktierfunktion ein: Einstellungen, Allgemein, Tastatur.',
    'audio-capture': 'Das Mikrofon wird gerade von einer anderen App benutzt.',
    network: 'Die Spracherkennung braucht gerade Internet.',
  };
  function micFailed(error, tapped) {
    state('idle');
    // Automatischer Start abgelehnt, obwohl es schon ging: einfach wieder antippen lassen.
    if (worked && !tapped) return ask(false);
    text('Ich kann dich nicht hören', `${HELP[error] ?? 'Die Spracherkennung startet hier nicht.'} (${error})`);
    controls('denied');
  }

  /** Zeigt das Ergebnis, spielt Ton und Ansage und geht dann von selbst weiter. */
  async function resolve(result, heard) {
    quiet();
    const t = ++turn;
    state(result);
    let speech;
    if (result === 'right') {
      const p = PRAISE[Math.floor(Math.random() * PRAISE.length)];
      text(brand.name, p);
      controls('none');
      speech = `${p} ${brand.say}.`;
    } else if (result === 'wrong') {
      text('Leider falsch', heard ? `Gehört: ${heard}. Das Logo kommt später nochmal.` : 'Das Logo kommt später nochmal.');
      controls(heard ? 'wrong' : 'none');
      speech = 'Leider falsch.';
    } else {
      text(brand.name, 'Merk es dir. Das Logo kommt später nochmal.');
      controls('none');
      speech = `Das ist ${brand.say}.`;
    }
    await wait(120); // Mikrofon freigeben, sonst schluckt iOS den Ton
    if (t !== turn) return;
    sound(result === 'unknown' ? 'reveal' : result);
    await wait(result === 'right' ? 550 : 650);
    if (t !== turn) return;
    await Promise.all([say(speech), wait(result === 'right' ? 900 : 2000)]);
    if (t !== turn) return;
    commit(result);
  }

  function commit(result) {
    answer(round, stats, result);
    saveStats();
    next(settings.auto);
  }

  const acts = {
    exit() { turn++; quiet(); saveRound(null); onExit(); },
    mic() { if (view.dataset.state === 'listening') { turn++; quiet(); ask(false); } else hear(true); },
    unknown() { resolve('unknown'); },
    reveal() {
      turn++;
      text(brand.name, 'Hat das Kind es gewusst?');
      controls('verdict');
    },
    right() { resolve('right'); },
    wrong() { resolve('wrong'); },
    override() { resolve('right'); },
    retry() { hear(true); },
    help() { turn++; text('Mikrofon geht nicht?', 'Sprich über das Mikrofon der Tastatur. Das klappt auch in der Claude-App.'); controls('denied'); },
    keyboard() { settings.check = 'keyboard'; saveSettings(); ask(false); foot.querySelector('.field').focus(); },
    adult() { settings.check = 'adult'; saveSettings(); ask(false); },
  };
  view.addEventListener('click', e => {
    const a = e.target.closest('[data-act]')?.dataset.act;
    if (a) { (a === 'mic' || a === 'retry' ? unlockOnce : unlock)(); acts[a](); }
  });
  const hidden = () => { if (document.hidden && ear) { turn++; quiet(); ask(false); } };
  document.addEventListener('visibilitychange', hidden);

  next(autoStart && settings.auto);
  return () => { turn++; quiet(); clearTimeout(typing); vv?.removeEventListener('resize', fit); vv?.removeEventListener('scroll', fit); document.removeEventListener('visibilitychange', hidden); };
}
