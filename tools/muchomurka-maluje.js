// Náhledy Muchomůrčina skicáku. Maluje je stejný kód, který je ve hře přehrává (js/brushwork.js, js/data/sketches.js), nástroji z editoru.
// Spuštění: node tools/muchomurka-maluje.js [id…]  →  img/od-muchomurky/*.webp
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs'); const path = require('path');
const root = path.join(__dirname, '..'); const out = path.join(root, 'img/od-muchomurky'); const only = process.argv.slice(2);

const paintAll = async (only) => {
  const { SKETCHES } = await import('/js/data/sketches.js'); const { Hand, plan } = await import('/js/brushwork.js'); const res = {}; const hand = new Hand();
  for (const [n, s] of SKETCHES.entries()) { if (only.length && !only.includes(s.id)) continue; hand.clear(); s.steps.forEach((q, i) => { if (q.draw) hand.all(plan(q.draw, (n + 1) * 20 + i)); }); const small = Object.assign(document.createElement('canvas'), { width: 640, height: 480 }); const c = small.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(hand.paper, 0, 0, 640, 480); res[s.id] = small.toDataURL('image/webp', 0.86); }
  return res;
};
(async () => {
  const srv = spawn('python3', ['-m', 'http.server', '8351', '-d', root], { stdio: 'ignore' }); await new Promise((r) => setTimeout(r, 500)); const b = await chromium.launch();
  try { const p = await b.newPage(); p.on('pageerror', (e) => console.log(e.message)); await p.goto('http://localhost:8351/?test'); const res = await p.evaluate(paintAll, only); fs.mkdirSync(out, { recursive: true }); for (const [n, d] of Object.entries(res)) { const buf = Buffer.from(d.split(',')[1], 'base64'); fs.writeFileSync(path.join(out, `${n}.webp`), buf); console.log(n, `${Math.round(buf.length / 1024)} kB`); } } finally { await b.close(); srv.kill(); }
})();
