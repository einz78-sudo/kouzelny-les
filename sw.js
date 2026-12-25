// Offline: hra se po prvním načtení uloží do iPadu a funguje i bez internetu.
const CACHE = 'kouzelny-les-v47';
const VOICES = 'kouzelny-les-hlasy-2'; // nahrávky; číslo zvednout, když se změní obsah už vydaných souborů
const PICKER = 'kouzelny-les-vyber-1'; // velké soubory pro omalovánku z fotky (vendor/, 36 MB): stáhnou se až při první fotce a pak zůstanou
const FILES = [
  'js/modules/photo.js', 'js/photo/pick.js', 'js/photo/worker.js', 'js/photo/convert.js', 'js/photo/net.js', 'js/photo/lines.js', 'js/photo/face.js',
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'audio/manifest.json',
  'js/art.js', 'js/basket.js', 'js/calm.js', 'js/show.js', 'js/words-num.js', 'js/data/curriculum.js', 'js/data/cursive.js', 'js/data/letters.js', 'js/data/pets.js',
  'js/data/stories.js', 'js/data/tales.js', 'js/data/syllables.js', 'js/engine.js', 'js/gallery.js', 'js/main.js', 'js/modules/boss.js',
  'js/modules/bridge.js', 'js/modules/castle.js', 'js/modules/home.js', 'js/modules/letter.js', 'js/modules/library.js', 'js/modules/market.js', 'js/modules/math.js',
  'js/modules/meadow.js', 'js/modules/paint.js', 'js/modules/planks.js', 'js/modules/play.js', 'js/modules/post.js', 'js/modules/potion.js', 'js/modules/reading.js', 'js/modules/rescue.js', 'js/modules/tale.js', 'js/modules/workshop.js', 'js/modules/writing.js', 'js/nav.js',
  'js/island.js', 'img/ostrov.webp', 'js/words.js', 'js/words/zvirata.js', 'js/words/priroda.js', 'js/words/veci.js', 'js/icons.js', 'js/tiles.js', 'js/shapes.js', 'img/od-muchomurky/duha.webp', 'img/od-muchomurky/motyl.webp', 'img/od-muchomurky/houba.webp', 'img/od-muchomurky/kytka.webp', 'img/od-muchomurky/snek.webp', 'img/od-muchomurky/zmrzlina.webp', 'img/od-muchomurky/noc.webp', 'img/od-muchomurky/strom.webp', 'js/modules/shapeslesson.js', 'js/pics.js', 'js/pictures.js', 'js/plan-art.js', 'js/plan-strip.js', 'js/plan.js', 'js/planner.js', 'js/progress.js', 'js/puppet.js', 'js/mixing.js', 'js/bowl.js', 'js/academy.js', 'js/data/academy.js', 'js/modules/mixlesson.js', 'js/modules/warmlesson.js', 'js/modules/hatchlesson.js', 'js/parts.js', 'js/rec.js', 'js/scenes.js', 'js/screens.js', 'js/speech.js',
  'js/state.js', 'js/ui.js', 'js/world.js',
  'img/galerie-sirka.webp', 'img/galerie-vyska.webp', 'img/stojan.webp', 'img/mrak.webp', 'img/rostlina-1.webp', 'img/rostlina-2.webp', 'img/kelimek.webp', 'img/stul.webp', 'img/miska.webp', 'img/stetec.webp', 'img/barva-r.webp', 'img/barva-y.webp', 'img/barva-b.webp', 'img/barva-w.webp', 'img/barva-k.webp', 'img/akademie.webp', 'img/technika/mix.webp', 'img/technika/more.webp', 'img/technika/shade.webp', 'img/technika/warm.webp', 'img/technika/vlocka.webp', 'img/technika/slunce.webp', 'img/technika/hatch.webp', 'img/technika/shapes.webp', 'img/technika/water.webp', 'img/technika/dots.webp', 'img/technika/print.webp', 'img/technika/mirror.webp', 'img/postavy/posypka.webp', 'img/postavy/kumula.webp',
  'img/omalovanky/muchomurka.webp', 'img/omalovanky/posypka.webp', 'img/omalovanky/kumula.webp', 'img/omalovanky/kamaradi.webp', 'img/omalovanky/kumula-leti.webp', 'img/omalovanky/muchomurka-odpociva.webp', 'img/omalovanky/zviratka.webp', 'img/omalovanky/galerie.webp', 'img/omalovanky/domecek.webp',
  'img/muchomurka/postoj.webp', 'img/muchomurka/maluje.webp', 'img/muchomurka/napad.webp', 'img/muchomurka/premysli.webp', 'img/muchomurka/odpociva.webp',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== VOICES && k !== PICKER).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Nejdřív síť (aby se nové verze hned projevily), bez sítě z cache.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  if (e.request.url.endsWith('.mp3')) { e.respondWith(voice(e.request)); return; }
  if (e.request.url.includes('/vendor/')) { e.respondWith(picker(e.request)); return; }
  e.respondWith(
    fetch(e.request).then((r) => {
      const copy = r.clone();
      if (r.ok && new URL(e.request.url).origin === location.origin) caches.open(CACHE).then((c) => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true })),
  );
});

// Nahrávka z iPadu, jinak ze sítě. Safari si o zvuk říká po částech (Range), proto se z uložené vyřízne kousek.
async function voice(req) {
  const hit = await caches.match(req.url);
  if (!hit) return fetch(req);
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!range) return hit;
  const buf = await hit.arrayBuffer(); const from = Number(range[1]); const to = Math.min(range[2] ? Number(range[2]) : Infinity, buf.byteLength - 1);
  if (from > to) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${buf.byteLength}` } });
  return new Response(buf.slice(from, to + 1), { status: 206, headers: { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Content-Length': String(to - from + 1), 'Content-Range': `bytes ${from}-${to}/${buf.byteLength}` } });
}

async function picker(req) {
  const c = await caches.open(PICKER); const hit = await c.match(req.url); if (hit) return hit;
  const r = await fetch(req); if (r.ok) await c.put(req.url, r.clone()).catch(() => {}); return r;
}
