// Vykreslí krajiny v malovaném stylu předloh postaviček: měkké akvarelové barvy, tenčí švestková linka, zrno papíru.
// Spuštění z kořene repozitáře: node tools/bake.js   (potřebuje Playwright s Chromiem). S názvem uloží jen obrázky, které jím začínají: node tools/bake.js hudba/
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const ROOT = path.join(__dirname, '..'); const TYPE = { '.js': 'text/javascript', '.webp': 'image/webp', '.html': 'text/html' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (q.url === '/bake') { r.setHeader('Content-Type', 'text/html'); return r.end('<meta charset=utf-8><body></body>'); } fs.readFile(f, (e, d) => { r.statusCode = e ? 404 : 200; r.setHeader('Content-Type', TYPE[path.extname(f)] || 'application/octet-stream'); r.end(e ? '' : d); }); });

(async () => {
  await new Promise((ok) => { server.listen(0, ok); }); const b = await chromium.launch(); const p = await b.newPage();
  await p.goto(`http://localhost:${server.address().port}/bake`);
  const out = await p.evaluate(async () => {
    const { cloudArt, galleryArt, cottageArt } = await import('/tools/art-world.js'); const { roomArt, easelArt, plantArt, jarArt, tableArt, bowlArt, potArt, brushArt, academyArt, boxArt } = await import('/tools/art-gallery.js'); const { hallArt, stageArt, standArt, schoolArt } = await import('/tools/art-music.js'); const G = await import('/tools/art-garden.js'); const { iconArt } = await import('/tools/art-icons.js'); const { realArt } = await import('/tools/art-real.js'); const { skyRoomArt, domeArt, observatoryArt } = await import('/tools/art-sky.js'); const { parrotArt, deckArt, cabinArt, cabinRoomArt } = await import('/tools/art-lighthouse.js');
    const { harbourArt, shipArt, stallArt, pigArt, bowlArt: dishArt } = await import('/tools/art-harbour.js');
    // Linka: švestková místo skoro černé a tenčí. Tvary se lehce rozechvějí a barva dostane skvrny jako akvarel.
    async function soft(svg, scale, bleed = 0) { // bleed = kolik bodů z každého kraje uříznout, rozechvělý okraj by na celé stěně byl vidět
      svg = svg.replace(/<[^>]*stroke="#2a2233"[^>]*>/g, (t) => t.replace(/stroke-width="([\d.]+)"/, (_, w) => `stroke-width="${+w > 8 ? w - 3 : (w * 0.66).toFixed(1)}"`)).replaceAll('#2a2233', '#5b3a52');
      const box = svg.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number); const [X, Y, W, H] = box;
      svg = svg.replace(/viewBox="[^"]+"/, `$& width="${W * scale}" height="${H * scale}"`)
        .replace('<defs>', `<defs><filter id="aq" filterUnits="userSpaceOnUse" x="${X}" y="${Y}" width="${W}" height="${H}" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" result="d"/>
          <feTurbulence type="fractalNoise" baseFrequency=".011 .014" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .92  1.0 0 0 0 -.44" result="w"/><feComposite in="w" in2="d" operator="in" result="wash"/>
          <feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .3  0 0 0 0 .4  .55 0 0 0 -.24"/><feComposite in2="d" operator="in" result="grain"/>
          <feMerge><feMergeNode in="d"/><feMergeNode in="wash"/><feMergeNode in="grain"/></feMerge></filter>`)
        .replace('</defs>', '</defs><g filter="url(#aq)">').replace(/<\/svg>$/, '</g></svg>');
      const img = new Image(); img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); await img.decode();
      const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale; c.getContext('2d').drawImage(img, -bleed, -bleed, c.width + 2 * bleed, c.height + 2 * bleed); return c.toDataURL('image/webp', 0.84);
    }
    const icons = {}; for (const [k, art] of Object.entries(iconArt)) icons[`technika/${k}`] = await soft(art(), 1.15); for (const [k, art] of Object.entries(realArt)) icons[`doopravdy/${k}`] = await soft(art(), 0.9);
    const parrot = {}; for (const [k, art] of Object.entries(parrotArt)) parrot[`majak/papousek-${k}`] = await soft(art(), 1.1);
    return { ...icons, ...parrot, 'majak/ochoz': await soft(deckArt(false), 1.35, 14), 'majak/ochoz-vyska': await soft(deckArt(true), 1.4, 14), 'majak/skola': await soft(cabinArt(), 1.3), 'majak/kajuta': await soft(cabinRoomArt(false), 1, 14), 'majak/kajuta-vyska': await soft(cabinRoomArt(true), 1, 14),
      'galerie-sirka': await soft(roomArt(false), 1.35), 'galerie-vyska': await soft(roomArt(true), 1.4), stojan: await soft(easelArt(), 2),
      mrak: await soft(cloudArt(), 1.6), 'rostlina-1': await soft(plantArt('#e58f7a'), 2), 'rostlina-2': await soft(plantArt('#8fb6e6'), 2), kelimek: await soft(jarArt(), 2),
      stul: await soft(tableArt(), 1.2), miska: await soft(bowlArt(), 1.5), stetec: await soft(brushArt(), 1.3), 'barva-r': await soft(potArt('#e8392f'), 1.6), 'barva-y': await soft(potArt('#ffd428'), 1.6), 'barva-b': await soft(potArt('#3180e4'), 1.6), 'barva-w': await soft(potArt('#fffdf8'), 1.6), 'barva-k': await soft(potArt('#2a2234'), 1.6), akademie: await soft(academyArt(), 1.3), vyzvy: await soft(boxArt(), 1.4),
      'hudba/sal': await soft(hallArt(false), 1.35, 14), 'hudba/sal-vyska': await soft(hallArt(true), 1.4, 14), 'hudba/podium': await soft(stageArt(), 1.5), 'hudba/stojan': await soft(standArt(), 1.6), 'hudba/akademie': await soft(schoolArt(), 1.3), 'pristav/molo': await soft(harbourArt(false), 1.35, 14), 'pristav/molo-vyska': await soft(harbourArt(true), 1.4, 14), 'pristav/lod': await soft(shipArt(), 1.2), 'pristav/stanek': await soft(stallArt(), 1.4), 'pristav/prasatko': await soft(pigArt(), 1.4), 'pristav/miska': await soft(dishArt(), 1.4), ...(await garden()), 'hvezdarna/sal': await soft(skyRoomArt(false), 1.35, 14), 'hvezdarna/sal-vyska': await soft(skyRoomArt(true), 1.4, 14), 'hvezdarna/okno': await soft(domeArt(), 1.5), 'hvezdarna/akademie': await soft(observatoryArt(), 1.3), ...(await coloring()) };
    // Zahrada a šnek zahradník (tools/art-garden.js)
    async function garden() {
      const out = { 'zahrada/pozadi': await soft(G.gardenArt(false), 1.35, 14), 'zahrada/pozadi-vyska': await soft(G.gardenArt(true), 1.35, 14), 'zahrada/akademie': await soft(G.shedArt(), 1.2), 'zahrada/sklenik': await soft(G.glassArt(), 1.5), 'zahrada/zahon': await soft(G.bedArt(), 1.4), 'zahrada/strom': await soft(G.oakArt(), 1.4), 'zahrada/houpacka': await soft(G.swingArt(), 1.4), 'zahrada/sedatko': await soft(G.seatArt(), 1.4), 'zahrada/hmyz': await soft(G.bugArt(), 1.5), 'zahrada/konev': await soft(G.canArt(), 1.2) };
      for (const [k, art] of Object.entries(G.snailArt)) out[`snek/${k}`] = await soft(art(), 1.3); return out;
    }

    // Omalovánky z kreslených věcí: zůstanou jen obrysy, výplně zbělají. Postavičky z předloh dělá tools/omalovanky.py.
    async function coloring() {
      const A = await import('/js/art.js'); const { PETS_ART } = await import('/js/pics.js'); const { at } = A;
      const pet = (n, x, y, k) => at(x, y, k, PETS_ART[n]());
      const pages = {
        galerie: () => at(1024, 1240, 2.9, galleryArt(0, 0)) + at(250, 1330, 3.2, A.mushroom('#ffffff')) + at(1800, 1330, 3.6, A.mushroom('#ffffff')),
        domecek: () => at(330, 1180, 3.6, A.tree('#ffffff', 3)) + at(1800, 1130, 3.3, A.pine('#ffffff')) + at(1060, 1290, 3.5, cottageArt(0, 0)) + at(520, 1320, 3.6, A.flower(0, 0)) + at(1690, 1350, 3.6, A.flower(0, 0)) + at(240, 1400, 3, A.flower(0, 0)),
        zviratka: () => pet('fanynka', 40, 640, 4) + pet('dobik', 780, 820, 3.3) + pet('sofie', 1360, 560, 3.4) + pet('emil', 700, 60, 2.9) + pet('bara', 1480, 60, 2),
      };
      const out = {};
      for (const [name, art] of Object.entries(pages)) {
        const box = document.createElement('div'); box.innerHTML = A.draw('0 0 2048 1536', art, 'width="2048" height="1536"'); const svg = box.firstElementChild;
        const INK = '#2a2233';
        for (const e of [...svg.querySelectorAll('path, ellipse, circle, rect')]) {
          if (e.closest('defs, clipPath')) continue;
          const fill = e.getAttribute('fill') || '#000'; const stroke = e.getAttribute('stroke'); const ref = fill.match(/url\(#(.+)\)/); const grad = ref && svg.querySelector(`[id="${ref[1]}"]`);
          if (grad?.tagName === 'radialGradient' && !stroke) { e.remove(); continue; } // stíny, záře, tvářičky
          if (stroke && stroke !== INK) { e.remove(); continue; } // stínování a lesk
          if (fill === INK || fill === '#14101a' || fill === '#2a1722' || (fill === 'none' && stroke)) continue;
          if (+(e.getAttribute('opacity') || 1) < 0.8) { e.remove(); continue; }
          const inside = e.closest('[clip-path]'); e.setAttribute('fill', '#fff');
          if (inside && !stroke && e.tagName !== 'path') { e.setAttribute('stroke', INK); e.setAttribute('stroke-width', 3); } // puntíky
        }
        const img = new Image(); img.src = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg).replaceAll('#2a2233', '#4a3042').replaceAll('#14101a', '#4a3042')], { type: 'image/svg+xml' })); await img.decode();
        const c = document.createElement('canvas'); c.width = 2048; c.height = 1536; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 2048, 1536); x.drawImage(img, 0, 0); out[`omalovanky/${name}`] = c.toDataURL('image/webp', 0.8);
      }
      return out;
    }
  });
  for (const [n, d] of Object.entries(out)) { if (!n.startsWith(process.argv[2] || '')) continue; const buf = Buffer.from(d.split(',')[1], 'base64'); fs.writeFileSync(path.join(ROOT, 'img', `${n}.webp`), buf); console.log(n, Math.round(buf.length / 1024), 'kB'); }
  await b.close(); server.close();
})();
