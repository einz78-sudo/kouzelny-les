// Miska na míchání barev. Kapky barvy leží v mřížce buněk a míchání je opravdu posouvá, takže se nejdřív mramorují a pak splynou.
// Používá ji lekce (js/modules/mixlesson.js) i paleta v editoru (js/modules/paint.js).
import { h } from './ui.js';
import { note } from './speech.js';

export const POTS = [['r', '#e8392f', 'červená'], ['y', '#ffd428', 'žlutá'], ['b', '#3180e4', 'modrá'], ['w', '#fffdf8', 'bílá'], ['k', '#2a2233', 'černá']];
const KEYS = ['r', 'y', 'b', 'w', 'k'];
const none = () => ({ r: 0, y: 0, b: 0, w: 0, k: 0 });
const N = 120; const R = N / 2 - 3; // mřížka a vnitřní poloměr misky
export const FULL = 8; // víc kapek se do misky nevejde

// Barvy v rozích krychle červená × žlutá × modrá (malířský kruh), mezi nimi se přechází plynule.
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const CORNER = ['#fffdf8', '#e8392f', '#ffd428', '#f78a24', '#3180e4', '#8a3bb0', '#55b63a', '#75503a'].map(hex); // index = r + 2y + 4b
const DARK = hex('#2a2233'); const out = [0, 0, 0];
function blend(r, y, b, w, k) {
  const m = Math.max(r, y, b) || 1; const all = r + y + b + w + k || 1; const p = [r / m, y / m, b / m]; const light = w / all; const dark = k / all;
  for (let c = 0; c < 3; c++) {
    let v = 0; for (let i = 0; i < 8; i++) v += CORNER[i][c] * (i & 1 ? p[0] : 1 - p[0]) * (i & 2 ? p[1] : 1 - p[1]) * (i & 4 ? p[2] : 1 - p[2]);
    out[c] = v * (1 - light - dark) + CORNER[0][c] * light + DARK[c] * dark;
  }
  return out;
}
export const mixColor = (n) => `#${blend(n.r || 0, n.y || 0, n.b || 0, n.w || 0, n.k || 0).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
// Jak se barva jmenuje.
const LEAN = { ry: ['červenooranžová', 'žlutooranžová'], yb: ['žlutozelená', 'modrozelená'], rb: ['červenofialová', 'modrofialová'] };
export function mixName(n) {
  const has = ['r', 'y', 'b'].filter((k) => n[k]); const id = has.join(''); const [p, q] = has;
  if (!id) return { name: n.w && n.k ? 'šedá' : n.k ? 'černá' : 'bílá' };
  const name = LEAN[id] && n[p] !== n[q] && !n.w && !n.k ? LEAN[id][n[p] > n[q] ? 0 : 1] : { r: 'červená', y: 'žlutá', b: 'modrá', ry: 'oranžová', yb: 'zelená', rb: 'fialová', ryb: 'hnědá' }[id];
  if (n.w && n.k) return { name: `šedavě ${name}` };
  return { name: n.w ? (id === 'r' ? 'růžová' : `světle ${name}`) : n.k ? (id === 'y' ? 'olivová' : `tmavě ${name}`) : name };
}

// onReady(počty kapek): barva je hladce rozmíchaná. onChange(počty): přibyla kapka nebo se miska umyla.
export function bowl({ onReady = () => {}, onChange = () => {}, onFull = () => {} } = {}) {
  let cell = KEYS.map(() => new Float32Array(N * N)); let count = none(); let total = 0;
  let settled = true; let settling = 0; let drawing = false; let at = null; let spin = Math.random() * 6; let gone = 0; let washes = 0; let heard = 0;
  const cv = h('canvas', { width: N, height: N }); const x = cv.getContext('2d'); const img = x.createImageData(N, N);
  const el = h('div.bowl', { role: 'img', 'aria-label': 'Miska na míchání' }, h('img', { src: 'img/miska.webp', alt: '', draggable: 'false' }), cv);
  const inside = (i, j) => Math.hypot(i - N / 2 + 0.5, j - N / 2 + 0.5) < R;

  function paint() {
    drawing = false; const d = img.data;
    for (let i = 0; i < N * N; i++) {
      const r = cell[0][i]; const y = cell[1][i]; const b = cell[2][i]; const w = cell[3][i]; const k = cell[4][i]; const sum = r + y + b + w + k; const a = Math.min(1, Math.max(0, (sum - 0.18) / 0.22));
      if (!a) { d[i * 4 + 3] = 0; continue; }
      const c = blend(r, y, b, w, k); const rim = sum < 0.62 ? 0.84 + 0.16 * Math.max(0, (sum - 0.3) / 0.32) : 1; // tmavší okraj louže
      d[i * 4] = c[0] * rim; d[i * 4 + 1] = c[1] * rim; d[i * 4 + 2] = c[2] * rim; d[i * 4 + 3] = a * 255;
    }
    x.putImageData(img, 0, 0);
  }
  const redraw = () => { if (!drawing) { drawing = true; requestAnimationFrame(paint); } };

  // Jeden kousek pohybu: barva pod prstem se posune ve směru tahu a trochu se spojí s okolím.
  function push(px, py, dx, dy) {
    const rad = N * 0.2; const x1 = Math.max(1, Math.floor(px - rad)); const x2 = Math.min(N - 2, Math.ceil(px + rad)); const y1 = Math.max(1, Math.floor(py - rad)); const y2 = Math.min(N - 2, Math.ceil(py + rad));
    cell.forEach((f, k) => {
      if (!count[KEYS[k]]) return; const old = f.slice();
      for (let j = y1; j <= y2; j++) for (let i = x1; i <= x2; i++) {
        const q = 1 - ((i - px) ** 2 + (j - py) ** 2) / (rad * rad); if (q <= 0 || !inside(i, j)) continue;
        const s = q * q * (3 - 2 * q); let u = i - dx * s; let v = j - dy * s; if (!inside(u, v)) { u = i; v = j; }
        const a = u | 0; const b = v | 0; const fu = u - a; const fv = v - b; const o = b * N + a;
        const moved = (old[o] * (1 - fu) + old[o + 1] * fu) * (1 - fv) + (old[o + N] * (1 - fu) + old[o + N + 1] * fu) * fv;
        const c = j * N + i; const near = (old[c - 1] + old[c + 1] + old[c - N] + old[c + N]) / 4; f[c] = moved + (near - moved) * 0.12 * s;
      }
    });
  }
  function stir(p) {
    if (at && total) {
      const dx = p[0] - at[0]; const dy = p[1] - at[1]; const len = Math.hypot(dx, dy); if (len < 0.4) return;
      const n = Math.ceil(len / 5); for (let i = 1; i <= n; i++) push(at[0] + (dx * i) / n, at[1] + (dy * i) / n, dx / n, dy / n);
      heard += len; if (heard > 46) { heard = 0; note(240 + Math.random() * 60, 0, 0.1, 'sine', 0.03); }
      if (!settled && !settling && rough() < 0.42) settle(); redraw();
    }
    at = p;
  }
  // 1 = barvy leží vedle sebe, 0 = úplně splynuly
  function rough() {
    const mean = KEYS.map((k) => count[k] / total); const top = 2 * mean.reduce((s, p) => s + p * (1 - p), 0); if (top < 0.01) return 0; let dev = 0; let mass = 0;
    for (let i = 0; i < N * N; i++) { const s = cell[0][i] + cell[1][i] + cell[2][i] + cell[3][i] + cell[4][i]; if (s < 0.1) continue; mass += s; for (let k = 0; k < 5; k++) dev += Math.abs(cell[k][i] - mean[k] * s); }
    return dev / mass / top;
  }
  function settle() {
    const run = (settling = Math.random()); const mean = KEYS.map((k) => count[k] / total); let n = 0;
    const tick = () => {
      if (settling !== run) return; n++;
      for (let i = 0; i < N * N; i++) { const s = cell[0][i] + cell[1][i] + cell[2][i] + cell[3][i] + cell[4][i]; if (s) for (let k = 0; k < 5; k++) cell[k][i] += (mean[k] * s - cell[k][i]) * 0.09; }
      paint(); if (n < 46) requestAnimationFrame(tick); else { settling = 0; settled = true; onReady({ ...count }); }
    };
    requestAnimationFrame(tick);
  }
  function drop(key) {
    if (total >= FULL) { onFull(); return false; }
    const k = KEYS.indexOf(key); const far = total ? N * 0.17 : N * 0.13; spin += total ? 2.4 : 0; const cx = N / 2 + Math.cos(spin) * far; const cy = N / 2 + Math.sin(spin) * far; const rad = N * 0.205;
    count[key]++; total++; settling = 0; settled = KEYS.filter((q) => count[q]).length < 2; const birth = performance.now(); let grown = 0; const run = ++gone;
    const grow = () => { // kapka se rozlije
      if (run > gone || !count[key]) return; const g = Math.min(1, (performance.now() - birth) / 320); const step = g - grown; grown = g;
      for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const q = 1 - Math.hypot(i - cx, j - cy) / (rad * (0.5 + 0.5 * g)); if (q > 0 && inside(i, j)) cell[k][j * N + i] += Math.min(1, q * 2.4) * step * 1.25; }
      redraw(); if (g < 1) requestAnimationFrame(grow);
    };
    grow(); note(520 + k * 90, 0, 0.12, 'sine', 0.08); onChange({ ...count }); return true;
  }
  function wash() { washes++; gone++; cell = KEYS.map(() => new Float32Array(N * N)); count = none(); total = 0; settling = 0; settled = true; at = null; redraw(); onChange({ ...count }); }

  const spot = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * N, ((e.clientY - r.top) / r.height) * N]; }; let held = null;
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); if (held !== null || el.dataset.locked) return; held = e.pointerId; try { el.setPointerCapture(held); } catch (err) { /* už je pryč */ } at = spot(e); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === held && !el.dataset.locked) for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) stir(spot(q)); });
  for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, (e) => { if (e.pointerId === held) { held = null; at = null; } });
  for (const t of ['touchstart', 'touchmove']) el.addEventListener(t, (e) => e.preventDefault(), { passive: false });

  // Předvedení: štětec sám krouží miskou, dokud barvy nesplynou.
  async function show(alive) {
    const brush = h('img.bowl-brush', { src: 'img/stetec.webp', alt: '' }); el.append(brush); at = null; const t0 = performance.now();
    await new Promise((ok) => {
      const tick = () => {
        if (!alive() || !el.isConnected || settled || performance.now() - t0 > 9000) return ok();
        const t = (performance.now() - t0) / 1000; const rad = N * (0.2 + 0.1 * Math.sin(t * 1.7)); const p = [N / 2 + Math.cos(t * 4.6) * rad, N / 2 + Math.sin(t * 4.6) * rad]; stir(p);
        brush.style.left = `${(p[0] / N) * 84 + 8}%`; brush.style.top = `${(p[1] / N) * 84 + 8}%`; requestAnimationFrame(tick);
      }; tick();
    });
    brush.remove(); at = null;
  }
  return { el, drop, wash, show, washes: () => washes, count: () => ({ ...count }), total: () => total };
}

// Kelímky s barvami k misce. Kapka z kelímku přeletí do misky.
export function pots(b, keys, before = () => true) {
  const row = h('div.mx-pots'); const make = (k) => {
    const [, c, name] = POTS.find((p) => p[0] === k);
    return h('button.mx-pot', { 'aria-label': name, 'data-k': k, onclick: (e) => { if (before() !== false) fling(b, e.currentTarget, k, c); } }, h('img', { src: `img/barva-${k}.webp`, alt: '', draggable: 'false' }));
  };
  row.append(...keys.map(make)); return { el: row, pot: (k) => row.querySelector(`[data-k=${k}]`) };
}
export function fling(b, from, k, color) {
  if (b.total() >= FULL || matchMedia('(prefers-reduced-motion: reduce)').matches) return b.drop(k);
  const a = from.getBoundingClientRect(); const z = b.el.getBoundingClientRect(); const d = h('i.mx-drop', { style: `background:${color};left:${a.left + a.width / 2}px;top:${a.top + 8}px` }); document.body.append(d);
  const w = b.washes(); const X = z.left + z.width / 2 - a.left - a.width / 2; const Y = z.top + z.height / 2 - a.top - 8;
  d.animate([{ transform: 'none' }, { transform: `translate(${X / 2}px, ${Math.min(Y, 0) - 50}px)`, offset: 0.55 }, { transform: `translate(${X}px, ${Y}px)` }], { duration: 380, easing: 'ease-in' }).onfinish = () => { d.remove(); if (b.el.isConnected && w === b.washes()) b.drop(k); }; // umytá miska letící kapku nechce
  return true;
}
