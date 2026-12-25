// Obrázky od Muchomůrky na stěnu galerie. Maluje je stejnou pastelkou a štětcem, jaké má Bibi v editoru (Stroke v js/modules/paint.js),
// ve stejných barvách a tloušťkách, takže jde o obrázky, které v editoru opravdu mohou vzniknout.
// Spuštění: node tools/muchomurka-maluje.js  →  img/od-muchomurky/*.webp
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..'); const out = path.join(root, 'img/od-muchomurky'); const only = process.argv.slice(2);

const paintAll = async (only) => {
  const { Stroke, COLORS, W, H } = await import('/js/modules/paint.js'); const { overpaint } = await import('/js/mixing.js');
  const C = Object.fromEntries(['cervena', 'oranzova', 'zluta', 'svetlezelena', 'zelena', 'svetlemodra', 'modra', 'fialova', 'ruzova', 'telova', 'hneda', 'cerna'].map((n, i) => [n, COLORS[i][0]]));
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const j = (k) => (rnd() - 0.5) * 2 * k; Math.random = rnd;
  const make = () => Object.assign(document.createElement('canvas'), { width: W, height: H }); const paper = make(); const base = paper.getContext('2d', { willReadFrequently: true }); const wet = make(); const live = wet.getContext('2d'); const mixed = make(); const mix2 = mixed.getContext('2d');
  // Jeden tah rukou: body se trochu chvějí
  function stroke(tool, color, size, pts, shake = 5) {
    live.clearRect(0, 0, W, H); const s = new Stroke(live, tool, C[color], size); let t = 0; let last = null; const dx = j(shake); const dy = j(shake); let wx = 0; let wy = 0;
    for (const [x, y] of pts) { const from = last || [x, y]; const n = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) / 22)); for (let i = 1; i <= n; i++) { wx = wx * 0.8 + j(shake * 0.5); wy = wy * 0.8 + j(shake * 0.5); s.add(from[0] + ((x - from[0]) * i) / n + dx + wx, from[1] + ((y - from[1]) * i) / n + dy + wy, (t += 9), 0); } last = [x, y]; } s.end();
    if (tool === 'pastelka') { overpaint(paper, mix2, C[color]); live.globalCompositeOperation = 'source-in'; live.drawImage(mixed, 0, 0); live.globalCompositeOperation = 'source-over'; } base.drawImage(wet, 0, 0);
  }
  const ring = (x, y, rx, ry = rx, a = 0, b = 6.5, tilt = 0) => Array.from({ length: 41 }, (_, i) => { const t = a + ((b - a) * i) / 40 - 1.57; const p = Math.cos(t) * rx; const q = Math.sin(t) * ry; return [x + p * Math.cos(tilt) - q * Math.sin(tilt), y + p * Math.sin(tilt) + q * Math.cos(tilt)]; });
  // Vybarvení sem a tam, u kraje nerovně
  function fill(tool, color, size, poly, { gap = size * 1.7, turn = -0.5, miss = 9 } = {}) {
    const c = Math.cos(-turn); const s = Math.sin(-turn); const P = poly.map(([x, y]) => [x * c - y * s, x * s + y * c]); const ys = P.map((p) => p[1]); const pts = [];
    for (let y = Math.min(...ys) + size, k = 0; y < Math.max(...ys) - size * 0.5; y += gap, k++) { const xs = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; if ((p[1] > y) !== (q[1] > y)) xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0])); }); if (xs.length < 2) continue; const a = Math.min(...xs) + size + j(miss); const b = Math.max(...xs) - size + j(miss); if (b > a) pts.push(...(k % 2 ? [[b, y], [a, y + gap / 2]] : [[a, y], [b, y + gap / 2]])); }
    stroke(tool, color, size, pts.map(([x, y]) => [x * c + y * s, -x * s + y * c]), 4);
  }
  const shape = (color, line, pts, o) => { fill('pastelka', color, 19, pts, o); stroke('pastelka', line, 11, pts); };
  const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  const grass = (y, color = 'svetlezelena') => { fill('stetec', color, 54, rect(20, y, W - 40, H - y - 20), { turn: 0.03, gap: 70 }); for (let x = 60; x < W - 40; x += 75 + rnd() * 50) stroke('pastelka', 'zelena', 11, [[x, y + 50 + rnd() * 60], [x + j(18), y - 25 + j(20)]]); };
  const face = (x, y, k = 1) => { for (const d of [-1, 1]) stroke('stetec', 'cerna', 12 * k, [[x + d * 45 * k, y], [x + d * 45 * k + 3, y + 4]], 1); stroke('pastelka', 'cerna', 9 * k, ring(x, y + 18 * k, 48 * k, 40 * k, 1.9, 4.4), 2); };
  const ART = {
    duha() {
      ['cervena', 'oranzova', 'zluta', 'svetlezelena', 'svetlemodra', 'fialova'].forEach((c, i) => stroke('stetec', c, 54, ring(1024, 1180, 820 - i * 92, 800 - i * 92, -1.5, 1.5), 9)); grass(1190);
      for (const [x, y] of [[250, 1090], [1790, 1100]]) { const p = [...ring(x - 110, y, 95, 80, 3.6, 6.6), ...ring(x, y - 70, 120, 100, -1.2, 1.2), ...ring(x + 120, y, 95, 80, -0.3, 2.8)]; fill('guma', 'cerna', 42, p, { gap: 50, miss: 0 }); fill('pastelka', 'svetlemodra', 19, p, { gap: 46 }); stroke('pastelka', 'modra', 11, [...p, p[0]]); }
    },
    kytka() {
      fill('stetec', 'telova', 54, rect(40, 1180, W - 80, 320), { turn: 0.02, gap: 72 }); for (const [x, y, c, m] of [[660, 470, 'ruzova', 'zluta'], [1060, 330, 'cervena', 'zluta'], [1420, 520, 'fialova', 'oranzova']]) {
        stroke('stetec', 'zelena', 26, [[x, y + 60], [(x + 1040) / 2, y + 330], [1040, 960]]); for (let a = 0; a < 6; a++) { const t = a * 1.047 + 0.3; fill('pastelka', c, 19, ring(x + Math.cos(t) * 125, y + Math.sin(t) * 125, 100, 66, 0, 6.3, t), { gap: 27 }); stroke('pastelka', c, 11, ring(x + Math.cos(t) * 125, y + Math.sin(t) * 125, 100, 66, 0, 6.5, t)); } fill('stetec', m, 26, ring(x, y, 72), { gap: 34 });
      }
      shape('svetlezelena', 'zelena', ring(800, 830, 120, 52, 0, 6.4, 0.6)); shape('svetlezelena', 'zelena', ring(1290, 850, 120, 52, 0, 6.4, -0.6));
      const v = [[840, 920], [1240, 920], [1310, 1160], [1210, 1370], [870, 1370], [780, 1160], [840, 920]]; fill('stetec', 'modra', 54, v, { turn: 0.05, gap: 66 }); for (let i = 0; i < 5; i++) stroke('stetec', 'zluta', 26, [[870 + i * 88, 1150], [873 + i * 88, 1155]]);
    },
    houba() {
      grass(1290); const st = [[860, 760], [1190, 760], [1160, 1000], [1260, 1300], [800, 1300], [890, 1000], [860, 760]]; shape('telova', 'hneda', st); const cap = [...ring(1024, 760, 620, 560, -1.57, 1.57), [1300, 830], [1024, 850], [740, 830], [404, 760]]; fill('stetec', 'cervena', 54, cap, { turn: 0.08, gap: 68 }); stroke('pastelka', 'hneda', 11, [...cap, cap[0]]);
      for (const [x, y, r] of [[700, 560, 72], [1000, 390, 84], [1300, 560, 78], [1010, 660, 60], [1490, 690, 44], [560, 710, 42]]) stroke('guma', 'cerna', 42, ring(x, y, r * 0.45), 3); face(1024, 960, 1.3);
    },
    motyl() {
      for (const d of [-1, 1]) { const X = (x) => 1024 + d * x; const m = (p) => p.map(([x, y]) => [X(x), y]); const a = m([[50, 700], [180, 380], [470, 210], [720, 300], [730, 560], [520, 760], [50, 800]]); const b = m([[50, 830], [470, 830], [620, 1010], [520, 1260], [300, 1290], [130, 1080], [50, 830]]);
        fill('pastelka', 'oranzova', 19, a, { turn: d * 0.6, gap: 26 }); stroke('pastelka', 'cervena', 19, [...a, a[0]]); fill('pastelka', 'ruzova', 19, b, { turn: d * -0.5, gap: 26 }); stroke('pastelka', 'fialova', 19, b);
        fill('stetec', 'zluta', 26, m(ring(480, 480, 120)), { gap: 34 }); fill('stetec', 'svetlemodra', 26, m(ring(380, 1040, 90)), { gap: 34 }); stroke('pastelka', 'cerna', 11, m([[15, 480], [60, 330], [170, 230], [215, 260]])); }
      fill('stetec', 'hneda', 26, ring(1024, 830, 62, 380), { turn: 0.1, gap: 34 }); fill('stetec', 'hneda', 26, ring(1024, 500, 84), { gap: 34 });
    },
    zmrzlina() {
      const cone = [[700, 800], [1350, 800], [1024, 1440], [700, 800]]; shape('oranzova', 'hneda', cone, { gap: 27 }); for (let i = 1; i < 5; i++) { stroke('pastelka', 'hneda', 11, [[700 + i * 110, 805], [860 + i * 85, 1110 + (i < 3 ? i * 0 : (3 - i) * 90)]]); stroke('pastelka', 'hneda', 11, [[1350 - i * 110, 805], [1190 - i * 85, 1110 + (i < 3 ? 0 : (3 - i) * 90)]]); }
      for (const [x, y, c, l] of [[830, 640, 'ruzova', 'cervena'], [1220, 640, 'svetlezelena', 'zelena'], [1024, 370, 'svetlemodra', 'modra']]) { fill('stetec', c, 54, ring(x, y, 235, 220), { gap: 64 }); stroke('pastelka', l, 11, ring(x, y, 235, 220)); }
      fill('stetec', 'cervena', 26, ring(1040, 130, 62), { gap: 32 }); ['zluta', 'fialova', 'zluta', 'cervena', 'fialova', 'zluta', 'oranzova'].forEach((c, i) => { const x = [740, 900, 1130, 1310, 1010, 930, 1130][i]; const y = [600, 720, 610, 700, 300, 420, 430][i]; stroke('pastelka', c, 19, [[x, y], [x + 34, y + 24 * (i % 2 ? 1 : -1)]]); });
    },
    noc() {
      fill('stetec', 'modra', 54, rect(20, 20, W - 40, 1120), { turn: 0.05, gap: 74 }); fill('stetec', 'fialova', 54, [[20, 1500], [20, 1130], [420, 960], [840, 1160], [1300, 930], [1780, 1130], [2028, 1040], [2028, 1500]], { turn: 1.5, gap: 72 });
      for (const [w, a] of [[215, 0], [165, 0.25], [118, 0.55]]) stroke('stetec', 'zluta', 26, ring(1430, 390, w, 225, a, 3.14 - a), 3); for (const [x, y, r] of [[300, 260, 70], [640, 480, 52], [930, 210, 62], [1120, 620, 48], [420, 720, 46], [1800, 700, 60], [1840, 170, 44]]) for (let a = 0; a < 3; a++) stroke('stetec', 'zluta', 12, [[x - Math.cos(a * 1.05) * r, y - Math.sin(a * 1.05) * r], [x + Math.cos(a * 1.05) * r, y + Math.sin(a * 1.05) * r]], 3);
    },
    strom() {
      grass(1210); const tr = [[900, 800], [1130, 800], [1120, 1100], [1200, 1330], [830, 1330], [920, 1100], [900, 800]]; fill('stetec', 'hneda', 54, tr, { turn: 1.45, gap: 60 });
      for (const [x, y, r] of [[720, 640, 290], [1330, 640, 290], [1024, 420, 330], [1024, 720, 270]]) fill('stetec', 'zelena', 54, ring(x, y, r, r * 0.88), { turn: rnd() - 0.5, gap: 70 }); for (let i = 0; i < 26; i++) { const a = rnd() * 6.3; const r = Math.sqrt(rnd()); const x = 1024 + Math.cos(a) * r * 500; const y = 560 + Math.sin(a) * r * 330; stroke('stetec', 'svetlezelena', 26, ring(x, y, 34, 26, 0, 2.6), 4); }
      for (const [x, y] of [[640, 560], [860, 740], [980, 360], [1200, 560], [1420, 700], [1300, 380], [1010, 610]]) { fill('stetec', 'cervena', 26, ring(x, y, 62), { gap: 30 }); stroke('pastelka', 'hneda', 11, [[x, y - 50], [x + 14, y - 92]]); }
    },
    snek() {
      grass(1215); const body = [[380, 1200], [520, 1090], [1500, 1090], [1560, 820], [1660, 740], [1780, 800], [1790, 960], [1690, 1200], [380, 1200]]; fill('pastelka', 'telova', 19, body.slice(0, 3).concat([[1690, 1200], [380, 1200]]), { gap: 27, turn: 0 }); fill('pastelka', 'telova', 19, [[1500, 1200], [1560, 820], [1660, 740], [1780, 800], [1790, 960], [1690, 1200]], { gap: 27 }); stroke('pastelka', 'hneda', 11, body); stroke('pastelka', 'hneda', 11, [[1640, 750], [1600, 580]]); stroke('pastelka', 'hneda', 11, [[1740, 760], [1780, 590]]); for (const p of [[1598, 570], [1783, 578]]) stroke('stetec', 'cerna', 26, [p, [p[0] + 3, p[1] + 3]]); stroke('pastelka', 'cervena', 11, ring(1700, 900, 60, 46, 2, 4), 2);
      fill('pastelka', 'zluta', 19, ring(960, 740, 420, 400), { gap: 27 }); fill('pastelka', 'ruzova', 19, ring(960, 740, 420, 400), { gap: 40, turn: 0.9 }); stroke('stetec', 'fialova', 26, Array.from({ length: 90 }, (_, i) => { const a = i * 0.21; const r = 20 + i * 4.5; return [960 + Math.cos(a) * r, 740 + Math.sin(a) * r * 0.95]; }), 6);
    },
  };
  const res = {};
  for (const [name, go] of Object.entries(ART)) { if (only.length && !only.includes(name)) continue; seed = 5 + name.length * 977; base.fillStyle = '#fffdf8'; base.fillRect(0, 0, W, H); go(); const small = Object.assign(document.createElement('canvas'), { width: 640, height: 480 }); const c = small.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(paper, 0, 0, 640, 480); res[name] = small.toDataURL('image/webp', 0.86); }
  return res;
};
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8351', '-d', root], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 500)); const b = await chromium.launch();
  try { const p = await b.newPage(); p.on('pageerror', (e) => console.log(e.message)); await p.goto('http://localhost:8351/?test'); const res = await p.evaluate(paintAll, only); fs.mkdirSync(out, { recursive: true }); for (const [n, d] of Object.entries(res)) { const buf = Buffer.from(d.split(',')[1], 'base64'); fs.writeFileSync(path.join(out, `${n}.webp`), buf); console.log(n, `${Math.round(buf.length / 1024)} kB`); } } finally { await b.close(); srv.kill(); }
})();
