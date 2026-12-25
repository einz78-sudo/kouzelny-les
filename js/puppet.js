// Rozhýbané postavičky: jeden obrázek natažený na jemnou síť, která se ohýbá (dech, hlava, ocas, křídla, ruka, mrkání).
// Nová postavička nebo póza = položka v POSES: kde jsou části (v podílech šířky a výšky obrázku) a kolem čeho se točí.
import { h } from './ui.js';

// část: [střed x, y, poloměr x, y, osa x, y, výkyv ve stupních, rychlost, posun] + role: 'head' se kouká za prstem, 'arm' víc mává při radosti
const M = '#e9e0f4';
export const POSES = {
  postoj: { src: 'img/muchomurka/postoj.webp', lid: M, eyes: [[0.402, 0.336, 0.054, 0.05], [0.605, 0.322, 0.056, 0.05]], parts: [
    [0.48, 0.24, 0.42, 0.3, 0.48, 0.53, 2.6, 1.1, 0, 'head'], [0.93, 0.34, 0.09, 0.22, 0.74, 0.56, 3.6, 2.3, 0.6, 'arm'], [0.2, 0.62, 0.19, 0.13, 0.36, 0.56, 3, 1.1, 1.4], [0.2, 0.87, 0.16, 0.1, 0.36, 0.84, 9, 1.8, 0], [0.1, 0.44, 0.15, 0.13, 0.26, 0.52, 5, 5.2, 0]] },
  maluje: { src: 'img/muchomurka/maluje.webp', lid: M, eyes: [[0.405, 0.342, 0.046, 0.05], [0.552, 0.326, 0.036, 0.048]], still: [0.84, 0.62, 0.22, 0.44], parts: [
    [0.4, 0.22, 0.34, 0.28, 0.42, 0.5, 2.4, 0.9, 0, 'head'], [0.6, 0.53, 0.15, 0.08, 0.44, 0.56, 7, 3.1, 0, 'arm'], [0.13, 0.86, 0.14, 0.1, 0.26, 0.82, 10, 1.7, 0], [0.13, 0.48, 0.18, 0.2, 0.32, 0.54, 5, 5.6, 0]] },
  napad: { src: 'img/muchomurka/napad.webp', lid: M, hop: 1, eyes: [[0.366, 0.43, 0.05, 0.045], [0.552, 0.449, 0.062, 0.047]], parts: [
    [0.53, 0.38, 0.36, 0.22, 0.5, 0.58, 3.2, 1.7, 0, 'head'], [0.1, 0.42, 0.13, 0.2, 0.26, 0.6, 9, 3.4, 0.6, 'arm'], [0.82, 0.8, 0.14, 0.09, 0.68, 0.84, 12, 2.6, 0], [0.87, 0.55, 0.16, 0.14, 0.68, 0.62, 5, 6.4, 0], [0.46, 0.08, 0.15, 0.09, 0.46, 0.09, 6, 2.4, 0], [0.77, 0.68, 0.1, 0.05, 0.62, 0.66, 7, 3, 1]] },
  premysli: { src: 'img/muchomurka/premysli.webp', lid: M, eyes: [[0.486, 0.334, 0.05, 0.05], [0.668, 0.306, 0.047, 0.05]], parts: [
    [0.5, 0.26, 0.36, 0.3, 0.48, 0.6, 2.6, 0.8, 0, 'head'], [0.85, 0.6, 0.16, 0.12, 0.7, 0.62, 4, 1.2, 1], [0.21, 0.87, 0.16, 0.09, 0.36, 0.84, 10, 1.5, 0], [0.12, 0.48, 0.16, 0.16, 0.34, 0.54, 4, 4.8, 0]] },
  odpociva: { src: 'img/muchomurka/odpociva.webp', slow: 1, parts: [
    [0.46, 0.24, 0.38, 0.3, 0.45, 0.52, 3.4, 0.7, 0, 'head'], [0.7, 0.82, 0.1, 0.14, 0.6, 0.72, 5, 1, 0], [0.86, 0.45, 0.16, 0.16, 0.62, 0.55, 3, 1.6, 0], [0.12, 0.6, 0.12, 0.06, 0.26, 0.68, 3, 0.7, 0.8]] },
  posypka: { src: 'img/postavy/posypka.webp', lid: '#2e2d33', lash: '#8a8794', eyes: [[0.188, 0.296, 0.062, 0.058], [0.424, 0.328, 0.082, 0.068]], parts: [
    [0.4, 0.28, 0.4, 0.3, 0.42, 0.6, 4, 1.2, 0, 'head'], [0.86, 0.5, 0.18, 0.32, 0.74, 0.8, 9, 1.9, 0]] },
  kumula: { src: 'img/postavy/kumula.webp', lid: '#474650', lash: '#1d1c26', eyes: [[0.178, 0.44, 0.058, 0.068], [0.396, 0.447, 0.072, 0.074]], parts: [
    [0.4, 0.34, 0.42, 0.36, 0.42, 0.72, 3.4, 1, 0, 'head'], [0.84, 0.54, 0.18, 0.14, 0.66, 0.6, 9, 3.2, 0, 'arm'], [0.87, 0.82, 0.12, 0.14, 0.76, 0.9, 10, 2.1, 0]] },
  rostlina1: { src: 'img/rostlina-1.webp', plant: 1, parts: [[0.5, 0.3, 0.62, 0.42, 0.5, 0.74, 2.6, 0.9, 0, 'arm']] },
  rostlina2: { src: 'img/rostlina-2.webp', plant: 1, parts: [[0.5, 0.3, 0.62, 0.42, 0.5, 0.74, 2.6, 0.8, 2, 'arm']] },
  kelimek: { src: 'img/kelimek.webp', plant: 1, parts: [[0.18, 0.3, 0.16, 0.34, 0.36, 0.66, 1.6, 0.9, 0, 'arm'], [0.5, 0.28, 0.14, 0.34, 0.5, 0.66, 1.4, 1.1, 2, 'arm'], [0.82, 0.3, 0.16, 0.34, 0.64, 0.66, 1.6, 0.8, 4, 'arm']] },
};

const PAD = 0.14; // o kolik plátno přesahuje obrázek, aby se mávnutí neořízlo
const N = 6; // nejvíc částí jedné pózy
const NX = 28; const NY = 36;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Jedno společné WebGL plátno pro všechny (iPad jich moc nesnese); hotový snímek se překreslí do plátna postavičky.
let stage = null;
function gl() {
  if (stage !== null) return stage;
  const c = document.createElement('canvas'); const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!g) return (stage = false);
  const sh = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); };
  const p = g.createProgram();
  sh(g.VERTEX_SHADER, `attribute vec2 a; varying vec2 v; uniform vec4 box; uniform float asp, breath, sway; uniform vec4 ell[${N}]; uniform vec3 rot[${N}]; uniform vec4 fix; uniform float hop;
    float inside(vec4 e) { return 1. - smoothstep(.62, 1.3, length((a - e.xy) / e.zw)); }
    void main() { v = a; vec2 q = a;
      for (int i = 0; i < ${N}; i++) { float w = inside(ell[i]) * rot[i].z; float s = sin(w), c = cos(w); vec2 d = q - rot[i].xy; d.x *= asp; d = vec2(c * d.x - s * d.y, s * d.x + c * d.y); d.x /= asp; q = rot[i].xy + d; }
      float up = 1. - a.y; float f = fix.z > 0. ? 1. - inside(fix) : 1.;
      q.y -= up * breath * f; q.x += up * up * sway * f; q.y -= hop;
      gl_Position = vec4((box.xy + q * box.zw) * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`);
  sh(g.FRAGMENT_SHADER, 'precision mediump float; varying vec2 v; uniform sampler2D t; void main() { gl_FragColor = texture2D(t, v); }');
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return (stage = false);
  g.useProgram(p); const grid = [];
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) grid.push((x + i) / NX, (y + j) / NY);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(grid), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a');
  const loc = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const u = {}; for (const n of ['box', 'asp', 'breath', 'sway', 'ell', 'rot', 'fix', 'hop']) u[n] = g.getUniformLocation(p, n);
  c.addEventListener('webglcontextlost', () => { stage = null; for (const s of Object.values(skins)) s.tex = null; });
  return (stage = { c, g, u, count: grid.length / 2 });
}

// Obrázek pózy a jeho dvojče se zavřenýma očima.
const skins = {};
function skin(pose) {
  if (skins[pose]) return skins[pose];
  const def = POSES[pose]; const s = (skins[pose] = { tex: null, img: new Image() });
  s.ready = new Promise((ok) => { s.img.onload = () => { s.ok = true; ok(); }; s.img.onerror = ok; }); s.img.src = def.src;
  return s;
}
function textures(pose) {
  const s = skins[pose]; if (s.tex) return s.tex; const { g } = gl(); const def = POSES[pose]; const { naturalWidth: w, naturalHeight: ht } = s.img;
  const make = (src) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
  const open = make(s.img); let shut = open;
  if (def.eyes) {
    const c = h('canvas', { width: w, height: ht }); const x = c.getContext('2d'); x.drawImage(s.img, 0, 0);
    for (const [cx, cy, rx, ry] of def.eyes) {
      x.fillStyle = def.lid; x.filter = 'none'; x.beginPath(); x.ellipse(cx * w, cy * ht, rx * w, ry * ht, 0, 0, 7); x.fill();
      x.strokeStyle = def.lash || '#4a3042'; x.lineWidth = w * 0.009; x.lineCap = 'round'; x.beginPath(); x.ellipse(cx * w, (cy + ry * 0.1) * ht, rx * w * 0.86, ry * ht * 0.5, 0, 0.12 * Math.PI, 0.88 * Math.PI); x.stroke();
    }
    shut = make(c);
  }
  return (s.tex = { open, shut });
}

let finger = null; // kam se naposledy sáhlo: postavičky se tam podívají
addEventListener('pointerdown', (e) => { finger = { x: e.clientX, at: performance.now() }; }, true);

// Vrátí { el, pose(jméno), react(), talk(ano/ne) }. Velikost určuje CSS obrázku uvnitř el.
export function puppet(first, alt = '') {
  const img = h('img', { alt, draggable: 'false' }); const cv = h('canvas'); const el = h('span.pup', img, cv); const x = cv.getContext('2d');
  let now = null; let cheerAt = -1e9; let talking = 0; let look = 0; let blink = 0; let nextBlink = 1500 + Math.random() * 3000; let last = 0; const seed = Math.random() * 9; let running = false; let t = 0;
  async function pose(p) {
    now = p; const s = skin(p); await s.ready; if (now !== p) return;
    img.src = POSES[p].src; if (!still() && s.ok && gl()) { el.classList.add('alive'); if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  }
  function frame(ms) {
    if (!el.isConnected) { if (ms - last < 1500) { requestAnimationFrame(frame); return; } running = false; return; }
    requestAnimationFrame(frame);
    const dt = ms - last; if (dt < 24) return; last = ms; // asi 30 snímků za vteřinu stačí a šetří baterii
    const s = skins[now]; const w = img.clientWidth; const ht = img.clientHeight; if (!s?.ok || !w || !ht) return;
    const S = gl(); if (!S) { el.classList.remove('alive'); return; }
    const def = POSES[now]; const joy = Math.max(0, 1 - (ms - cheerAt) / 1400); talking += ((el.dataset.talk ? 1 : 0) - talking) * 0.12;
    t += (Math.min(dt, 60) / 1000) * (1 + joy * 1.6) * (def.slow ? 0.8 : 1);
    if (finger && ms - finger.at < 2500 && !def.plant) { const r = img.getBoundingClientRect(); look += (Math.max(-1, Math.min(1, (finger.x - r.left - r.width / 2) / 420)) - look) * 0.08; } else look *= 0.96;
    if (ms > nextBlink) { blink = ms + 130; nextBlink = ms + 2200 + Math.random() * 3600; if (Math.random() < 0.2) nextBlink = ms + 320; }
    const dpr = Math.min(2, devicePixelRatio || 1); const W = Math.round(w * (1 + 2 * PAD) * dpr); const H = Math.round(ht * (1 + 2 * PAD) * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const { c, g, u, count } = S; if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
    // obrázek stojí dole uprostřed svého místa (object-fit: contain)
    const k = Math.min(w / s.img.naturalWidth, ht / s.img.naturalHeight); const iw = (s.img.naturalWidth * k) / w; const ih = (s.img.naturalHeight * k) / ht; const f = 1 + 2 * PAD;
    const ell = new Float32Array(N * 4); const rot = new Float32Array(N * 3); const q = t + seed;
    for (let i = 0; i < N; i++) {
      const p = def.parts[i]; if (!p) { ell.set([-9, -9, 0.1, 0.1], i * 4); continue; }
      let a = p[6] * Math.sin(q * p[7] + p[8]) * (1 + joy * (p[9] === 'arm' ? 1.4 : 0.8));
      if (p[9] === 'head') a = a + look * 4.5 + talking * 2.2 * Math.sin(q * 5.3);
      ell.set(p.slice(0, 4), i * 4); rot.set([p[4], p[5], (a * Math.PI) / 180], i * 3);
    }
    g.viewport(0, c.height - H, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    const tex = textures(now); g.bindTexture(g.TEXTURE_2D, ms < blink ? tex.shut : tex.open);
    g.uniform4f(u.box, (PAD + (1 - iw) / 2) / f, (PAD + 1 - ih) / f, iw / f, ih / f); g.uniform1f(u.asp, s.img.naturalWidth / s.img.naturalHeight);
    g.uniform1f(u.breath, def.plant ? 0 : 0.009 * Math.sin(q * (def.slow ? 1.3 : 2)) + 0.01 * talking * Math.sin(q * 9)); g.uniform1f(u.sway, def.plant ? 0 : 0.012 * Math.sin(q * 0.9));
    g.uniform4fv(u.ell, ell); g.uniform3fv(u.rot, rot); g.uniform4f(u.fix, ...(def.still || [0, 0, 0, 0]));
    g.uniform1f(u.hop, def.plant || def.slow ? 0 : Math.abs(Math.sin(q * 5)) * (joy * 0.055) + (def.hop ? 0.012 * (1 + Math.sin(q * 3.4)) : 0));
    g.drawArrays(g.TRIANGLES, 0, count);
    x.clearRect(0, 0, W, H); x.drawImage(c, 0, 0, W, H, 0, 0, W, H);
  }
  pose(first);
  return { el, pose, react: () => { cheerAt = performance.now(); }, talk: (on) => { if (on) el.dataset.talk = 1; else delete el.dataset.talk; } };
}
