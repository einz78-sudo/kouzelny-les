// Otisky a tiskátka: lekce Otisky, tiskátka v editoru a skicák. Otisk je jednobarevný, má zrno a s každým dalším otiskem na jedno namočení bledne.
import { h } from './ui.js';
import { el, box, vol, line, draw } from './art.js';
import { pathOf, place } from './shapes.js';

const INK = '#5b3a52';
// ---- Otisky v poli 100 × 100 kolem bodu 0, 0. on = kde zůstane barva, off = kde se věc papíru nedotkla, cut = tenké čáry bez barvy [cesta, tloušťka] ----
const LEAF = 'M0 47Q-4 40-6 36Q-34 34-36 8Q-37-20 0-48Q37-20 36 8Q34 34 6 36Q4 40 0 47Z';
const fan = (n, r1, r2, half) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; const p = (r, t) => `${Math.cos(a + t) * r} ${Math.sin(a + t) * r}`; return `M${p(r1, 0)}L${p(r2, -half)}Q${p(r2 * 1.12, 0)} ${p(r2, half)}Z`; }).join('');
const holes = [[-28, -20, 7], [-8, -24, 4], [14, -18, 8], [34, -24, 4], [-36, 2, 4], [-18, 3, 6], [2, -2, 4], [24, 4, 5], [38, 0, 3], [-30, 21, 6], [-9, 20, 7], [12, 22, 4], [30, 21, 7], [-2, 9, 2.5], [-40, -26, 3]].map(([x, y, r]) => el(x, y, r, r * 0.85)).join('');
const cone = () => { let d = ''; for (let r = 0; r < 8; r++) { const y = -38 + r * 11; const wide = Math.sin(((r + 1.1) / 9) * Math.PI) * 32 + 4; const n = Math.max(1, Math.round(wide / 8)); for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : -wide + ((i + (r % 2 ? 0.5 : 0.25)) / (n - 0.25)) * wide * 2; d += `M${x} ${y - 7}Q${x + 7.5} ${y} ${x} ${y + 6}Q${x - 7.5} ${y} ${x} ${y - 7}Z`; } } return d; };
const CLOVER = 'M0-34Q10-48 26-42Q46-34 38-10Q50 4 40 22Q28 42 6 36Q-8 48-26 38Q-46 28-38 6Q-50-8-40-26Q-26-46 0-34Z';
export const PRINTS = {
  list: { name: 'list', on: LEAF, cut: [['M0 47V-40M0-16L-18-26M0-16L18-26M0 4L-28-6M0 4L28-6M0 24L-24 16M0 24L24 16', 3.4]] },
  jablko: { name: 'půlka jablka', on: 'M0-30Q-10-40-26-37Q-50-30-45 2Q-38 42-10 43Q0 38 10 43Q38 42 45 2Q50-30 26-37Q10-40 0-30Z', off: 'M-3-8Q-16-4-12 8Q-8 18-3 14ZM3-8Q16-4 12 8Q8 18 3 14Z', cut: [['M0-30V-14', 3]] },
  paprika: { name: 'půlka papriky', on: CLOVER, off: 'M0-24Q10-34 22-30Q34-24 27-8Q36 4 29 14Q20 30 6 25Q-8 34-19 26Q-33 18-27 4Q-36-8-29-18Q-18-32 0-24Z', more: 'M-3-25L4-24L3 0L-3 0ZM28-10L30-4L2 4L-1-2ZM6 27L0 28L-3 3L3 1ZM-28 8L-29 0L0-4L1 3Z' },
  siska: { name: 'šiška', on: cone() },
  houbicka: { name: 'houbička', on: box(-46, -32, 92, 64, 9), off: holes },
  korek: { name: 'korek', on: el(0, 0, 33), cut: [['M-14-10L-4-14M12 8L18 2M-10 16L-6 19', 3]] },
  citron: { name: 'půlka citronu', on: `${el(0, 0, 47)}`, off: el(0, 0, 41), more: fan(8, 7, 35, 0.32) },
  prst: { name: 'prst', on: el(0, 0, 30, 41), cut: [[[7, 14, 21].map((r) => `M${-r} ${r * 1.1 + 6}Q${-r * 1.15} ${-r * 1.5} 0 ${-r * 1.6}Q${r * 1.15} ${-r * 1.5} ${r} ${r * 1.1 + 6}`).join('') + 'M0 10V-2', 2.2]] },
  stromek: { name: 'stromek', on: 'M0-48L19-20H11L30 6H18L38 32H7V47H-7V32H-38L-18 6H-30L-11-20H-19Z', cut: [['M-13-19Q0-12 13-19M-20 7Q0 15 20 7', 3.4]] },
  lodka: { name: 'lodička', on: 'M-44 20H44Q36 44 18 44H-20Q-38 44-44 20ZM-3 13V-46Q-34-18-36 13ZM5 13V-34Q28-14 30 13Z' },
  rybka: { name: 'rybka', on: 'M-44 0Q-22-30 12-22Q24-17 30-6L47-24Q42 0 47 24L30 6Q24 17 12 22Q-22 30-44 0Z', off: el(-24, -5, 4.5), cut: [['M-8-17Q0 0-8 17M7-12Q13 0 7 12', 3]] },
};
export const STAMPS = ['list', 'jablko', 'paprika', 'siska', 'citron', 'prst', 'houbicka', 'stromek', 'rybka']; // tiskátka v editoru
export const FADE = [1, 0.72, 0.5, 0.34, 0.22, 0.14]; // jak silný je první, druhý… otisk na jedno namočení
export const fade = (n) => FADE[Math.min(n, FADE.length - 1)];

// Vlastní tiskátko složené z tvarů v poli 300 × 300 (js/shapes.js): vystředí se a zvětší do celého pole
function fitOwn(items) {
  const b = [1e9, 1e9, -1e9, -1e9]; for (const s of items) { const a = ((s.r || 0) * Math.PI) / 180; const x = (Math.abs(s.w * Math.cos(a)) + Math.abs(s.h * Math.sin(a))) / 2; const y = (Math.abs(s.w * Math.sin(a)) + Math.abs(s.h * Math.cos(a))) / 2; b[0] = Math.min(b[0], s.x - x); b[1] = Math.min(b[1], s.y - y); b[2] = Math.max(b[2], s.x + x); b[3] = Math.max(b[3], s.y + y); }
  return { k: 94 / Math.max(b[2] - b[0], b[3] - b[1], 1), x: (b[0] + b[2]) / 2, y: (b[1] + b[3]) / 2 };
}
// Zrno: čím méně barvy, tím víc míst zůstane bez ní
const grains = new Map();
function grain(level) {
  if (grains.has(level)) return grains.get(level); const N = 256; let s = 77; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const v = Float32Array.from({ length: N * N }, rnd); const at = (x, y) => v[((y + N) % N) * N + ((x + N) % N)];
  const img = new ImageData(N, N); const miss = 0.4 + (1 - level) * 0.13;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let q = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) q += at(x + a * 2, y + b * 2); img.data[(y * N + x) * 4 + 3] = 255 * Math.min(1, Math.max(0, (q / 9 - miss) / 0.07)); }
  const c = h('canvas', { width: N, height: N }); c.getContext('2d').putImageData(img, 0, 0); grains.set(level, c); return c;
}
const ready = new Map(); // hotové otisky, ať je posouvání plynulé
function stampOf({ k, c, w, load = 0, own }) {
  const S = Math.ceil(w); const key = [k, c, S, load, own ? JSON.stringify(own) : ''].join('|'); if (ready.has(key)) return ready.get(key);
  const cv = h('canvas', { width: S, height: S }); const x = cv.getContext('2d'); const f = fade(load); x.translate(S / 2, S / 2); x.scale(S / 100, S / 100); x.fillStyle = c; x.lineCap = x.lineJoin = 'round';
  if (k === 'vlastni') { const q = fitOwn(own || []); x.scale(q.k, q.k); x.translate(-q.x, -q.y); for (const s of own || []) { const p = new Path2D(pathOf(s)); x.save(); x.translate(s.x, s.y); x.rotate(((s.r || 0) * Math.PI) / 180); x.globalCompositeOperation = 'destination-out'; x.lineWidth = 7 / q.k; x.stroke(p); x.globalCompositeOperation = 'source-over'; x.fill(p); x.restore(); } } else {
    const P = PRINTS[k]; x.fill(new Path2D(P.on)); x.globalCompositeOperation = 'destination-out'; if (P.off) x.fill(new Path2D(P.off)); for (const [d, t] of P.cut || []) { x.lineWidth = t; x.stroke(new Path2D(d)); } x.globalCompositeOperation = 'source-over'; if (P.more) x.fill(new Path2D(P.more));
  }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-in'; x.fillStyle = x.createPattern(grain(f), 'repeat'); x.fillRect(0, 0, S, S);
  if (ready.size > 24) ready.clear(); ready.set(key, cv); return cv;
}
// Otiskne na plátno. o = { k, x, y, w, r, c, load, own }; map = kam bod převede kouzelné zrcadlo
export function printOn(ctx, o, map = (x, y) => [x, y]) {
  const [x, y] = map(o.x, o.y); const [ax, ay] = map(o.x + 1, o.y); const [bx, by] = map(o.x, o.y + 1);
  ctx.save(); ctx.transform(ax - x, ay - y, bx - x, by - y, x, y); ctx.rotate(((o.r || 0) * Math.PI) / 180); ctx.globalAlpha = 0.25 + 0.7 * fade(o.load || 0); ctx.drawImage(stampOf(o), -o.w / 2, -o.w / 2, o.w, o.w); ctx.restore();
}
// Tiskátko se chová jako tah v editoru: dokud se nepustí, jezdí za prstem
export function stampStroke(ctx, o, maps) {
  const R = o.w * 0.72; const list = maps.map(() => ({ box: [0, 0, 0, 0] }));
  return { tool: 'tiskatko', list, item: o, maps, end() {}, add(x, y) { this.at = [x, y]; ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); maps.forEach((m, i) => { const [a, b] = m(x, y); list[i].box = [a - R, b - R, a + R, b + R]; printOn(ctx, { ...o, x, y }, m); }); } };
}
// Vrstva nad papírem w × ht: prst nese tiskátko, po puštění zavolá onPrint({ x, y }). item() = co se tiskne, null = nic
export function stampLayer(w, ht, { item, locked, onPrint, onEmpty }) {
  const cv = h('canvas', { width: w * 2, height: ht * 2 }); const x = cv.getContext('2d'); x.scale(2, 2); const host = h('div.pr-layer', cv); let id = null; let at = null;
  const move = (e) => { const r = host.getBoundingClientRect(); at = [Math.min(w, Math.max(0, ((e.clientX - r.left) / r.width) * w)), Math.min(ht, Math.max(0, ((e.clientY - r.top) / r.height) * ht))]; x.clearRect(0, 0, w, ht); printOn(x, { ...item(), x: at[0], y: at[1] }); };
  host.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (locked() || id !== null) return; if (!item()) { onEmpty?.(); return; } id = e.pointerId; try { host.setPointerCapture(id); } catch (err) { /* už je pryč */ } move(e); });
  host.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  for (const t of ['pointerup', 'pointercancel']) host.addEventListener(t, (e) => { if (e.pointerId !== id) return; id = null; x.clearRect(0, 0, w, ht); if (t === 'pointerup') onPrint({ x: at[0], y: at[1] }); });
  for (const t of ['touchstart', 'touchmove']) host.addEventListener(t, (e) => e.preventDefault(), { passive: false });
  return host;
}
// Dlaždice s otiskem
export const printTile = (k, c = INK, own = null) => {
  if (k === 'vlastni') { const q = own?.length ? fitOwn(own) : null; return draw('-50 -50 100 100', () => (q ? `<g transform="scale(${q.k * 0.9}) translate(${-q.x} ${-q.y})">${own.map((s) => place(s, `<path d="${pathOf(s)}" fill="${c}" stroke="#fffdf8" stroke-width="${4 / q.k}"/>`)).join('')}</g>` : '') + (q ? '' : line('M-22 0H22M0-22V22', INK, 11))); }
  const P = PRINTS[k]; return draw('-52 -52 104 104', () => `<path d="${P.on}" fill="${c}"/>${P.off ? `<path d="${P.off}" fill="#fffdf8"/>` : ''}${(P.cut || []).map(([d, t]) => line(d, '#fffdf8', t)).join('')}${P.more ? `<path d="${P.more}" fill="${c}"/>` : ''}`);
};
export const stampIcon = (c) => draw('0 0 100 100', () => vol('M40 8Q50-2 60 8Q66 18 58 32Q56 44 62 52H38Q44 44 42 32Q34 18 40 8Z', '#c98a55', { w: 6, ink: INK }) + vol(box(16, 50, 68, 20, 6), '#e8a13a', { w: 5, ink: INK }) + vol(box(20, 70, 60, 12, 3), c, { w: 3, ink: INK }) + `<path d="${el(50, 93, 34, 5)}" fill="${c}" opacity=".6"/>`);
// Miska s barvou
export const dishArt = (c) => draw('0 0 100 100', () => vol(el(50, 60, 44, 28), '#ffffff', { w: 7, ink: INK }) + `<path d="${el(50, 56, 34, 18)}" fill="${c}"/>` + line('M30 52Q38 44 52 44', '#fff', 5, 0.6));

// ---- Věci, kterými se tiskne, tak jak leží na stole (řez není vidět) ----
export const THINGS = {
  list: () => line('M40 46L20 26', '#5f8f3e', 7) + vol('M24 30Q-26 40-36 4Q-42-22-34-40Q0-44 22-22Q38 0 24 30Z', '#6cb84f', { w: 8, ink: INK, tex: line('M24 30L-28-34M4 8L6-26M-8-8L-32-6M10 14L-10 26', '#3f7d3a', 4) }),
  jablko: () => line('M2-26Q0-40 10-48', INK, 7) + vol('M8-34Q24-50 38-42Q30-26 8-34Z', '#6cc04a', { w: 4, sw: 4, ink: INK }) + vol('M0-26Q-34-42-46-10Q-50 14-42 34H42Q50 14 46-10Q34-42 0-26Z', '#e8584a', { w: 10, ink: INK }) + vol(el(0, 34, 42, 8), '#fff3d0', { w: 3, sw: 4, ink: INK }),
  paprika: () => line('M0-26Q-2-42 12-48', '#3f7d3a', 11) + vol('M0-24Q-14-36-30-28Q-48-18-42 12Q-40 28-36 36H36Q40 28 42 12Q48-18 30-28Q14-36 0-24Z', '#f2a03c', { w: 10, ink: INK, tex: line('M-12-26Q-20 4-14 36M12-26Q20 4 14 36', '#c9762a', 4, 0.8) }) + vol(el(0, 36, 36, 7), '#ffd9a0', { w: 3, sw: 4, ink: INK }),
  siska: () => vol(el(0, 2, 32, 44), '#a9744f', { w: 9, ink: INK, tex: Array.from({ length: 6 }, (_, r) => Array.from({ length: 5 }, (_, i) => `<path d="M${-44 + i * 20 + (r % 2) * 10} ${-38 + r * 15}q10 15 20 0" fill="#c48f62" stroke="${INK}" stroke-width="3"/>`).join('')).join('') }) + line('M0-42V-50', '#7a4a2e', 8),
  houbicka: () => vol('M-44-10L-24-32H44L46 14L26 36H-44Z', '#ffd45e', { w: 7, ink: INK, tex: [[-30, 4, 5], [-8, 20, 6], [10, 2, 5], [-20, 26, 4], [18, 24, 5], [-2, -22, 5], [22, -20, 4], [36, 2, 4]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="#c99a2e"/>`).join('') }) + line('M-44-10H26L44-32M26-10V36', INK, 4),
  korek: () => vol('M-26-30Q0-40 26-30L22 36Q0 46-22 36Z', '#d9a878', { w: 8, ink: INK, tex: [[-10, 0], [8, 14], [-4, 26], [14, -8]].map(([x, y]) => `<path d="${el(x, y, 4, 2)}" fill="#8a5c3c"/>`).join('') }) + vol(el(0, -30, 26, 9), '#ecc79c', { w: 3, sw: 4, ink: INK }),
  citron: () => vol('M-44 30Q-48-20-12-34Q0-48 12-34Q48-20 44 30Z', '#ffdf4a', { w: 10, ink: INK }) + vol(el(0, 30, 44, 9), '#fff6c8', { w: 3, sw: 4, ink: INK }),
};
export const thingArt = (k) => draw('-56 -56 112 112', THINGS[k]);
