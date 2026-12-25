// Vykreslí krajiny v malovaném stylu předloh postaviček: měkké akvarelové barvy, tenčí švestková linka, zrno papíru.
// Spuštění z kořene repozitáře: node tools/bake.js   (potřebuje Playwright s Chromiem)
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..'); const TYPE = { '.js': 'text/javascript', '.webp': 'image/webp', '.html': 'text/html' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/bake') { r.setHeader('Content-Type', 'text/html'); return r.end('<meta charset=utf-8><body></body>'); } fs.readFile(f, (e, d) => { r.statusCode = e ? 404 : 200; r.setHeader('Content-Type', TYPE[path.extname(f)] || 'application/octet-stream'); r.end(e ? '' : d); }); });

(async () => {
  await new Promise((ok) => { server.listen(0, ok); }); const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(`http://localhost:${server.address().port}/bake`);
  const out = await p.evaluate(async () => {
    const { worldArt } = await import('/tools/art-world.js'); const { VIEWS } = await import('/js/world.js'); const { roomArt, easelArt } = await import('/tools/art-gallery.js');
    const data = async (u) => { const x = await (await fetch(u)).blob(); return new Promise((ok) => { const f = new FileReader(); f.onload = () => ok(f.result); f.readAsDataURL(x); }); };
    // Linka: švestková místo skoro černé a tenčí. Tvary se lehce rozechvějí a barva dostane skvrny jako akvarel.
    async function soft(svg, scale) {
      const people = svg.match(/<image [^>]*>/g) || []; svg = svg.replace(/<image [^>]*>/g, '').replace(/<\/svg>$/, `<!--lidé-->${people.join('')}</svg>`); // postavičky už namalované jsou, filtr na ně nepatří
      for (const m of new Set(svg.match(/\/img\/[^"]+\.webp/g) || [])) svg = svg.replaceAll(m, await data(m));
      svg = svg.replace(/<[^>]*stroke="#2a2233"[^>]*>/g, (t) => t.replace(/stroke-width="([\d.]+)"/, (_, w) => `stroke-width="${+w > 8 ? w - 3 : (w * 0.66).toFixed(1)}"`)).replaceAll('#2a2233', '#5b3a52');
      const box = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number); const [X, Y, W, H] = box;
      svg = svg.replace(/viewBox="[^"]+"/, `$& width="${W * scale}" height="${H * scale}"`)
        .replace('<defs>', `<defs><filter id="aq" filterUnits="userSpaceOnUse" x="${X}" y="${Y}" width="${W}" height="${H}" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/>
          <feTurbulence type="fractalNoise" baseFrequency=".011 .014" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .92  1.0 0 0 0 -.44" result="w"/><feComposite in="w" in2="d" operator="in" result="wash"/>
          <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .4  .55 0 0 0 -.24"/><feComposite in2="d" operator="in" result="grain"/>
          <feMerge><feMergeNode in="d"/><feMergeNode in="wash"/><feMergeNode in="grain"/></feMerge></filter>`)
        .replace('</defs>', '</defs><g filter="url(#aq)">').replace('<!--lidé-->', '</g>');
      const img = new Image(); img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await img.decode();
      const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.84);
    }
    return { 'svet-sirka': await soft(worldArt(false, VIEWS.wide.art), 1.3), 'svet-vyska': await soft(worldArt(true, VIEWS.tall.art), 1.4),
      'galerie-sirka': await soft(roomArt(false), 1.35), 'galerie-vyska': await soft(roomArt(true), 1.4), stojan: await soft(easelArt(), 2) };
  });
  for (const [n, d] of Object.entries(out)) { const buf = Buffer.from(d.split(',')[1], 'base64'); fs.writeFileSync(path.join(ROOT, 'img', `${n}.webp`), buf); console.log(n, Math.round(buf.length / 1024), 'kB'); }
  await b.close(); server.close();
})();
