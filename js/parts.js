// Společný základ lekcí o více částech (Teplé a studené, Stínování, hudební lekce): průvodce s bublinou, puntíky částí, předvedení a dokončení.
// Lekce je hotová až po všech částech. Rozdělaná práce se ukládá do academy()[id] a příště se na ni naváže.
import { h, show } from './ui.js';
import { save, personalize } from './state.js';
import { speak, sfx, stop, joinParts } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { ART, wholeWay } from './academy.js';
import { realButton } from './real.js';
import { tripButton } from './plan-note.js';

const IDLE = 16000; // po jaké době bez pohybu přijde další nápověda

// id = lekce, names = jména částí, state = výchozí uložený stav (vedle part), learned = co říct po dokončení, again = co říct při opakování,
// school.passed(id, obrazovka) = co se má stát po každé dokončené části; exits = [čím se otevře editor nebo funkce, obrázek, popisek], school = akademie, do které lekce patří (průvodce, seznam lekcí, uložený postup; výchozí je Akademie umění), build(L) vrátí funkce jednotlivých částí
export function partsLesson({ id, names, state, learned, again, exits, school = ART }, build) {
  stop(); const me = school.me(); const step = school.steps.find((t) => t.id === id); const st = me[id] ||= { part: 0, ...state };
  const doll = puppet(school.pose('postoj'), school.name); const text = h('span'); const room = h('div.wc-main'); let last = ''; let now = 0; let cleanUp = () => {};
  const L = { me, st, doll, room, locked: false, run: 0 }; // run = číslo běžícího děje, změnou se zastaví
  L.say = async (t, pose) => { last = t; text.textContent = personalize(joinParts(t)); if (pose) doll.pose(school.pose(pose)); doll.talk(true); const ok = await speak(t, school.who); if (last === t) doll.talk(false); return ok; };
  L.write = (t, pose) => { stop(); last = t; text.textContent = personalize(joinParts(t)); if (pose) doll.pose(school.pose(pose)); doll.talk(false); }; // jen napíše, bez hlasu
  // Rada po tahu: text se v bublině ukáže vždy, nahlas zazní jen jednou za čas a nikdy neskočí do rozmluvené věty
  const heard = new Map(); let talking = 0;
  const speakUp = L.say; L.say = async (t, pose) => { talking++; try { return await speakUp(t, pose); } finally { talking--; } };
  L.hint = (t, pose) => { if (t === last) return; const now = Date.now(); if (talking || now - (heard.get(t) || 0) < 45000) { last = t; text.textContent = t; if (pose) doll.pose(school.pose(pose)); return; } heard.set(t, now); L.say(t, pose); };
  // Nápověda přidává po troškách: nejdřív otázka, pak kde hledat, nakonec co přesně udělat. Přijde sama, když se nedaří nebo se nic neděje, nebo si o ni Bibi řekne.
  // helping(f) = f(stupeň 1 až 3) teď radí, helping(null) = není s čím; waitMore() znovu odpočítá nečinnost
  L.level = 0; L.assist = null; let idle = 0;
  L.waitMore = () => { clearTimeout(idle); const run = L.run; idle = setTimeout(() => { if (L.alive(run) && !L.locked) L.help(); }, IDLE); };
  L.help = () => { if (!L.assist || L.locked) return; L.level++; L.assist(L.level); if (L.level < 3) L.waitMore(); else clearTimeout(idle); };
  L.helping = (f) => { L.assist = f; L.level = 0; clearTimeout(idle); if (f) L.waitMore(); };
  L.helpButton = () => L.foot.prepend(h('button.btn.fa-help', { onclick: () => { sfx.tap(); L.help(); } }, '💡 Nápověda'));
  // Hotové rady pro jednu část: list = [otázka, kde hledat, co přesně udělat]. Rada je text, nebo funkce, která vrátí [text, ...co má blikat].
  // Samy zmizí, když se nabídne tlačítko dál, a vrátí se, když se zase schová.
  let tips = null; const advise = (l) => { const q = tips[Math.min(l, tips.length) - 1]; const [t, ...show] = [].concat(typeof q === 'function' ? q() : q); L.hint(t, 'premysli'); for (const e of show.filter(Boolean)) { e.classList.add('tip'); setTimeout(() => e.classList.remove('tip'), 6000); } };
  L.tips = (list) => { tips = list; if (list && !L.foot.querySelector('.fa-help')) { L.helpButton(); L.foot.querySelector('.fa-help').dataset.tips = 1; } L.helping(list ? advise : null); };
  L.alive = (run) => run === L.run && L.screen.isConnected;
  L.keep = (share) => { me.prog[id] = Math.max(me.prog[id] || 0, Math.min(0.97, (st.part + share) / names.length)); save(); }; // share = jak velký kus rozdělané části je hotový
  L.passed = (n) => { school.passed?.(id, L.screen); st.part = Math.max(st.part, n); L.keep(0); dots(); };
  // Předvedení běží po krocích a dá se přeskočit; then = co následuje
  L.present = async (steps, then) => {
    const run = ++L.run; stop(); L.locked = true; L.screen.classList.add('demo'); cleanUp = then;
    for (const f of steps) { await f(() => L.alive(run)); if (!L.alive(run)) return; }
    if (school.pause) return void L.screen.classList.add('shown'); // počká, jestli Bibi chce ukázku ještě jednou
    release();
  };
  function release() { L.run++; L.locked = false; L.screen.classList.remove('demo', 'shown'); const then = cleanUp; cleanUp = () => {}; then(); }

  const next = h('button.btn.green.wc-next', { hidden: true, onclick: () => { sfx.tap(); next.act(); } });
  // Tlačítko dál: bez act vede na další část, v poslední části lekci dokončí
  L.offer = (label, act) => { next.replaceChildren(label); if (tips) L.helping(null); next.act = act || (() => (now === names.length - 1 ? finish() : open(now + 1))); next.hidden = false; };
  L.finish = () => finish(); // dokončit z poslední části jinak než tlačítkem
  L.hideNext = () => { next.hidden = true; if (tips && !L.assist) L.helping(advise); };
  async function finish() {
    next.hidden = true; const run = ++L.run; const first = !me.done[id]; st.part = names.length; me.facts[id] = 1; school.finished(id); dots(); L.screen.classList.add('fin'); const home = !L.foot.querySelector('.wc-trip') && tripButton('.wc-draw.wc-trip'); if (home) L.foot.prepend(home); if (wholeWay(school) && !L.foot.querySelector('.wc-diploma')) L.foot.append(h('button.btn.green.wc-draw.wc-diploma', { onclick: leave(() => school.open(true)) }, '🎓 Diplom'));
    if (await L.say(first ? learned : again, 'napad') && L.alive(run)) L.say(`A víš, co je zajímavé? ${step.fact}`, 'premysli');
  }

  const tabs = names.map((n, i) => h('button.wc-dot', { 'aria-label': n, title: n, onclick: () => { sfx.tap(); open(i); } }, `${i + 1}`));
  function dots() { tabs.forEach((b, i) => { b.disabled = i > st.part; b.classList.toggle('full', i < st.part); b.classList.toggle('now', i === now); }); }
  function open(i, again) { L.run++; L.tidy?.(); stop(); L.locked = false; tips = null; L.helping(null); L.foot.querySelector('.fa-help[data-tips]')?.remove(); cleanUp = () => {}; now = i; next.hidden = true; L.screen.classList.remove('demo', 'fin', 'shown'); dots(); parts[i](again); }
  const leave = (go) => () => { L.run++; stop(); sfx.tap(); go(); };
  L.foot = h('div.wc-go', next, ...exits.map(([what, img, label]) => h('button.btn.green.wc-draw', { onclick: leave(() => (typeof what === 'function' ? what() : nav.paint(null, null, what))) }, h('img', { src: img.includes('/') ? img : `img/technika/${img}.webp`, alt: '' }), label)), ...(step.real ? [realButton(step, school, '.wc-draw')] : []),
    h('button.btn.mx-skip', { onclick: () => { sfx.tap(); stop(); release(); } }, 'Přeskočit ukázku ➜'), ...(school.pause ? [h('button.btn.wc-replay', { onclick: () => { sfx.tap(); open(now, true); } }, '🔁 Ukázat znovu'), h('button.btn.green.wc-mine', { onclick: () => { sfx.tap(); stop(); release(); } }, 'Teď já ➜')] : []));
  L.screen = h(`div.screen.mx.wc${school.cls || ''}`,
    h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět do akademie', onclick: leave(() => school.open()) }, '⬅️'), h('div.chip', step.name), h('div.wc-dots', ...tabs), h('div.spacer'), h('button.icon-btn', { 'aria-label': 'Ukázat znovu', onclick: () => { sfx.tap(); open(now, true); } }, '🔁')),
    h('div.wc-room', h('div.mx-side', h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (!L.screen.classList.contains('demo')) L.say(last); } }, '🔊'), text), h('div.mx-girl', doll.el)), room));
  for (const k of ['pointerdown', 'pointerup']) room.addEventListener(k, () => { if (tips && L.assist) L.waitMore(); });
  const parts = build(L); show(L.screen); open(st.part >= names.length ? 0 : st.part);
}
