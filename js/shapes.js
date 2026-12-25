// Základní tvary pro lekci Kreslení z tvarů a pomocné tvary v editoru. Tvar = { k, x, y, w, h, r }: druh, střed, rozměry, natočení ve stupních.
import { h } from './ui.js';
import { S } from './state.js';
import { sfx } from './speech.js';
import { vol, line, draw, el, box } from './art.js';

const INK = '#5b3a52';
// name = 1. pád, c = barva, kterou se tvar vyznačí, w a h = běžné proporce
export const KINDS = {
  kruh: { name: 'kruh', c: '#e8584a', w: 1, h: 1 }, oval: { name: 'ovál', c: '#f2a03c', w: 1.3, h: 0.8 },
  troj: { name: 'trojúhelník', c: '#4bb58f', w: 1.1, h: 1 }, obd: { name: 'obdélník', c: '#5a8be8', w: 1.35, h: 0.8 },
};
export const pathOf = ({ k, w, h: t }) => (k === 'troj' ? `M0 ${-t / 2}L${w / 2} ${t / 2}H${-w / 2}Z` : k === 'obd' ? box(-w / 2, -t / 2, w, t, 3) : el(0, 0, w / 2, t / 2));
export const place = (s, body) => `<g transform="translate(${s.x} ${s.y}) rotate(${s.r || 0})">${body}</g>`;
const local = (s, x, y) => { const a = (-(s.r || 0) * Math.PI) / 180; const dx = x - s.x; const dy = y - s.y; return [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)]; };
export function inside(s, px, py) {
  const [x, y] = local(s, px, py); if (Math.abs(x) > s.w / 2 || Math.abs(y) > s.h / 2) return false;
  if (s.k === 'troj') return Math.abs(x) <= ((y + s.h / 2) / s.h) * (s.w / 2); return s.k === 'obd' || (x / s.w) ** 2 + (y / s.h) ** 2 <= 0.25;
}
// Body po obvodu tvaru, n na každý tvar
export function rim(s, n = 28) {
  const corners = s.k === 'troj' ? [[0, -0.5], [0.5, 0.5], [-0.5, 0.5]] : [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]; const a = ((s.r || 0) * Math.PI) / 180;
  return Array.from({ length: n + 1 }, (_, i) => {
    let u; if (s.k === 'troj' || s.k === 'obd') { const t = (i / n) * corners.length; const j = Math.floor(t) % corners.length; const p = corners[j]; const q = corners[(j + 1) % corners.length]; const f = t - Math.floor(t); u = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; } else { const t = (i / n) * Math.PI * 2 - Math.PI / 2; u = [Math.cos(t) / 2, Math.sin(t) / 2]; }
    const [x, y] = [u[0] * s.w, u[1] * s.h]; return [s.x + x * Math.cos(a) - y * Math.sin(a), s.y + x * Math.sin(a) + y * Math.cos(a)];
  });
}
export const pale = (s, w = 4) => place(s, `<path d="${pathOf(s)}" fill="#8fc4ee" fill-opacity=".13" stroke="#6fb0e6" stroke-width="${w}" stroke-linejoin="round"/>`);
export const tileArt = (k, c = KINDS[k].c) => draw('-50 -50 100 100', () => vol(pathOf({ k, w: KINDS[k].w * 64, h: KINDS[k].h * 64 }), c, { w: 7, ink: INK }));

const SIGN = {
  copy: ['Kopírovat', `<g fill="#fffdf8" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="${box(-34, -34, 44, 44, 8)}"/><path d="${box(-10, -10, 44, 44, 8)}"/></g>`],
  turn: ['Otočit', line('M30 -8A32 32 0 1 0 26 20', INK, 11) + `<path d="M12 -8H46L32 -38Z" fill="${INK}" transform="rotate(12 30 -20)"/>`], less: ['Menší', line('M-28 0H28', INK, 13)],
  more: ['Větší', line('M-28 0H28M0 -28V28', INK, 13)], away: ['Pryč', line('M-22 -22L22 22M22 -22L-22 22', INK, 13)],
};
// Plocha, na které se tvary posouvají, otáčejí a zvětšují. art(s) = kresba tvaru, size = velikost nového, colors = nabídka barev (nemusí být), kinds a tile = jiné díly než tvary (js/faces.js).
export function shapeBoard({ w, h: ht, size, items, art, colors, kinds = KINDS, tile = tileArt, max = 30, locked = () => false, onChange }) {
  const svg = h('div.shb-view'); const host = h('div.shb', svg); let sel = null; let held = null; let penSeen = false; const grip = w * 0.026;
  const knob = (s) => { const a = ((s.r || 0) * Math.PI) / 180; const x = s.w / 2 + grip; const y = -s.h / 2 - grip; return [s.x + x * Math.cos(a) - y * Math.sin(a), s.y + x * Math.sin(a) + y * Math.cos(a)]; };
  function paint() {
    const s = sel; const k = s && knob(s);
    svg.innerHTML = draw(`0 0 ${w} ${ht}`, () => items.map(art).join('') + (s ? place(s, `<rect x="${-s.w / 2 - grip}" y="${-s.h / 2 - grip}" width="${s.w + 2 * grip}" height="${s.h + 2 * grip}" rx="${grip}" fill="none" stroke="${INK}" stroke-width="${w / 200}" stroke-dasharray="${w / 60} ${w / 80}"/>`) + `<circle cx="${k[0]}" cy="${k[1]}" r="${grip}" fill="#ffd45e" stroke="${INK}" stroke-width="${w / 140}"/>` : ''), 'width="100%" height="100%"');
    for (const b of acts.children) b.disabled = !s;
  }
  const point = (e) => { const r = host.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * ht]; };
  const keepIn = (s) => { s.x = Math.min(w, Math.max(0, s.x)); s.y = Math.min(ht, Math.max(0, s.y)); };
  const scale = (s, f) => { const now = Math.max(s.w, s.h); const q = Math.min(w * 0.9, Math.max(w * 0.035, now * f)) / now; s.w *= q; s.h *= q; };
  const done = () => { paint(); onChange?.(items); };
  function add(k, x = w / 2 + (kinds[k].dy ? 0 : ((items.length % 5) - 2) * size * 0.25), y = ht / 2 + (kinds[k].dy ?? ((items.length % 3) - 1) * 0.25) * size) {
    if (items.length >= max) return null; sel = { k, x, y, w: kinds[k].w * size, h: kinds[k].h * size, r: 0, c: kinds[k].c }; items.push(sel); return sel;
  }
  // Kopie má stejnou velikost, barvu i natočení a položí se hned vedle, takže nožičky stojí v řadě
  function copy() {
    if (items.length >= max) return; const a = ((sel.r || 0) * Math.PI) / 180; const step = (Math.abs(sel.w * Math.cos(a)) + Math.abs(sel.h * Math.sin(a))) * 1.08; const x = [sel.x + step, sel.x - step].find((v) => v > 0 && v < w);
    sel = { ...sel, x: x ?? sel.x + size * 0.2, y: x ? sel.y : sel.y + size * 0.2 }; keepIn(sel); items.push(sel);
  }
  const act = { copy, turn: () => { sel.r = ((sel.r || 0) + 15) % 360; }, less: () => scale(sel, 1 / 1.18), more: () => scale(sel, 1.18), away: () => { items.splice(items.indexOf(sel), 1); sel = null; } };
  const acts = h('div.shb-acts', ...Object.entries(SIGN).map(([id, [name, d]]) => h('button.pt-btn', { 'aria-label': name, title: name, html: draw('-50 -50 100 100', () => d), onclick: () => { if (!sel || locked()) return; sfx.tap(); act[id](); done(); } })));
  host.addEventListener('pointerdown', (e) => {
    e.stopPropagation(); e.preventDefault(); if (e.pointerType === 'pen') penSeen = true; else if (e.pointerType === 'touch' && penSeen && S().settings.penOnly) return; // dlaň opřená o papír
    if (held || locked()) return; const [x, y] = point(e); const slack = grip * 1.9;
    if (sel && Math.hypot(x - knob(sel)[0], y - knob(sel)[1]) < slack) held = { id: e.pointerId, turn: 1, a: Math.atan2(y - sel.y, x - sel.x), r: sel.r || 0, d: Math.hypot(x - sel.x, y - sel.y) };
    else { // nahoře ležící tvar má přednost, malý tvar jde chytit i kousek vedle
      const hit = items.findLast((s) => inside(s, x, y)) || items.findLast((s) => Math.hypot(x - s.x, y - s.y) < Math.max(s.w, s.h) / 2 + slack / 2); sel = hit || null;
      if (hit) { items.push(...items.splice(items.indexOf(hit), 1)); held = { id: e.pointerId, dx: hit.x - x, dy: hit.y - y }; }
    }
    if (held) try { host.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } paint();
  });
  host.addEventListener('pointermove', (e) => {
    if (!held || e.pointerId !== held.id) return; const [x, y] = point(e);
    if (held.turn) { const d = Math.hypot(x - sel.x, y - sel.y); scale(sel, d / held.d); held.d = Math.max(1, d); const r = held.r + ((Math.atan2(y - sel.y, x - sel.x) - held.a) * 180) / Math.PI; const near = Math.round(r / 45) * 45; sel.r = Math.abs(r - near) < 5 ? near : r; } else { sel.x = x + held.dx; sel.y = y + held.dy; keepIn(sel); }
    paint();
  });
  for (const t of ['pointerup', 'pointercancel']) host.addEventListener(t, (e) => { if (held && e.pointerId === held.id) { held = null; done(); } });
  for (const t of ['touchstart', 'touchmove']) host.addEventListener(t, (e) => e.preventDefault(), { passive: false });
  // Dlaždice: ťuknutí položí tvar doprostřed, tažením se dá položit rovnou na místo
  const tiles = h('div.shb-tiles', ...Object.keys(kinds).map((k) => {
    let from = null; let moved = null; let skip = false;
    const b = h('button.shb-tile', { 'aria-label': kinds[k].name, title: kinds[k].name, 'data-k': k, html: tile(k), onclick: () => { if (skip) { skip = false; return; } if (locked()) return; if (add(k)) { sfx.pop(); done(); } } });
    b.addEventListener('pointerdown', (e) => { if (locked()) return; from = [e.clientX, e.clientY]; moved = null; skip = false; try { b.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } });
    b.addEventListener('pointermove', (e) => { if (!from) return; if (!moved) { if (Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 14) return; skip = true; moved = add(k); if (!moved) { from = null; return; } } [moved.x, moved.y] = point(e); keepIn(moved); paint(); });
    b.addEventListener('pointerup', () => { if (moved) { sfx.pop(); done(); } from = moved = null; }); b.addEventListener('pointercancel', () => { from = moved = null; });
    return b;
  }));
  const inks = colors ? h('div.shb-inks', ...colors.map(([c, name]) => h('button.shb-ink', { 'aria-label': name, title: name, style: `--c:${c}`, onclick: () => { if (!sel || locked()) return; sfx.tap(); sel.c = c; done(); } }))) : null;
  paint();
  return { el: host, tiles, acts, inks, paint, add, select: (s) => { sel = s; paint(); }, items };
}
