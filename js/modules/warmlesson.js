// Lekce Teplé a studené barvy. Dva stejné obrázky, jeden pro teplé a druhý pro studené barvy. Bibi do nich barvy rozděluje.
// Podle Montessori: chybu neoznačí hra, ale obrázek sám. Studená barva mezi teplými vyčnívá a dá se kdykoli přendat.
import { h, show, wait } from '../ui.js';
import { save } from '../state.js';
import { speak, sfx, stop } from '../speech.js';
import { nav } from '../nav.js';
import { puppet } from '../puppet.js';
import { academy } from '../academy.js';
import { STEPS } from '../data/academy.js';
import { draw, vol, line, el, box } from '../art.js';

// Oranžovou a světle modrou předvede Muchomůrka, proto mezi barvami pro Bibi nejsou.
const DEMO = { warm: ['#ff9a3c', 'Oranžová je jako oheň. Je to teplá barva.'], cold: ['#a9dcf5', 'Světle modrá je jako led. Je to studená barva.'] };
const TILES = [['#2b4a9b', 'tmavě modrá'], ['#e8392f', 'červená'], ['#3fc1c0', 'tyrkysová'], ['#ffd428', 'žlutá'], ['#6d6fd0', 'modrofialová'], ['#ff9a8a', 'lososová'], ['#3180e4', 'modrá'], ['#b4532a', 'cihlová']];
const WARM = new Set(['#e8392f', '#ffd428', '#ff9a8a', '#b4532a']);
const PARTS = { hill: 'kopec', tree: 'strom', wall: 'domek', roof: 'střecha' };
const PAPER = '#fffdf8'; const INK = '#5b3a52';

// Obrázek 320 × 260: nebe, kopec, strom, domek a střecha. Nevybarvené části jsou bílé jako papír.
const scene = (fill) => draw('0 0 320 260', () => {
  const part = (id, d, w = 8) => `<g data-r="${id}">${vol(d, fill[id] || PAPER, fill[id] ? { w, ink: INK } : { w: 1, sh: 0, hi: 0, ink: INK })}</g>`;
  return part('sky', box(5, 5, 310, 250, 22), 6) + part('hill', 'M6 178Q70 132 150 164Q230 190 314 146V234Q314 254 294 254H26Q6 254 6 234Z') +
    `<g data-r="tree">${line('M70 206V150', INK, 17)}${line('M70 204V150', '#a9744f', 9)}</g>` + part('tree', el(70, 112, 45, 50)) +
    part('wall', box(160, 128, 106, 90, 6)) + part('roof', 'M142 134L213 62L284 134Q213 146 142 134Z') +
    `<g data-r="wall">${vol('M200 217V184Q213 166 226 184V217Z', '#8a5c3c', { w: 4, sw: 4, ink: INK })}</g>`;
}, 'width="100%" height="100%"');

export function warmLesson() {
  stop(); const me = academy(); const step = STEPS.find((t) => t.id === 'warm');
  const doll = puppet('postoj', 'Muchomůrka'); const text = h('span'); let run = 0; let last = ''; let locked = false; let picked = null; let told = false;
  async function say(t, pose) { last = t; text.textContent = t; if (pose) doll.pose(pose); doll.talk(true); const ok = await speak(t, 'muchomurka'); if (last === t) doll.talk(false); return ok; }
  const cap = (t) => `${t[0].toUpperCase()}${t.slice(1)}.`;

  // ---- Dva obrázky a barvy pod nimi ----
  const fill = { warm: {}, cold: {} };
  const pic = (id, label, img) => h(`div.wc-pic.${id}`, { 'data-pic': id, 'aria-label': label }, h('div.wc-art'), h('img.wc-sign', { src: `img/technika/${img}.webp`, alt: '', draggable: 'false' }));
  const pics = { warm: pic('warm', 'Obrázek pro teplé barvy', 'slunce'), cold: pic('cold', 'Obrázek pro studené barvy', 'vlocka') };
  const paint = (id) => { pics[id].querySelector('.wc-art').innerHTML = scene(fill[id]); };
  const bank = h('div.wc-bank');
  const tiles = TILES.map(([c, name]) => h('button.wc-tile', { 'aria-label': name, 'data-c': c, style: `--c:${c}` })); bank.append(...tiles);
  const tileOf = (c) => tiles.find((t) => t.dataset.c === c);
  const pick = (c) => { picked = c; tiles.forEach((t) => t.classList.toggle('on', t.dataset.c === c)); };
  const used = () => [...Object.values(fill.warm), ...Object.values(fill.cold)];
  const refresh = () => tiles.forEach((t) => t.classList.toggle('used', used().includes(t.dataset.c)));

  function put(id, part, c) { // barva, která tam byla, se vrátí mezi ostatní
    if (!PARTS[part]) part = Object.keys(PARTS).find((p) => !fill[id][p]); // nebe už vybarvila Muchomůrka
    if (!part) return; fill[id][part] = c; pick(null); sfx.pop(); paint(id); refresh(); doll.react(); if (TILES.every(([q]) => used().includes(q))) finish();
  }
  async function finish() {
    const right = Object.keys(PARTS).every((p) => WARM.has(fill.warm[p]) && !WARM.has(fill.cold[p]));
    if (!right) return say('Podívej se na oba obrázky. Nevyčnívá v některém nějaká barva? Ťukni na ni a dej ji jinam.', 'premysli');
    const mineRun = run; me.facts.warm = 1; save();
    if (!told && await say('Jeden obrázek hřeje a druhý chladí.', 'napad') && screen.isConnected && run === mineRun) { told = true; say(`A víš, co je zajímavé? ${step.fact}`, 'premysli'); }
  }
  for (const id of ['warm', 'cold']) pics[id].addEventListener('click', (e) => {
    if (locked) return; const part = e.target.closest('[data-r]')?.dataset.r;
    if (picked) return put(id, part, picked);
    if (PARTS[part] && fill[id][part]) { delete fill[id][part]; sfx.tap(); paint(id); refresh(); }
  });

  // Barvu jde přetáhnout, nebo na ni ťuknout a pak ťuknout do obrázku.
  tiles.forEach((t) => {
    const c = t.dataset.c; const name = TILES.find(([q]) => q === c)[1]; let from = null; let ghost = null;
    const over = (e) => { const x = document.elementFromPoint(e.clientX, e.clientY); return { id: x?.closest('[data-pic]')?.dataset.pic, part: x?.closest('[data-r]')?.dataset.r }; };
    t.addEventListener('pointerdown', (e) => { if (locked || from) return; from = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { t.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } });
    t.addEventListener('pointermove', (e) => {
      if (!from || e.pointerId !== from.id) return;
      if (!ghost && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 10) { ghost = h('i.wc-ghost', { style: `--c:${c}` }); document.body.append(ghost); t.classList.add('gone'); pick(null); speak(cap(name), 'muchomurka'); }
      if (ghost) { ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`; }
    });
    for (const k of ['pointerup', 'pointercancel']) t.addEventListener(k, (e) => {
      if (!from || e.pointerId !== from.id) return; from = null; t.classList.remove('gone');
      if (ghost) { ghost.remove(); ghost = null; const to = over(e); if (k === 'pointerup' && to.id && !locked) put(to.id, to.part, c); return; }
      if (k === 'pointerup' && !locked) { const on = picked !== c; pick(on ? c : null); sfx.tap(); if (on) speak(cap(name), 'muchomurka'); }
    });
    t.addEventListener('click', (e) => { if (e.detail === 0 && !locked) pick(c); }); // klávesnice
  });

  // ---- Předvedení ----
  async function lay(id) { // oranžová nebo světle modrá přeletí z ruky Muchomůrky na oblohu
    const a = doll.el.getBoundingClientRect(); const z = pics[id].getBoundingClientRect(); const g = h('i.wc-ghost', { style: `--c:${DEMO[id][0]};left:${a.left + a.width / 2}px;top:${a.top + a.height / 2}px` }); document.body.append(g);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) await g.animate([{ transform: 'none' }, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px, ${z.top + z.height * 0.2 - a.top - a.height / 2}px)` }], { duration: 900, easing: 'ease-in-out' }).finished.catch(() => {});
    g.remove(); if (!screen.isConnected) return; fill[id].sky = DEMO[id][0]; sfx.pop(); paint(id);
  }
  function clear() { fill.warm = {}; fill.cold = {}; pick(null); paint('warm'); paint('cold'); refresh(); }
  async function demo() {
    const mineRun = ++run; const on = () => mineRun === run && screen.isConnected; stop(); locked = true; screen.classList.add('demo'); clear();
    const steps = [() => say('Některé barvy hřejí a jiné chladí.', 'postoj'), () => say('Dívej se.', 'napad'), ...['warm', 'cold'].flatMap((id) => [() => lay(id), () => say(DEMO[id][1]), () => wait(600)])];
    for (const f of steps) { await f(); if (!on()) return; }
    mine();
  }
  function mine() {
    run++; locked = false; screen.classList.remove('demo'); fill.warm.sky = DEMO.warm[0]; fill.cold.sky = DEMO.cold[0]; paint('warm'); paint('cold'); me.seen.warm = 1; save();
    say('Teď ty. Vyber barvu a vybarvi s ní obrázek, ke kterému patří.', 'postoj');
  }

  const leave = (go) => () => { run++; stop(); sfx.tap(); go(); };
  const again = h('button.icon-btn', { 'aria-label': 'Ukázat znovu', onclick: () => { sfx.tap(); demo(); } }, '🔁');
  const draws = (set, img, label) => h('button.btn.green.mx-go', { onclick: leave(() => nav.paint(null, null, set)) }, h('img', { src: `img/technika/${img}.webp`, alt: '' }), label);
  const screen = h('div.screen.mx.wc',
    h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět do akademie', onclick: leave(() => nav.academy()) }, '⬅️'), h('div.chip', step.name), h('div.spacer'), again),
    h('div.wc-room',
      h('div.mx-side', h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (!locked) say(last); } }, '🔊'), text), h('div.mx-girl', doll.el)),
      h('div.wc-main', h('div.wc-pics', pics.warm, pics.cold), bank,
        h('div.wc-go', draws('warm', 'slunce', 'Malovat teplými'), draws('cold', 'vlocka', 'Malovat studenými'), h('button.btn.mx-skip', { onclick: () => { sfx.tap(); stop(); mine(); } }, 'Už to znám ➜')))));
  clear(); show(screen); if (me.seen.warm) mine(); else demo();
}
