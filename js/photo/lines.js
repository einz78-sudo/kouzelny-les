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

// ---- Jednoduchá omalovánka: jen obrys a pár hlavních hladkých tahů ----
function thin(on, w, h) { // Zhang–Suen: čára na šířku jednoho pixelu
  let list = []; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (on[y * w + x]) list.push(y * w + x);
  for (let y = 0; y < h; y++) on[y * w] = on[y * w + w - 1] = 0; for (let x = 0; x < w; x++) on[x] = on[(h - 1) * w + x] = 0;
  for (let go = true; go;) { go = false; for (let s = 0; s < 2; s++) { const del = [];
    for (const i of list) { const p = [on[i - w], on[i - w + 1], on[i + 1], on[i + w + 1], on[i + w], on[i + w - 1], on[i - 1], on[i - w - 1]]; let b = 0; let a = 0; for (let k = 0; k < 8; k++) { b += p[k]; if (!p[k] && p[(k + 1) & 7]) a++; }
      if (b < 2 || b > 6 || a !== 1) continue; if (s ? p[0] * p[2] * p[6] || p[0] * p[4] * p[6] : p[0] * p[2] * p[4] || p[2] * p[4] * p[6]) continue; del.push(i); }
    if (del.length) { go = true; for (const i of del) on[i] = 0; list = list.filter((i) => on[i]); } } }
  return on;
}
// Kostra → cesty. Na křižovatce čára pokračuje tam, kde se nejmíň láme.
function trace(sk, w, h) {
  const N8 = [-w, 1, w, -1, -w + 1, w + 1, w - 1, -w - 1]; const deg = new Uint8Array(w * h); const left = Uint8Array.from(sk); const px = []; for (let i = 0; i < sk.length; i++) if (sk[i]) { px.push(i); for (const d of N8) deg[i] += sk[i + d]; }
  const xy = (i) => [i % w, (i / w) | 0]; const paths = [];
  const walk = (from) => { const p = [from]; for (;;) { const c = p[p.length - 1]; const [cx, cy] = xy(c); const [bx, by] = xy(p[Math.max(0, p.length - 6)]); let best = -1; let bs = -9; const vx = cx - bx; const vy = cy - by; const vl = Math.hypot(vx, vy) || 1;
    for (const d of N8) { const q = c + d; if (!left[q]) continue; const [qx, qy] = xy(q); const dx = qx - cx; const dy = qy - cy; const s = p.length > 1 ? (dx * vx + dy * vy) / vl / Math.hypot(dx, dy) : 0; if (s > bs) { bs = s; best = q; } }
    if (best < 0 || (p.length > 4 && bs < -0.2)) return p; left[best] = 0; p.push(best); } };
  const start = (i) => { if (!left[i]) return; left[i] = 0; const a = walk(i); const b = walk(i); const p = [...b.slice(1).reverse(), ...a]; if (p.length > 2) paths.push(p); };
  for (const i of px) if (deg[i] === 1) start(i); for (const i of px) start(i);
  return paths.map((p) => p.map(xy));
}
// Spojí konce, které na sebe navazují.
function join(paths, gap) {
  const dir = (p, end) => { const n = p.length; const a = end ? p[n - 1] : p[0]; const b = end ? p[Math.max(0, n - 8)] : p[Math.min(n - 1, 7)]; const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [(a[0] - b[0]) / l, (a[1] - b[1]) / l]; };
  const cand = []; const ends = []; paths.forEach((q, i) => { if (q.pts.length > 4) for (const e of [0, 1]) ends.push({ i, e, p: e ? q.pts[q.pts.length - 1] : q.pts[0], d: dir(q.pts, e) }); });
  for (let a = 0; a < ends.length; a++) for (let b = a + 1; b < ends.length; b++) { const A = ends[a]; const B = ends[b]; if (A.i === B.i) continue; const dx = B.p[0] - A.p[0]; const dy = B.p[1] - A.p[1]; const l = Math.hypot(dx, dy); if (l > gap) continue; const line = l < 2.5 ? 1 : Math.min((A.d[0] * dx + A.d[1] * dy) / l, -(B.d[0] * dx + B.d[1] * dy) / l); const turn = -(A.d[0] * B.d[0] + A.d[1] * B.d[1]); if (line > 0.55 && turn > 0.45) cand.push([l * (2 - line) * (2 - turn), A, B]); }
  cand.sort((a, b) => a[0] - b[0]); const used = new Set(); const link = new Map(); const root = paths.map((_, i) => i); const find = (i) => (root[i] === i ? i : (root[i] = find(root[i])));
  for (const [, A, B] of cand) { const ka = A.i * 2 + A.e; const kb = B.i * 2 + B.e; if (used.has(ka) || used.has(kb) || find(A.i) === find(B.i)) continue; used.add(ka); used.add(kb); link.set(ka, kb); link.set(kb, ka); root[find(A.i)] = find(B.i); }
  const done = new Set(); const out = [];
  for (let i = 0; i < paths.length; i++) { if (done.has(i)) continue; let k = i * 2; const vis = new Set([i]); while (link.has(k)) { const n = link.get(k); const j = n >> 1; if (vis.has(j)) break; vis.add(j); k = n ^ 1; }
    let pts = []; for (let c = k; ;) { const j = c >> 1; done.add(j); const q = paths[j].pts; pts = pts.concat(c & 1 ? [...q].reverse() : q); const n = link.get(c ^ 1); if (n === undefined || done.has(n >> 1)) break; c = n; }
    out.push({ pts }); }
  return out;
}
const long = (p) => { let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); return l; };
function even(p, step) { // body ve stejných rozestupech
  const o = [p[0]]; let need = step;
  for (let i = 1; i < p.length; i++) { let [ax, ay] = p[i - 1]; const [bx, by] = p[i]; let l = Math.hypot(bx - ax, by - ay); while (l >= need) { const t = need / l; ax += (bx - ax) * t; ay += (by - ay) * t; o.push([ax, ay]); l -= need; need = step; } need -= l; }
  o.push(p[p.length - 1]); return o;
}
function relax(p, s, closed) { // Gaussovo vyhlazení, konce zůstanou na místě
  const n = p.length; const r = Math.min(Math.ceil(s * 2.5), (n - 1) >> 1);
  return p.map((c, i) => { const m = closed ? r : Math.min(r, i, n - 1 - i); let x = 0; let y = 0; let k = 0; for (let j = -m; j <= m; j++) { const g = Math.exp((-j * j) / (2 * s * s)); const q = p[(i + j + n) % n]; x += q[0] * g; y += q[1] * g; k += g; } return [x / k, y / k]; });
}
// Malé tmavé kulaté věci (oči hračky, knoflík) se vrátí zvlášť jako ovály { x, y, a, b }, tahy by z nich udělaly klikyháky.
function dots(D, rim, W, H, skip) {
  const A = boxBlur(boxBlur(D, W, H, 5), W, H, 5); const p = parts(Uint8Array.from(A, (v, i) => (v > 0.3 && rim[i] > 0.97 ? 1 : 0)), W, H); const n = p.size.length; const b = Array.from({ length: n }, () => [W, H, 0, 0]);
  for (let i = 0; i < A.length; i++) { const l = p.lab[i]; if (!l) continue; const x = i % W; const y = (i / W) | 0; const q = b[l]; if (x < q[0]) q[0] = x; if (y < q[1]) q[1] = y; if (x > q[2]) q[2] = x; if (y > q[3]) q[3] = y; }
  const spot = new Uint8Array(W * H); const spots = [];
  for (let l = 1; l < n; l++) { const [x0, y0, x1, y1] = b[l]; const bw = x1 - x0 + 1; const bh = y1 - y0 + 1; if (p.size[l] < 400 || p.size[l] > 2600 || Math.max(bw, bh) > 1.8 * Math.min(bw, bh) || p.size[l] < 0.6 * bw * bh || skip((x0 + x1) / 2, (y0 + y1) / 2)) continue;
    spots.push({ x: (x0 + x1 + 1) / 2, y: (y0 + y1 + 1) / 2, a: bw / 2, b: bh / 2 });
    for (let y = Math.max(0, y0 - 8); y <= Math.min(H - 1, y1 + 8); y++) for (let x = Math.max(0, x0 - 8); x <= Math.min(W - 1, x1 + 8); x++) spot[y * W + x] = 1; }
  return { spots, spot };
}
// zones = místa očí a čumáku [x, y, r] v bodech vstupu; tam se nekreslí nic, přijde tam čistá kresba.
export function simple(paper, mask, w, h, k, { loose = false, zones = [], most = 14, min = 0.06, loop = 0.1, soft = 4.5, shade = 1, near = 0.86, gap = 20 } = {}) {
  const raw = Float32Array.from(paper, (v) => clamp(0.98 - v)); const mean = boxBlur(boxBlur(raw, w, h, 5), w, h, 5); const d = raw.map((v, i) => clamp(v - shade * clamp(mean[i] - 0.05)));
  const S = 900; const f = S / Math.max(w, h); const g = grow(d, w, h, f); const { W, H } = g; const r = Math.max(1, Math.round(f * 0.45)); const D = boxBlur(boxBlur(g.B, W, H, r), W, H, r);
  const M = cleanMask(grow(mask, w, h, f).B, W, H); const deep = boxBlur(boxBlur(M, W, H, 16), W, H, 16); const rim = boxBlur(M, W, H, 5);
  const Z = zones.map((z) => z.map((v) => v * f)); const inZone = (x, y) => Z.some((z) => Math.hypot(x - z[0], y - z[1]) < z[2]);
  const { spots, spot } = dots(grow(raw, w, h, f).B, rim, W, H, inZone);
  const on = Uint8Array.from(D, (v, i) => (v > 0.055 && rim[i] > (loose ? 0.6 : 0.97) && !spot[i] ? 1 : 0)); const p = parts(on, W, H); const top = new Float32Array(p.size.length);
  for (let i = 0; i < on.length; i++) if (on[i]) top[p.lab[i]] = Math.max(top[p.lab[i]], D[i]); for (let i = 0; i < on.length; i++) if (on[i] && top[p.lab[i]] < 0.18) on[i] = 0;
  // Tah těsně podél obrysu by ho jen zdvojil, tah napříč (třeba pruh) zůstává.
  const along = (a, b, c) => { const i = Math.round(a[1]) * W + Math.round(a[0]); if (loose || deep[i] > near) return false; const gx = deep[i + 6] - deep[i - 6]; const gy = deep[i + 6 * W] - deep[i - 6 * W]; const dx = c[0] - b[0]; const dy = c[1] - b[1]; return Math.abs(gx * dx + gy * dy) < 0.6 * (Math.hypot(gx, gy) * Math.hypot(dx, dy) || 1); };
  const runs = [];
  for (const { pts } of join(trace(thin(on, W, H), W, H).map((q) => ({ pts: q })), gap)) { let run = []; for (let i = 0; i < pts.length; i++) { const a = pts[i]; if (inZone(a[0], a[1]) || along(a, pts[Math.max(0, i - 6)], pts[Math.min(pts.length - 1, i + 6)])) { if (run.length) runs.push(run); run = []; } else run.push(a); } if (run.length) runs.push(run); }
  const out = [];
  for (const q of runs) { const l = long(q); const a = q[0]; const b = q[q.length - 1]; const closed = l > S * 0.05 && Math.hypot(a[0] - b[0], a[1] - b[1]) < S * 0.012; if (l < S * (closed ? loop : min)) continue;
    let s = 0; for (const [x, y] of q) s += D[y * W + x]; const e = even(q, 4); if (closed) e.pop(); out.push({ pts: relax(e, closed ? 2 : Math.min(soft, 1.5 + e.length / 14), closed), closed, power: l * Math.min(0.2, s / q.length) * (closed ? 1.6 : 1) }); }
  const big = (q) => ({ closed: q.closed, pts: q.pts.map(([x, y]) => [((x + 0.5) / f) * k, ((y + 0.5) / f) * k]) });
  return { spots: spots.map((q) => ({ x: (q.x / f) * k, y: (q.y / f) * k, a: (q.a / f) * k, b: (q.b / f) * k })), lines: out.sort((a, b) => b.power - a.power).slice(0, most).map(big), edge: outlineOf(M, W, H).map((q) => big({ pts: relax(even(q.pts, 4), loose ? 9 : 4, true), closed: true })) };
}
