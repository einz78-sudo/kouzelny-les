// Z výřezu fotky a masky udělá čáry omalovánky. Bez DOM, běží ve workeru.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// Průměr v okénku (2r+1)² v čase nezávislém na r.
export function boxBlur(a, w, h, r) {
  const t = new Float32Array(a.length); const o = new Float32Array(a.length);
  for (let y = 0; y < h; y++) { let s = 0; const R = y * w; for (let x = -r; x < w; x++) { if (x + r < w) s += a[R + x + r]; if (x - r - 1 >= 0) s -= a[R + x - r - 1]; if (x >= 0) t[R + x] = s / (Math.min(w - 1, x + r) - Math.max(0, x - r) + 1); } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += t[(y + r) * w + x]; if (y - r - 1 >= 0) s -= t[(y - r - 1) * w + x]; if (y >= 0) o[y * w + x] = s / (Math.min(h - 1, y + r) - Math.max(0, y - r) + 1); } }
  return o;
}
// Vyhladí srst a látku, hrany nechá ostré (guided filter).
function guided(a, w, h, r, eps) {
  const m = boxBlur(a, w, h, r); const v = boxBlur(a.map((x) => x * x), w, h, r); const A = new Float32Array(a.length); const B = new Float32Array(a.length);
  for (let i = 0; i < a.length; i++) { const s = Math.max(0, v[i] - m[i] * m[i]); A[i] = s / (s + eps); B[i] = m[i] * (1 - A[i]); }
  const x = boxBlur(A, w, h, r); const y = boxBlur(B, w, h, r); return a.map((q, i) => x[i] * q + y[i]);
}
// Vstup pro síť: tmavá (nebo přesvícená) věc se zesvětlí, aby byly vidět rysy, a pozadí se vybarví jednou barvou.
export function prepare(rgb, mask, w, h, { r = 3, eps = 0.0012 } = {}) {
  const n = w * h; const L = new Float32Array(n); const hist = new Float64Array(256); let cnt = 0;
  for (let i = 0; i < n; i++) { L[i] = (0.299 * rgb[i * 4] + 0.587 * rgb[i * 4 + 1] + 0.114 * rgb[i * 4 + 2]) / 255; if (mask[i] > 0.5) { hist[Math.min(255, L[i] * 255 | 0)]++; cnt++; } }
  const pct = (p) => { let s = 0; for (let k = 0; k < 256; k++) { s += hist[k]; if (s >= cnt * p) return k / 255; } return 1; };
  const lo = pct(0.01); const hi = Math.max(lo + 0.15, pct(0.99)); const med = clamp((pct(0.5) - lo) / (hi - lo), 0.05, 0.95); const g = clamp(Math.log(0.45) / Math.log(med), 0.55, 1.4);
  const S = guided(L, w, h, r, eps); const x = { c: 3, h, w, d: new Float32Array(3 * n) }; const mean = [104.007, 116.669, 122.679]; const sum = [0, 0, 0];
  for (let i = 0; i < n; i++) { const t = clamp((S[i] - lo) / (hi - lo)) ** g; const k = t / Math.max(0.02, S[i]); for (let c = 0; c < 3; c++) { const v = clamp((rgb[i * 4 + 2 - c] / 255 - L[i]) * Math.min(k, 2.5) + t) * 255; x.d[c * n + i] = v; if (mask[i] > 0.5) sum[c] += v; } }
  for (let c = 0; c < 3; c++) { const m = sum[c] / Math.max(1, cnt); for (let i = 0; i < n; i++) x.d[c * n + i] = (mask[i] > 0.5 ? x.d[c * n + i] : m) - mean[c]; }
  return x;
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
export function smooth(pts, k, closed) {
  let p = pts; const n = p.length; if (n < 5) return p;
  for (let t = 0; t < k; t++) p = p.map((c, i) => { if (!closed && (i === 0 || i === n - 1)) return c; const a = p[(i - 1 + n) % n]; const b = p[(i + 1) % n]; const a2 = closed || i > 1 ? p[(i - 2 + n) % n] : a; const b2 = closed || i < n - 2 ? p[(i + 2) % n] : b; return [(a2[0] + 2 * a[0] + 3 * c[0] + 2 * b[0] + b2[0]) / 9, (a2[1] + 2 * a[1] + 3 * c[1] + 2 * b[1] + b2[1]) / 9]; });
  return p;
}
// Síla čáry 0–1 v každém bodě.
export function strength(net, w, h) { const e = new Float32Array(w * h); for (let i = 0; i < e.length; i++) e[i] = clamp((net.out[i] - 0.52) * 2.4) * 0.65 + clamp((net.o3[i] - 0.1) * 1.15) * 0.35; return e; }
// level 0 = málo čar, 2 = hodně
export function drawLines(e0, mask, w, h, level, tune = [[38, 0.62, 0.36], [26, 0.6, 0.3], [12, 0.42, 0.2]][level]) {
  const z = Math.sqrt((w * h) / 600000); const [len, hi, lo] = tune; const min = len * z; const inside = boxBlur(mask, w, h, 5); const e = boxBlur(e0, w, h, 1);
  const on = new Uint8Array(w * h); for (let i = 0; i < on.length; i++) on[i] = e[i] > lo * 0.8 && inside[i] > 0.985 ? 1 : 0;
  const p = parts(on, w, h); const top = new Float32Array(p.size.length); for (let i = 0; i < on.length; i++) if (on[i]) top[p.lab[i]] = Math.max(top[p.lab[i]], e[i]);
  for (let i = 0; i < on.length; i++) if (on[i] && top[p.lab[i]] < hi * 0.8) on[i] = 0;
  let paths = trace(thin(on, w, h), w, h).map((pts) => ({ pts }));
  paths = join(paths, 13);
  const power = (q) => { let s = 0; for (const [x, y] of q.pts) s += e0[Math.round(y) * w + Math.round(x)] || 0; return s; };
  paths = paths.filter((q) => { const [a, b] = [q.pts[0], q.pts[q.pts.length - 1]]; const loop = Math.hypot(a[0] - b[0], a[1] - b[1]) < 4 && q.pts.length > 10; if (loop) q.closed = true; return power(q) > (loop ? Math.min(12, min) : min); });
  return paths.map((q) => ({ pts: smooth(q.pts, 5, q.closed), closed: q.closed }));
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
// Kresba na papír: vezme tahy ze sítě v okolí vybraných cest, zvětší je k× a vyhladí. Vrací krytí 0–255.
export function inkOf(e0, paths, w, h, k) {
  const th = 0.3 * clamp(k / 1.7, 1, 1.35); // z menšího výřezu by jinak byly čáry tlustší
  const near = new Float32Array(w * h); const E = new Float32Array(w * h);
  for (const { pts } of paths) for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i]; const [bx, by] = pts[Math.min(i + 1, pts.length - 1)]; const n = Math.ceil(Math.hypot(bx - ax, by - ay)) || 1; for (let s = 0; s < n; s++) { const fx = ax + ((bx - ax) * s) / n; const fy = ay + ((by - ay) * s) / n; const x = Math.round(fx); const y = Math.round(fy); if (x < 3 || y < 3 || x >= w - 3 || y >= h - 3) continue; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy < 11) near[(y + dy) * w + x + dx] = 1; const u = Math.floor(fx); const v = Math.floor(fy); for (const [i, j] of [[u, v], [u + 1, v], [u, v + 1], [u + 1, v + 1]]) E[j * w + i] = Math.max(E[j * w + i], 0.85 * (1 - Math.abs(fx - i)) * (1 - Math.abs(fy - j))); } }
  for (let i = 0; i < E.length; i++) E[i] = near[i] ? Math.max(E[i], Math.min(1, e0[i] * 1.5)) : 0;
  const W = Math.round(w * k); const H = Math.round(h * k); let B = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { const v = clamp((y + 0.5) / k - 0.5, 0, h - 1.001); const j = v | 0; const fy = v - j; for (let x = 0; x < W; x++) { const u = clamp((x + 0.5) / k - 0.5, 0, w - 1.001); const i = u | 0; const fx = u - i; const q = j * w + i; B[y * W + x] = (E[q] * (1 - fx) + E[q + 1] * fx) * (1 - fy) + (E[q + w] * (1 - fx) + E[q + w + 1] * fx) * fy; } }
  const r = Math.max(1, Math.round(k * 0.9)); B = boxBlur(boxBlur(B, W, H, r), W, H, r);
  const out = new Uint8ClampedArray(W * H); for (let i = 0; i < out.length; i++) out[i] = 255 * clamp((B[i] - th * 0.8) / (th * 0.45));
  return { W, H, a: out };
}
