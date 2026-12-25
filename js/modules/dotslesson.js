// Lekce Tečkování má tři části: co udělají tečky zdálky, hustě a řídce, obrázek z teček.
// Podle Montessori: výslednou barvu Bibi zjistí sama pohledem zdálky a porovná ji s kartičkou. Obrázek se nehodnotí, stačí, aby byl vytečkovaný.
import { h, wait } from '../ui.js';
import { S } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { Stroke, ICON } from './paint.js';
import { vol, line, el, box } from '../art.js';

const INK = '#5b3a52'; const PAPER = '#fffdf8';
const C = { cervena: '#e8392f', oranzova: '#ff8a2b', zluta: '#ffd428', svetlezelena: '#8ccf3f', zelena: '#2f9a4b', svetlemodra: '#6fcdf2', modra: '#3180e4', fialova: '#8a55cf', ruzova: '#ff7eb0', hneda: '#8a5632' };
const NAME = { '#e8392f': 'červená', '#ff8a2b': 'oranžová', '#ffd428': 'žlutá', '#8ccf3f': 'světle zelená', '#2f9a4b': 'zelená', '#6fcdf2': 'světle modrá', '#3180e4': 'modrá', '#8a55cf': 'fialová', '#ff7eb0': 'růžová', '#8a5632': 'hnědá', '#fbc4da': 'světle růžová', '#b4532a': 'cihlová', '#b9e3f7': 'ledová', '#b3aee8': 'levandulová', '#7f8ea8': 'šedomodrá' };
const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const far2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
const svg = (w, ht, inner) => `<svg viewBox="0 0 ${w} ${ht}" width="100%" height="100%">${inner}</svg>`;
const edge = (d, w = 6, o = 1) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" opacity="${o}"/>`;
const probe = document.createElement('canvas').getContext('2d'); const within = (d) => { const p = new Path2D(d); return (x, y) => probe.isPointInPath(p, x, y); };
// Rozhozené body uvnitř tvaru, odstup drží gap(x, y); keep = pořadí po sloupcích, aby bylo vidět, jak tečky přibývají
function scatter(d, gap, [x1, y1, x2, y2], tries = 5000) {
  const ok = within(d); const out = []; for (let i = 0; i < tries; i++) { const x = x1 + Math.random() * (x2 - x1); const y = y1 + Math.random() * (y2 - y1); if (!ok(x, y)) continue; const g = gap(x, y); if (g && out.every(([a, b]) => (a - x) ** 2 + (b - y) ** 2 > g * g)) out.push([x, y]); }
  return out.sort((a, b) => a[0] - b[0]);
}

// Papír na tečkování s barvami a gumou. pick = kolik barev může být vybraných najednou (dvě se střídají).
function dotPad(w, ht, areas, over, colors, { locked, onStroke, size = 9, pick = 1, melt = 0.06 }) {
  const cv = h('canvas', { width: w * 2, height: ht * 2 }); const x = cv.getContext('2d', { willReadFrequently: true }); x.scale(2, 2);
  const clip = new Path2D(); areas.forEach((d) => clip.addPath(new Path2D(d))); x.fillStyle = PAPER; x.fill(clip); x.clip(clip); x.scale(0.5, 0.5);
  const sheet = h('div.hl-pad.tk-pad', { style: `aspect-ratio:${w} / ${ht}` }, cv, h('div.hl-over', { html: over })); const mini = h('canvas.tk-mini', { width: 2, height: 2 }); const frame = h('div.tk-frame', sheet, mini);
  let on = colors.slice(0, pick); let rub = false; let s = null; let id = null; let penSeen = false; let r = null; let away = false;
  const add = (e) => s.add(((e.clientX - r.left) / r.width) * w * 2, ((e.clientY - r.top) / r.height) * ht * 2, e.timeStamp, 0);
  sheet.addEventListener('pointerdown', (e) => {
    e.preventDefault(); if (e.pointerType === 'pen') penSeen = true; else if (e.pointerType === 'touch' && penSeen && S().settings.penOnly) return; // dlaň opřená o papír
    if (away || locked() || (s && e.pointerType !== 'pen')) return; id = e.pointerId; try { sheet.setPointerCapture(id); } catch (err) { /* už je pryč */ } r = sheet.getBoundingClientRect(); s = rub ? new Stroke(x, 'guma', PAPER, 26) : new Stroke(x, 'tecky', on[0], size * 2, on[1]); add(e);
  });
  sheet.addEventListener('pointermove', (e) => { if (!s || e.pointerId !== id) return; const all = e.getCoalescedEvents?.() || []; for (const q of all.length ? all : [e]) add(q); });
  for (const k of ['pointerup', 'pointercancel']) sheet.addEventListener(k, (e) => { if (!s || e.pointerId !== id) return; s.end(); s = null; onStroke?.(); });
  for (const k of ['touchstart', 'touchmove']) sheet.addEventListener(k, (e) => e.preventDefault(), { passive: false });
  const inks = colors.map((c) => h('button.pt-ink', { 'aria-label': NAME[c], title: NAME[c], style: `--c:${c}`, onclick: () => { sfx.tap(); if (rub || pick === 1) { if (pick === 1) on = [c]; else if (!on.includes(c)) on = [...on, c].slice(-pick); } else if (on.includes(c)) on = on.length > 1 ? on.filter((q) => q !== c) : on; else on = [...on, c].slice(-pick); rub = false; face(); } }));
  const guma = h('button.pt-btn', { 'aria-label': 'Guma', title: 'Guma', html: ICON.guma('').replaceAll('#2a2233', INK), onclick: () => { sfx.tap(); rub = true; face(); } });
  const face = () => { inks.forEach((b, i) => b.classList.toggle('on', !rub && on.includes(colors[i]))); guma.classList.toggle('on', rub); }; face();
  const small = h('canvas', { width: w / 2, height: ht / 2 }); const sx = small.getContext('2d', { willReadFrequently: true }); const all = [PAPER, ...colors].map(rgb);
  return {
    el: frame, tools: h('div.hl-tools', ...inks, guma), get away() { return away; },
    // Kolik místa v test(x, y) zakrývají tečky a jaký díl místa má která barva
    look(test) {
      sx.clearRect(0, 0, small.width, small.height); sx.drawImage(cv, 0, 0, small.width, small.height); const p = sx.getImageData(0, 0, small.width, small.height).data; const got = all.map(() => 0); const sum = [0, 0, 0]; let n = 0;
      for (let j = 0; j < small.height; j += 2) for (let i = 0; i < small.width; i += 2) { const o = (j * small.width + i) * 4; if (p[o + 3] < 250 || !test(i * 2, j * 2)) continue; const q = [p[o], p[o + 1], p[o + 2]]; let best = 0; all.forEach((c, k) => { if (far2(c, q) < far2(all[best], q)) best = k; }); got[best]++; n++; q.forEach((v, k) => { sum[k] += v; }); }
      return { cover: n ? 1 - got[0] / n : 0, by: got.slice(1).map((v) => v / (n || 1)), mean: `rgb(${sum.map((v) => Math.round(v / (n || 1))).join(',')})` };
    },
    // melt = do jaké velikosti se tečky slijí. Pohled zdálky: papír se zmenší tolik, že tečky přestanou být vidět jednotlivě
    far(yes) {
      away = yes; if (yes) { let from = cv; let k = 1; while (k > melt) { k /= 2; const c = h('canvas', { width: Math.round(cv.width * k), height: Math.round(cv.height * k) }); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, c.width, c.height); from = c; } mini.width = w / 2; mini.height = ht / 2; const g = mini.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(from, 0, 0, mini.width, mini.height); }
      frame.classList.toggle('far', yes);
    },
    // Muchomůrka tečkuje sama: body v souřadnicích papíru, barvy se střídají
    async auto(points, cols, live, ms = 1600, rad = size) {
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches; const t0 = performance.now(); let i = 0;
      while (i < points.length) { if (!live()) return; const to = still ? points.length : Math.min(points.length, Math.ceil(((performance.now() - t0) / ms) * points.length)); for (; i < to; i++) new Stroke(x, 'tecky', cols[i % cols.length], rad * 2).add(points[i][0] * 2, points[i][1] * 2, 0, 0); await new Promise((ok) => requestAnimationFrame(ok)); }
    },
  };
}

// ---- 1. část: dvojice barev v poli 360 × 320, others = kartičky, které k obrázku nesedí ----
const DROP = 'M180 40C214 104 270 146 270 204A90 86 0 0 1 90 204C90 146 146 104 180 40Z';
const PAIRS = [
  { a: C.cervena, b: C.zluta, d: 'M180 44L215 124L302 132L236 190L256 276L180 230L104 276L124 190L58 132L145 124Z', others: ['#5fae5a', '#8a6fd0'] },
  { a: C.svetlemodra, b: C.zluta, d: 'M180 278C96 214 62 166 74 116C88 62 154 58 180 106C206 58 272 62 286 116C298 166 264 214 180 278Z', others: ['#f0a070', '#a98be0'] },
  { a: C.cervena, b: C.zelena, d: el(180, 162, 104), others: ['#7fb4ea', '#f2a6c4'] },
];
// ---- 2. část: sun = odkud svítí, r = jak daleko je od středu ke kraji ----
const SHAPES = {
  hribek: { d: ['M68 172Q78 50 180 48Q282 50 292 172Q180 204 68 172Z', 'M150 186Q156 246 138 286H222Q204 246 210 186Z'], c: [180, 150], r: 100, sun: [1, -0.7] },
  musle: { name: 'mušli', ink: C.fialova, d: ['M180 276L150 254C96 236 62 182 78 128Q98 58 180 54Q262 58 282 128C298 182 264 236 210 254Z'], extra: [-68, -34, 0, 34, 68].map((q) => `<path d="M${180 + q * 0.2} 250Q${180 + q * 0.9} 160 ${180 + q} ${66 + Math.abs(q) * 0.32}" fill="none" stroke="${INK}" stroke-width="3" opacity=".45"/>`).join(''), c: [180, 158], r: 100, sun: [-1, -0.8] },
  rybka: { name: 'rybku', ink: C.modra, d: ['M56 178C70 116 130 92 184 96C232 100 262 136 274 162L326 118Q312 176 326 236L274 194C262 220 232 256 184 260C130 264 70 240 56 178Z'], extra: `<circle cx="104" cy="160" r="8" fill="${INK}"/>${line('M66 196Q84 204 96 194', INK, 5)}`, c: [180, 178], r: 92, sun: [1, -0.9] },
  balon: { name: 'balón', ink: C.cervena, d: ['M180 30C244 30 284 80 280 138C276 194 226 240 188 248H172C134 240 84 194 80 138C76 80 116 30 180 30Z', 'M180 248L196 270H164Z'], extra: line('M180 272Q164 290 182 304T176 318', INK, 4), c: [180, 138], r: 104, sun: [-1, -0.2] },
};
const ORDER = ['musle', 'rybka', 'balon'];
const sunMark = ([x, y]) => `<image href="img/technika/slunce.webp" x="${x < 0 ? 2 : 290}" y="${y < -0.4 ? 2 : 100}" width="68" height="68"/>`;
const outline = (s) => svg(360, 320, `${s.d.map((d) => edge(d)).join('')}${s.extra || ''}${sunMark(s.sun)}`);
const sideOf = (s) => { const n = Math.hypot(...s.sun); return (x, y) => ((x - s.c[0]) * s.sun[0] + (y - s.c[1]) * s.sun[1]) / n / s.r; }; // 1 = ke slunci, -1 = od slunce
// ---- 3. část: strom v poli 640 × 400 ----
const CROWN = 'M320 34C396 20 452 62 462 112C506 130 512 196 464 216C440 256 372 262 320 246C268 262 200 256 176 216C128 196 134 130 178 112C188 62 244 20 320 34Z'; const TRUNK = 'M296 252Q302 310 276 352H364Q338 310 344 252Q320 258 296 252Z'; const GROUND = 'M0 344Q160 328 320 340T640 334V400H0Z';
const SEASONS = { jaro: ['Jaro', ['#ff7eb0', '#fbc4da', C.svetlezelena, C.zelena, C.hneda, C.svetlemodra]], leto: ['Léto', [C.zelena, C.svetlezelena, C.zluta, C.cervena, C.hneda, C.svetlemodra]], podzim: ['Podzim', [C.oranzova, C.zluta, C.cervena, '#b4532a', C.hneda, C.svetlezelena]], zima: ['Zima', ['#b9e3f7', C.svetlemodra, '#b3aee8', '#7f8ea8', C.hneda, C.modra]] };

export const dotsLesson = () => partsLesson({
  id: 'tecky', names: ['Co udělají tečky zdálky?', 'Hustě a řídce', 'Obrázek z teček'], state: { pair: 0, shape: 0 }, // kolik dvojic a tvarů je hotových
  learned: 'Lekce je hotová. V editoru teď najdeš tečkovací štětec.', again: 'Zblízka jsou to tečky, zdálky obrázek.',
  exits: [['tecky', 'tecky', 'Malovat tečkami']],
}, (L) => {
  const { st, doll, room, say, keep, present, offer, passed } = L; let timer = 0; const later = (f, ms) => { clearTimeout(timer); const run = L.run; timer = setTimeout(() => { if (L.alive(run)) f(); }, ms); };
  const counter = (n) => { const c = h('div.wc-count'); return [c, (k) => c.replaceChildren(...Array.from({ length: n }, (_, i) => h(`i${i < k ? '.on' : ''}`)))]; }; const anywhere = () => true;
  // Tlačítko, kterým se jde kdykoli podívat zdálky a zase zpět
  const eye = (p) => { const b = h('button.btn.tk-eye', { onclick: () => { sfx.tap(); if (L.locked) return; p.far(!p.away); b.textContent = p.away ? 'Zpátky blíž' : 'Zdálky'; } }, 'Zdálky'); return b; };

  // ---- 1. Co udělají tečky zdálky? ----
  function eyes(again) {
    let k = st.part > 0 ? 0 : st.pair; const [count, tally] = counter(PAIRS.length); const cards = h('div.tk-cards'); const right = h('div.hl-side');
    function deal() {
      const q = PAIRS[k]; let tries = 0; let ready = false; const card = h('div.hl-card.tk-card');
      const p = dotPad(360, 320, [q.d], svg(360, 320, edge(q.d)), [q.a, q.b], { melt: 0.03, locked: () => L.locked, onStroke: () => {
        const { cover, by } = p.look(anywhere); tries++; const [a, b] = by;
        if (cover > 0.5 && a > 0.16 && b > 0.16) { if (!ready) say('Tečky jsou hustě vedle sebe. Teď se podívej zdálky.', 'postoj'); ready = true; return offer('Podívat se zdálky', away); }
        ready = false; L.hideNext(); if (tries % 3) return;
        say(Math.min(a, b) < 0.05 ? 'Mezi tečky přidej i druhou barvu.' : cover > 0.5 ? `Jedné barvy je málo. Přidej tečky, kde je ${NAME[a < b ? q.a : q.b]}.` : 'Ještě jsou tu velké mezery. Přidej další tečky.', 'premysli');
      } });
      card.append(p.el); const main = h('div.hl-round', h('div.hl-side', p.tools), card, right); right.replaceChildren(); room.replaceChildren(main, count, L.foot); tally(k);
      async function away() {
        const run = ++L.run; L.hideNext(); p.far(true); const { mean } = p.look(anywhere); const list = [mean, ...q.others]; list.push(...list.splice(0, k)); p.tools.hidden = true; p.tools.before(cards); cards.replaceChildren(...list.map((c) => h('button.tk-swatch', { 'aria-label': 'Kartička s barvou', style: `--c:${c}`, onclick: (e) => put(c, e.currentTarget) })));
        await wait(700); if (L.alive(run)) say('Jakou barvu vidíš? Polož kartičku vedle obrázku a porovnej.', 'premysli');
        let ok = false;
        function put(c, b) {
          sfx.tap(); card.style.background = c; [...cards.children].forEach((o) => o.classList.toggle('on', o === b)); if (ok) return; if (c !== mean) return void say('Porovnej ji s obrázkem. Je opravdu stejná?', 'premysli');
          ok = true; k++; if (st.part < 1) st.pair = Math.min(PAIRS.length - 1, k); if (k >= PAIRS.length) passed(1); else keep(st.part ? 0 : k / PAIRS.length); tally(k); doll.react(); sfx.pop();
          const near = eye(p); near.textContent = 'Zpátky blíž'; right.replaceChildren(near); say('Barvy se nesmíchaly na papíře. Spojilo je až tvoje oko.', 'napad');
          if (k < PAIRS.length) offer('Další dvě barvy ➜', () => { L.run++; L.hideNext(); deal(); }); else offer('Další část ➜');
        }
      }
      say(k ? 'Zkus jiné dvě barvy. Co z nich zdálky bude?' : 'Teď ty. Vytečkuj hvězdu dvěma barvami. Tečky dávej hustě vedle sebe.', 'postoj');
    }
    if (st.sawFar && !again) return deal();
    const p = dotPad(360, 320, [DROP], svg(360, 320, edge(DROP)), [C.modra, C.cervena], { melt: 0.03, locked: () => true }); room.replaceChildren(h('div.hl-round', h('div.hl-card.tk-card', p.el)), L.foot);
    const grid = [[], []]; const inside = within(DROP); for (let i = 0; i < 17; i++) for (let j = 0; j < 13; j++) { const q = [82 + j * 16 + (i % 2) * 8 + Math.random() * 3, 44 + i * 15 + Math.random() * 3]; if (inside(...q)) grid[(j + (i >> 1)) % 2].push(q); } // barvy se střídají, sousedí vždy modrá s červenou
    present([() => say('Udělám modré tečky.', 'maluje'), (on) => p.auto(grid[0], [C.modra], on), () => say('A mezi ně červené.'), (on) => p.auto(grid[1], [C.cervena], on), () => say('Teď půjdu od obrázku dál.', 'postoj'), async () => { p.far(true); await wait(1300); }, () => say('Zdálky tečky nevidím. Vidím fialovou.', 'napad'), () => wait(800)], () => { st.sawFar = 1; keep(0); k = again ? 0 : k; deal(); });
  }

  // ---- 2. Hustě a řídce ----
  function dense(again) {
    let k = st.part > 1 ? 0 : st.shape; const [count, tally] = counter(ORDER.length);
    function deal() {
      const s = SHAPES[ORDER[k]]; const side = sideOf(s); let tries = 0; let ok = false;
      const p = dotPad(360, 320, s.d, outline(s), [s.ink], { size: 6, locked: () => L.locked, onStroke: () => later(check, 700) });
      function check() {
        const shade = p.look((x, y) => side(x, y) < -0.3).cover; const lit = p.look((x, y) => side(x, y) > 0.3).cover; tries++;
        if (shade > 0.26 && shade > lit + 0.12 && lit > 0.015) { if (!ok) { ok = true; say('Kde jsou tečky blíž u sebe, tam je stín. Můžeš ještě přidat, nebo jít dál.', 'napad'); } return offer(k + 1 < ORDER.length ? 'Další obrázek ➜' : 'Další část ➜', close); }
        ok = false; L.hideNext(); if (lit > 0.2 && lit >= shade - 0.05) return void say('Kde je sluníčko? Tam nech tečky daleko od sebe. Na druhé straně jich přidej.', 'premysli');
        if (tries % 4 === 0) say(shade <= 0.26 || lit > 0.015 ? 'Na straně od sluníčka přidej tečky, ještě blíž k sobě.' : 'Pár teček dej i na světlou stranu, daleko od sebe.', 'premysli');
      }
      function close() { clearTimeout(timer); L.run++; k++; if (st.part < 2) st.shape = Math.min(ORDER.length - 1, k); L.hideNext(); tally(k); if (k < ORDER.length) { keep(st.part > 1 ? 0 : k / ORDER.length); return deal(); } k = 0; passed(2); offer('Další část ➜'); room.querySelector('.wc-next').click(); }
      room.replaceChildren(h('div.hl-round', h('div.hl-side', p.tools), h('div.hl-card', p.el), h('div.hl-side', eye(p))), count, L.foot); tally(k);
      say(k ? `Teď vystínuj ${s.name}. Pozor, sluníčko svítí odjinud.` : 'Teď ty. Vystínuj mušli tečkami. Kde je stín, tam jich dej hodně blízko sebe.', 'postoj');
    }
    if (st.sawDense && !again) return deal();
    const s = SHAPES.hribek; const side = sideOf(s); const p = dotPad(360, 320, s.d, outline(s), [C.hneda], { size: 6, locked: () => true }); room.replaceChildren(h('div.hl-round', h('div.hl-card', p.el)), L.foot);
    const both = s.d.join(''); const area = [60, 44, 300, 290]; const some = (a, b, g) => scatter(both, (x, y) => (side(x, y) >= a && side(x, y) < b ? g : 0), area, 9000);
    present([() => say('Sluníčko svítí na hříbek zprava.', 'postoj'), () => say('Tady dám tečky řídce.', 'maluje'), (on) => p.auto(some(0.15, 9, 36), [C.hneda], on, 1200), () => say('Dál od sluníčka je dávám blíž k sobě.'), (on) => p.auto(some(-0.4, 0.15, 21), [C.hneda], on, 1400), (on) => p.auto(some(-9, -0.4, 13), [C.hneda], on, 1800), () => say('A hříbek je kulatý.', 'napad'), () => wait(800)], () => { st.sawDense = 1; keep(st.part > 1 ? 0 : st.shape / 3); deal(); });
  }

  // ---- 3. Obrázek z teček ----
  function picture(again) {
    const whole = [box(0, 0, 640, 400, 12)];
    function choose() {
      L.run++; L.hideNext(); room.replaceChildren(h('div.tk-seasons', ...Object.entries(SEASONS).map(([id, [name, cs]]) => h('button.tk-season', { onclick: () => { sfx.tap(); st.season = id; keep(st.part > 2 ? 0 : 0.2); own(); } }, h('span', ...cs.slice(0, 4).map((c) => h('i', { style: `--c:${c}` }))), h('b', name)))), L.foot);
      say('Vytečkuješ strom. Které roční období si vybereš?', 'postoj');
    }
    function own() {
      const cols = SEASONS[st.season][1]; const inC = within(CROWN); const inT = within(TRUNK); const inG = within(GROUND); let tries = 0; let ok = false;
      const p = dotPad(640, 400, whole, svg(640, 400, edge(CROWN, 4, 0.4) + edge(TRUNK, 4, 0.4) + `<path d="M0 344Q160 328 320 340T640 334" fill="none" stroke="${INK}" stroke-width="4" opacity=".4"/>`), cols, { size: 9, pick: 2, locked: () => L.locked, onStroke: () => later(check, 500) });
      function check() {
        const c = p.look(inC); const parts = [c.cover > 0.36, c.by.filter((v) => v > 0.05).length > 1, p.look(inT).cover > 0.28, p.look(inG).cover > 0.2]; tries++; if (st.part < 3) keep(0.2 + parts.filter(Boolean).length * 0.17);
        const miss = parts.indexOf(false); if (miss < 0) { if (!ok) { ok = true; doll.react(); say('Strom je celý z teček. Podívej se na něj i zdálky.', 'napad'); } return offer('Mám hotovo'); }
        ok = false; L.hideNext(); if (tries % 4 === 0) say(['Koruna má ještě velké mezery. Přidej další tečky.', 'Přidej do koruny ještě jednu barvu.', 'Ještě chybí kmen.', 'Ještě chybí zem pod stromem.'][miss], 'premysli');
      }
      room.replaceChildren(h('div.tk-wide', p.el), h('div.tk-row', p.tools, eye(p), h('button.btn.tk-eye', { onclick: () => { sfx.tap(); if (!L.locked) choose(); } }, 'Jiné období')), L.foot);
      say('Vyber jednu nebo dvě barvy. Dvě se budou samy střídat. Vytečkuj korunu, kmen i zem.', 'postoj');
    }
    if (st.sawPicture && !again) return st.season && st.part < 3 ? own() : choose();
    const p = dotPad(640, 400, whole, '', [C.ruzova], { locked: () => true }); room.replaceChildren(h('div.tk-wide', p.el), L.foot);
    const petals = [0, 60, 120, 180, 240, 300].flatMap((a) => { const t = (a * Math.PI) / 180; const x = 320 + Math.cos(t) * 74; const y = 150 + Math.sin(t) * 74; return scatter(el(x, y, 40), () => 17, [x - 40, y - 40, x + 40, y + 40], 700); }); const mid = scatter(el(320, 150, 32), () => 15, [286, 116, 354, 184], 900);
    const stem = Array.from({ length: 12 }, (_, i) => [320 + Math.sin(i / 3) * 6, 268 + i * 11]); const leaf = [...scatter('M326 350Q350 296 414 300Q400 352 326 350Z', () => 16, [320, 290, 420, 356], 900), ...scatter('M316 372Q290 322 228 330Q246 378 316 372Z', () => 16, [220, 320, 320, 380], 900)];
    present([() => say('Tečkuju okvětní lístky. Dvě barvy se střídají.', 'maluje'), (on) => p.auto(petals, [C.ruzova, C.fialova], on, 2200), () => say('Střed udělám žlutý a oranžový.'), (on) => p.auto(mid, [C.zluta, C.oranzova], on, 900), () => say('A přidám stonek s listy.'), (on) => p.auto([...stem, ...leaf], [C.zelena, C.svetlezelena], on, 1500), async () => { p.far(true); await wait(1200); }, () => say('Zdálky je z teček květina.', 'napad'), () => wait(800)], () => { st.sawPicture = 1; keep(0.1); choose(); });
  }
  return [eyes, dense, picture];
});
