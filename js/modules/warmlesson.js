// Lekce Teplé a studené barvy má tři části: dva obrázky, která je teplejší, jeden obrázek ve dvou náladách.
// Podle Montessori: chybu neoznačí hra, ale materiál sám (barva vyčnívá, v odstínu se ukáže kapka) a dá se kdykoli opravit.
// Hotovo je až po všech třech částech. Rozdělaná práce se ukládá a příště se na ni naváže.
import { h, show, wait } from '../ui.js';
import { save } from '../state.js';
import { speak, sfx, stop } from '../speech.js';
import { nav } from '../nav.js';
import { puppet } from '../puppet.js';
import { academy, finished } from '../academy.js';
import { STEPS } from '../data/academy.js';
import { draw, vol, line, el, box } from '../art.js';

const PAPER = '#fffdf8'; const INK = '#5b3a52'; const SIDES = ['warm', 'cold'];
const SIGN = { warm: 'slunce', cold: 'vlocka' };

// ---- 1. část: oranžovou a světle modrou předvede Muchomůrka, proto mezi barvami pro Bibi nejsou ----
const DEMO = { warm: ['#ff9a3c', 'Oranžová je jako oheň. Je to teplá barva.'], cold: ['#a9dcf5', 'Světle modrá je jako led. Je to studená barva.'] };
const TILES = [['#2b4a9b', 'tmavě modrá'], ['#e8392f', 'červená'], ['#3fc1c0', 'tyrkysová'], ['#ffd428', 'žlutá'], ['#6d6fd0', 'modrofialová'], ['#ff9a8a', 'lososová'], ['#3180e4', 'modrá'], ['#b4532a', 'cihlová']];
const WARM = new Set(['#e8392f', '#ffd428', '#ff9a8a', '#b4532a']);

// ---- 2. část: dvojice podobných barev. [jméno, teplejší, chladnější, co se skrývá v teplejší]; ve chladnější je vždy modrá ----
const Y = '#ffd428'; const R = '#e8392f'; const B = '#3180e4';
const SHOW = ['fialové', '#b8368f', '#5d49c4', R]; // tuhle předvede Muchomůrka
const PAIRS = [['zelené', '#a3d13a', '#2a9d80', Y], ['červené', '#f2502c', '#bd1f5a', Y], ['růžové', '#ffa38c', '#ee8fd0', Y], ['žluté', '#ffc02e', '#dfe65a', R], ['šedé', '#b9a48c', '#93a4ba', Y]];

// ---- 3. část: odstíny k volnému vybarvení dvou nálad ----
const SHADES = [['#8c2323', 'tmavě červená'], ['#e8392f', 'červená'], ['#ff8a2b', 'oranžová'], ['#ffd428', 'žlutá'], ['#fff0a0', 'světle žlutá'], ['#ff9a8a', 'lososová'], ['#8ccf3f', 'světle zelená'], ['#1f7f86', 'petrolejová'], ['#3fc1c0', 'tyrkysová'], ['#c8ecfb', 'ledová'], ['#6fcdf2', 'světle modrá'], ['#3180e4', 'modrá'], ['#2b4a9b', 'tmavě modrá'], ['#b3aee8', 'levandulová']];

// Obrázky 320 × 260. Nevybarvené části jsou bílé jako papír.
const HOUSE = ['sky', 'hill', 'tree', 'wall', 'roof']; const LAKE = ['sky', 'peak', 'water', 'tree', 'sail'];
const part = (fill, id, d, w = 8) => `<g data-r="${id}">${vol(d, fill[id] || PAPER, fill[id] ? { w, ink: INK } : { w: 1, sh: 0, hi: 0, ink: INK })}</g>`;
const paper = (body) => draw('0 0 320 260', body, 'width="100%" height="100%"');
const house = (f) => paper(() => part(f, 'sky', box(5, 5, 310, 250, 22), 6) + part(f, 'hill', 'M6 178Q70 132 150 164Q230 190 314 146V234Q314 254 294 254H26Q6 254 6 234Z') +
  `<g data-r="tree">${line('M70 206V150', INK, 17)}${line('M70 204V150', '#a9744f', 9)}</g>` + part(f, 'tree', el(70, 112, 45, 50)) +
  part(f, 'wall', box(160, 128, 106, 90, 6)) + part(f, 'roof', 'M142 134L213 62L284 134Q213 146 142 134Z') + `<g data-r="wall">${vol('M200 217V184Q213 166 226 184V217Z', '#8a5c3c', { w: 4, sw: 4, ink: INK })}</g>`);
const lake = (f) => paper(() => part(f, 'sky', box(5, 5, 310, 250, 22), 6) + part(f, 'peak', 'M6 168L70 74L118 134L184 44L314 168Z') +
  part(f, 'water', 'M6 166Q80 158 160 166T314 166V234Q314 254 294 254H26Q6 254 6 234Z') + `<g data-r="tree">${line('M56 224V200', INK, 17)}${line('M56 222V200', '#a9744f', 9)}</g>` + part(f, 'tree', 'M56 92L98 204Q56 216 14 204Z') +
  part(f, 'sail', 'M206 96L266 186Q236 192 206 188Z') + `<g data-r="water">${line('M206 92V204', INK, 5)}${vol('M160 202H280Q266 228 240 228H200Q174 228 160 202Z', '#a9744f', { w: 5, sw: 5, ink: INK })}</g>`);

export function warmLesson() {
  stop(); const me = academy(); const step = STEPS.find((t) => t.id === 'warm');
  // part = kolik částí je hotových, one a mood = vybarvené obrázky, pair = kolik dvojic je hotových
  const st = me.warm ||= { part: 0, one: { warm: {}, cold: {} }, pair: 0, mood: { warm: {}, cold: {} } };
  const doll = puppet('postoj', 'Muchomůrka'); const text = h('span'); const room = h('div.wc-main'); let run = 0; let last = ''; let locked = false; let now = 0; let cleanUp = () => {};
  async function say(t, pose) { last = t; text.textContent = t; if (pose) doll.pose(pose); doll.talk(true); const ok = await speak(t, 'muchomurka'); if (last === t) doll.talk(false); return ok; }
  const keep = (share) => { me.prog.warm = Math.max(me.prog.warm || 0, Math.min(0.97, (st.part + share) / 3)); save(); };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Barva, kterou jde přetáhnout, nebo na ni ťuknout a pak ťuknout na místo ----
  let picked = null;
  const pick = (c) => { picked = c; room.querySelectorAll('.wc-tile').forEach((t) => t.classList.toggle('on', t.dataset.c === c)); };
  function tile(c, name, drop, voice = true) {
    const t = h('button.wc-tile', { 'aria-label': name, 'data-c': c, style: `--c:${c}` }); let from = null; let ghost = null;
    const tell = () => { if (voice) speak(`${name[0].toUpperCase()}${name.slice(1)}.`, 'muchomurka'); };
    t.addEventListener('pointerdown', (e) => { if (locked || from) return; from = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { t.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } });
    t.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id) return;
      if (!ghost && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) { ghost = h('i.wc-ghost', { style: `--c:${c}` }); screen.append(ghost); t.classList.add('gone'); pick(null); tell(); }
      if (ghost) { ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`; }
    });
    for (const k of ['pointerup', 'pointercancel']) t.addEventListener(k, (e) => {
      if (!from || e.pointerId !== from.id) return; from = null; t.classList.remove('gone');
      if (ghost) { ghost.remove(); ghost = null; const x = document.elementFromPoint(e.clientX, e.clientY); const side = x?.closest('[data-pic]')?.dataset.pic; if (k === 'pointerup' && side && !locked) drop(side, x.closest('[data-r]')?.dataset.r, c); return; }
      if (k === 'pointerup' && !locked) { const on = picked !== c; pick(on ? c : null); sfx.tap(); if (on) tell(); }
    });
    t.addEventListener('click', (e) => { if (e.detail === 0 && !locked) pick(c); }); // klávesnice
    return t;
  }
  const board = (side, label, inner, cls = '') => h(`div.wc-pic${cls}`, { 'data-pic': side, 'aria-label': label }, inner, h('img.wc-sign', { src: `img/technika/${SIGN[side]}.webp`, alt: '', draggable: 'false' }));
  async function fly(target, c, high = 0.2) { // barva přeletí od Muchomůrky na své místo
    const a = doll.el.getBoundingClientRect(); const z = target.getBoundingClientRect(); const g = h('i.wc-ghost', { style: `--c:${c};left:${a.left + a.width / 2}px;top:${a.top + a.height / 2}px` }); screen.append(g);
    if (!still) await g.animate([{ transform: 'none' }, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px, ${z.top + z.height * high - a.top - a.height / 2}px)` }], { duration: 900, easing: 'ease-in-out' }).finished.catch(() => {});
    g.remove(); if (screen.isConnected) sfx.pop();
  }
  // Předvedení běží po krocích a dá se přeskočit; then = co následuje
  async function present(steps, then) {
    const mineRun = ++run; const on = () => mineRun === run && screen.isConnected; stop(); locked = true; screen.classList.add('demo'); cleanUp = then;
    for (const f of steps) { await f(on); if (!on()) return; }
    release();
  }
  function release() { run++; locked = false; screen.classList.remove('demo'); const then = cleanUp; cleanUp = () => {}; then(); }
  const next = h('button.btn.green.wc-next', { hidden: true, onclick: () => { sfx.tap(); if (now === 2) finish(); else open(now + 1); } });
  const offer = (label) => { next.textContent = label; next.hidden = false; };

  // ---- 1. Dva obrázky ----
  function two(again) {
    if (st.part > 0) st.one = { warm: {}, cold: {} }; const fill = st.one; const pics = {};
    const paint = (s) => { pics[s].querySelector('.wc-art').innerHTML = house(fill[s]); };
    const used = () => SIDES.flatMap((s) => Object.values(fill[s])); const refresh = () => tiles.forEach((t) => t.classList.toggle('used', used().includes(t.dataset.c)));
    function put(s, r, c) {
      if (!HOUSE.slice(1).includes(r)) r = HOUSE.slice(1).find((p) => !fill[s][p]); // nebe už vybarvila Muchomůrka
      if (!r) return; fill[s][r] = c; pick(null); sfx.pop(); paint(s); refresh(); doll.react(); keep(st.part ? 0 : (used().length - 2) / 9); check();
    }
    function check() {
      if (!TILES.every(([q]) => used().includes(q))) return;
      if (!HOUSE.slice(1).every((p) => WARM.has(fill.warm[p]) && !WARM.has(fill.cold[p]))) return void say('Podívej se na oba obrázky. Nevyčnívá v některém nějaká barva? Ťukni na ni a dej ji jinam.', 'premysli');
      st.part = Math.max(st.part, 1); keep(0); dots(); offer('Další část ➜'); say('Jeden obrázek hřeje a druhý chladí.', 'napad');
    }
    for (const s of SIDES) {
      pics[s] = board(s, s === 'warm' ? 'Obrázek pro teplé barvy' : 'Obrázek pro studené barvy', h('div.wc-art'));
      pics[s].addEventListener('click', (e) => { if (locked) return; const r = e.target.closest('[data-r]')?.dataset.r; if (picked) return put(s, r, picked); if (r !== 'sky' && fill[s][r]) { delete fill[s][r]; next.hidden = true; sfx.tap(); paint(s); refresh(); save(); } });
    }
    const tiles = TILES.map(([c, name]) => tile(c, name, put));
    room.replaceChildren(h('div.wc-pics', pics.warm, pics.cold), h('div.wc-bank', ...tiles), foot);
    const mine = () => { fill.warm.sky = DEMO.warm[0]; fill.cold.sky = DEMO.cold[0]; paint('warm'); paint('cold'); refresh(); me.seen.warm = 1; keep(0); if (used().length === 10) return check(); say(used().length > 2 ? 'Tady jsme skončily. Vybarvi zbytek obrázků.' : 'Teď ty. Vyber barvu a vybarvi s ní obrázek, ke kterému patří.', 'postoj'); };
    if (me.seen.warm && !again) return mine();
    st.one.warm = fill.warm = {}; st.one.cold = fill.cold = {}; paint('warm'); paint('cold'); refresh();
    present([() => say('Některé barvy hřejí a jiné chladí.', 'postoj'), () => say('Dívej se.', 'napad'), ...SIDES.flatMap((s) => [() => fly(pics[s], DEMO[s][0]), () => { fill[s].sky = DEMO[s][0]; paint(s); }, () => say(DEMO[s][1]), () => wait(600)])], mine);
  }

  // ---- 2. Která je teplejší? ----
  function warmer(again) {
    let k = st.part > 1 ? 0 : st.pair; let pair = SHOW; let on = {};
    const spots = Object.fromEntries(SIDES.map((s) => [s, h('div.wc-spot')])); const pics = SIDES.map((s) => board(s, s === 'warm' ? 'Teplejší' : 'Chladnější', spots[s], `.wc-side.${s}`)); const bank = h('div.wc-bank.big'); const count = h('div.wc-count');
    const drawSpots = (hint) => SIDES.forEach((s) => { const c = on[s]; spots[s].replaceChildren(...(c ? [h('i.wc-big', { style: `--c:${c}` }), ...(hint ? [h('i.wc-secret', { style: `--c:${c === pair[1] ? pair[3] : B}` })] : [])] : [])); });
    const refresh = () => bank.querySelectorAll('.wc-tile').forEach((t) => t.classList.toggle('used', Object.values(on).includes(t.dataset.c)));
    function put(s, r, c) {
      const other = s === 'warm' ? 'cold' : 'warm'; if (on[other] === c) { if (on[s]) on[other] = on[s]; else delete on[other]; }
      on[s] = c; pick(null); sfx.pop(); refresh(); doll.react(); const full = on.warm && on.cold; drawSpots(full); if (full) judge();
    }
    async function judge() {
      if (on.warm !== pair[1]) return void say('V každé barvě se skrývá kapka. Modrá kapka chladí. Je na správné straně? Barvy můžeš prohodit.', 'premysli');
      locked = true; const mineRun = ++run; if (k + 1 > st.pair && st.part < 2) st.pair = k + 1; if (st.pair >= PAIRS.length) st.part = Math.max(st.part, 2); keep(st.part > 1 ? 0 : st.pair / PAIRS.length); tally(k + 1); dots();
      await say(pair[3] === R ? 'V teplejší je kapka červené, v chladnější kapka modré.' : 'V teplejší je kapka žluté, v chladnější kapka modré.', 'napad'); await wait(500); if (run !== mineRun || !screen.isConnected) return;
      k++; if (k >= PAIRS.length) { offer('Další část ➜'); return void say('I dvě podobné barvy můžou být jedna teplejší a druhá chladnější.', 'postoj'); }
      locked = false; deal();
    }
    const tally = (n) => count.replaceChildren(...PAIRS.map((_, i) => h(`i${i < n ? '.on' : ''}`)));
    function lay(p) { pair = p; on = {}; pick(null); drawSpots(); const two = p === SHOW || k % 2 ? [p[2], p[1]] : [p[1], p[2]]; bank.replaceChildren(...two.map((c, i) => tile(c, `${i + 1}. barva`, put, false))); }
    function deal() { lay(PAIRS[k]); say(`Dvě ${PAIRS[k][0]}. Která je teplejší?`, 'postoj'); }
    // Položená barva se ťuknutím vrátí, nebo se s vybranou prohodí.
    pics.forEach((p) => p.addEventListener('click', () => { const s = p.dataset.pic; if (locked) return; if (picked) put(s, null, picked); else if (on[s]) { if (on.warm && on.cold) { [on.warm, on.cold] = [on.cold, on.warm]; sfx.pop(); drawSpots(true); judge(); } else { delete on[s]; sfx.tap(); drawSpots(); refresh(); } } }));
    room.replaceChildren(h('div.wc-pics', ...pics), bank, count, foot); tally(k);
    const mine = () => { st.met = 1; save(); deal(); };
    if (st.met && !again) return deal();
    lay(SHOW); present([() => say('Některé barvy si jsou podobné. Tady jsou dvě fialové.', 'postoj'), ...SIDES.flatMap((s, i) => [() => fly(spots[s], SHOW[i + 1], 0.5), () => { on[s] = SHOW[i + 1]; drawSpots(i === 1); refresh(); }, () => (i ? say('Tahle táhne do modra. Je chladnější.') : say('Tahle táhne do červena. Je teplejší.')), () => wait(700)])], mine);
  }

  // ---- 3. Jeden obrázek, dvě nálady: vybírá si Bibi, nic se nehodnotí ----
  function moods() {
    const fill = st.mood; const pics = {}; const paint = (s) => { pics[s].querySelector('.wc-art').innerHTML = lake(fill[s]); };
    const left = () => SIDES.flatMap((s) => LAKE.filter((p) => !fill[s][p])).length;
    function put(s, r, c) {
      if (!LAKE.includes(r)) return; const before = left(); fill[s][r] = c; sfx.pop(); paint(s); doll.react(); keep((10 - left()) / 10.5);
      if (!left()) { offer(me.done.warm ? 'Hotovo' : 'Mám hotovo'); if (before) say('Obě krajiny jsou vybarvené. Můžeš ještě něco změnit, nebo ťukni na hotovo.', 'postoj'); }
    }
    for (const s of SIDES) { pics[s] = board(s, s === 'warm' ? 'Horké léto' : 'Mrazivé ráno', h('div.wc-art')); pics[s].addEventListener('click', (e) => { if (!locked && picked) put(s, e.target.closest('[data-r]')?.dataset.r, picked); }); }
    room.replaceChildren(h('div.wc-pics', pics.warm, pics.cold), h('div.wc-bank.many', ...SHADES.map(([c, name]) => tile(c, name, put))), foot); paint('warm'); paint('cold');
    if (!left()) offer('Hotovo'); say(left() === 10 ? 'Stejná krajina, dvě nálady. Jedna je horké léto, druhá mrazivé ráno. Odstíny vybíráš ty.' : 'Tady jsou tvoje dvě krajiny. Jaké barvy k nim ještě patří?', 'postoj');
  }
  async function finish() {
    next.hidden = true; const mineRun = ++run; const first = !me.done.warm; st.part = 3; me.facts.warm = 1; finished('warm'); dots(); screen.classList.add('fin');
    if (await say(first ? 'Lekce je hotová. V editoru teď najdeš teplé a studené barvy.' : 'Jedna krajina hřeje a druhá chladí.', 'napad') && run === mineRun && screen.isConnected) say(`A víš, co je zajímavé? ${step.fact}`, 'premysli');
  }

  // ---- Společné ----
  const NAMES = ['Dva obrázky', 'Která je teplejší?', 'Dvě nálady']; const tabs = NAMES.map((n, i) => h('button.wc-dot', { 'aria-label': n, title: n, onclick: () => { sfx.tap(); open(i); } }, `${i + 1}`));
  function dots() { tabs.forEach((b, i) => { b.disabled = i > st.part; b.classList.toggle('full', i < st.part); b.classList.toggle('now', i === now); }); }
  function open(i, again) { run++; stop(); locked = false; cleanUp = () => {}; picked = null; now = i; next.hidden = true; screen.classList.remove('demo', 'fin'); dots(); [two, warmer, moods][i](again); }
  const leave = (go) => () => { run++; stop(); sfx.tap(); go(); };
  const draws = (set, label) => h('button.btn.green.wc-draw', { onclick: leave(() => nav.paint(null, null, set)) }, h('img', { src: `img/technika/${SIGN[set]}.webp`, alt: '' }), label);
  const foot = h('div.wc-go', next, draws('warm', 'Malovat teplými'), draws('cold', 'Malovat studenými'), h('button.btn.mx-skip', { onclick: () => { sfx.tap(); stop(); release(); } }, 'Přeskočit ukázku ➜'));
  const screen = h('div.screen.mx.wc',
    h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět do akademie', onclick: leave(() => nav.academy()) }, '⬅️'), h('div.chip', step.name), h('div.wc-dots', ...tabs), h('div.spacer'), h('button.icon-btn', { 'aria-label': 'Ukázat znovu', onclick: () => { sfx.tap(); open(now, true); } }, '🔁')),
    h('div.wc-room', h('div.mx-side', h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (!screen.classList.contains('demo')) say(last); } }, '🔊'), text), h('div.mx-girl', doll.el)), room));
  show(screen); open(st.part > 2 ? 0 : st.part);
}
