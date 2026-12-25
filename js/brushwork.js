// Muchomůrčina ruka: maluje obrázky ze skicáku stejnými tahy, jaké dělá Bibi v editoru (Stroke v js/modules/paint.js).
// Obrázek se dá vykreslit najednou (tools/muchomurka-maluje.js) nebo přehrát tah po tahu (js/sketchbook.js).
import { Stroke, COLORS, W, H } from './modules/paint.js';
import { overpaint } from './mixing.js';
import { Wash } from './watercolor.js';
import { FACE_KINDS, stamp } from './faces.js';
import { copies, together } from './mirror.js';
import { printOn } from './prints.js';

const NAMES = ['cervena', 'oranzova', 'zluta', 'svetlezelena', 'zelena', 'svetlemodra', 'modra', 'fialova', 'ruzova', 'telova', 'hneda', 'cerna'];
const hex = (c) => (c[0] === '#' ? c : COLORS[NAMES.indexOf(c)][0]);
const SCALE = 0.5; // plátno skicáku je poloviční, aby přehrávání bylo plynulé

export const ring = (x, y, rx, ry = rx, a = 0, b = 6.5, tilt = 0) => Array.from({ length: 41 }, (_, i) => { const t = a + ((b - a) * i) / 40 - 1.57; const p = Math.cos(t) * rx; const q = Math.sin(t) * ry; return [x + p * Math.cos(tilt) - q * Math.sin(tilt), y + p * Math.sin(tilt) + q * Math.cos(tilt)]; });
export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];

// Z popisu kroku (js/data/sketches.js) udělá seznam tahů. Stejné seed = stejný obrázek.
export function plan(draw, seed) {
  let s = (seed * 977 + 5) % 2147483647; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const j = (k) => (rnd() - 0.5) * 2 * k; const list = []; let folds = 1; const mirror = (n) => { folds = n; }; // další tahy se kreslí v kouzelném zrcadle
  function stroke(tool, color, size, pts, { shake = 5, flat = 0 } = {}) { // body se trochu chvějí jako v ruce
    const out = []; let last = null; const dx = j(shake); const dy = j(shake); let wx = 0; let wy = 0;
    for (const [x, y] of pts) { const from = last || [x, y]; const n = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) / 22)); for (let i = 1; i <= n; i++) { wx = wx * 0.8 + j(shake * 0.5); wy = wy * 0.8 + j(shake * 0.5); out.push([from[0] + ((x - from[0]) * i) / n + dx + wx, from[1] + ((y - from[1]) * i) / n + dy + wy]); } last = [x, y]; }
    list.push({ tool, color: hex(color), size, flat, folds, pts: out });
  }
  // Vybarvení sem a tam, u kraje nerovně; turn = sklon tahů
  function fill(tool, color, size, poly, { gap = size * 1.7, turn = -0.5, miss = 9, flat = 0 } = {}) {
    const c = Math.cos(-turn); const q = Math.sin(-turn); const P = poly.map(([x, y]) => [x * c - y * q, x * q + y * c]); const ys = P.map((p) => p[1]); const pts = [];
    for (let y = Math.min(...ys) + size, k = 0; y < Math.max(...ys) - size * 0.5; y += gap, k++) { const xs = []; P.forEach((p, i) => { const r = P[(i + 1) % P.length]; if ((p[1] > y) !== (r[1] > y)) xs.push(p[0] + ((y - p[1]) / (r[1] - p[1])) * (r[0] - p[0])); }); if (xs.length < 2) continue; const a = Math.min(...xs) + size + j(miss); const b = Math.max(...xs) - size + j(miss); if (b > a) pts.push(...(k % 2 ? [[b, y], [a, y + gap / 2]] : [[a, y], [b, y + gap / 2]])); }
    if (pts.length) stroke(tool, color, size, pts.map(([x, y]) => [x * c + y * q, -x * q + y * c]), { shake: 4, flat });
  }
  // Vodovky: color null = čistá voda, dip = kolikrát se štětec namočil. dry = kolik kroků se nechá rozpíjet a pak uschne.
  const water = (color, dip, size, pts) => { stroke('voda', color || 'modra', size, pts, { shake: 3 }); Object.assign(list[list.length - 1], { dip, clean: !color }); };
  const dry = (n = 60) => list.push({ tool: 'schne', pts: Array(n + 60).fill(0), wait: n });
  const part = (k, x, y, w, r = 0) => list.push({ tool: 'oblicej', item: { k, x, y, w, h: (w * FACE_KINDS[k].h) / FACE_KINDS[k].w, r }, pts: Array(30).fill(0) }); // oči, obočí nebo pusa
  const print = (k, c, x, y, w, r = 0, load = 0) => list.push({ tool: 'otisk', item: { k, c: hex(c), x, y, w, r, load }, pts: Array(16).fill(0) }); // tiskátko
  draw({ stroke, fill, rnd, j, water, dry, part, mirror, print }); return list;
}

export class Hand {
  constructor(view = document.createElement('canvas')) {
    const make = (c = document.createElement('canvas')) => { c.width = W * SCALE; c.height = H * SCALE; return c; };
    this.now = null; this.view = make(view); this.paper = make(); this.wet = make(); this.mixed = make(); this.shown = make(); this.v = this.view.getContext('2d'); this.p = this.paper.getContext('2d'); this.w = this.wet.getContext('2d'); this.m = this.mixed.getContext('2d'); this.s = this.shown.getContext('2d'); this.w.scale(SCALE, SCALE); this.clear();
  }
  clear() { this.wash?.clear(); this.p.fillStyle = '#fffdf8'; this.p.fillRect(0, 0, W, H); this.v.drawImage(this.paper, 0, 0); }
  snap() { const c = document.createElement('canvas'); c.width = this.paper.width; c.height = this.paper.height; c.getContext('2d').drawImage(this.paper, 0, 0); c.wash = this.wash && !this.wash.empty ? this.wash.copy() : null; return c; }
  back(c) { this.stop(); this.p.drawImage(c, 0, 0); this.wash?.load(c.wash); this.look(); } // i s vodou, která ještě neuschla
  stop() { this.now = null; this.w.clearRect(0, 0, W, H); }
  start(q) {
    if (q.tool === 'oblicej' || q.tool === 'otisk') { this.stop(); this.p.save(); this.p.scale(SCALE, SCALE); (q.tool === 'otisk' ? printOn : stamp)(this.p, q.item); this.p.restore(); this.now = { q, i: 0 }; return; }
    if (q.tool === 'voda' || q.tool === 'schne') { this.wash ||= new Wash(W, H); if (q.tool === 'voda') this.wash.begin(q.clean ? null : q.color, q.size, q.dip); this.now = { q, i: 0 }; return; }
    this.stop(); if (q.tool === 'pastelka') overpaint(this.paper, this.m, q.color); this.now = { q, s: together(() => new Stroke(this.w, q.tool, q.color, q.size), q.folds > 1 ? copies(q.folds, W / 2, H / 2) : [(...p) => p]), i: 0 }; }
  // Přidá nejvýš n bodů, vrátí, kolik jich použila; dokončený tah otiskne na papír
  move(n) {
    const { q, s } = this.now; const to = Math.min(q.pts.length, this.now.i + n); const used = to - this.now.i;
    if (q.tool === 'oblicej' || q.tool === 'otisk') { this.now.i = to; if (to === q.pts.length) this.now = null; return used; }
    if (!s) { for (; this.now.i < to; this.now.i++) { if (q.tool === 'voda') this.wash.add(...q.pts[this.now.i]); this.wash.step(q.tool === 'voda' ? 0 : this.now.i < q.wait ? 0.2 : 15); } if (to === q.pts.length) { this.now = null; if (q.tool === 'schne') { this.wash.bake(this.p, this.paper.width, this.paper.height); this.wash.clear(); } } return used; } for (; this.now.i < to; this.now.i++) s.add(...q.pts[this.now.i], this.now.i * 9, q.flat);
    if (to === q.pts.length) { s.end(); this.p.drawImage(this.top(), 0, 0); this.stop(); } return used;
  }
  top() { if (this.now.q.tool !== 'pastelka') return this.wet; const { s } = this; s.globalCompositeOperation = 'copy'; s.drawImage(this.wet, 0, 0); s.globalCompositeOperation = 'source-in'; s.drawImage(this.mixed, 0, 0); s.globalCompositeOperation = 'source-over'; return this.shown; }
  look() { this.v.drawImage(this.paper, 0, 0); if (this.wash && !this.wash.empty) { this.wash.render(); this.v.globalCompositeOperation = 'multiply'; this.v.drawImage(this.wash.canvas, 0, 0, this.view.width, this.view.height); this.v.globalCompositeOperation = 'source-over'; } if (this.now?.s) this.v.drawImage(this.top(), 0, 0); }
  all(list) { this.stop(); for (const q of list) { this.start(q); this.move(1e9); } this.look(); }
  // Přehraje tahy za ms; on() = ještě to platí, held() = pozastaveno
  async play(list, ms, on, held) {
    const total = list.reduce((a, q) => a + q.pts.length, 0); let debt = 0; let last = performance.now();
    for (const q of list) {
      let begun = false;
      while (!begun || this.now) {
        if (debt < 1) { this.look(); await new Promise((ok) => requestAnimationFrame(ok)); if (!on()) return false; const t = performance.now(); if (!held()) debt += (Math.min(60, t - last) / ms) * total; last = t; continue; }
        if (!begun) { this.start(q); begun = true; } debt -= this.move(Math.max(1, Math.floor(debt)));
      }
    }
    this.look(); return true;
  }
  free() { for (const c of [this.view, this.paper, this.wet, this.mixed, this.shown, ...(this.wash ? [this.wash.canvas] : [])]) c.width = c.height = 0; }
}
