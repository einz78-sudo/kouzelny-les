// Lekce Kreslení z tvarů má tři části: které tvary v tom jsou, slož si to, od tvarů ke kresbě.
// Podle Montessori: jestli tvar sedí, ukáže jeho obrys položený na obrázek. Skládání ani kresba se nehodnotí.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { pad } from './hatchlesson.js';
import { draw, vol, line, box } from '../art.js';
import { KINDS, pathOf, place, inside, rim, pale, tileArt, shapeBoard } from '../shapes.js';

const INK = '#5b3a52';
const s = (k, x, y, w, t = w, r = 0, c = '') => ({ k, x, y, w, h: t, r, c });
const dot = (x, y, r, c = INK) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

// ---- 1. část: obrázky 480 × 400, parts odspodu nahoru, more = drobnosti navrch, které se nehledají ----
const PICS = {
  kocka: { back: line('M300 340Q410 330 380 230', INK, 26) + line('M300 340Q410 330 380 230', '#f2a24a', 16), parts: [s('troj', 184, 92, 64, 72, -20, '#f2a24a'), s('troj', 296, 92, 64, 72, 20, '#f2a24a'), s('oval', 240, 295, 140, 180, 0, '#f2a24a'), s('kruh', 240, 158, 156, 156, 0, '#f7b565')], more: dot(210, 150, 9) + dot(270, 150, 9) + line('M224 186Q232 196 240 184Q248 196 256 186', INK, 5) },
  ryba: { sky: '#cdeaf6', parts: [s('troj', 92, 200, 150, 110, 90, '#f2903c'), s('troj', 262, 106, 120, 74, 0, '#f2903c'), s('oval', 270, 205, 280, 176, 0, '#ffc04d'), s('oval', 236, 226, 92, 48, 18, '#f2903c'), s('kruh', 344, 178, 50, 50, 0, '#ffffff')], more: dot(349, 178, 11) + line('M372 236Q354 250 336 242', INK, 6) },
  sova: { sky: '#d9d3f0', parts: [s('obd', 240, 372, 420, 34, 0, '#a9744f'), s('troj', 168, 82, 66, 76, -20, '#8d6a52'), s('troj', 312, 82, 66, 76, 20, '#8d6a52'), s('oval', 240, 215, 236, 292, 0, '#b98d68'), s('oval', 134, 246, 70, 176, 12, '#8d6a52'), s('oval', 346, 246, 70, 176, -12, '#8d6a52'), s('kruh', 190, 158, 96, 96, 0, '#fff6df'), s('kruh', 290, 158, 96, 96, 0, '#fff6df'), s('troj', 240, 208, 42, 48, 180, '#ffb02e')], more: dot(196, 160, 18) + dot(284, 160, 18) + dot(202, 153, 6, '#fff') + dot(290, 153, 6, '#fff') + line('M206 262q12 12 24 0M246 262q12 12 24 0M226 292q12 12 24 0', INK, 5, 0.6) },
  dum: { sky: '#d6eefb', parts: [s('obd', 322, 88, 40, 92, 0, '#c9705a'), s('obd', 240, 272, 250, 172, 0, '#ffe0a3'), s('troj', 240, 118, 326, 138, 0, '#e07a5a'), s('obd', 186, 302, 66, 112, 0, '#8a5c3c'), s('kruh', 298, 262, 78, 78, 0, '#a9dcf5'), s('kruh', 240, 138, 46, 46, 0, '#a9dcf5')], more: line('M298 224V300M260 262H336', INK, 5) },
  vlak: { sky: '#e2f1cf', parts: [s('obd', 344, 134, 38, 84, 0, '#6d6fd0'), s('oval', 256, 172, 84, 44, 0, '#ffd45e'), s('troj', 418, 288, 84, 76, 0, '#ffb02e'), s('obd', 288, 226, 210, 100, 0, '#5a8be8'), s('obd', 134, 194, 116, 178, 0, '#e8584a'), s('obd', 134, 156, 62, 48, 0, '#d6eefb'), s('kruh', 134, 302, 96, 96, 0, '#8d86a3'), s('kruh', 242, 316, 68, 68, 0, '#8d86a3'), s('kruh', 330, 316, 68, 68, 0, '#8d86a3')], more: line('M20 356H460', INK, 7) },
};
const FIND = ['ryba', 'sova', 'dum', 'vlak'];
const art = (p) => place(p, vol(pathOf(p), p.c || KINDS[p.k].c, { w: Math.min(9, p.w * 0.12), sw: 6, ink: INK }));
const mark = (p) => place(p, `<path d="${pathOf(p)}" fill="${KINDS[p.k].c}" fill-opacity=".3" stroke="#fff" stroke-width="13" stroke-linejoin="round"/><path d="${pathOf(p)}" fill="none" stroke="${KINDS[p.k].c}" stroke-width="8" stroke-linejoin="round"/>`);
// Zkoušený tvar leží na díle ve svých vlastních proporcích, takže je vidět, kde nesedí.
const tryOn = (p, k) => { const q = Math.sqrt(p.w * p.h); const t = { k, x: p.x, y: p.y, w: KINDS[k].w * q, h: KINDS[k].h * q, r: k === p.k ? p.r : 0 }; return place(t, `<path d="${pathOf(t)}" fill="${KINDS[k].c}" fill-opacity=".25" stroke="${KINDS[k].c}" stroke-width="7" stroke-dasharray="14 9"/>`); };

// ---- 3. část: předkresby z tvarů v poli 360 × 320 ----
const GUIDES = {
  snehulak: { parts: [s('kruh', 180, 240, 136), s('kruh', 180, 136, 98), s('obd', 180, 66, 74, 50)] },
  medved: { name: 'medvěda', parts: [s('kruh', 128, 58, 50), s('kruh', 232, 58, 50), s('oval', 100, 220, 48, 96, 28), s('oval', 260, 220, 48, 96, -28), s('oval', 180, 236, 156, 152), s('kruh', 180, 106, 130), s('oval', 180, 128, 62, 44)] },
  auto: { name: 'auto', parts: [s('obd', 166, 116, 168, 84), s('obd', 180, 194, 312, 84), s('kruh', 98, 240, 80), s('kruh', 262, 240, 80), s('oval', 318, 182, 28, 40)] },
  hrad: { name: 'hrad', parts: [s('obd', 78, 200, 80, 200), s('obd', 282, 200, 80, 200), s('obd', 180, 230, 124, 140), s('troj', 78, 58, 110, 84), s('troj', 282, 58, 110, 84), s('oval', 180, 262, 54, 76)] },
};
const DRAW = ['medved', 'auto', 'hrad'];
const COLORS = [['#e8584a', 'červená'], ['#f2a03c', 'oranžová'], ['#ffd45e', 'žlutá'], ['#4bb58f', 'zelená'], ['#5a8be8', 'modrá'], ['#a070e0', 'fialová'], ['#8a5c3c', 'hnědá'], ['#fffdf8', 'bílá']];

export const shapesLesson = () => partsLesson({
  id: 'shapes', names: ['Které tvary v tom jsou?', 'Slož si to', 'Od tvarů ke kresbě'], state: { pic: 0, made: [], guide: 0 }, // hotové obrázky, vlastní skládačka, hotové kresby
  learned: 'Lekce je hotová. V editoru teď najdeš pomocné tvary.', again: 'Skoro všechno kolem tebe se dá začít kreslit z jednoduchých tvarů.',
  exits: [['tvary', 'shapes', 'Kreslit podle tvarů']],
}, (L) => {
  const { st, doll, room, say, hint, keep, present, offer, passed, tips } = L;
  const counter = (all) => { const box2 = h('div.wc-count'); return [box2, (n) => box2.replaceChildren(...Array.from({ length: all }, (_, i) => h(`i${i < n ? '.on' : ''}`)))]; };

  // ---- 1. Které tvary v tom jsou? ----
  function find(again) {
    const view = h('div.sl-pic'); const bank = h('div.shb-tiles'); let count; let tally; let pic; let found; let trial = null; let pick = null; let k = 0; let ghost = null; let misses = 0;
    const paint = () => { view.innerHTML = draw('0 0 480 400', () => `<rect width="480" height="400" rx="18" fill="${pic.sky || '#f6e7cd'}"/>${pic.back || ''}${pic.parts.map(art).join('')}${pic.more}${pic.parts.filter((p) => found.has(p)).map(mark).join('')}${trial ? tryOn(...trial) : ''}`, 'width="100%" height="100%"'); };
    const choose = (kind) => { pick = kind; for (const b of bank.children) b.classList.toggle('on', b.dataset.k === kind); };
    const at = (e) => { const r = view.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 480, ((e.clientY - r.top) / r.height) * 400]; };
    async function lay(x, y) {
      const p = pic.parts.findLast((q) => inside(q, x, y)) || pic.parts.findLast((q) => Math.hypot(q.x - x, q.y - y) < Math.max(q.w, q.h) / 2 + 12); if (!p) return;
      if (!pick) return void say('Nejdřív si vyber tvar.', 'postoj'); if (found.has(p)) return void sfx.tap(); const run = ++L.run;
      if (p.k !== pick) { trial = [p, pick]; paint(); sfx.tap(); hint(misses++ % 2 ? 'Tady obrys nesedí. Který tvar by seděl?' : 'Podívej se na okraje. Sedí tenhle tvar přesně?', 'premysli'); await wait(2200); if (L.alive(run)) { trial = null; paint(); } return; }
      trial = null; found.add(p); L.level = 0; L.waitMore(); paint(); sfx.pop(); tally(found.size); const left = pic.parts.length - found.size;
      if (left) return void say(`${KINDS[p.k].name[0].toUpperCase()}${KINDS[p.k].name.slice(1)}.`, 'postoj');
      k++; if (!st.part) st.pic = Math.max(st.pic, k); if (k >= FIND.length) passed(1); else keep(st.part ? 0 : k / FIND.length); choose(null); tips(null); doll.react(); L.locked = true;
      await say('Celý obrázek je složený z tvarů.', 'napad'); if (!L.alive(run)) return; offer(k < FIND.length ? 'Další obrázek ➜' : 'Další část ➜', k < FIND.length ? () => { L.hideNext(); deal(); } : undefined);
    }
    function set(name) { pic = PICS[name]; found = new Set(); trial = null; [count, tally] = counter(pic.parts.length); tally(0); room.replaceChildren(view, count, bank, L.foot); paint(); }
    function deal() { L.run++; L.locked = false; set(FIND[k]); say(k ? 'Jaké tvary najdeš tady?' : 'Teď ty. Vyber tvar a ťukni na místo v obrázku, kde se schoval.', 'postoj');
      const lost = () => pic.parts.find((p) => !found.has(p)) || pic.parts[0]; tips(['Prohlédni si okraje. Které jsou kulaté a které rovné?', () => { const p = lost(); return [`Někde se ještě schovává ${KINDS[p.k].name}.`, [...bank.children].find((b) => b.dataset.k === p.k)]; }, () => { const p = lost(); choose(p.k); trial = [p, p.k]; paint(); return `Obrys ukazuje, kde je ${KINDS[p.k].name}. Ťukni tam.`; }]); }
    bank.append(...Object.keys(KINDS).map((kind) => {
      let from = null; const b = h('button.shb-tile', { 'data-k': kind, 'aria-label': KINDS[kind].name, title: KINDS[kind].name, html: tileArt(kind) });
      b.addEventListener('click', () => { if (!L.locked) { sfx.tap(); choose(kind); } });
      b.addEventListener('pointerdown', (e) => { if (L.locked) return; from = [e.clientX, e.clientY]; choose(kind); try { b.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } });
      b.addEventListener('pointermove', (e) => { if (!from || (!ghost && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 14)) return; if (!ghost) L.screen.append(ghost = h('div.sl-ghost', { html: tileArt(kind) })); ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`; });
      for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, (e) => { const drop = ghost; ghost?.remove(); ghost = null; from = null; if (drop && t === 'pointerup' && !L.locked) { const [x, y] = at(e); if (x > 0 && y > 0 && x < 480 && y < 400) lay(x, y); } });
      return b;
    }));
    view.addEventListener('pointerdown', (e) => { if (L.locked) return; e.preventDefault(); lay(...at(e)); });
    k = !st.part && !again ? st.pic : 0; if (st.sawFind && !again) return deal();
    set('kocka'); const show = (i) => async (on) => { choose(pic.parts[i].k); await wait(500); if (!on()) return; found.add(pic.parts[i]); tally(found.size); paint(); sfx.pop(); };
    present([() => say('Podívej se na kočku. Je složená z tvarů.', 'postoj'), show(3), () => say('Hlava je kruh.'), show(0), () => say('Ucho je trojúhelník.'), show(1), show(2), () => say('A tělo je ovál, protáhlý kruh.', 'napad'), () => wait(900)], () => { choose(null); st.sawFind = 1; keep(0); deal(); });
  }

  // ---- 2. Slož si to ----
  function build(again) {
    const make = (items, onChange) => shapeBoard({ w: 480, h: 400, size: 96, items, art, colors: COLORS, locked: () => L.locked, onChange });
    const stage = (b) => room.replaceChildren(h('div.sl-pic', b.el), h('div.sl-row', b.tiles, b.acts), b.inks, L.foot);
    const own = () => {
      st.made ||= []; const ready = () => { if (st.made.length >= 5) offer('Mám hotovo ➜', close); else L.hideNext(); };
      const b = make(st.made, () => { keep(st.part > 1 ? 0 : Math.min(0.9, st.made.length / 6)); ready(); }); stage(b); ready();
      async function close() { const run = ++L.run; L.hideNext(); b.select(null); L.locked = true; passed(2); doll.react(); await say('Tohle je tvůj vlastní obrázek z tvarů. Příště z něj může být kresba.', 'napad'); if (!L.alive(run)) return; L.locked = false; offer('Další část ➜'); }
      say(st.made.length ? 'Tady je tvoje skládačka. Můžeš ji změnit, nebo přidat další tvary.' : 'Teď ty. Slož zvířátko, stroj nebo cokoli, co tě napadne. Vezmi si aspoň pět tvarů.', 'postoj'); if (st.made.length < 5) tips(['Co máš ráda? Z jakých tvarů by to šlo složit?', () => ['Ťukni na tvar a posuň ho, kam chceš.', b.tiles.firstChild], () => ['Začni třeba velkým oválem a k němu přidej kruh.', ...['oval', 'kruh'].map((q) => b.tiles.querySelector(`[data-k=${q}]`))]]);
    };
    if (st.sawBuild && !again) return own();
    const items = []; const b = make(items); stage(b); b.paint();
    const to = (f, ms = 700) => async (on) => { const t0 = performance.now(); const from = { ...items.at(-1) }; while (on()) { const p = Math.min(1, (performance.now() - t0) / ms); const e = p * p * (3 - 2 * p); const cur = items.at(-1); for (const [q, v] of Object.entries(f)) cur[q] = from[q] + (v - from[q]) * e; b.paint(); if (p === 1) return; await new Promise((ok) => requestAnimationFrame(ok)); } };
    const leaf = (a) => { const t = (a * Math.PI) / 180; return s('oval', 240 + Math.cos(t) * 78, 190 + Math.sin(t) * 78, 104, 60, a, '#e8584a'); };
    const petals = async (on) => { for (const a of [72, 144, 216, 288]) { if (!on()) return; items.unshift(leaf(a)); b.paint(); sfx.pop(); await wait(260); } };
    present([() => say('Vezmu si ovál.', 'postoj'), async () => { Object.assign(b.add('oval', 90, 330), { c: '#e8584a' }); b.paint(); sfx.pop(); await wait(300); }, () => say('Posunu ho, otočím a zvětším.'), to({ x: 318, y: 190 }), to({ r: 180 }), to({ r: 0, w: 104, h: 60 }, 500), () => say('Stejné lístky si zkopíruju.'), petals, async () => { items.push(s('kruh', 240, 190, 40, 40, 0, '#ffd45e')); b.select(items.at(-1)); await wait(200); }, to({ w: 84, h: 84 }, 500), () => say('Kruh doprostřed a mám kytičku.', 'napad'), () => wait(900)], () => { st.sawBuild = 1; keep(0); own(); });
  }

  // ---- 3. Od tvarů ke kresbě ----
  function sketch(again) {
    let k = st.part > 2 ? 0 : st.guide; const [count, tally] = counter(DRAW.length);
    const over = (g) => `<svg class="sl-guide" viewBox="0 0 360 320" width="100%" height="100%">${g.parts.map((p) => pale(p, 3)).join('')}</svg>`; const page = [box(0, 0, 360, 320, 12)];
    function deal() {
      const g = GUIDES[DRAW[k]]; const edge = g.parts.flatMap((p) => rim(p, 24)); let hidden = false; let strokes = 0; let told = false;
      const p = pad(360, 320, page, over(g), { size: 8, locked: () => L.locked, onStroke: () => { strokes++; if (hidden) return; if (p.near(edge, 13) >= 0.5) { if (!told) { told = true; say('Kresba drží tvar. Můžeš něco dokreslit, nebo tvary schovat.', 'napad'); } offer('Schovat tvary', hide); } else if (strokes % 14 === 0) hint('Kresli podle všech bledých tvarů. Ještě některé čekají.', 'premysli'); } });
      function hide() { hidden = true; p.el.classList.add('sl-bare'); sfx.pop(); say('Tvary jsou pryč a zůstala tvoje kresba. Dokresli, co ještě chybí.', 'napad'); offer(k + 1 < DRAW.length ? 'Další kresba ➜' : 'Mám hotovo', close); }
      function close() { k++; if (st.part < 3) st.guide = Math.min(DRAW.length - 1, Math.max(st.guide, k)); L.hideNext(); keep(Math.min(0.95, k / DRAW.length)); tally(k); if (k < DRAW.length) deal(); else { k = 0; L.offer('Mám hotovo'); room.querySelector('.wc-next').click(); } }
      room.replaceChildren(h('div.hl-round', h('div.hl-side', p.tools), h('div.hl-card', p.el)), count, L.foot); tally(k);
      say(k ? `Teď nakresli ${g.name}. Tvary ti napoví.` : `Teď ty. Podle bledých tvarů nakresli ${g.name}. Čáry nemusí být přesné.`, 'postoj'); tips(['Který tvar nakreslíš první?', 'Jeď tužkou po bledých čarách.', 'Obtáhni největší tvar a pak ty menší kolem něj.']);
    }
    if (st.sawSketch && !again) return deal();
    const g = GUIDES.snehulak; const p = pad(360, 320, page, over(g), { size: 8, locked: () => true }); room.replaceChildren(h('div.hl-round', h('div.hl-card', p.el)), L.foot);
    const trace = (q) => (on) => p.auto(rim(q, 32), on, 0); const eyes = async (on) => { for (const [x, y] of [[164, 128], [196, 128], [180, 212], [180, 244]]) await p.auto([[x, y], [x + 3, y + 1], [x, y + 3], [x - 2, y], [x + 2, y + 2]], on, 0); await p.auto([[180, 140], [206, 147], [180, 153]], on, 0); await p.auto([[132, 92], [228, 92]], on, 0); };
    present([() => say('Tady jsou dva kruhy a obdélník.', 'postoj'), () => say('Kreslím podle nich.', 'maluje'), ...g.parts.map(trace), eyes, () => say('Teď tvary schovám.'), async () => { p.el.classList.add('sl-bare'); await wait(700); }, () => say('A zůstal sněhulák.', 'napad'), () => wait(900)], () => { st.sawSketch = 1; keep(st.guide / 3); deal(); });
  }
  return [find, build, sketch];
});
