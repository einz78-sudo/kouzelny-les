// Pomůcka na rozměření nového obrázku ostrova: uloží ho s mřížkou souřadnic a s tím, co je teď v js/island.js.
// Spuštění z kořene repozitáře: node tools/ostrov-mrizka.js [výstup.png]   (potřebuje Playwright s Chromiem)
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..'); const TYPE = { '.js': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/m') { r.setHeader('Content-Type', 'text/html'); return r.end('<body style="margin:0">'); } fs.readFile(f, (e, d) => { r.statusCode = e ? 404 : 200; r.setHeader('Content-Type', TYPE[path.extname(f)] || 'application/octet-stream'); r.end(e ? '' : d); }); });
(async () => {
  await new Promise((ok) => { server.listen(0, ok); }); const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 1200 } });
  await p.goto(`http://localhost:${server.address().port}/m`);
  await p.evaluate(async () => {
    const I = await import('/js/island.js'); const [W, H] = I.MAP.size; let s = '';
    for (let x = 0; x < W; x += 50) s += `<path d="M${x} 0V${H}" stroke="#fff" stroke-opacity="${x % 100 ? 0.25 : 0.7}"/>` + (x % 100 ? '' : `<text x="${x + 3}" y="14">${x}</text>`);
    for (let y = 0; y < H; y += 50) s += `<path d="M0 ${y}H${W}" stroke="#fff" stroke-opacity="${y % 100 ? 0.25 : 0.7}"/>` + (y % 100 ? '' : `<text x="3" y="${y + 14}">${y}</text>`);
    const box = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="3"/>`; const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="3"/>`;
    s += box(...I.MAP.safe, '#000'); for (const q of I.PLACES) { s += box(...q.hit, 'blue') + box(q.sign[0] - 160, q.sign[1] - 38, 320, 84, 'purple'); for (const f of q.fog || []) s += dot(...f, 'gray'); for (const [, x, y, h] of q.folk || []) s += box(x - h * 0.4, y - h, h * 0.8, h, 'red'); }
    s += box(I.PLAN.at[0] - 150 * I.PLAN.scale, I.PLAN.at[1] - 50 * I.PLAN.scale, 300 * I.PLAN.scale, 102 * I.PLAN.scale, 'purple'); for (const [x, y] of [...I.SMOKE, ...I.LAMPS, I.BEAM]) s += dot(x, y, 12, 'orange'); for (const [x, y, w, h] of I.WINDOWS) s += box(x - w / 2, y - h / 2, w, h, 'orange'); for (const [x, y] of I.WAVES) s += dot(x, y, 20, 'cyan');
    document.body.innerHTML = `<svg width="${W}" height="${H}" font-size="14" font-weight="700"><image href="/${I.MAP.src}" width="${W}" height="${H}" preserveAspectRatio="none"/>${s}</svg>`; const im = new Image(); im.src = `/${I.MAP.src}`; await im.decode();
  });
  const out = process.argv[2] || 'ostrov-mrizka.png'; await p.screenshot({ path: out }); console.log(out); await b.close(); server.close();
})();
