// Zahrada: vlastní záhon, o který se Bibi stará, a kůlna Zahradní akademie. Bez bodů a bez limitu.
// Rostlina povyroste po každém zalití. Nikdy neuschne a nikdo nevyčítá, že na ni Bibi zapomněla. Další věci otevírají lekce (opens v js/data/garden.js).
import { h, show, cheer } from './ui.js';
import { S, save, personalize } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { puppet, doll } from './puppet.js';
import { academyScreen } from './academy.js';
import { workDone } from './plan.js';
import { STEPS } from './data/garden.js';
import { KINDS, FLOWERS, plantPic, flowerArt, gardenPic, scarecrow, SCARE, HERBS, herbPic, bit } from './garden-art.js';
import { carrier } from './musickit.js';
import { breather } from './gardenkit.js';

const POSE = { postoj: 'snek', maluje: 'snek-zaleva', napad: 'snek-napad', premysli: 'snek-premysli', odpociva: 'snek-spi' };
const WET = 15000; // jak dlouho je hlína po zalití mokrá, než jde zalít znovu
export function garden() { const s = S(); return (s.garden ||= { seen: {}, prog: {}, done: {}, facts: {}, beds: [], glass: [], shown: {} }); }
// Jedna dokončená část lekce splní kartičku Zahrada v Mém plánu, i když je lekce opakovaná.
function planned(id, screen) { if (!workDone('garden', 'garden')) return; const note = h('div.newfriend.pop.gd-planned', h('span', 'Kartička Zahrada je hotová')); screen.append(note); setTimeout(() => note.remove(), 4500); }
export const GARDEN = {
  passed: planned,
  steps: STEPS, me: garden, finished: (id) => { const g = garden(); g.done[id] = 1; g.prog[id] = 1; save(); }, name: 'Šnek zahradník', who: 'snek', pose: (p) => POSE[p] || p, icon: gardenPic, open: (paper) => nav.gardenAcademy(paper), lesson: (id) => nav.gardenLesson(id),
  title: '🎓 Zahradní akademie', back: ['Zpět na zahradu', () => nav.garden()], pause: true, cls: '.gd-hall',
  hello: 'Vítej v Zahradní akademii! Budeme zkoumat rostliny, naše tělo i to, jak se cítíme. Začneme tím, co je živé.', soon: 'Tuhle lekci teprve chystám.',
  diploma: { id: 'zahrada', title: 'Diplom ze Zahradní akademie', text: 'umí se starat o rostliny, zná svoje tělo a ví, co pomáhá, když je někomu smutno.', sign: 'Šnek zahradník', pose: 'napad', img: 'img/snek/zaleva.webp', say: 'Prošla jsi celou Zahradní akademii. Tenhle diplom je tvůj. Zahrada už na tebe čeká celá.' },
};
export const gardenAcademy = (paper) => academyScreen(GARDEN, paper);

const TALK = [
  ['postoj', 'Já jsem pomalý. A rostliny taky. Spolu máme dost času.'],
  ['premysli', 'Která rostlina už povyrostla? Podívej se na záhon.'],
  ['odpociva', 'Někdy je nejlepší jen chvíli sedět a dívat se.'],
];
// Co kde stojí: [střed x, spodek y, šířka] v procentech zahrady, na šířku (1600 × 1110) a na výšku (1000 × 1400)
const AT = {
  school: [[11, 59, 19], [17, 56, 30]], glass: [[31.5, 56, 23], [50, 50, 31]], bug: [[47, 54.5, 8], [70, 49, 10.5]], scare: [[57, 58, 10], [10, 71, 15]], swing: [[70, 58, 14], [87, 72, 21]], oak: [[89, 63, 23], [86, 55, 27]],
  bed: [[50, 86, 57], [50, 84, 92]], can: [[86, 78, 8.5], [50, 60, 13]], herb0: [[78, 98, 7], [68, 98.5, 10]], herb1: [[86, 98, 7], [80, 98.5, 10]], herb2: [[94, 98, 7], [92, 98.5, 10]],
};
const place = (k, sel, attrs, ...kids) => { const [a, b] = AT[k]; return h(`${sel}.gd-at`, { ...attrs, style: `--x:${a[0]}%;--y:${100 - a[1]}%;--w:${a[2]}%;--tx:${b[0]}%;--ty:${100 - b[1]}%;--tw:${b[2]}%` }, ...kids); };
const art = (src) => h('img', { src, alt: '', draggable: 'false' });
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function gardenScreen() {
  stop(); const me = garden(); const has = (what) => STEPS.some((t) => t.opens === what && me.done[t.id]); const stepOf = (what) => STEPS.find((t) => t.opens === what).name;
  const guide = puppet('snek', 'Šnek zahradník'); const text = h('span'); let last = ''; let turn = 0;
  async function say(pose, t) { last = t; text.textContent = personalize(t); guide.pose(POSE[pose]); guide.react(); guide.talk(true); await speak(t, 'snek'); if (last === t) guide.talk(false); }
  function note(pose, t) { stop(); last = t; text.textContent = personalize(t); guide.pose(POSE[pose]); guide.talk(false); } // jen napíše
  const told = new Set(); const once = (pose, t) => { if (told.has(t)) return note(pose, t); told.add(t); say(pose, t); }; // stejnou radu nahlas jen jednou
  const leave = (go) => () => { stop(); sfx.tap(); go(); }; const locked = (what, name) => { sfx.pop(); once('premysli', `${name} ti otevře lekce ${stepOf(what)}.`); };
  const lock = (what) => (has(what) ? null : h('i.gd-lock', '🔒'));

  // ---- Rostliny: záhon má pět míst, skleník tři. { k: druh, s: stupeň 0 až 4, at: kdy byla zalitá, tag: popisek } ----
  const seeds = () => ['sedmikraska', ...(has('seminka') ? ['fazole', 'slunecnice'] : []), ...(has('sklenik') ? ['rajce', 'jahoda', 'tulipan'] : [])];
  const isWet = (q) => q?.at && Date.now() - q.at < WET; const spots = [];
  function spot(list, i) {
    const el = h('button.gd-plot', { 'data-spot': i }); spots.push(el); el.list = list; el.i = i;
    el.paint = () => { const q = list[i]; el.classList.toggle('wet', !!isWet(q)); el.setAttribute('aria-label', q ? KINDS[q.k][0] : 'Volné místo'); el.replaceChildren(...(q ? [art(plantPic(q.k, q.s)), q.tag ? h('span.gd-tag', { html: tagSvg(q.tag) }) : null, q.s === 4 && !isWet(q) ? h('i.gd-spark', '✨') : null] : [h('i.gd-plus', '➕')]).filter(Boolean)); };
    el.addEventListener('click', (e) => { if (can.classList.contains('held')) return; e.stopPropagation(); sfx.tap(); list[i] ? care(el) : plant(el); }); el.paint(); return el;
  }
  let menu = null; const shut = () => { menu?.remove(); menu = null; };
  function open(el, ...kids) { shut(); menu = h('div.gd-menu', ...kids); const a = el.getBoundingClientRect(); const b = land.getBoundingClientRect(); menu.style.setProperty('--mx', `${Math.max(20, Math.min(80, ((a.left + a.width / 2 - b.left) / b.width) * 100))}%`); menu.style.top = `${Math.max(16, ((a.top - b.top) / b.height) * 100 - 2)}%`; land.append(menu); const m = menu.getBoundingClientRect(); const push = Math.max(8 - m.left, 0) || Math.min(innerWidth - 8 - m.right, 0); if (push) menu.style.marginLeft = `${push}px`; }
  function plant(el) {
    if (!has('zahon')) return locked('zahon', 'Záhon');
    open(el, ...seeds().map((k) => h('button.gd-seed', { 'aria-label': KINDS[k][0], onclick: (e) => { e.stopPropagation(); shut(); el.list[el.i] = { k, s: 0 }; save(); el.paint(); cheer(el, false); sfx.pop(); once('maluje', `Zasadila jsi ${KINDS[k][1]}. Teď ji zalij konví.`.replace('ji zalij', { rajce: 'ho zalij', tulipan: 'ho zalij' }[k] || 'ji zalij')); } }, art(plantPic(k, 4)), h('b', KINDS[k][0]))));
  }
  function care(el) {
    const q = el.list[el.i]; const act = (icon, label, run) => h('button.btn.gd-act', { onclick: (e) => { e.stopPropagation(); shut(); run(); } }, `${icon} ${label}`);
    const acts = [act('💧', 'Zalít', () => water(el)), has('popisky') ? act('✏️', 'Popisek', () => writeTag(el)) : null, q.s === 4 ? act('✂️', FLOWERS.includes(q.k) ? 'Utrhnout' : 'Sklidit', () => pickUp(el)) : null, act('🗑️', 'Uvolnit místo', () => { el.list[el.i] = null; save(); el.paint(); })].filter(Boolean); open(el, ...acts);
  }
  function water(el) {
    const q = el.list[el.i]; if (!q) return void once('premysli', 'Tady ještě nic neroste. Nejdřív vyber semínko.'); if (isWet(q)) return void once('postoj', 'Hlína je ještě mokrá. Rostlina teď pije, chvilku počkej.');
    q.at = Date.now(); drops(el); sfx.pop(); el.paint(); const grew = q.s < 4; if (grew) q.s++; save(); guide.pose(POSE.maluje);
    setTimeout(() => { if (!el.isConnected || el.list[el.i] !== q) return; el.paint(); cheer(el, false); if (grew && q.s === 4) say('napad', FLOWERS.includes(q.k) ? `${KINDS[q.k][0]} vykvetla!`.replace('Tulipán vykvetla', 'Tulipán vykvetl') : `${KINDS[q.k][0]} má první plody!`); else if (!grew) note('postoj', 'Tahle rostlina už je dorostlá. Voda jí ale chutná pořád.'); else if (q.s === 1) once('postoj', 'Podívej, vyklíčilo! Až hlína oschne, zalij rostlinu znovu.'); }, calm() ? 100 : 1300);
    setTimeout(() => { if (el.isConnected) el.paint(); }, WET + 100);
  }
  function drops(el) { if (calm()) return; for (let i = 0; i < 9; i++) { const d = h('i.gd-drop'); d.style.left = `${20 + ((i * 37) % 60)}%`; d.style.animationDelay = `${i * 0.09}s`; el.append(d); setTimeout(() => d.remove(), 1700); } }
  function pickUp(el) { const q = el.list[el.i]; if (FLOWERS.includes(q.k)) { me.vase ||= {}; me.vase[q.k] = (me.vase[q.k] || 0) + 1; } el.list[el.i] = null; save(); el.paint(); sfx.ok(); say('napad', !FLOWERS.includes(q.k) ? { fazole: 'Lusky jsou sklizené. Uvnitř jsou nová semínka!', rajce: 'Rajčata jsou zralá. Mají v sobě spoustu semínek.', jahoda: 'Jahody jsou sladké. Semínka mají na sobě, ne uvnitř.' }[q.k] : has('kytice') ? 'Květina je tvoje. Můžeš z ní udělat kytici pro kamaráda.' : 'Květina je tvoje. Schovám ti ji.'); }

  // ---- Popisek, který Bibi napíše sama. Ukládají se jen čáry. ----
  const tagSvg = (lines) => `<svg viewBox="0 0 300 120" fill="none" stroke="#3b2a5a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">${lines.map((l) => `<path d="M${l.map(([x, y]) => `${x} ${y}`).join('L')}${l.length < 2 ? 'l.1 0' : ''}"/>`).join('')}</svg>`;
  function writeTag(el) {
    const q = el.list[el.i]; let lines = (q.tag || []).map((l) => [...l]); const pad = h('div.gd-pad'); const paint = () => { pad.innerHTML = tagSvg(lines); }; paint(); let id = null;
    const pt = (e) => { const r = pad.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * 300), Math.round(((e.clientY - r.top) / r.height) * 120)]; };
    pad.addEventListener('pointerdown', (e) => { if (id !== null || lines.length > 40) return; e.preventDefault(); id = e.pointerId; try { pad.setPointerCapture(id); } catch (err) { /* už je pryč */ } lines.push([pt(e)]); paint(); });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; const l = lines.at(-1); const p = pt(e); const a = l.at(-1); if (Math.hypot(p[0] - a[0], p[1] - a[1]) > 3 && l.length < 200) { l.push(p); paint(); } }); for (const t of ['pointerup', 'pointercancel']) pad.addEventListener(t, (e) => { if (e.pointerId === id) id = null; });
    const sheet = panel('Popisek', h('div.gd-tagbox', h('div.gd-model', art(plantPic(q.k, Math.max(2, q.s))), h('b', KINDS[q.k][0])), pad), h('div.gd-row', h('button.btn', { onclick: () => { sfx.tap(); lines = []; paint(); } }, '🧽 Smazat'), h('button.btn.green', { onclick: () => { sfx.ok(); q.tag = lines.length ? lines : null; save(); el.paint(); sheet.close(); } }, 'Zapíchnout do hlíny')));
    note('maluje', 'Napiš, co tu roste.');
  }
  function panel(title, ...kids) { shut(); screen.querySelector('.gd-panel')?.remove(); const p = h('div.gd-panel', h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); stop(); p.close(); } }, '⬅️'), h('h2', title)), h('div.gd-body', ...kids)); p.close = () => { p.remove(); p.after?.(); }; screen.append(p); return p; }

  // ---- Věci, které otevřou další lekce ----
  const school = place('school', 'button.gal-academy.gd-school', { 'aria-label': 'Zahradní akademie', onclick: leave(() => nav.gardenAcademy()) }, art('img/zahrada/akademie.webp'), h('b', 'Zahradní akademie'));
  const beds = h('div.gd-plots', ...[0, 1, 2, 3, 4].map((i) => spot(me.beds, i))); const bed = place('bed', `div.gd-bed${has('zahon') ? '' : '.later'}`, {}, art('img/zahrada/zahon.webp'), beds, has('zahon') ? null : h('i.gd-lock', '🔒'));
  const glass = place('glass', `div.gd-glass${has('sklenik') ? '' : '.later'}`, { onclick: () => { if (!has('sklenik')) locked('sklenik', 'Skleník'); } }, art('img/zahrada/sklenik.webp'), has('sklenik') ? h('div.gd-plots', ...[0, 1, 2].map((i) => spot(me.glass, i))) : lock('sklenik'));
  glass.querySelectorAll('.gd-plot').forEach((el, i) => { el.dataset.spot = i + 5; });
  const bug = place('bug', `button.gd-bug${has('hmyz') ? '' : '.later'}`, { 'aria-label': 'Hmyzí domeček', onclick: () => { if (!has('hmyz')) return locked('hmyz', 'Hmyzí domeček'); sfx.pop(); land.querySelectorAll('.gd-fly').forEach((f) => { f.classList.remove('loop'); void f.offsetWidth; f.classList.add('loop'); }); once('postoj', 'V domečku bydlí včelky samotářky a berušky. Pomáhají nám na záhonu.'); } }, art('img/zahrada/hmyz.webp'), lock('hmyz'));
  const scare = place('scare', `button.gd-scare${has('strasak') ? '' : '.later'}`, { 'aria-label': 'Strašák', onclick: () => (has('strasak') ? dress() : locked('strasak', 'Strašáka')) }, h('span.gd-svg', { html: scarecrow(me.scare) }), lock('strasak'));
  function dress() { sfx.tap(); me.scare ||= { hat: 0, face: 0, coat: 0, arms: 0 }; const big = h('div.gd-big', { html: scarecrow(me.scare) }); big.addEventListener('click', (e) => { const k = e.target.closest('[data-part]')?.dataset.part; if (!k) return; sfx.pop(); me.scare[k] = (me.scare[k] + 1) % SCARE[k]; save(); big.innerHTML = scarecrow(me.scare); }); const p = panel('Můj strašák', big, h('div.gd-row', ...[['hat', 'Klobouk'], ['face', 'Hlava'], ['arms', 'Ruce'], ['coat', 'Kabát']].map(([k, n]) => h('button.btn', { onclick: () => big.querySelector(`[data-part=${k}] path`).dispatchEvent(new MouseEvent('click', { bubbles: true })) }, n)))); p.after = () => { scare.querySelector('.gd-svg').innerHTML = scarecrow(me.scare); }; once('postoj', 'Ťukni na kteroukoli část a strašák se převlékne.'); }
  const girl = has('houpacka') ? doll('holka', 'sedi') : null; const seat = h('div.gd-seat', art('img/zahrada/sedatko.webp'), girl);
  const swing = place('swing', `button.gd-swing${has('houpacka') ? '' : '.later'}`, { 'aria-label': 'Houpačka', onclick: () => { if (!has('houpacka')) return locked('houpacka', 'Houpačku'); sfx.pop(); seat.classList.remove('go'); void seat.offsetWidth; seat.classList.add('go'); girl.react(); } }, art('img/zahrada/houpacka.webp'), seat, lock('houpacka'));
  const oak = place('oak', `button.gd-oak${has('strom') ? '' : '.later'}`, { 'aria-label': 'Tiché místo pod stromem', onclick: () => (has('strom') ? quiet() : locked('strom', 'Tiché místo')) }, art('img/zahrada/strom.webp'), lock('strom'));
  function quiet() { sfx.tap(); stop(); const p = panel('Tiché místo', ...(has('kytice') ? [breather({})] : []), h('p.gd-calm', has('kytice') ? 'Tady nemusíš nic. Můžeš jen sedět, nebo dýchat s květinou.' : 'Tady nemusíš nic. Můžeš se jen dívat, jak padají lístky.')); p.classList.add('still'); if (!calm()) for (let i = 0; i < 9; i++) p.append(h('i.gd-leaf', { style: `left:${6 + i * 11}%;animation-delay:-${i * 2.3}s;animation-duration:${12 + (i % 4) * 3}s` })); }
  const herbs = Object.entries(HERBS).map(([k, [name, words]], i) => place(`herb${i}`, `button.gd-herb${has('bylinky') ? '' : '.later'}`, { 'aria-label': name, onclick: (e) => { if (!has('bylinky')) return locked('bylinky', 'Bylinky'); sfx.pop(); cheer(e.currentTarget, false); say('premysli', words); } }, art(herbPic(k)), i === 1 ? lock('bylinky') : null));

  // ---- Kytice pro kamaráda ----
  const FRIENDS = [['posypka-stoji', 'Posypka', 'posypka', 'Mňau! Ta je krásná. Děkuju, {jmeno}!'], ['kumula-stoji', 'Kumula', 'kumula', 'Vrrr! Kytice pro mě? Děkuju, {jmeno}!'], ['postoj', 'Muchomůrka', 'muchomurka', 'Děkuju, {jmeno}! Tyhle barvy si namaluju.'], ['hranik', 'Hraník', 'hranik', 'Děkuju, {jmeno}! Zahraju ti za ni písničku.']];
  function bouquet() {
    if (!has('kytice')) return locked('kytice', 'Kytici'); sfx.tap(); const got = []; let friend = 0; const vase = () => ({ zvonek: 3, ruze: 3, ...(me.vase || {}) }); const bunch = h('div.gd-bunch'); const shelf = h('div.gd-row'); const who = h('div.gd-row.gd-friends');
    const left = (k) => (vase()[k] || 0) - got.filter((x) => x === k).length;
    const give = h('button.btn.green', { onclick: async () => { sfx.ok(); for (const k of got) if (me.vase?.[k]) me.vase[k]--; save(); const [pose, name, voice, thanks] = FRIENDS[friend]; const d = puppet(pose, name); p.querySelector('.gd-body').replaceChildren(h('div.gd-thanks', d.el, bunch), h('div.bubble', personalize(thanks))); d.react(); d.talk(true); await speak(thanks, voice); d.talk(false); } }, 'Darovat');
    function paint() {
      bunch.replaceChildren(...got.map((k, i) => { const im = art(flowerArt(k)); im.style.setProperty('--r', `${(i - (got.length - 1) / 2) * 13}deg`); im.onclick = () => { got.splice(i, 1); sfx.pop(); paint(); }; return im; }), h('i.gd-wrap')); give.disabled = !got.length;
      shelf.replaceChildren(...['zvonek', 'ruze', ...FLOWERS].filter((k) => vase()[k]).map((k) => h('button.gd-pick', { disabled: !left(k) || got.length > 6, 'aria-label': { zvonek: 'Zvonek', ruze: 'Růže' }[k] || KINDS[k][0], onclick: () => { got.push(k); sfx.pop(); paint(); } }, art(flowerArt(k)), h('b', `${left(k)}`)))); who.replaceChildren(...FRIENDS.map(([, name], i) => h(`button.btn${i === friend ? '.green' : ''}`, { onclick: () => { friend = i; sfx.tap(); paint(); } }, name)));
    }
    const p = panel('Kytice pro kamaráda', bunch, shelf, who, give); paint(); once('postoj', 'Vyber květiny a komu je dáš. Další si vypěstuješ na záhonu.');
  }
  const bouq = h('button.gal-lesson.gd-bouq', { onclick: bouquet }, '🌸 ', h('b', 'Kytice'), lock('kytice'));

  // ---- Konev: přetáhnout nad rostlinu, nebo na ni ťuknout a potom na rostlinu ----
  const can = place('can', 'button.gd-can', { 'aria-label': 'Konev' }, art('img/zahrada/konev.webp')); can.hidden = !has('zahon');
  const flies = has('hmyz') && !calm() ? ['🐝', '🦋', '🐞'].map((e, i) => h(`i.gd-fly.f${i}`, h('span.emoji', e))) : [];
  const land = h('div.gd-land', oak, glass, school, bug, scare, swing, bed, ...herbs, can, ...flies); land.addEventListener('click', (e) => { if (!e.target.closest('.gd-menu')) shut(); });
  const boy = h('button.gd-boy', { 'aria-label': 'Šnek zahradník', onclick: () => { sfx.tap(); say(...TALK[turn++ % TALK.length]); } }, guide.el);
  const screen = h('div.screen.gdn', land, h('div.topbar', h('button.icon-btn', { 'aria-label': 'Kouzelný ostrov', onclick: leave(() => nav.world()) }, '🏝️'), h('div.chip', '🌱 Zahrada'), h('div.spacer'), bouq),
    h('div.gd-floor', boy, h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) say('postoj', last); } }, '🔊'), text)));
  const hand = { screen, room: land, locked: false }; const carry = carrier(hand, { keep: true, tap: () => { shut(); if (can.classList.contains('held')) once('maluje', 'Konev je plná. Ťukni na rostlinu, kterou chceš zalít.'); }, drop: (el, s) => { carry.hold(null); water(spots[+s.dataset.spot]); } }); carry.add(can);
  show(screen);
  // Co přibylo po dokončené lekci, šnek jednou představí
  const NEW = { zahon: [bed, 'Záhon je tvůj! Ťukni na volné místo, vyber semínko a zalij ho.'], seminka: [bed, 'Mám pro tebe nová semínka: fazoli a slunečnici.'], popisky: [bed, 'K rostlinám teď můžeš psát popisky. Ťukni na rostlinu a vyber tužku.'], sklenik: [glass, 'Skleník je otevřený! Mám pro tebe rajče, jahodu a tulipán.'], hmyz: [bug, 'V hmyzím domečku už někdo bydlí. Podívej, kdo tu létá!'], strasak: [scare, 'Strašák je tvůj. Ťukni na něj a oblékni ho, jak chceš.'], bylinky: [herbs[1], 'Bylinky vyrostly! Ťukni na ně a dozvíš se, jak voní.'], houpacka: [swing, 'Houpačka je hotová. Ťukni a houpej se!'], strom: [oak, 'Pod stromem je tiché místo. Přijď si tam sednout, kdykoli chceš.'], kytice: [bouq, 'Teď můžeš uvázat kytici a darovat ji kamarádovi.'] };
  const fresh = Object.keys(NEW).filter((w) => has(w) && !me.shown[w]);
  (async () => {
    if (!me.met) { me.met = 1; save(); return say('postoj', has('zahon') ? 'Ahoj {jmeno}! Já jsem šnek zahradník. Tohle je naše zahrada.' : 'Ahoj {jmeno}! Já jsem šnek zahradník. V kůlně je Zahradní akademie. Po první lekci ti otevřu záhon.'); }
    if (!fresh.length) return say(...TALK[Math.floor(Math.random() * TALK.length)]);
    for (const w of fresh) { const [el, t] = NEW[w]; me.shown[w] = 1; save(); el.classList.add('fresh'); await say('napad', t); el.classList.remove('fresh'); if (last !== t || !screen.isConnected) return; }
  })();
}
