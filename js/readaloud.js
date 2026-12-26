// Čtení a odpovídání nahlas do mikrofonu: celá pohádka, celá odpověď ke slovní úloze.
// Nahraje, přehraje, a teprve potom pustí dál. Nahrávky zůstávají v iPadu (js/rec.js), rodič je najde v koutku.
// Když mikrofon nejde (není povolený, ukázka v prohlížeči), stačí přečíst nahlas a potvrdit, hra se nikdy nezasekne.
import { h, setRich, wiggle } from './ui.js';
import { sfx, stop } from './speech.js';
import { Recorder, saveRec, listRecs, deleteRec } from './rec.js';

const LONGEST = 180000; // po třech minutách se nahrávání samo zastaví
const KEEP = 3; // kolik nahrávek téhož textu se schovává

async function keep(label, blob) {
  await saveRec(label, blob);
  const same = (await listRecs()).filter((r) => r.word === label);
  for (const r of same.slice(KEEP)) await deleteRec(r.id);
}

// label = pod čím se nahrávka uloží, shortest = kratší nahrávka (v ms) je jen ťuknutí omylem, say(text) = co řekne průvodce,
// texts = { start, short, done, fallback, said }, onRecorded() = co se má ukázat po nahrání. Vrací { el, done }.
export function recordBox({ label, shortest = 1000, say, texts, onRecorded = () => {} }) {
  let finish; const done = new Promise((r) => { finish = r; });
  const mic = h('button.rec-btn', { 'aria-label': 'Nahrávat' }, '🎤');
  const play = h('button.btn.big', { hidden: true }, '▶ Poslechnout');
  const next = h('button.btn.big.green', { hidden: true }, 'Hotovo ➜');
  const el = h('div.recbox', mic, play, next);
  let r = null; let t0 = 0; let watch = 0; let heard = null; let busy = false;
  const quiet = () => { clearInterval(watch); heard?.pause(); };
  const rest = () => { r = null; clearInterval(watch); mic.classList.remove('on'); setRich(mic, '🎤'); };
  const noMic = () => { rest(); mic.hidden = true; next.hidden = false; setRich(next, `${texts.said} ✔`); say(texts.fallback); };

  async function begin() {
    stop(); heard?.pause();
    const rec = new Recorder();
    try { await rec.start(); } catch (e) { return noMic(); }
    if (!el.isConnected) { rec.stop(); return undefined; } // mezitím odešla jinam
    r = rec; t0 = Date.now(); mic.classList.add('on'); setRich(mic, '⏹'); play.hidden = next.hidden = true;
    say(texts.start, { silent: true }); // potichu, ať se průvodce nenahraje také
    watch = setInterval(() => { if (!el.isConnected) { clearInterval(watch); r?.stop(); r = null; } else if (Date.now() - t0 > LONGEST) end(); }, 400); // po odchodu se mikrofon hned vypne
    return undefined;
  }
  async function end() {
    const rec = r; const took = Date.now() - t0; rest();
    const blob = await rec.stop();
    if (!el.isConnected) return;
    if (took < shortest) { wiggle(mic); say(texts.short); return; }
    const url = URL.createObjectURL(blob); if (heard) URL.revokeObjectURL(heard.src); heard = new Audio(url);
    play.hidden = next.hidden = false; sfx.ok(); onRecorded(); say(texts.done);
    keep(label, blob).catch(() => {}); // plný iPad nesmí zastavit hru
  }
  mic.addEventListener('click', async () => { if (busy) return; busy = true; try { await (r ? end() : begin()); } finally { busy = false; } });
  play.addEventListener('click', () => { stop(); heard.currentTime = 0; heard.play().catch(() => {}); });
  next.addEventListener('click', () => { next.disabled = true; quiet(); sfx.tap(); finish(); });
  return { el, done };
}

export const TALE = { start: 'Nahrávám. Přečti celou pohádku nahlas a pak ťukni na čtvereček.', short: 'To bylo moc krátké. Ťukni na mikrofon a přečti pohádku celou.', done: 'Mňau, krásně! Poslechni si, jak čteš.', fallback: 'Mikrofon teď nejde. Přečti pohádku nahlas mně, já poslouchám.', said: 'Přečetla jsem ji nahlas' };
export const ANSWER = { start: 'Nahrávám. Odpověz celou větou a pak ťukni na čtvereček.', short: 'To bylo moc krátké. Řekni celou větu.', done: 'Vrrr, výborně! Porovnej svoji odpověď s mou.', fallback: 'Mikrofon teď nejde. Řekni celou odpověď nahlas mně.', said: 'Řekla jsem ji nahlas' };
