// Z kresby od sítě a masky vybrané věci udělá čáry omalovánky. Bez DOM, běží ve workeru.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// Průměr v okénku (2r+1)² v čase nezávislém na r.
export function boxBlur(a, w, h, r) {
  const t = new Float32Array(a.length); const o = new Float32Array(a.length);
  for (let y = 0; y < h; y++) { let s = 0; const R = y * w; for (let x = -r; x < w; x++) { if (x + r < w) s += a[R + x + r]; if (x - r - 1 >= 0) s -= a[R + x - r - 1]; if (x >= 0) t[R + x] = s / (Math.min(w - 1, x + r) - Math.max(0, x - r) + 1); } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += t[(y + r) * w + x]; if (y - r - 1 >= 0) s -= t[(y - r - 1) * w + x]; if (y >= 0) o[y * w + x] = s / (Math.min(h - 1, y + r) - Math.max(0, y - r) + 1); } }
  return o;
}
// Vyhladí srst a látku, hrany nechá ostré (bilaterální filtr). rgb = tři vrstvy za sebou, 0–1.
export function calm(rgb, w, h, times) {
  const n = w * h; const R = 3; const near = []; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) near.push([dx, dy, Math.exp(-(dx * dx + dy * dy) / 32)]);
  const tone = Float32Array.from({ length: 1024 }, (_, i) => Math.exp(-((i / 1023) ** 2) * 9 / (2 * 0.11 ** 2)));
  for (let t = 0; t < times; t++) { const o = new Float32Array(rgb.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let a = 0; let b = 0; let c = 0; let s = 0; const r0 = rgb[i]; const g0 = rgb[n + i]; const b0 = rgb[2 * n + i];
      for (const [dx, dy, g] of near) { const X = x + dx; const Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = Y * w + X; const k = g * tone[((Math.abs(rgb[q] - r0) + Math.abs(rgb[n + q] - g0) + Math.abs(rgb[2 * n + q] - b0)) * 341) | 0]; s += k; a += k * rgb[q]; b += k * rgb[n + q]; c += k * rgb[2 * n + q]; }
      o[i] = a / s; o[n + i] = b / s; o[2 * n + i] = c / s; }
    rgb = o; }
  return rgb;
}
// Souvislé kusy (8 sousedů): pole štítků a velikosti.
export function parts(on, w, h) {
  const lab = new Int32Array(w * h); const size = [0]; const st = new Int32Array(w * h);
  for (let i = 0; i < w * h; i++) { if (!on[i] || lab[i]) continue; const id = size.length; let n = 0; let top = 0; st[top++] = i; lab[i] = id;
    while (top) { const p = st[--top]; n++; const px = p % w; const py = (p / w) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = px + dx; const Y = py + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const q = Y * w + X; if (on[q] && !lab[q]) { lab[q] = id; st[top++] = q; } } }
    size.push(n); }
  return { lab, size };
}
// Maska bez smítek a dírek, s hladkým okrajem.
export function cleanMask(m, w, h) {
  let a = boxBlur(boxBlur(m, w, h, 3), w, h, 3); const on = Uint8Array.from(a, (v) => (v > 0.5 ? 1 : 0));
  let p = parts(on, w, h); const big = Math.max(...p.size); for (let i = 0; i < on.length; i++) if (on[i] && p.size[p.lab[i]] < big * 0.06) on[i] = 0;
  const off = Uint8Array.from(on, (v) => 1 - v); p = parts(off, w, h); for (let i = 0; i < on.length; i++) if (off[i] && p.size[p.lab[i]] < big * 0.004) on[i] = 1;
  return Float32Array.from(on);
}
// Okraj masky jako uzavřené křivky (chůze po hranách pixelů).
export function outlineOf(mask, w, h) {
  const f = boxBlur(boxBlur(mask, w, h, 2), w, h, 2); const at = (x, y) => x >= 0 && y >= 0 && x < w && y < h && f[y * w + x] > 0.5; const seen = new Uint8Array((w + 1) * (h + 1)); const out = [];
  const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!at(x, y) || at(x, y - 1) || seen[y * (w + 1) + x]) continue;
    let X = x; let Y = y; let d = 0; const pts = [];
    do { if (d === 0) seen[Y * (w + 1) + X] = 1; pts.push([X - 0.5, Y - 0.5]); X += D[d][0]; Y += D[d][1];
      const L = [[X, Y - 1], [X, Y], [X - 1, Y], [X - 1, Y - 1]][d]; const R = [[X, Y], [X - 1, Y], [X - 1, Y - 1], [X, Y - 1]][d]; // políčka vlevo a vpravo vpředu
      if (at(...L)) d = (d + 3) % 4; else if (!at(...R)) d = (d + 1) % 4;
    } while ((X !== x || Y !== y || d !== 0) && pts.length < 4 * w * h);
    if (pts.length > 40) out.push({ pts, closed: true }); }
  return out;
}
export function smooth(pts, k, closed) {
  let p = pts; const n = p.length; if (n < 5) return p;
  for (let t = 0; t < k; t++) p = p.map((c, i) => { if (!closed && (i === 0 || i === n - 1)) return c; const a = p[(i - 1 + n) % n]; const b = p[(i + 1) % n]; const a2 = closed || i > 1 ? p[(i - 2 + n) % n] : a; const b2 = closed || i < n - 2 ? p[(i + 2) % n] : b; return [(a2[0] + 2 * a[0] + 3 * c[0] + 2 * b[0] + b2[0]) / 9, (a2[1] + 2 * a[1] + 3 * c[1] + 2 * b[1] + b2[1]) / 9]; });
  return p;
}
// Zvětší vrstvu k× (bilineárně).
function grow(a, w, h, k) {
  const W = Math.round(w * k); const H = Math.round(h * k); const B = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { const v = clamp((y + 0.5) / k - 0.5, 0, h - 1.001); const j = v | 0; const fy = v - j; for (let x = 0; x < W; x++) { const u = clamp((x + 0.5) / k - 0.5, 0, w - 1.001); const i = u | 0; const fx = u - i; const q = j * w + i; B[y * W + x] = (a[q] * (1 - fx) + a[q + 1] * fx) * (1 - fy) + (a[q + w] * (1 - fx) + a[q + w + 1] * fx) * fy; } }
  return { B, W, H };
}
const LO = 0.07; const HI = 0.26;
// Kresba na papír, k× větší než vstup sítě. Vystínované plochy zesvětlí, krátké smítka vynechá. Vrací krytí 0–255.
export function inkOf(paper, mask, w, h, k, { loose = false, min = 0.04, shade = 1 } = {}) {
  let d = Float32Array.from(paper, (v) => clamp(0.98 - v)); const mean = boxBlur(boxBlur(d, w, h, 5), w, h, 5); const inside = boxBlur(mask, w, h, 2);
  d = d.map((v, i) => (inside[i] > (loose ? 0.02 : 0.97) ? clamp(v - shade * clamp(mean[i] - 0.05)) : 0));
  const g = grow(d, w, h, k); const { W, H } = g; const r = Math.max(1, Math.round(k * 0.42)); const D = boxBlur(boxBlur(g.B, W, H, r), W, H, r);
  const p = parts(Uint8Array.from(D, (v) => (v > LO ? 1 : 0)), W, H); const n = p.size.length; const top = new Float32Array(n); const x0 = new Int32Array(n).fill(W); const x1 = new Int32Array(n); const y0 = new Int32Array(n).fill(H); const y1 = new Int32Array(n);
  for (let i = 0; i < D.length; i++) { const l = p.lab[i]; if (!l) continue; const x = i % W; const y = (i / W) | 0; if (D[i] > top[l]) top[l] = D[i]; if (x < x0[l]) x0[l] = x; if (x > x1[l]) x1[l] = x; if (y < y0[l]) y0[l] = y; if (y > y1[l]) y1[l] = y; }
  const S = Math.max(W, H); const ok = top.map((t, l) => (l && t > HI * 0.7 && Math.hypot(x1[l] - x0[l], y1[l] - y0[l]) > min * S ? 1 : 0));
  const a = new Uint8ClampedArray(W * H); for (let i = 0; i < a.length; i++) if (ok[p.lab[i]]) a[i] = 255 * clamp((D[i] - LO) / (HI - LO)) ** 0.75;
  return { W, H, a };
}
// U obtažené věci: obrys se dokreslí jen tam, kde poblíž není čára z kresby.
export function gaps(edge, ink) {
  const { W, H, a } = ink; const S = Math.max(W, H); const c = 8; const cw = Math.ceil(W / c); const ch = Math.ceil(H / c); const has = new Uint8Array(cw * ch); for (let i = 0; i < a.length; i++) if (a[i] > 90) has[(((i / W) | 0) / c | 0) * cw + ((i % W) / c | 0)] = 1;
  const R = Math.round((S * 0.036) / c); const covered = ([x, y]) => { const X = (x / c) | 0; const Y = (y / c) | 0; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) if (dx * dx + dy * dy <= R * R && X + dx >= 0 && Y + dy >= 0 && X + dx < cw && Y + dy < ch && has[(Y + dy) * cw + X + dx]) return true; return false; };
  const out = [];
  for (const { pts } of edge) { const n = pts.length; const free = pts.map((q) => !covered(q)); const from = free.indexOf(false); if (from < 0) { out.push({ pts, closed: true }); continue; }
    let run = []; let skip = 0; const flush = () => { let l = 0; for (let i = 1; i < run.length; i++) l += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); if (l > S * 0.05) out.push({ pts: run, closed: false }); run = []; };
    for (let i = 1; i <= n; i++) { const j = (from + i) % n; if (free[j]) { run.push(pts[j]); skip = 0; } else if (run.length && ++skip < S * 0.02) run.push(pts[j]); else flush(); } flush(); }
  return out;
}
