// Živý domeček: do postele, na gauč, do vany, stanu i na trampolínu se vejdou všichni tři.
// Rádio je roztancuje, dort sní společně a na klavír se dá opravdu hrát.
import { h, cheer, confetti, wait } from '../ui.js';
import { speak, sfx, note, stop } from '../speech.js';
import { pic } from '../pics.js';

const ALL = ['posypka', 'holka', 'kumula'];
// Místa, kam se dá vlézt. Souřadnice jsou ve čtverci 200 × 200 jako obrázky věcí (js/pics.js).
// slots: [střed x, y, měřítko], anchor: který bod postavičky na to místo patří (hlava, nebo spodek),
// clip = níž už postavička není vidět (peřina, okraj vany), grow = o kolik se věc zvětší, aby bylo na kamarády vidět.
const HEAD = { posypka: [200, 190], holka: [200, 166], kumula: [200, 207] };
const SEAT = { posypka: [200, 388], holka: [200, 350], kumula: [200, 384] };
const SPOT = {
  postel: { parts: true, grow: 1.45, clip: 158, anchor: HEAD, slots: { posypka: [57, 112, 0.21], holka: [101, 110, 0.29], kumula: [146, 113, 0.2] }, mood: 'asleep' },
  gauc: { grow: 1.45, anchor: SEAT, slots: { posypka: [54, 150, 0.23], holka: [101, 146, 0.34], kumula: [148, 150, 0.23] }, mood: 'sitting' },
  zidlicka: { grow: 1.3, anchor: SEAT, one: 'holka', slots: { posypka: [100, 124, 0.5], holka: [100, 122, 0.8], kumula: [100, 124, 0.56] }, mood: 'sitting' },
  vana: { parts: true, grow: 1.45, clip: 122, anchor: HEAD, slots: { posypka: [50, 82, 0.22], holka: [100, 78, 0.32], kumula: [148, 82, 0.21] }, mood: 'bathing' },
  stan: { parts: true, grow: 1.5, clip: 180, anchor: HEAD, slots: { posypka: [76, 154, 0.16], holka: [100, 112, 0.2], kumula: [125, 154, 0.15] }, mood: 'hiding' },
  trampolina: { grow: 1.35, anchor: SEAT, slots: { posypka: [48, 148, 0.3], holka: [100, 142, 0.52], kumula: [152, 148, 0.32] }, mood: 'jumping', full: true },
};
const FOOD = ['dort', 'susenky', 'muffin'];
const STORIES = [
  'Byl jednou jeden ježek a ten hledal čepici. Měl ji celou dobu na bodlinách!',
  'Liška a zajíc stavěli sněhuláka. V noci ožil a uvařil jim kakao.',
  'Malá hvězdička spadla do lesa. Kamarádi ji vysadili na nejvyšší strom, a zase svítila.',
];
const SAY = {
  postel: ['posypka', 'Dobrou noc, kamarádi! Prrr, to se nám to spinká.'],
  vana: ['kumula', 'Vrrr, to je pěny! Hop do vany!'],
  stan: ['posypka', 'Mňau! Tady nás nikdo nenajde.'],
  trampolina: ['kumula', 'Hop hop! Kdo vyskočí nejvýš?'],
};

// ---- Písničky: [výška, délka v dobách], 0 = pomlka ----
const C = 261.63; const N = (k) => (k === null ? 0 : C * 2 ** (k / 12));
const tune = (str) => str.trim().split(/\s+/).map((x) => { const [k, d] = x.split(':'); return [k === '-' ? 0 : N(Number(k)), Number(d || 1)]; });
const OVCACI = '0 4 7:2 0 4 7:2 4 4 2 4 5 2:3 4 4 2 4 5 2:3 4:2 2:2 0:4';
const SONGS = [
  tune('0 4 7 4 9 7 4:2 2 5 9 5 7 5 2:2 0 4 7 12 11 9 7:2 5 9 7 5 4 2 0:2'),
  tune(OVCACI),
  tune('0 2 4 0 0 2 4 0 4 5 7:2 4 5 7:2 7:.5 9:.5 7:.5 5:.5 4 0 7:.5 9:.5 7:.5 5:.5 4 0 0 -5 0:2 0 -5 0:2'),
];
const LULLABY = tune('0 0 7 7 9 9 7:2 5 5 4 4 2 2 0:2 7 7 5 5 4 4 2:2 7 7 5 5 4 4 2:2 0 0 7 7 9 9 7:2 5 5 4 4 2 2 0:3');

let playing = 0;
const hush = () => { playing++; };
// Hraje jednu písničku; true = dohrála, false = někdo ji zastavil nebo odešel z domečku.
async function play(song, { beat = 300, vol = 0.09, type = 'triangle', bass = true, stage }) {
  const my = ++playing; let t = 0;
  for (const [f, d] of song) {
    if (my !== playing || !stage.isConnected) return false;
    if (f) { note(f, 0, (d * beat) / 1000 + 0.12, type, vol); if (bass && t % 2 === 0) note(f / 2, 0, 0.18, 'sine', vol * 0.8); }
    t += d; await wait(d * beat);
  }
  return my === playing && stage.isConnected;
}

// Kdo kde leží nebo sedí. Pamatuje se jen do zavření hry, aby přepnutí záložky nikoho nevzbudilo.
const where = {}; const light = { lamp: false, stars: false };
let story = 0; let song = 0;

export function enliven({ screen, stage, people, things }) {
  hush();
  let busy = false; let dancing = false; let visit = 0; // busy = hostina, během ní se nic jiného nespouští
  const night = h('div.night'); const sky = h('div.sky', ...Array.from({ length: 26 }, (_, k) => { const i = h('i'); i.style.cssText = `left:${(k * 61.8 + 4) % 97}%;top:${(k * k * 7.3 + k * 17 + 4) % 60}%;animation-delay:${(k % 7) * 0.35}s;scale:${0.6 + (k % 4) * 0.3}`; return i; }));
  stage.append(night, sky);
  const inside = (id) => ALL.filter((w) => where[w] === id);
  const spots = {};

  const at = (el) => { const r = stage.getBoundingClientRect(); const q = el.getBoundingClientRect(); return [((q.left + q.width / 2 - r.left) / r.width) * 1000, ((q.top - r.top) / r.height) * 640]; };
  // Něco vyletí a zmizí: srdíčka, noty, drobky
  function puff(text, x, y, cls = '') {
    const p = h('div.puff' + cls, text); p.style.left = `${x / 10}%`; p.style.top = `${y / 6.4}%`; p.style.setProperty('--dx', `${Math.random() * 70 - 35}px`);
    stage.append(p); setTimeout(() => p.remove(), 1600);
  }
  const puffs = (list, el, gap = 130) => list.forEach((t, k) => setTimeout(() => { if (!el.isConnected) return; const [x, y] = at(el); puff(t, x + (k % 3 - 1) * 26, y + 10); }, k * gap));

  function lights() {
    const asleep = inside('postel').length === 3;
    night.classList.toggle('on', light.lamp || light.stars || asleep); sky.classList.toggle('on', light.stars);
  }

  // ---- Místa pro kamarády ----
  for (const [id, sp] of Object.entries(SPOT)) {
    const el = things[id]; if (!el) continue;
    const slots = h('div.slots3'); const em = (v) => `${(v / 200) * 1.25}em`;
    if (sp.clip) slots.style.clipPath = `inset(-200% -100% calc(100% - ${em(sp.clip + 8)}) -100%)`;
    if (sp.parts) el.replaceChildren(pic('part', `${id}-back`), slots, pic('part', `${id}-front`)); else el.append(slots);
    el.classList.add('spot'); el.style.setProperty('--size0', el.style.getPropertyValue('--size'));
    spots[id] = { ...sp, id, el, slots, em };
    el.onTap = (hit) => {
      if (busy) return true;
      const who = hit?.closest?.('.slot3')?.dataset.who;
      endDance();
      if (who) { leave(who); greet(id); return true; }
      if (sp.one) { if (inside(id).length) inside(id).forEach((w) => leave(w)); else sit(sp.one, id); return true; }
      if (inside(id).length === 3) { everyoneOut(id); return true; }
      ALL.filter((w) => where[w] !== id).forEach((w, k) => setTimeout(() => { if (stage.isConnected && !busy) { sit(w, id, k < 2); } }, k * 260));
      return true;
    };
  }

  function arrange(id) {
    const sp = spots[id]; const n = inside(id).length; const size = Number(sp.el.style.getPropertyValue('--size0')) * (n ? sp.grow : 1);
    sp.el.style.setProperty('--size', size); sp.el.classList.toggle('occupied', !!n);
    if (n) { // zvětšená věc se musí vejít do pokoje
      const half = (size * 1.125) / 2; sp.el.goHome(); const x = parseFloat(sp.el.style.left) * 10; const y = parseFloat(sp.el.style.top) * 6.4;
      sp.el.moveTo(Math.min(995 - half, Math.max(5 + half, x)), Math.max(y, 520)); sp.el.style.zIndex = 700;
    } else sp.el.goHome();
    lights();
  }

  function sit(who, id, quiet = false, silent = false) {
    const sp = spots[id]; if (!sp || where[who] === id && sp.slots.querySelector(`[data-who="${who}"]`)) return;
    if (where[who] && where[who] !== id) leave(who);
    if (sp.one) inside(id).filter((w) => w !== who).forEach((w) => leave(w));
    const [x, y, k] = SPOT[id].slots[who]; const [ax, ay] = sp.anchor[who];
    const slot = h(`div.slot3.${sp.mood}`, h('div.lean', people[who].querySelector('svg'))); slot.dataset.who = who;
    slot.style.cssText = `width:${sp.em(400 * k)};height:${sp.em(400 * k)};left:${sp.em(x - ax * k)};top:${sp.em(y + 8 - ay * k)};--n:${ALL.indexOf(who)}`;
    // Holka sedí: místo stojících nohou jí visí botičky dopředu.
    if (who === 'holka' && sp.mood === 'sitting') { slot.classList.add('legs'); const b = pic('part', 'boty'); b.className = 'boots'; slot.append(b); }
    if (sp.mood === 'asleep') slot.append(h('span.zz', 'z'), h('span.zz.two', 'z'));
    sp.slots.append(slot); people[who].classList.add('gone'); where[who] = id;
    arrange(id);
    if (silent) return;
    sfx.pop();
    if (!quiet) greet(id);
  }

  function leave(who) {
    const id = where[who]; const slot = spots[id]?.slots.querySelector(`[data-who="${who}"]`); delete where[who];
    if (!slot) return;
    people[who].append(slot.querySelector('svg')); people[who].classList.remove('gone'); slot.remove(); people[who].goHome(); cheer(people[who]);
    if (id === 'postel') hush();
    arrange(id);
  }
  function everyoneOut(id) {
    stop(); hush(); inside(id).forEach((w) => leave(w)); sfx.ok();
    if (id === 'postel') speak('Mňau, dobré ráno! To jsme se vyspinkali.', 'posypka');
  }

  // Co se stane, když už tam někdo je
  async function greet(id) {
    const n = inside(id).length; const my = ++visit; if (!n) return;
    if (id === 'postel') {
      if (n < 3) return; // každý může spát i sám, ukolébavka je až pro všechny
      await speak(SAY.postel[1], 'posypka');
      if (my === visit && inside(id).length === 3 && stage.isConnected) play(LULLABY, { beat: 520, vol: 0.07, type: 'sine', bass: false, stage });
    } else if (id === 'gauc') {
      if (n < 3) return;
      const book = h('div.storybook', pic('item', 'kniha')); spots.gauc.el.append(book);
      const done = await speak(STORIES[story++ % STORIES.length], 'posypka');
      book.remove(); if (done && my === visit && stage.isConnected) puffs(['💗', '⭐', '💗'], spots.gauc.el);
    } else if (SAY[id]) {
      if (id === 'vana') bubbles(spots.vana.el, 7);
      if (n === 3) speak(SAY[id][1], SAY[id][0]);
    }
  }

  // Postavička puštěná nad postelí si do ní vleze.
  for (const who of ALL) {
    people[who].onDrop = (e) => {
      if (busy) return false;
      for (const sp of Object.values(spots)) {
        const r = sp.el.getBoundingClientRect(); const m = r.width * 0.08;
        if (e.clientX > r.left + m && e.clientX < r.right - m && e.clientY > r.top && e.clientY < r.bottom) { endDance(); sit(who, sp.id); return true; }
      }
      return false;
    };
  }

  // ---- Všichni se sejdou uprostřed ----
  function gather(places) {
    for (const w of ALL) { if (where[w]) leave(w); people[w].classList.add('walking'); people[w].moveTo(...places[w]); people[w].style.zIndex = 690 + (w === 'holka' ? 0 : 1); }
  }
  function home() { for (const w of ALL) if (!where[w]) people[w].goHome(); setTimeout(() => ALL.forEach((w) => people[w].classList.remove('walking')), 500); }

  // ---- Rádio a tanec ----
  let beatTimer = 0;
  function endDance() {
    if (!dancing) return; dancing = false; hush(); clearInterval(beatTimer);
    stage.classList.remove('disco'); things.radio?.classList.remove('loud'); ALL.forEach((w) => people[w].classList.remove('dance')); home();
  }
  if (things.radio) things.radio.onTap = () => {
    if (busy) return true;
    if (dancing) { endDance(); return true; }
    stop(); hush(); gather({ posypka: [330, 606], holka: [500, 622], kumula: [670, 606] });
    dancing = true; stage.classList.add('disco'); things.radio.classList.add('loud'); ALL.forEach((w) => people[w].classList.add('dance'));
    beatTimer = setInterval(() => { if (!stage.isConnected) { clearInterval(beatTimer); return; } const [x, y] = at(things.radio); puff(['🎵', '🎶'][Math.random() < 0.5 ? 0 : 1], x, y); }, 600);
    (async () => {
      const said = await speak('Vrrr, tancujeme! Hop hop!', 'kumula');
      for (let k = 0; said && dancing && k < 3; k++) if (!(await play(SONGS[song++ % SONGS.length], { beat: 290, stage }))) return;
      if (dancing && stage.isConnected) endDance();
    })();
    return true;
  };

  // ---- Hostina: všichni si kousnou ----
  for (const id of FOOD) if (things[id]) things[id].onTap = () => { if (!busy) feast(id); return true; };
  async function feast(id) {
    busy = true; endDance(); stop(); hush();
    gather({ posypka: [350, 612], holka: [500, 556], kumula: [650, 612] });
    const food = h('div.feast', pic('item', id)); stage.append(food); things[id].classList.add('eaten');
    await wait(650);
    for (const [k, w] of ['posypka', 'kumula', 'holka'].entries()) {
      if (!stage.isConnected) return;
      cheer(people[w]); await wait(180); food.classList.add(`bite${k + 1}`); note(180 + k * 30, 0, 0.07, 'square', 0.05); note(140, 0.09, 0.07, 'square', 0.05);
      for (let c = 0; c < 4; c++) puff('•', 460 + Math.random() * 80, 540, '.crumb');
      await wait(560);
    }
    if (!stage.isConnected) return;
    food.remove(); ALL.forEach((w) => puffs(['💗'], people[w])); sfx.win();
    await speak('Mňam mňam, to je dobrota!', 'posypka');
    if (!stage.isConnected) return;
    things[id].classList.remove('eaten'); cheer(things[id]); busy = false; home();
  }

  // ---- Klavír ----
  if (things.klavir) things.klavir.onTap = () => { if (!busy) piano(); return true; };
  function piano() {
    if (screen.querySelector('.piano')) return;
    endDance(); stop(); hush();
    const COL = ['#ff6f7f', '#ffa94a', '#ffe066', '#7cd06a', '#6cc7ff', '#7c8cf0', '#b98af0', '#ff8fc4'];
    const steps = [0, 2, 4, 5, 7, 9, 11, 12]; const plan = OVCACI.split(' ').map((x) => steps.indexOf(Number(x.split(':')[0])));
    let pos = -1; let turn = 0; // pos = kde jsme v písničce, -1 = volné hraní
    const keys = steps.map((k, i) => {
      const b = h('button.pkey', { style: `background:${COL[i]}`, 'aria-label': `Klávesa ${i + 1}` });
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); note(N(k), 0, 0.7, 'triangle', 0.2); note(N(k) * 2, 0, 0.3, 'sine', 0.05);
        b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
        const w = ALL[turn++ % 3]; if (!where[w]) cheer(people[w]);
        const [x, y] = at(things.klavir); puff('🎵', x, y);
        if (pos >= 0 && plan[pos] === i) { pos++; if (pos >= plan.length) { pos = -1; confetti(['🎵', '⭐', '💗']); setTimeout(() => sfx.win(), 500); } mark(); }
      });
      return b;
    });
    const mark = () => { keys.forEach((b, i) => b.classList.toggle('next', pos >= 0 && plan[pos] === i)); guide.textContent = pos >= 0 ? '⏹ Hrát volně' : '🎼 Ovčáci čtveráci'; };
    const guide = h('button.btn', { onclick: () => { pos = pos >= 0 ? -1 : 0; mark(); if (pos === 0) speak('Ťukej na klávesu, která poskakuje.', 'posypka'); } });
    const panel = h('div.piano', h('div.piano-top', guide, h('div.spacer'), h('button.btn.green', { onclick: () => { sfx.tap(); panel.remove(); } }, '✔️ Hotovo')), h('div.pkeys', ...keys));
    mark(); screen.append(panel);
  }

  // ---- Světla, bubliny a zvířátka ----
  if (things.lucerna) things.lucerna.onTap = () => { light.lamp = !light.lamp; if (!light.lamp) light.stars = false; lights(); };
  if (things.lampicka) things.lampicka.onTap = () => { light.stars = !light.stars; if (!light.stars) light.lamp = false; lights(); };
  function bubbles(el, n) {
    for (let k = 0; k < n; k++) setTimeout(() => {
      if (!el.isConnected) return; const [x, y] = at(el); const b = h('button.bub', { 'aria-label': 'Bublina' });
      const size = 34 + Math.random() * 40; b.style.cssText = `left:${(x + Math.random() * 60 - 30) / 10}%;top:${y / 6.4}%;width:${size}px;height:${size}px;--dx:${Math.random() * 380 - 190}px;--dy:${-120 - Math.random() * 260}px`;
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); note(700 + Math.random() * 700, 0, 0.08, 'sine', 0.14); b.classList.add('burst'); setTimeout(() => b.remove(), 160); });
      b.addEventListener('animationend', () => b.remove()); stage.append(b);
    }, k * 170);
  }
  if (things.bublifuk) things.bublifuk.onTap = () => { bubbles(things.bublifuk, 14); };
  if (things.akvarium) things.akvarium.onTap = () => { bubbles(things.akvarium, 5); puffs(['🐠'], things.akvarium); };
  if (things.kocicka) things.kocicka.onTap = () => { for (let k = 0; k < 14; k++) note(k % 7 < 5 ? 62 : 52, k * 0.075, 0.07, 'sawtooth', 0.09); puffs(['💗', '💗', '💗'], things.kocicka); };
  for (const id of ['medvidek', 'jednorozec']) if (things[id]) things[id].onTap = () => { puffs(['💗', '💗'], things[id]); };
  if (things.balonky) things.balonky.onTap = () => { puffs(['🎈', '🎈', '🎈'], things.balonky, 200); };

  // Kdo ležel v posteli před přepnutím záložky, leží v ní dál.
  for (const w of ALL) { const id = where[w]; if (id) { delete where[w]; if (spots[id]) sit(w, id, true, true); } }
  for (const id of Object.keys(spots)) if (inside(id).length) spots[id].el.classList.add('settled');
  lights();
}
