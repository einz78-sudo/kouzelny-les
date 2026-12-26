// Živý domeček: do postele, na gauč i do loutkového divadla se vejdou všichni tři.
// Rádio je roztancuje, dort sní společně a na klavír se dá opravdu hrát.
import { h, cheer, confetti, wait, setRich } from '../ui.js';
import { S, save } from '../state.js';
import { speak, tell, sfx, note, stop } from '../speech.js';
import { pic } from '../pics.js';
import { sound, key, drums } from '../instruments.js';

const ALL = ['posypka', 'holka', 'kumula'];
// Místa, kam se dá vlézt. Souřadnice jsou ve čtverci 200 × 200 jako obrázky věcí (js/pics.js).
// slots: [střed x, y, měřítko], anchor: který bod postavičky na to místo patří (hlava, nebo spodek),
// clip = níž už postavička není vidět (peřina, okraj vany), grow = o kolik se věc zvětší, aby bylo na kamarády vidět.
// Všichni tu sedí (póza 'sedi' v js/puppet.js), souřadnice jsou ve čtverci postavičky 400 × 400.
const HEAD = { posypka: [190, 171], holka: [207, 201], kumula: [172, 188] };
const SEAT = { posypka: [200, 386], holka: [200, 378], kumula: [200, 384] };
const LIE = { posypka: [200, 386], holka: [200, 386], kumula: [200, 386] }; // leží celí (póza 'spi'), hlavou na polštáři vpravo
const SPOT = {
  postel: { parts: true, grow: 1.06, clip: 146, anchor: HEAD, slots: { posypka: [56, 103, 0.19], holka: [87, 97, 0.25], kumula: [122, 103, 0.19] }, mood: 'asleep' },
  gauc: { grow: 1.1, anchor: SEAT, slots: { posypka: [54, 146, 0.23], holka: [101, 144, 0.36], kumula: [148, 146, 0.23] }, mood: 'sitting' },
  zidlicka: { grow: 1, anchor: SEAT, one: 'holka', slots: { posypka: [94, 118, 0.43], holka: [94, 118, 0.62], kumula: [94, 118, 0.43] }, mood: 'sitting' },
};
Object.assign(SPOT, {
  divadlo: { parts: true, grow: 2.3, anchor: SEAT, slots: { posypka: [66, 142, 0.18], holka: [101, 138, 0.27], kumula: [136, 142, 0.18] }, mood: 'acting' },
  palanda: { parts: true, grow: 1, anchor: LIE, slots: { posypka: [137, 41, 0.2], holka: [120, 97, 0.27], kumula: [122, 157, 0.17] }, mood: 'asleep', lie: true },
  hamaka: { parts: true, grow: 1.08, anchor: LIE, one: 'holka', near: { posypka: [440, 618], kumula: [572, 624] }, nap: true, slots: { posypka: [101, 124, 0.24], holka: [101, 128, 0.31], kumula: [101, 126, 0.24] }, mood: 'asleep', lie: true, move: 'swing' },
  volant: { grow: 1, anchor: SEAT, one: 'holka', slots: { holka: [149, 150, 0.37], posypka: [149, 150, 0.37], kumula: [149, 150, 0.37] }, mood: 'sitting' },
  kreslo: { parts: true, grow: 1, anchor: SEAT, one: 'holka', near: { posypka: [470, 604], kumula: [360, 620] }, slots: { posypka: [104, 128, 0.4], holka: [104, 130, 0.48], kumula: [104, 128, 0.36] }, mood: 'sitting', move: 'rock' },
});
// Tábořiště
Object.assign(SPOT, {
  stanek: { parts: true, grow: 1.03, anchor: LIE, one: 'holka', near: { posypka: [322, 616], kumula: [418, 626] }, nap: true, slots: { posypka: [98, 164, 0.2], holka: [88, 166, 0.27], kumula: [98, 164, 0.2] }, mood: 'asleep', lie: true },
  klada: { grow: 1.1, anchor: SEAT, slots: { posypka: [54, 116, 0.28], holka: [104, 109, 0.5], kumula: [164, 98, 0.28] }, mood: 'sitting' },
  lodka: { parts: true, grow: 1.35, water: 446, anchor: SEAT, slots: { posypka: [154, 112, 0.19], holka: [101, 124, 0.3], kumula: [48, 128, 0.2] }, mood: 'sitting', move: 'camp-sail' },
});
const FOOD = ['dort', 'susenky', 'muffin', 'pernicek', 'palacinky'];
const STORIES = [
  ['Byl jednou jeden ježek a ten hledal čepici.', 'Měl ji celou dobu na bodlinách!'],
  ['Liška a zajíc stavěli sněhuláka.', 'V noci ožil a uvařil jim kakao.'],
  ['Malá hvězdička spadla do lesa.', 'Kamarádi ji vysadili na nejvyšší strom, a zase svítila.'],
];
const CAMPFIRE = [
  ['Jednou v noci v lese něco zahoukalo.', 'Hú!', 'Byl to jen sýček, který si zpíval do spánku.'],
  ['Žabka chtěla doskočit na měsíc.', 'Skákala, skákala, až skočila do jezera, kde měsíc plaval.'],
];
// Loutkové hry: kdo mluví a co říká.
const PLAYS = [
  [['posypka', 'Byla jednou jedna princezna a ta se ztratila v lese.'], ['kumula', 'Vrrr, já jsem hodný drak! Dovedu tě domů.'], ['posypka', 'A na zámku čekal velký dort pro všechny. Konec!']],
  [['posypka', 'Mňau, kdo to klepe na chaloupku?'], ['kumula', 'To jsem já, vlk! Vrrr, nesu vám koláče.'], ['posypka', 'Tak pojď dál, rozdělíme se. Konec!']],
];
const SAY = {
  postel: ['posypka', 'Dobrou noc, kamarádi! Prrr, to se nám to spinká.'],
};

// ---- Písničky: [výška, délka v dobách], 0 = pomlka ----
const C = 261.63; const N = (k) => (k === null ? 0 : C * 2 ** (k / 12));
const tune = (str) => str.trim().split(/\s+/).map((x) => { const [k, d] = x.split(':'); return [k === '-' ? 0 : N(Number(k)), Number(d || 1), k === '-' ? null : Number(k)]; });
const OVCACI = '0 4 7:2 0 4 7:2 4 4 2 4 5 2:3 4 4 2 4 5 2:3 4:2 2:2 0:4';
const SONGS = [
  tune('0 4 7 4 9 7 4:2 2 5 9 5 7 5 2:2 0 4 7 12 11 9 7:2 5 9 7 5 4 2 0:2'),
  tune(OVCACI),
  tune('0 2 4 0 0 2 4 0 4 5 7:2 4 5 7:2 7:.5 9:.5 7:.5 5:.5 4 0 7:.5 9:.5 7:.5 5:.5 4 0 0 -5 0:2 0 -5 0:2'),
];
const CAMP = [ // ke kytaře
  tune('0 0 4 7 9 7 4:2 5 5 9 7 4 2 0:2 7 9 12 9 7 4 2:2 0 4 7 4 2 -1 0:2'),
  tune('7 7 4 7 9:2 7:2 5 4 2 5 4:4 7 7 4 7 12:2 9:2 7 5 4 2 0:4'),
];
const TRIP = tune('7 7 4:2 7 7 4:2 7 7 9 7 5:3 -:1 5 5 2:2 5 5 2:2 5 5 7 5 4:3 -:1'); // Skákal pes, na cestu
const POLKA = [TRIP, SONGS[1]]; // k harmonice
const SILENT = tune('7:1.5 9:.5 7 4:3 7:1.5 9:.5 7 4:3 14:2 14 11:3 12:2 12 7:3 9:2 9 12:1.5 11:.5 9 7:1.5 9:.5 7 4:3 9:2 9 12:1.5 11:.5 9 7:1.5 9:.5 7 4:3 14:2 14 17:1.5 14:.5 11 12:3 16:3 12:1.5 7:.5 4 7:1.5 5:.5 2 0:4'); // Tichá noc
const LULLABY = tune('0 0 7 7 9 9 7:2 5 5 4 4 2 2 0:2 7 7 5 5 4 4 2:2 7 7 5 5 4 4 2:2 0 0 7 7 9 9 7:2 5 5 4 4 2 2 0:3');

let playing = 0;
const hush = () => { playing++; };
// Hraje jednu písničku; true = dohrála, false = někdo ji zastavil nebo odešel z domečku.
async function play(song, { beat = 300, vol = 0.09, type = 'triangle', bass = true, voice, stage }) {
  const my = ++playing; let t = 0;
  for (const [f, d, k] of song) {
    if (my !== playing || !stage.isConnected) return false;
    if (voice) sound(voice, k, d, t, beat / 1000);
    else if (f) { note(f, 0, (d * beat) / 1000 + 0.12, type, vol); if (bass && t % 2 === 0) note(f / 2, 0, 0.18, 'sine', vol * 0.8); }
    t += d; await wait(d * beat);
  }
  return my === playing && stage.isConnected;
}

// Buben nehraje písničku, ale rytmus. Vrací totéž co play.
const RHYTHMS = ['D-t-D-t-D-t-DDt-', 'D-ttD-t-D-ttD-t-', 'DDt-DDt-D-t-tttt'];
async function drumming(stage) {
  const my = ++playing;
  for (let k = 0; k < 6; k++) { if (my !== playing || !stage.isConnected) return false; await wait(drums(RHYTHMS[(k >> 1) % 3])); }
  return my === playing && stage.isConnected;
}

// Kdo kde leží nebo sedí. Pamatuje se jen do zavření hry, aby přepnutí záložky nikoho nevzbudilo.
const where = {}; const light = { lamp: false, stars: false }; const glowing = { krb: false, stromecek: false, ohnik: false };
let lastHome = '';
let story = 0; let act = 0; let song = 0;

export function enliven({ home: homeId, screen, stage, people, things }) {
  hush();
  if (homeId !== lastHome) { lastHome = homeId; for (const w of ALL) delete where[w]; light.lamp = light.stars = glowing.krb = glowing.stromecek = glowing.ohnik = false; }
  let busy = false; let dancing = false; let visit = 0; // busy = hostina, během ní se nic jiného nespouští
  const night = h('div.night'); const sky = h('div.sky', ...Array.from({ length: 26 }, (_, k) => { const i = h('i'); i.style.cssText = `left:${(k * 61.8 + 4) % 97}%;top:${(k * k * 7.3 + k * 17 + 4) % 60}%;animation-delay:${(k % 7) * 0.35}s;scale:${0.6 + (k % 4) * 0.3}`; return i; }));
  stage.append(night, sky);
  const shift = homeId === 'srub' ? -40 : 0; // kde je střed koberce
  const inside = (id) => ALL.filter((w) => where[w] === id);
  const spots = {};

  const at = (el) => { const r = stage.getBoundingClientRect(); const q = el.getBoundingClientRect(); return [((q.left + q.width / 2 - r.left) / r.width) * 1000, ((q.top - r.top) / r.height) * 640]; };
  // Něco vyletí a zmizí: srdíčka, noty, drobky
  function puff(text, x, y, cls = '') {
    const p = h('div.puff.emoji' + cls, text); p.style.left = `${x / 10}%`; p.style.top = `${y / 6.4}%`; p.style.setProperty('--dx', `${Math.random() * 70 - 35}px`);
    stage.append(p); setTimeout(() => p.remove(), 1600);
  }
  const puffs = (list, el, gap = 130) => list.forEach((t, k) => setTimeout(() => { if (!el.isConnected) return; const [x, y] = at(el); puff(t, x + (k % 3 - 1) * 26, y + 10); }, k * gap));

  function lights() {
    const asleep = inside('postel').length === 3 || inside('palanda').length === 3 || inside('hamaka').length === 1 || inside('stanek').length === 1;
    night.classList.toggle('on', light.lamp || light.stars || asleep); sky.classList.toggle('on', light.stars);
  }

  // ---- Místa pro kamarády ----
  for (const [id, sp] of Object.entries(SPOT)) {
    const el = things[id]; if (!el) continue;
    const slots = h('div.slots3'); const em = (v) => `${(v / 200) * 1.25}em`;
    if (sp.clip) slots.style.clipPath = `inset(-200% -100% calc(100% - ${em(sp.clip + 8)}) -100%)`;
    if (id === 'hamaka') el.replaceChildren(h('div.cradle', pic('part', 'hamaka-sit-back'), slots, pic('part', 'hamaka-sit-front')), pic('part', 'hamaka-kuly')); // houpe se jen síť, kůly stojí
    else if (id === 'volant') { const wheel = pic('item', 'volant'); wheel.classList.add('steering'); const seat = pic('part', 'sedadlo'); seat.classList.add('driver-seat'); el.replaceChildren(seat, slots, wheel); }
    else if (sp.parts) el.replaceChildren(pic('part', `${id}-back`), slots, pic('part', `${id}-front`)); else el.append(slots);
    el.classList.add('spot'); el.style.setProperty('--size0', el.style.getPropertyValue('--size'));
    spots[id] = { ...sp, id, el, slots, em };
    el.onTap = (hit) => {
      if (busy) return true;
      const who = hit?.closest?.('.slot3')?.dataset.who;
      endDance();
      if (who) { leave(who); greet(id); return true; }
      if (sp.one) { if (inside(id).length) { if (sp.nap) everyoneOut(id); else inside(id).forEach((w) => leave(w)); } else sit(sp.one, id); return true; }
      if (inside(id).length === 3) { everyoneOut(id); return true; }
      ALL.filter((w) => where[w] !== id).forEach((w, k) => setTimeout(() => { if (stage.isConnected && !busy) { sit(w, id, k < 2); } }, k * 260));
      return true;
    };
  }

  function arrange(id) {
    const sp = spots[id]; const n = inside(id).length; const size = Number(sp.el.style.getPropertyValue('--size0')) * (n ? sp.grow : 1);
    sp.el.style.setProperty('--size', size); sp.el.classList.toggle('occupied', !!n); if (sp.move) sp.el.classList.toggle(sp.move, n === (sp.one ? 1 : 3));
    if (n) { // zvětšená věc se musí vejít do pokoje
      const half = (size * 1.125) / 2; sp.el.goHome(); const x = parseFloat(sp.el.style.left) * 10; const y = parseFloat(sp.el.style.top) * 6.4;
      sp.el.moveTo(Math.min(995 - half, Math.max(5 + half, x)), sp.water || Math.max(y, 520)); sp.el.style.zIndex = sp.water ? 460 : 700;
    } else sp.el.goHome();
    lights();
  }

  // Kamarád na nové místo dojde plynule: prvek už tam je a jen se k němu z předchozího místa přisune.
  function glide(el, from) {
    const to = el.getBoundingClientRect(); if (!from.width || !to.width || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const dx = from.left + from.width / 2 - to.left - to.width / 2; const dy = from.bottom - to.bottom; const k = from.width / to.width;
    el.animate([{ translate: `${dx}px ${dy}px`, scale: k }, { translate: `${dx * 0.45}px ${dy * 0.5 - 26}px`, scale: (1 + k) / 2, offset: 0.55 }, { translate: '0 0', scale: 1 }], { duration: 620, easing: 'ease-in-out' });
  }

  function sit(who, id, quiet = false, silent = false) {
    const sp = spots[id]; if (!sp || where[who] === id && sp.slots.querySelector(`[data-who="${who}"]`)) return;
    if (where[who] && where[who] !== id) leave(who);
    if (sp.one) inside(id).filter((w) => w !== who).forEach((w) => leave(w));
    const from = people[who].getBoundingClientRect();
    people[who].querySelector('.doll')?.mood(!sp.lie ? 'sedi' : silent ? 'spi' : 'stoji'); const [x, y, k] = SPOT[id].slots[who]; const [ax, ay] = sp.anchor[who];
    const slot = h(`div.slot3.${sp.mood}`, h('div.lean', people[who].querySelector('.doll'))); slot.dataset.who = who;
    slot.style.cssText = `width:${sp.em(400 * k)};height:${sp.em(400 * k)};left:${sp.em(x - ax * k)};top:${sp.em(y + 8 - ay * k)};--n:${ALL.indexOf(who)}`;
    if (sp.lie) slot.classList.add('lie');
    const doze = () => { if (sp.lie) slot.querySelector('.doll')?.mood('spi'); if (sp.mood === 'asleep') slot.append(h('span.zz', 'z'), h('span.zz.two', 'z')); };
    if (sp.lie && !silent) setTimeout(() => { if (slot.isConnected) doze(); }, 520); else doze(); // nejdřív do postele doběhne, pak si lehne
    sp.slots.append(slot); people[who].classList.add('gone'); where[who] = id;
    arrange(id);
    if (silent) return;
    slot.style.transformOrigin = '50% 100%'; glide(slot, from);
    if (sp.near) for (const [w, [nx, ny]] of Object.entries(sp.near)) if (!where[w]) { people[w].classList.add('walking'); people[w].moveTo(nx, ny); people[w].style.zIndex = 690; if (sp.nap) { people[w].classList.add('naps'); setTimeout(() => { if (people[w].classList.contains('naps')) nap(w); }, 560); } }
    sfx.pop();
    if (!quiet) greet(id);
  }

  // Na jednom místě se houpe jeden, ostatní si zdřímnou vedle na koberečku.
  function nap(w) { people[w].querySelector('.doll')?.mood('spi'); people[w].append(h('span.zz', 'z'), h('span.zz.two', 'z')); }
  function wake(w) { if (!people[w].classList.contains('naps')) return; people[w].classList.remove('naps'); people[w].querySelector('.doll')?.mood('stoji'); people[w].querySelectorAll('.zz').forEach((z) => z.remove()); }
  function leave(who) {
    const id = where[who]; const slot = spots[id]?.slots.querySelector(`[data-who="${who}"]`); delete where[who];
    if (!slot) return;
    if (id === 'volant') drive(false);
    const from = slot.getBoundingClientRect(); const d = slot.querySelector('.doll'); d.mood('stoji'); people[who].append(d); people[who].classList.remove('gone'); slot.remove(); people[who].classList.remove('walking'); people[who].goHome(); glide(people[who], from);
    if (spots[id].near) { ALL.forEach((w) => { wake(w); if (!where[w] && w !== who) people[w].goHome(); }); }
    if (SPOT[id].mood === 'asleep') hush();
    arrange(id);
  }
  function everyoneOut(id) {
    stop(); hush(); inside(id).forEach((w) => leave(w)); sfx.ok();
    if (SPOT[id].mood === 'asleep') speak('Mňau, dobré ráno! To jsme se vyspinkali.', 'posypka');
  }

  // Co se stane, když už tam někdo je
  async function greet(id) {
    const n = inside(id).length; const my = ++visit; if (!n) return;
    if (SPOT[id].mood === 'asleep') {
      if (n < 3 && !SPOT[id].nap) return; // každý může spát i sám, ukolébavka je až pro všechny
      await speak(SAY.postel[1], 'posypka');
      if (my === visit && inside(id).length === (SPOT[id].nap ? 1 : 3) && stage.isConnected) play(LULLABY, { beat: 520, vol: 0.07, type: 'sine', bass: false, stage });
    } else if (id === 'volant') { setOff();
    } else if (id === 'lodka') {
      if (n < 3) return;
      splash(); if (!(await speak('Ahoj, námořníci! Vyplouváme!', 'kumula'))) return;
      const out = () => my !== visit || inside(id).length < 3 || !stage.isConnected;
      if (out() || !(await play(TRIP, { beat: 290, vol: 0.08, stage })) || out() || !(await play(SONGS[2], { beat: 290, vol: 0.08, stage })) || out()) return;
      everyoneOut(id);
    } else if (id === 'klada') {
      if (n < 3) return;
      if (things.ohnik) campfire(true);
      const done = await tell(CAMPFIRE[story++ % CAMPFIRE.length], 'posypka');
      if (done && my === visit && stage.isConnected) puffs(['💗', '⭐', '💗'], spots.klada.el);
    } else if (id === 'gauc') {
      if (n < 3) return;
      const book = h('div.storybook', pic('item', 'kniha')); spots.gauc.el.append(book);
      const done = await tell(STORIES[story++ % STORIES.length], 'posypka');
      book.remove(); if (done && my === visit && stage.isConnected) puffs(['💗', '⭐', '💗'], spots.gauc.el);
    } else if (id === 'divadlo') {
      if (n < 3) return;
      const el = spots.divadlo.el; [523, 659, 784].forEach((f, k) => note(f, k * 0.14, 0.25, 'triangle', 0.1)); await wait(700);
      for (const [who, line] of PLAYS[act++ % PLAYS.length]) {
        if (my !== visit || inside(id).length < 3 || !stage.isConnected) return;
        el.querySelectorAll('.slot3').forEach((x) => x.classList.toggle('talks', x.dataset.who === who));
        if (!(await tell([line], who))) return;
      }
      if (my !== visit || inside(id).length < 3 || !stage.isConnected) return;
      confetti(['🌸', '⭐', '💗']); sfx.win(); el.querySelectorAll('.slot3').forEach((x) => x.classList.remove('talks')); await wait(1800);
      if (my === visit && inside(id).length === 3 && stage.isConnected) everyoneOut(id);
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
    for (const w of ALL) if (where[w]) leave(w);
    for (const w of ALL) { people[w].classList.add('walking'); people[w].moveTo(places[w][0] + shift, places[w][1]); people[w].style.zIndex = 690 + (w === 'holka' ? 0 : 1); }
  }
  function home() { for (const w of ALL) if (!where[w]) people[w].goHome(); setTimeout(() => ALL.forEach((w) => people[w].classList.remove('walking')), 500); }

  // ---- Rádio a tanec ----
  let beatTimer = 0;
  function endDance() {
    if (!dancing) return; dancing = false; hush(); clearInterval(beatTimer);
    stage.classList.remove('disco'); things.radio?.classList.remove('loud'); things.kytara?.classList.remove('loud'); things.harmonika?.classList.remove('loud'); things.buben?.classList.remove('loud'); ALL.forEach((w) => people[w].classList.remove('dance')); home();
  }
  for (const [id, songs] of [['radio', SONGS], ['kytara', CAMP], ['harmonika', POLKA], ['buben', null]]) if (things[id]) things[id].onTap = () => {
    if (busy) return true;
    if (dancing) { endDance(); return true; }
    stop(); hush(); gather({ posypka: [330, 606], holka: [500, 622], kumula: [670, 606] });
    dancing = true; stage.classList.add('disco'); things[id].classList.add('loud'); ALL.forEach((w) => people[w].classList.add('dance'));
    beatTimer = setInterval(() => { if (!stage.isConnected) { clearInterval(beatTimer); return; } const [x, y] = at(things[id]); puff(['🎵', '🎶'][Math.random() < 0.5 ? 0 : 1], x, y); }, 600);
    (async () => {
      const said = await speak('Vrrr, tancujeme! Hop hop!', 'kumula');
      for (let k = 0; said && dancing && k < (songs ? 3 : 1); k++) if (!(await (songs ? play(songs[song++ % songs.length], { beat: id === 'kytara' ? 330 : 290, voice: id, stage }) : drumming(stage)))) return;
      if (dancing && stage.isConnected) endDance();
    })();
    return true;
  };

  // ---- Hostina: všichni si kousnou ----
  for (const id of FOOD) if (things[id]) things[id].onTap = () => { if (!busy) feast(id); return true; };
  async function feast(id) {
    busy = true; endDance(); stop(); hush();
    gather({ posypka: [350, 612], holka: [500, 556], kumula: [650, 612] });
    const food = h('div.feast', pic('item', id)); food.style.left = `${50 + shift / 10}%`; stage.append(food); things[id].classList.add('eaten');
    await wait(650);
    for (const [k, w] of ['posypka', 'kumula', 'holka'].entries()) {
      if (!stage.isConnected) return;
      cheer(people[w]); await wait(180); food.classList.add(`bite${k + 1}`); note(180 + k * 30, 0, 0.07, 'square', 0.05); note(140, 0.09, 0.07, 'square', 0.05);
      for (let c = 0; c < 4; c++) puff('•', 460 + shift + Math.random() * 80, 540, '.crumb');
      await wait(560);
    }
    if (!stage.isConnected) return;
    food.remove(); ALL.forEach((w) => puffs(['💗'], people[w])); sfx.win();
    await speak('Mňam mňam, to je dobrota!', 'posypka');
    if (!stage.isConnected) return;
    things[id].classList.remove('eaten'); cheer(things[id]); busy = false; home();
  }

  // ---- Kostky: každý přidá, až věž spadne ----
  if (things.kostky) things.kostky.onTap = () => { if (!busy) blocks(); return true; };
  async function blocks() {
    busy = true; endDance(); stop(); hush(); things.kostky.classList.add('eaten');
    gather({ posypka: [350, 606], holka: [650, 612], kumula: [430, 618] });
    const tower = h('div.blocktower'); stage.append(tower);
    speak('Stavíme věž! Každý jednu kostku.', 'posypka'); await wait(600);
    for (let k = 0; k < 6; k++) {
      if (!stage.isConnected) return;
      const b = h('div.block', pic('item', `kostka${k + 1}`)); b.style.setProperty('--k', k); b.style.setProperty('--dx', `${[-1, 1, -0.5, 0.8, -0.9, 0.4][k]}`);
      tower.append(b); cheer(people[ALL[k % 3]]); note(262 * 2 ** ([0, 2, 4, 5, 7, 9][k] / 12), 0.3, 0.2, 'triangle', 0.14); await wait(620);
    }
    if (!stage.isConnected) return;
    tower.classList.add('wobble'); await wait(1300);
    if (!stage.isConnected) return;
    tower.classList.replace('wobble', 'fall'); for (let k = 0; k < 7; k++) note(120 + Math.random() * 140, 0.1 + k * 0.08, 0.08, 'square', 0.07);
    await speak('Bum! To byla ale rána! Vrrr, a znovu!', 'kumula');
    if (!stage.isConnected) return;
    tower.remove(); things.kostky.classList.remove('eaten'); busy = false; home();
  }

  // ---- Vláček: dvě kola kolem koberce, veze plyšáky ----
  if (things.vlacek) things.vlacek.onTap = () => { if (!busy) train(); return true; };
  async function train() {
    busy = true; endDance(); stop(); hush(); things.vlacek.classList.add('eaten');
    gather({ posypka: [405, 572], holka: [500, 578], kumula: [595, 572] });
    const rails = h('div.rails');
    const cars = [null, 'medvidek', 'kocicka'].map((toy, k) => h('div.car', h('div.turn', toy && h('div.toy', pic('item', toy)), pic('item', k ? 'vagonek' : 'vlacek'))));
    stage.append(rails, ...cars);
    note(660, 0, 0.35, 'square', 0.05); note(830, 0, 0.35, 'square', 0.05); note(660, 0.45, 0.5, 'square', 0.05); note(830, 0.45, 0.5, 'square', 0.05);
    speak('Hú hú! Vláček jede!', 'kumula');
    const start = performance.now(); let puffAt = 600;
    await new Promise((done) => {
      const step = (now) => {
        const t = now - start; if (!stage.isConnected || t > 11000) { done(); return; }
        cars.forEach((c, k) => {
          const a = Math.PI / 2 - (t / 11000) * Math.PI * 4 + k * 0.36; const x = 500 + Math.cos(a) * 262; const y = 556 + Math.sin(a) * 66; // vpředu doprava, vzadu doleva
          c.style.left = `${x / 10}%`; c.style.top = `${y / 6.4}%`; c.style.zIndex = Math.round(y) + (Math.sin(a) > 0 ? 120 : 0);
          c.style.scale = 0.86 + Math.sin(a) * 0.14; c.firstChild.style.transform = Math.sin(a) > 0 ? '' : 'scaleX(-1)';
          if (!k && t > puffAt) { puffAt = t + 420; puff('💨', x, y - 90); note(95, 0, 0.09, 'sawtooth', 0.04); }
        });
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    if (!stage.isConnected) return;
    rails.remove(); cars.forEach((c) => c.remove()); ALL.forEach((w) => puffs(['💗'], people[w])); things.vlacek.classList.remove('eaten'); busy = false; home();
  }

  // ---- Malířský stojan: obrázek na něm zůstane ----
  const hang = () => { things.stojan.querySelector('.canvas')?.remove(); if (S().painting) things.stojan.append(h('img.canvas', { src: S().painting, alt: '' })); };
  if (things.stojan) { hang(); things.stojan.onTap = () => { if (!busy) painting(); return true; }; }
  function painting() {
    if (screen.querySelector('.painting')) return;
    endDance(); stop(); hush();
    const W = 620, H = 470; const cv = h('canvas', { width: W, height: H }); const c = cv.getContext('2d');
    const blank = () => { c.fillStyle = '#fffdf8'; c.fillRect(0, 0, W, H); }; blank();
    if (S().painting) { const old = new Image(); old.onload = () => { if (!touched) c.drawImage(old, 0, 0, W, H); }; old.src = S().painting; }
    let color = '#ff5f8f'; let wide = 14; let last = null; let touched = false;
    const spot = (e) => { const q = cv.getBoundingClientRect(); return [((e.clientX - q.left) / q.width) * W, ((e.clientY - q.top) / q.height) * H]; };
    const stroke = (p) => { c.strokeStyle = color; c.lineWidth = wide; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...(last || p)); c.lineTo(...p); c.stroke(); last = p; };
    let finger = null; // jen jeden prst najednou, dlaň nekreslí
    cv.addEventListener('pointerdown', (e) => { e.preventDefault(); if (finger !== null) return; finger = e.pointerId; cv.setPointerCapture(finger); touched = true; last = null; stroke(spot(e)); });
    cv.addEventListener('pointermove', (e) => { if (e.pointerId === finger) for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) stroke(spot(q)); });
    for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, (e) => { if (e.pointerId === finger) finger = last = null; });
    const inks = ['#ff5f8f', '#f0463c', '#ff9a3d', '#ffd23a', '#58b85c', '#4aa3f0', '#8a5fd8', '#8a5732', '#2a2233', '#fffdf8'].map((k) => { const b = h('button.ink' + (k === color ? '.on' : ''), { style: `background:${k}`, 'aria-label': k === '#fffdf8' ? 'Guma' : 'Barva', onclick: () => { color = k; inks.forEach((x) => x.classList.toggle('on', x === b)); sfx.tap(); } }, k === '#fffdf8' ? '🧽' : ''); return b; });
    const sizes = [7, 14, 34].map((n) => { const b = h('button.ink.brush' + (n === wide ? '.on' : ''), { 'aria-label': `Štětec ${n}`, onclick: () => { wide = n; sizes.forEach((x) => x.classList.toggle('on', x === b)); sfx.tap(); } }, h('i', { style: `width:${n}px;height:${n}px` })); return b; });
    const close = (keep) => { if (keep && touched) { S().painting = cv.toDataURL('image/jpeg', 0.82); save(); hang(); cheer(things.stojan); ALL.forEach((w) => { if (!where[w]) cheer(people[w]); }); sfx.win(); } else sfx.tap(); panel.remove(); };
    const panel = h('div.painting', h('div.easel', cv, h('div.inks', ...inks), h('div.inks', ...sizes, h('div.spacer'), h('button.btn', { onclick: () => { touched = true; blank(); sfx.pop(); } }, '🧹 Čistý papír'), h('button.btn.green', { onclick: () => close(true) }, '✔️ Pověsit'))));
    screen.append(panel); speak('Namaluj, co chceš!', 'posypka');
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
        e.preventDefault(); key('klavir', k);
        b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
        const w = ALL[turn++ % 3]; if (!where[w]) cheer(people[w]);
        const [x, y] = at(things.klavir); puff('🎵', x, y);
        if (pos >= 0 && plan[pos] === i) { pos++; if (pos >= plan.length) { pos = -1; confetti(['🎵', '⭐', '💗']); setTimeout(() => sfx.win(), 500); } mark(); }
      });
      return b;
    });
    const mark = () => { keys.forEach((b, i) => b.classList.toggle('next', pos >= 0 && plan[pos] === i)); setRich(guide, pos >= 0 ? '⏹ Hrát volně' : '🎼 Ovčáci čtveráci'); };
    const guide = h('button.btn', { onclick: () => { pos = pos >= 0 ? -1 : 0; mark(); if (pos === 0) speak('Ťukej na klávesu, která poskakuje.', 'posypka'); } });
    const panel = h('div.piano', h('div.piano-top', guide, h('div.spacer'), h('button.btn.green', { onclick: () => { sfx.tap(); panel.remove(); } }, '✔️ Hotovo')), h('div.pkeys', ...keys));
    mark(); screen.append(panel);
  }

  // ---- Srub: oheň, kakao, stromeček a sníh ----
  let crackle = 0;
  function fire(on) {
    glowing.krb = on; clearInterval(crackle); things.krb.querySelector('.flame')?.remove(); stage.classList.toggle('firelit', on);
    if (!on) return;
    const f = pic('part', 'ohen'); f.classList.add('flame'); things.krb.append(f);
    crackle = setInterval(() => { if (!stage.isConnected) { clearInterval(crackle); return; } if (Math.random() < 0.6) note(900 + Math.random() * 1400, 0, 0.025, 'square', 0.02); }, 170);
  }
  if (things.krb) {
    things.krb.classList.add('spot', 'krb');
    things.krb.onTap = () => {
      if (busy) return true;
      endDance(); fire(!glowing.krb); if (!glowing.krb) { home(); return true; }
      stop(); hush(); gather({ posypka: [300, 606], holka: [640, 612], kumula: [390, 624] }); // ať je vidět oheň
      ALL.forEach((w, k) => setTimeout(() => { if (stage.isConnected) puffs(['💗'], people[w]); }, 700 + k * 250));
      speak('Vrrr, to je teplíčko! Pojďte se ohřát.', 'kumula'); return true;
    };
    if (glowing.krb) fire(true);
  }
  for (const [id, yum] of [['kakao', 'Mňam, kakao s bonbonky! To hřeje v bříšku.'], ['limonada', 'Mňam, limonáda! Ta šimrá v nose.']]) if (things[id]) things[id].onTap = () => { if (!busy) drink(id, yum); return true; };
  async function drink(id, yum) {
    busy = true; endDance(); stop(); hush(); things[id].classList.add('eaten');
    const spot = { posypka: [330, 600], holka: [500, 600], kumula: [670, 600] }; gather(spot);
    const cups = ALL.map((w) => { const c = h('div.cup', pic('item', id)); c.style.left = `${(spot[w][0] + shift) / 10}%`; stage.append(c); return c; });
    await wait(700);
    for (let r = 0; r < 3; r++) for (const [k, w] of ALL.entries()) {
      if (!stage.isConnected) return;
      cups[k].classList.remove('sip'); void cups[k].offsetWidth; cups[k].classList.add('sip'); note(320 + k * 60, 0, 0.12, 'sawtooth', 0.03); note(420 + k * 60, 0.1, 0.1, 'sawtooth', 0.03);
      if (r === 2) puffs(['💗'], people[w]);
      await wait(330);
    }
    await speak(yum, 'posypka');
    if (!stage.isConnected) return;
    cups.forEach((c) => c.remove()); things[id].classList.remove('eaten'); busy = false; home();
  }
  const tree = (on) => { glowing.stromecek = on; things.stromecek.classList.toggle('lit', on); stage.classList.toggle('xmas', on); };
  if (things.stromecek) {
    things.stromecek.append(h('div.bulbs', ...[[88, 52], [114, 68], [80, 78], [125, 96], [72, 114], [134, 125], [91, 120], [58, 150], [115, 137], [145, 152]].map(([x, y], k) => { const i = h('i'); i.style.cssText = `left:${x / 2}%;top:${y / 2}%;--c:${['#ff5f6f', '#ffe066', '#6cc7ff', '#8ff08a', '#ff8fe0'][k % 5]};animation-delay:${(k % 5) * 0.24}s`; return i; })));
    things.stromecek.classList.add('spot');
    things.stromecek.onTap = () => {
      if (busy) return true;
      endDance(); tree(!glowing.stromecek); hush(); stop(); if (!glowing.stromecek) { home(); return true; }
      gather({ posypka: [270, 606], holka: [545, 618], kumula: [405, 624] });
      play(SILENT, { beat: 430, vol: 0.09, type: 'sine', bass: false, stage }).then((done) => { if (done) home(); }); return true;
    };
    if (glowing.stromecek) tree(true);
  }
  function snow() {
    if (stage.querySelector('.snowfall')) return;
    const box = h('div.snowfall', ...Array.from({ length: 36 }, (_, k) => { const i = h('i'); i.style.cssText = `left:${(k * 61.8) % 100}%;width:${8 + (k % 4) * 4}px;height:${8 + (k % 4) * 4}px;animation-delay:${(k * 0.37) % 4}s;animation-duration:${3.5 + (k % 5) * 0.6}s`; return i; }));
    stage.append(box); setTimeout(() => box.remove(), 10000);
  }
  if (things.snezitko) things.snezitko.onTap = () => { snow(); [1319, 1047, 1175, 784].forEach((f, k) => note(f, k * 0.16, 0.5, 'sine', 0.08)); };
  if (things.sova) things.sova.onTap = () => { [0, 0.45, 0.62, 0.8].forEach((t, k) => note(k ? 370 : 392, t, k === 3 ? 0.5 : 0.22, 'sine', 0.16)); puffs(['🎵'], things.sova); };
  if (things.svicka) things.svicka.onTap = () => { light.lamp = !light.lamp; lights(); };
  if (things.darek) things.darek.onTap = () => { puffs([['🧸', '⭐', '🍬'], ['🚂', '🎈', '💗'], ['🪀', '🍭', '⭐'], ['🦄', '💗', '🎀']][Math.floor(Math.random() * 4)], things.darek, 180); sfx.ok(); };

  // ---- Karavan: jízda, dalekohled, drak a žabka ----
  let engine = 0;
  function drive(on) {
    if (stage.classList.contains('driving') === on) return;
    stage.classList.toggle('driving', on); clearInterval(engine); engine = 0;
    if (on) engine = setInterval(() => { if (!stage.isConnected) { clearInterval(engine); return; } note(70 + Math.random() * 8, 0, 0.12, 'sawtooth', 0.025); }, 130);
  }
  // Bibi si sedne za volant a jede se; kamarádi koukají z okna. Druhé ťuknutí zastaví.
  function setOff() {
    if (engine) return; endDance(); hush();
    const at0 = { posypka: [470, 606], kumula: [570, 614] };
    for (const w of ['posypka', 'kumula']) if (!where[w]) { people[w].classList.add('walking'); people[w].moveTo(...at0[w]); }
    note(330, 0, 0.18, 'square', 0.07); note(330, 0.26, 0.3, 'square', 0.07);
    drive(true);
    speak('Vrrr, držte se, jedeme!', 'kumula').then(async (said) => { for (let k = 0; said && engine && k < 3; k++) if (!(await play(TRIP, { beat: 260, voice: 'radio', stage }))) return; });
  }
  if (things.volant) things.volant.onTap = () => {
    if (busy) return true;
    if (engine) { stop(); hush(); leave('holka'); sfx.ok(); home(); return true; }
    endDance(); stop(); sit('holka', 'volant'); return true;
  };
  if (things.dalekohled) things.dalekohled.onTap = () => { if (!busy) stargaze(); return true; };
  // Setmí se a všichni koukají dalekohledem na padající hvězdy. Kdo hvězdu chytí prstem, tomu zacinká.
  async function stargaze() {
    busy = true; endDance(); stop(); hush(); drive(false);
    gather({ posypka: [350, 628], holka: [500, 634], kumula: [650, 628] }); ALL.forEach((w) => { people[w].style.zIndex = 850; });
    const stars = Array.from({ length: 46 }, (_, k) => { const i = h('i'); i.style.cssText = `left:${(k * 61.8 + 7) % 100}%;top:${(k * k * 5.3 + k * 23 + 6) % 78}%;width:${3 + (k % 4) * 2}px;height:${3 + (k % 4) * 2}px;animation-delay:${(k % 9) * 0.3}s`; return i; });
    const sky = h('div.night-sky', h('div.moon'), ...stars); const view = h('div.stargaze', sky); stage.append(view);
    [784, 659, 523, 392].forEach((f, k) => note(f, k * 0.2, 0.5, 'sine', 0.07));
    let end = false; let caught = 0; view.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (e.target === view) end = true; });
    const fall = (k) => {
      const m = h('button.meteor', { 'aria-label': 'Padající hvězda' }, h('span', '⭐')); m.style.cssText = `left:${4 + (k * 37) % 52}%;top:${2 + (k * 23) % 26}%`;
      m.addEventListener('pointerdown', (e) => {
        e.stopPropagation(); if (m.classList.contains('caught')) return;
        m.classList.add('caught'); [0, 4, 7, 12].forEach((n, q) => note(N(12 + n + (caught % 3) * 2), q * 0.07, 0.3, 'sine', 0.1)); caught++;
        const [x, y] = at(m.firstChild); ['✨', '💗', '✨'].forEach((t) => puff(t, x, y)); cheer(people[ALL[caught % 3]]); setTimeout(() => m.remove(), 450);
      });
      m.addEventListener('animationend', (e) => { if (e.target === m) m.remove(); }); sky.append(m); note(1568, 0, 0.4, 'sine', 0.025); note(1175, 0.15, 0.5, 'sine', 0.025);
    };
    speak('Mňau, padají hvězdy! Chyť si nějakou a něco si přej.', 'posypka');
    await wait(1200);
    for (let k = 0; k < 14 && !end; k++) { if (!stage.isConnected) return; fall(k); await wait(1250); }
    if (!end) await wait(1500);
    if (!stage.isConnected) return;
    if (caught) sfx.win(); view.classList.add('dawn'); await wait(600); view.remove(); busy = false; home();
  }
  // Drak vyletí oknem ven, proletí kolem obou oken a vrátí se na stěnu. Venku je za stěnou (.outside), takže je vidět jen v oknech.
  if (things.drak) things.drak.onTap = () => {
    const kite = things.drak; if (kite.classList.contains('camp-busy')) return true;
    kite.classList.add('camp-busy'); kite.style.zIndex = 830;
    const x0 = parseFloat(kite.style.left) * 10; const y0 = parseFloat(kite.style.top) * 6.4; const u = stage.clientWidth / 1000;
    const inside = [{ translate: '0 0', scale: 1, rotate: '0deg' }, { translate: `${(700 - x0) * u}px ${(330 - y0) * u}px`, scale: 1.15, rotate: '-16deg', offset: 0.45 }, { translate: `${(540 - x0) * u}px ${(262 - y0) * u}px`, scale: 0.62, rotate: '10deg' }];
    const windy = (k = 0) => { [523, 659, 784, 1047, 784, 659, 784, 1047].forEach((f, i) => note(f, k + i * 0.3, 0.4, 'sine', 0.05)); };
    windy(); ALL.forEach((w, k) => setTimeout(() => { if (!where[w] && stage.isConnected) cheer(people[w]); }, 300 + k * 700));
    (async () => {
      await kite.animate(inside, { duration: 1500, easing: 'ease-in-out', fill: 'forwards' }).finished; if (!stage.isConnected) return;
      kite.style.visibility = 'hidden';
      const flyer = h('div.kite-out', pic('item', 'drak')); stage.querySelector('.outside').append(flyer); windy(0.4);
      // body letu v jednotkách pokoje: velké okno, okno řidiče, zpátky a naposledy kolem
      const way = [[540, 269, 10, 0.72], [600, 246, 24, 0.7], [560, 233, -10, 0.66], [470, 240, -26, 0.64], [440, 263, 14, 0.68], [500, 273, 22, 0.7], [590, 250, 6, 0.66], [520, 236, -18, 0.62], [400, 246, -24, 0.6], [260, 238, -10, 0.6], [110, 233, 12, 0.66], [40, 253, -20, 0.7], [70, 228, 16, 0.62], [250, 233, 14, 0.6], [410, 256, 20, 0.64], [500, 238, -14, 0.68], [540, 269, 10, 0.72]];
      await flyer.animate(way.map(([x, y, r, k]) => ({ transform: `translate(${x * u}px, ${y * u}px) translate(-50%, -100%) rotate(${r}deg) scale(${k})`, easing: 'ease-in-out' })), { duration: 9500, fill: 'both' }).finished;
      flyer.remove(); if (!stage.isConnected) return;
      kite.style.visibility = ''; await kite.animate([...inside].reverse().map((q, i) => ({ ...q, offset: [0, 0.55, 1][i] })), { duration: 1300, easing: 'ease-in-out' }).finished;
      kite.getAnimations().forEach((q) => q.cancel()); kite.style.zIndex = ''; kite.classList.remove('camp-busy'); sfx.ok();
    })();
    return true;
  };
  if (things.zabka) things.zabka.onTap = () => { for (const t of [0, 0.34]) for (let k = 0; k < 5; k++) note(170 + k * 14, t + k * 0.035, 0.05, 'sawtooth', 0.09); };
  if (things.tulipany) things.tulipany.onTap = () => { puffs(['🦋', '🐝', '🦋', '🌸'], things.tulipany, 220); sfx.pop(); };
  if (things.lampion) things.lampion.onTap = () => { light.lamp = !light.lamp; lights(); things.lampion.classList.toggle('lit', light.lamp); };
  if (things.lampion && light.lamp) things.lampion.classList.add('lit');

  // ---- Tábořiště: oheň, opékání, udice a světýlka ----
  function splash() { for (let k = 0; k < 5; k++) note(420 + Math.random() * 380, k * 0.05, 0.09, 'sine', 0.06); }
  let logs = 0;
  function campfire(on) {
    glowing.ohnik = on; clearInterval(logs); things.ohnik.querySelector('.flame')?.remove(); stage.classList.toggle('camp-lit', on);
    if (!on) return;
    const f = pic('part', 'ohen'); f.classList.add('flame', 'camp-flame'); things.ohnik.append(f);
    logs = setInterval(() => { if (!stage.isConnected) { clearInterval(logs); return; } if (Math.random() < 0.5) note(700 + Math.random() * 1300, 0, 0.025, 'square', 0.02); }, 190);
  }
  const AROUND = { posypka: [400, 618], holka: [310, 612], kumula: [640, 620] };
  if (things.ohnik) {
    things.ohnik.classList.add('spot');
    things.ohnik.onTap = () => {
      if (busy) return true;
      endDance(); campfire(!glowing.ohnik); if (!glowing.ohnik) { home(); return true; }
      stop(); hush(); gather(AROUND); ALL.forEach((w, k) => setTimeout(() => { if (stage.isConnected) puffs(['💗'], people[w]); }, 700 + k * 250));
      speak('Vrrr, oheň praská! Pojďte blíž.', 'kumula'); return true;
    };
    if (glowing.ohnik) campfire(true);
  }
  if (things.burty) things.burty.onTap = () => { if (!busy) roast(); return true; };
  // Každý drží buřt na klacku nad ohněm. Pomalu se opečou a pak se snědí.
  async function roast() {
    busy = true; endDance(); stop(); hush(); things.burty.classList.add('eaten'); gather(AROUND);
    if (things.ohnik) campfire(true);
    things.ohnik?.goHome(); const fx = things.ohnik ? at(things.ohnik)[0] : 520;
    const sticks = ALL.map((w, k) => {
      const [x, y] = AROUND[w]; const left = x < fx; const s = h('div.camp-stick.camp-busy' + (left ? '' : '.camp-flip'), h('i'), pic('item', 'burt'));
      const from = left ? x + 34 : x - 34; const len = Math.max(60, Math.abs(fx - from) - 26 + (k - 1) * 8);
      s.style.cssText = `left:${from / 10}%;top:${(y - 62 - k * 9) / 6.4}%;width:${len / 10}%`; stage.append(s); return s;
    });
    speak('Opékáme buřty! Pomalu otáčet.', 'posypka');
    for (let k = 0; k < 9; k++) { await wait(480); if (!stage.isConnected) return; note(2200 + Math.random() * 900, 0, 0.12, 'sawtooth', 0.012); if (k % 3 === 1) puff('💨', fx + (k - 4) * 8, 470); sticks.forEach((s) => s.style.setProperty('--done', (k + 1) / 9)); }
    for (const [k, w] of ALL.entries()) { if (!stage.isConnected) return; sticks[k].remove(); cheer(people[w]); note(180 + k * 30, 0, 0.07, 'square', 0.05); note(140, 0.09, 0.07, 'square', 0.05); puffs(['💗'], people[w]); await wait(420); }
    sfx.win(); await speak('Mňam mňam, to je dobrota!', 'posypka');
    if (!stage.isConnected) return;
    things.burty.classList.remove('eaten'); busy = false; home();
  }
  if (things.udice) things.udice.onTap = () => { if (!busy) fishing(); return true; };
  // Splávek poskočí a dítě rychle ťukne. Kdo to nestihne, počká na další rybu.
  async function fishing() {
    busy = true; endDance(); stop(); hush(); if (spots.lodka) inside('lodka').forEach((w) => leave(w)); things.lodka?.classList.add('eaten'); // ať je splávek vidět
    gather({ posypka: [300, 616], holka: [620, 610], kumula: [410, 620] });
    const CATCH = ['🐟', '🐠', '👢', '🦀', '🐟', '🐡']; let got = 0; let end = false; let bite = null;
    const bob = h('button.camp-bob', { 'aria-label': 'Splávek' }, pic('item', 'splavek')); const row = h('div.camp-row');
    const water = h('div.camp-water.camp-busy', bob, row); stage.append(water);
    water.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (bite) bite(true); else if (!e.target.closest('.camp-bob') && ((e.clientY - stage.getBoundingClientRect().top) / stage.clientHeight) > 0.72) end = true; });
    await speak('Až splávek poskočí, rychle ťukni!', 'posypka');
    for (let k = 0; k < 9 && got < 5 && !end; k++) {
      await wait(1100 + Math.random() * 1500); if (!stage.isConnected) return; if (end) break;
      bob.classList.add('camp-dip'); splash();
      const hit = await new Promise((res) => { bite = res; setTimeout(() => res(false), 2200); }); bite = null; bob.classList.remove('camp-dip');
      if (!stage.isConnected) return;
      if (!hit) continue;
      const c = CATCH[got % CATCH.length]; got++; [0, 4, 7].forEach((n, q) => note(N(n + got * 2), q * 0.08, 0.25, 'triangle', 0.12)); puff(c, 500, 330); splash(); row.append(h('span.pop.emoji', c)); cheer(people[ALL[got % 3]]);
    }
    if (got) { confetti(['🐟', '💧', '⭐']); sfx.win(); await speak('To je ale úlovek!', 'posypka'); }
    if (!stage.isConnected) return;
    water.remove(); things.lodka?.classList.remove('eaten'); busy = false; home();
  }
  if (things.svetylka) {
    things.svetylka.append(h('div.bulbs', ...[[16, 118], [42, 133], [71, 143], [100, 145], [131, 143], [159, 133], [185, 118]].map(([x, y], k) => { const i = h('i'); i.style.cssText = `left:${x / 2}%;top:${y / 2}%;--c:${['#ffe066', '#ff7eb6', '#7ec8ff', '#ffb35a', '#b6f09c', '#ff7eb6', '#ffe066'][k]};animation-delay:${k * 0.24}s`; return i; })));
    const show = () => things.svetylka.classList.toggle('lit', light.lamp); things.svetylka.onTap = () => { light.lamp = !light.lamp; lights(); show(); }; show();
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
