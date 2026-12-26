// Vodové barvy. Na papíru leží mřížka buněk: a = kolik barvy pohltí (zvlášť červené, zelené a modré světlo), w = kolik je tam vody.
// Kde je papír opravdu mokrý (w nad 0,5), barvy se rozpíjejí do sebe. Suchý tah zůstane, kde je, a další vrstva přes něj je tmavší.
// Používá je editor (js/modules/paint.js), lekce (js/modules/waterlesson.js) a skicák (js/brushwork.js).
import { h } from './ui.js';
import { sfx } from './speech.js';
import { draw, vol, line } from './art.js';

export const DIP = [1, 0.58, 0.34, 0.19, 0.09]; // kolik barvy zbude ve štětci po každém namočení
const WATER = [0.3, 0.34, 0.38, 0.42, 0.46]; const GAP = 3;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const SHADE = Uint8ClampedArray.from({ length: 2049 }, (_, i) => 255 * Math.exp(-i / 400)); // pohlcení → jas

// Nerovný papír, vždy stejný, aby se obrázky ve skicáku povedly pokaždé stejně
const fields = new Map();
function paperOf(gw, gh) {
  const key = `${gw}x${gh}`; if (fields.has(key)) return fields.get(key);
  let s = 4711; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const field = (step) => { const nx = Math.ceil(gw / step) + 2; const ny = Math.ceil(gh / step) + 2; const p = Float32Array.from({ length: nx * ny }, rnd); const out = new Float32Array(gw * gh); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const u = x / step; const v = y / step; const i = u | 0; const j = v | 0; const a = (u - i) ** 2 * (3 - 2 * (u - i)); const b = (v - j) ** 2 * (3 - 2 * (v - j)); out[y * gw + x] = (p[j * nx + i] * (1 - a) + p[j * nx + i + 1] * a) * (1 - b) + (p[(j + 1) * nx + i] * (1 - a) + p[(j + 1) * nx + i + 1] * a) * b; } return out; };
  const big = field(29); const mid = field(6); const fine = field(2); const rough = big.map((v, i) => v * 0.2 + mid[i] * 0.55 + fine[i] * 0.25); const f = { rough, fine }; fields.set(key, f); return f;
}
const inks = new Map();
const inkOf = (c) => { if (!inks.has(c)) inks.set(c, [1, 3, 5].map((i) => clamp(-Math.log(Math.max(4, parseInt(c.slice(i, i + 2), 16)) / 255), 0, 2.2))); return inks.get(c); };

export class Wash {
  // w, h = rozměr papíru, ve kterém přicházejí body, gw = počet buněk na šířku
  constructor(w, ht, gw = 384) {
    this.gw = gw; this.gh = Math.round((gw * ht) / w); this.k = gw / w; this.n = this.gw * this.gh; this.a = new Float32Array(this.n * 3); this.w = new Float32Array(this.n); this.s = new Float32Array(this.n); this.paper = paperOf(gw, this.gh);
    this.canvas = h('canvas', { width: gw, height: this.gh }); this.x = this.canvas.getContext('2d', { willReadFrequently: true }); this.img = this.x.createImageData(gw, this.gh); this.mask = null; this.maps = null; this.soak = 1; this.flow = 0.24; this.was = new Float32Array(this.n); this.clear(); // soak = kolik čisté vody papír vezme, tedy jak dlouho zůstane mokrý
  }
  clear() { this.a.fill(0); this.w.fill(0); this.box = [this.gw, this.gh, -1, -1]; this.wet = false; this.x.fillStyle = '#fff'; this.x.fillRect(0, 0, this.gw, this.gh); this.img.data.fill(255); }
  get empty() { return this.box[2] < 0; }
  copy() { return { a: this.a.slice(), w: this.w.slice(), box: [...this.box], wet: this.wet }; }
  load(c) { this.clear(); if (!c) return; this.a.set(c.a); this.w.set(c.w); this.box = [...c.box]; this.wet = c.wet; }
  // color = null je čistá voda, dip = kolikrát se štětec namočil
  begin(color, size, dip = 0) { this.s.fill(0); this.was.set(this.w); this.now = { ink: color && inkOf(color).map((v) => v * DIP[dip]), water: color ? WATER[dip] : this.soak, size: size * this.k }; this.at = null; }
  add(x, y, flat = 0) {
    const { k } = this; const r = this.now.size * (1 + 0.6 * flat); const [px, py] = this.at || [x, y]; const n = Math.max(1, Math.ceil((Math.hypot(x - px, y - py) * k) / Math.max(0.8, r * 0.3)));
    for (let i = this.at ? 1 : n; i <= n; i++) { const qx = px + ((x - px) * i) / n; const qy = py + ((y - py) * i) / n; if (this.maps) for (const m of this.maps) { const [u, v] = m(qx, qy); this.dab(u * k, v * k, r); } else this.dab(qx * k, qy * k, r); } this.at = [x, y]; // maps = kouzelné zrcadlo (js/mirror.js)
  }
  dab(x, y, r) {
    const { gw, gh, a, w, s, mask, now, box } = this; const { rough } = this.paper; const R = r * 1.2 + 1; const x1 = Math.max(0, Math.floor(x - R)); const x2 = Math.min(gw - 1, Math.ceil(x + R)); const y1 = Math.max(0, Math.floor(y - R)); const y2 = Math.min(gh - 1, Math.ceil(y + R)); if (x2 < x1 || y2 < y1) return;
    for (let j = y1; j <= y2; j++) for (let i = x1; i <= x2; i++) {
      const o = j * gw + i; if (mask && !mask[o]) continue; const m = clamp((1 - Math.hypot(i - x, j - y) / r + (rough[o] - 0.5) * 0.3) * r * 0.7); const d = m - s[o]; if (d <= 0) continue;
      s[o] = m; const lift = w[o] > 0 ? 1 - d * (now.ink ? 0.35 : 0.2) : 1; const put = d * (0.87 + 0.26 * rough[o]); // štětec z mokrého papíru trochu barvy vezme
      for (let c = 0; c < 3; c++) a[o * 3 + c] = Math.min(4, a[o * 3 + c] * lift + (now.ink ? now.ink[c] * put : 0)); if (m > 0.15) w[o] = Math.max(w[o], now.water * m);
    }
    box[0] = Math.min(box[0], x1); box[1] = Math.min(box[1], y1); box[2] = Math.max(box[2], x2); box[3] = Math.max(box[3], y2); this.wet = true;
  }
  // Otisk do mokrého papíru: barva z plátna c (stejně velkého jako mřížka) se rozpije tam, kde stojí voda
  print(c, color) {
    const { gw, gh, a, w, box } = this; const ink = inkOf(color); const p = c.getContext('2d').getImageData(0, 0, gw, gh).data;
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const o = j * gw + i; const m = p[o * 4 + 3] / 255; if (m < 0.02) continue; for (let q = 0; q < 3; q++) a[o * 3 + q] = Math.min(4, a[o * 3 + q] + ink[q] * m); box[0] = Math.min(box[0], i); box[1] = Math.min(box[1], j); box[2] = Math.max(box[2], i); box[3] = Math.max(box[3], j); }
  }
  // Jak velká část kruhu kolem bodu je mokrá
  wetAt(x, y, r) { const { gw, gh, k, w } = this; let n = 0; let wet = 0; for (let j = Math.max(0, Math.floor((y - r) * k)); j < Math.min(gh, (y + r) * k); j++) for (let i = Math.max(0, Math.floor((x - r) * k)); i < Math.min(gw, (x + r) * k); i++) { if (Math.hypot(i / k - x, j / k - y) > r) continue; n++; if (w[j * gw + i] > 0.5) wet++; } return n ? wet / n : 0; }
  // Jeden krok (60 za vteřinu). air = kolik vody uschne: 0 během tahu, 1 samo, 14 na sluníčku
  step(air = 1) {
    if (!this.wet) return; const { gw, a, w, box } = this; const { rough } = this.paper; const [x1, y1, x2, y2] = box;
    const flow = (o, q) => { const m = Math.min(w[o], w[q]); if (m <= 0.5) return; const k = this.flow * Math.min(1, (m - 0.5) * 3) * (0.15 + 0.85 * rough[o]); o *= 3; q *= 3; for (let c = 0; c < 3; c++) { const f = (a[o + c] - a[q + c]) * k; a[o + c] -= f; a[q + c] += f; } };
    for (let t = 0; t < 2; t++) for (let j = y1; j <= y2; j++) for (let i = x1; i <= x2; i++) { const o = j * gw + i; if (w[o] <= 0.5) continue; if (i < x2) flow(o, o + 1); if (j < y2) flow(o, o + gw); }
    if (!air) return; const dry = air / 900; let some = false;
    for (let j = y1; j <= y2; j++) for (let i = x1; i <= x2; i++) { const o = j * gw + i; if (w[o] > 0) { w[o] = Math.max(0, w[o] - dry); if (w[o] > 0) some = true; } }
    this.wet = some;
  }
  // Barva se u kraje tahu usadí trochu tmavší; sheen = lesk mokrého papíru
  render(sheen = true) {
    if (this.empty) { this.x.putImageData(this.img, 0, 0); return; } const { gw, gh, a, w, box } = this; const { fine } = this.paper; const p = this.img.data; const [x1, y1, x2, y2] = box;
    for (let j = y1; j <= y2; j++) for (let i = x1; i <= x2; i++) {
      const o = j * gw + i; const l = i >= GAP ? o - GAP : o; const r = i < gw - GAP ? o + GAP : o; const u = j >= GAP ? o - GAP * gw : o; const d = j < gh - GAP ? o + GAP * gw : o; const g = 0.93 + 0.14 * fine[o]; const wet = sheen && w[o] > 0.02 ? 0.03 + 0.05 * Math.min(1, w[o]) : 0;
      for (let c = 0; c < 3; c++) { const v = a[o * 3 + c]; const e = v - (a[l * 3 + c] + a[r * 3 + c] + a[u * 3 + c] + a[d * 3 + c]) / 4; p[o * 4 + c] = SHADE[Math.min(2048, ((v + (e > 0 ? e * 0.7 : 0)) * g + (c === 0 ? wet * 1.6 : c === 1 ? wet * 0.8 : 0)) * 400) | 0]; }
    }
    this.x.putImageData(this.img, 0, 0);
  }
  // Otiskne uschlou barvu na papír
  bake(ctx, w, ht) { this.render(false); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(this.canvas, 0, 0, w, ht); ctx.restore(); }
  area() { const q = 1 / this.k; return [this.box[0] * q - q * 2, this.box[1] * q - q * 2, (this.box[2] + 3) * q, (this.box[3] + 3) * q]; }
  // Buňky uvnitř obrysu
  cells(d) { const c = h('canvas', { width: this.gw, height: this.gh }); const x = c.getContext('2d'); x.scale(this.k, this.k); x.fill(new Path2D(d)); const p = x.getImageData(0, 0, this.gw, this.gh).data; const m = new Uint8Array(this.n); let n = 0; for (let i = 0; i < this.n; i++) if (p[i * 4 + 3] > 127) { m[i] = 1; n++; } m.count = n; return m; }
  share(m, test) { let n = 0; for (let i = 0; i < this.n; i++) if (m[i] && test(i)) n++; return n / m.count; }
  painted(m) { return this.share(m, (i) => this.a[i * 3] + this.a[i * 3 + 1] + this.a[i * 3 + 2] > 0.05); }
  soaked(m) { return this.share(m, (i) => this.w[i] > 0.5); }
  // Jaký díl posledního tahu v masce m padl na mokrý papír; -1 = tah tam nebyl
  onWet(m) { let n = 0; let wet = 0; for (let i = 0; i < this.n; i++) if (m[i] && this.s[i] > 0.3) { n++; if (this.was[i] > 0.5) wet++; } return n < m.count * 0.004 ? -1 : wet / n; }
  hit(m) { return this.share(m, (i) => this.s[i] > 0.3); }
  wipe(m) { for (let i = 0; i < this.n; i++) if (m[i]) { this.w[i] = 0; this.a[i * 3] = this.a[i * 3 + 1] = this.a[i * 3 + 2] = 0; } }
}

// Smyčka: voda se rozpíjí a schne, dokud je co. held() = zrovna se maluje, sunny() = svítí sluníčko
export function flowing(wash, { alive, held, sunny, onDry }) {
  let on = false; let last = 0; let debt = 0;
  const frame = (t) => { if (!alive()) { on = false; return; } debt = Math.min(3, debt + (t - last) / 16.7); last = t; for (; debt >= 1; debt--) wash.step(held() ? 0 : sunny() ? 14 : 1); wash.render(); if (wash.wet) requestAnimationFrame(frame); else { on = false; onDry(); } };
  return () => { if (on) return; on = true; last = performance.now(); debt = 0; requestAnimationFrame(frame); };
}

const INK = '#5b3a52';
const cupArt = () => draw('0 0 100 100', () => `<path d="M18 26L26 90Q50 98 74 90L82 26Z" fill="#fff" opacity=".75"/>${vol('M22 46L27 86Q50 94 73 86L78 46Q50 56 22 46Z', '#8fd0f2', { w: 5, sw: 0.1 })}<ellipse cx="50" cy="47" rx="28" ry="7" fill="#c8ecfb"/>${line('M18 26L26 90Q50 98 74 90L82 26', INK, 6)}<ellipse cx="50" cy="26" rx="32" ry="9" fill="none" stroke="${INK}" stroke-width="6"/>${line('M32 58L35 78', '#fff', 5, 0.8)}`);
export const DROP = 'M50 8C62 32 80 44 80 64A30 30 0 0 1 20 64C20 44 38 32 50 8Z';
const dropArt = () => draw('0 0 100 100', () => `${vol(DROP, '#c8ecfb', { w: 6, ink: INK })}${line('M34 62Q36 74 46 78', '#fff', 6, 0.9)}`);
export const waterIcon = (c) => draw('0 0 100 100', () => `<g transform="rotate(38 50 50)">${vol('M45 -14H55L56 34H44Z', '#8a6fc4', { w: 4, ink: INK })}${vol('M39 32H61V46H39Z', '#c9d2de', { w: 4, ink: INK })}${vol('M38 46H62Q76 66 50 98Q24 66 38 46Z', c, { w: 6, ink: INK })}</g><path d="M80 58C85 68 92 72 92 80A12 12 0 0 1 68 80C68 72 75 68 80 58Z" fill="#9adcf7" stroke="${INK}" stroke-width="5"/>`);

// Kelímek, čistá voda, náhled barvy ve štětci a sluníčko. Barva nabraná znovu je sytá, každé namočení ji zesvětlí.
export function waterSet({ color, onChange = () => {}, sun }) {
  const S = { color, dip: 0, clean: false }; const load = h('span.wt-load', { 'aria-hidden': 'true' });
  const b = (name, html, act, cls = '') => h(`button.pt-btn.wt-btn${cls}`, { 'aria-label': name, title: name, html, onclick: () => { sfx.tap(); act(); face(); onChange(); } });
  const cup = b('Namočit štětec', cupArt(), () => { if (S.clean) return; S.dip = Math.min(DIP.length - 1, S.dip + 1); cup.classList.remove('dip'); void cup.offsetWidth; cup.classList.add('dip'); }); const drop = b('Čistá voda', dropArt(), () => { S.clean = !S.clean; S.dip = 0; }, '.wt-drop');
  const light = b('Osušit sluníčkem', '<img src="img/technika/slunce.webp" alt="" draggable="false">', () => sun?.(), '.wt-sun');
  function face() { drop.classList.toggle('on', S.clean); cup.disabled = S.clean; load.style.setProperty('--c', S.clean ? 'transparent' : S.color); load.style.setProperty('--o', S.clean ? 0 : [1, 0.66, 0.42, 0.25, 0.13][S.dip]); }
  face(); return { S, cup, drop, load, light, pick(c) { S.color = c; S.dip = 0; S.clean = false; face(); }, face };
}

// Papír v lekci: maluje se jen do obrysů. begin(x, y) může vrátit masku pro tah nebo false.
export function washPad(w, ht, over, { set, size = 26, locked, begin, onStroke, onDry }) {
  const wash = new Wash(w, ht, Math.min(400, Math.round(w / 1.7))); wash.soak = 1.9; wash.flow = 0.13; const box = h('div.hl-pad.wt-pad', { style: `aspect-ratio:${w} / ${ht}` }, wash.canvas, h('div.hl-over', { html: over })); let id = null; let frame = null; let busy = false; let sun = false;
  const run = flowing(wash, { alive: () => box.isConnected, held: () => busy, sunny: () => sun, onDry: () => { sun = false; box.classList.remove('sunny'); onDry?.(); } });
  const at = (e) => [((e.clientX - frame.left) / frame.width) * w, ((e.clientY - frame.top) / frame.height) * ht];
  box.addEventListener('pointerdown', (e) => { e.preventDefault(); if (locked() || (busy && e.pointerType !== 'pen')) return; frame = box.getBoundingClientRect(); const p = at(e); const m = begin ? begin(...p) : null; if (m === false) return; wash.mask = m; id = e.pointerId; try { box.setPointerCapture(id); } catch (err) { /* už je pryč */ } busy = true; sun = false; box.classList.remove('sunny'); wash.begin(set.S.clean ? null : set.S.color, size, set.S.dip); wash.add(...p); run(); });
  box.addEventListener('pointermove', (e) => { if (!busy || e.pointerId !== id) return; const all = e.getCoalescedEvents?.() || []; for (const q of all.length ? all : [e]) wash.add(...at(q)); });
  for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, (e) => { if (!busy || e.pointerId !== id) return; id = null; busy = false; onStroke?.(); });
  for (const k of ['touchstart', 'touchmove']) box.addEventListener(k, (e) => e.preventDefault(), { passive: false });
  return {
    el: box, wash, run, shine() { if (!wash.wet) return; sun = true; box.classList.add('sunny'); run(); },
    // Muchomůrka maluje sama
    async auto(color, dip, brush, pts, on, mask = null) { wash.mask = mask; busy = true; wash.begin(color, brush, dip); const still = matchMedia('(prefers-reduced-motion: reduce)').matches; for (const q of pts) { if (!on()) break; wash.add(...q); run(); if (!still) await new Promise((ok) => requestAnimationFrame(ok)); } busy = false; },
  };
}
