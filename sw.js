// Offline: hra se po prvním načtení uloží do iPadu a funguje i bez internetu.
const CACHE = 'kouzelny-les-v71'; // zvednout při KAŽDÉ změně hry: bez nového čísla zůstane v iPadech stará verze
const VOICES = 'kouzelny-les-hlasy-2'; // nahrávky; číslo zvednout, když se změní obsah už vydaných souborů
const PICKER = 'kouzelny-les-vyber-1'; // velké soubory pro omalovánku z fotky (vendor/, 36 MB): stáhnou se až při první fotce a pak zůstanou
const FILES = [
  'js/modules/photo.js', 'js/photo/pick.js', 'js/photo/worker.js', 'js/photo/convert.js', 'js/photo/net.js', 'js/photo/lines.js', 'js/photo/face.js', 'js/photo/demo.js',
  './', 'index.html', 'manifest.webmanifest', 'css/style.css', 'audio/manifest.json',
  'js/art.js', 'js/calm.js', 'js/show.js', 'js/words-num.js', 'js/data/curriculum.js', 'js/data/cursive.js', 'js/data/letters.js', 'js/data/pets.js',
  'js/data/stories.js', 'js/data/tales.js', 'js/data/syllables.js', 'js/engine.js', 'js/practice.js', 'js/instruments.js', 'js/diploma.js', 'js/gallery.js', 'js/main.js', 'js/overview.js', 'js/sheets.js', 'js/sheet-screen.js', 'js/pdf.js', 'js/modules/boss.js',
  'js/modules/bridge.js', 'js/modules/castle.js', 'js/modules/home.js', 'js/modules/letter.js', 'js/modules/library.js', 'js/modules/market.js', 'js/modules/math.js',
  'js/modules/meadow.js', 'js/modules/paint.js', 'js/modules/planks.js', 'js/modules/play.js', 'js/modules/post.js', 'js/modules/potion.js', 'js/modules/reading.js', 'js/modules/rescue.js', 'js/modules/tale.js', 'js/modules/workshop.js', 'js/modules/writing.js', 'js/nav.js',
  'js/island.js', 'img/ostrov.webp', 'js/words.js', 'js/words/zvirata.js', 'js/words/priroda.js', 'js/words/veci.js', 'js/icons.js', 'js/tiles.js', 'js/shapes.js', 'js/faces.js', 'js/modules/facelesson.js', 'img/technika/faces.webp', 'img/skicak/kapky.webp', 'js/pan.js', 'js/preload.js', 'js/brushwork.js', 'js/watercolor.js', 'js/modules/waterlesson.js', 'js/sketchbook.js', 'js/data/sketches.js', 'img/skicak/duha.webp', 'img/skicak/motyl.webp', 'img/skicak/houba.webp', 'img/skicak/robot.webp', 'img/skicak/snek.webp', 'img/skicak/zmrzlina.webp', 'img/skicak/zapad.webp', 'img/skicak/maky.webp', 'img/skicak/ovoce.webp', 'img/skicak/nocni-les.webp', 'img/skicak/drak.webp', 'img/skicak/vesnice.webp', 'img/skicak/strom.webp', 'js/modules/shapeslesson.js', 'js/pics.js', 'js/pictures.js', 'js/plan-art.js', 'js/plan-strip.js', 'js/plan.js', 'js/planner.js', 'js/progress.js', 'js/puppet.js', 'js/puppet-gl.js', 'js/puppet-worker.js', 'js/mixing.js', 'js/bowl.js', 'js/academy.js', 'js/data/academy.js', 'js/modules/mixlesson.js', 'js/modules/warmlesson.js', 'js/modules/hatchlesson.js', 'js/parts.js', 'js/rec.js', 'js/scenes.js', 'js/screens.js', 'js/speech.js', 'js/mirror.js', 'js/modules/mirrorlesson.js', 'img/skicak/krajka.webp', 'js/state.js', 'js/ui.js', 'js/world.js', 'img/galerie-sirka.webp', 'img/galerie-vyska.webp', 'img/stojan.webp', 'img/mrak.webp', 'img/mrak-noc.webp', 'img/rostlina-1.webp', 'img/rostlina-2.webp', 'img/kelimek.webp', 'img/stul.webp', 'img/miska.webp', 'img/stetec.webp', 'img/barva-r.webp', 'img/barva-y.webp', 'img/barva-b.webp', 'img/barva-w.webp', 'img/barva-k.webp', 'img/akademie.webp', 'img/technika/mix.webp', 'img/technika/more.webp', 'img/technika/shade.webp', 'img/technika/warm.webp', 'img/technika/vlocka.webp', 'img/technika/slunce.webp', 'img/technika/hatch.webp', 'img/technika/shapes.webp', 'img/technika/water.webp', 'img/technika/dots.webp', 'img/technika/mirror.webp', 'img/postavy/posypka.webp', 'img/postavy/kumula.webp', 'img/omalovanky/muchomurka.webp', 'img/omalovanky/posypka.webp', 'img/omalovanky/kumula.webp', 'img/omalovanky/kamaradi.webp', 'img/omalovanky/kumula-leti.webp', 'img/omalovanky/muchomurka-odpociva.webp', 'img/omalovanky/zviratka.webp', 'img/omalovanky/galerie.webp', 'img/omalovanky/domecek.webp', 'js/prints.js', 'js/modules/printlesson.js', 'img/skicak/jezek.webp', 'img/technika/razitko.webp', 'img/omalovanky/hranik.webp', 'img/omalovanky/skritek-podzim.webp', 'img/omalovanky/vydra.webp', 'img/omalovanky/brucoun.webp', 'img/omalovanky/trpaslik.webp', 'img/omalovanky/mlsalek-sala.webp', 'img/omalovanky/mostnik-cepice.webp', 'img/omalovanky/drak.webp', 'img/omalovanky/straka.webp', 'js/fit.js',
  'img/muchomurka/postoj.webp', 'img/muchomurka/maluje.webp', 'img/muchomurka/napad.webp', 'img/muchomurka/premysli.webp', 'img/muchomurka/odpociva.webp',
  'img/bibi/premysli-stoji.webp', 'img/les/mapa-zima.webp', 'img/les/library.webp', 'img/les/library-vyska.webp', 'img/les/mill.webp', 'img/les/mill-vyska.webp', 'img/les/bridge.webp', 'img/les/bridge-vyska.webp', 'img/les/pokoj-srub.webp', 'img/straznici/mlsalek-sala.webp', 'img/straznici/mostnik-cepice.webp', 'img/veci/krb.webp', 'img/les/mapa-jaro.webp', 'img/les/pokoj-tabor.webp', 'img/veci/stanek.webp', 'img/veci/ohnik.webp', 'img/veci/lodka.webp', 'img/veci/klada.webp', 'img/veci/burty.webp', 'img/veci/buben.webp', 'img/veci/udice.webp', 'img/veci/svetylka.webp', 'img/les/castle.webp', 'img/les/castle-vyska.webp', 'img/les/tower.webp', 'img/les/tower-vyska.webp', 'img/les/market.webp', 'img/les/market-vyska.webp', 'img/les/pokoj-karavan.webp', 'img/les/karavan-krajina.webp', 'img/straznici/drak.webp', 'img/straznici/ficak.webp', 'img/straznici/straka.webp', 'img/veci/volant-auto.webp', 'img/veci/sedadlo.webp', 'img/veci/hamaka-kuly.webp', 'img/veci/hamaka-sit.webp', 'img/veci/hamaka.webp', 'img/veci/harmonika.webp', 'img/veci/lampion.webp', 'img/veci/drak.webp', 'img/veci/palacinky.webp', 'img/veci/limonada.webp', 'img/veci/tulipany.webp', 'img/veci/dalekohled.webp', 'img/veci/zabka.webp', 'img/veci/palanda.webp', 'img/veci/kreslo.webp', 'img/veci/stromecek.webp', 'img/veci/kakao.webp', 'img/veci/kytara.webp', 'img/veci/darek.webp', 'img/veci/snezitko.webp', 'img/veci/pernicek.webp', 'img/veci/svicka.webp', 'img/veci/sova.webp', 'img/veci/ohen.webp', 'img/veci/kolo.webp',
  'img/les/pohadka-mesic.webp', 'img/les/pohadka-voda.webp', 'img/straznici/skritek-podzim.webp', 'img/straznici/zmatlik-listi.webp', 'img/straznici/vydra.webp', 'img/straznici/brucoun.webp', 'img/straznici/trpaslik.webp', 'img/veci/radio.webp', 'img/veci/akvarium.webp', 'img/veci/lampicka.webp', 'img/veci/lucerna.webp', 'img/veci/bublifuk.webp', 'img/veci/vlacek.webp', 'img/bibi/sedi.webp', 'img/bibi/skace.webp', 'img/bibi/spi.webp', 'img/bibi/stoji.webp', 'img/les/mapa-podzim.webp', 'img/les/math-vyska.webp', 'img/les/math.webp', 'img/les/paloucek-lesik.webp', 'img/les/paloucek-louka.webp', 'img/les/paloucek-rybnik.webp', 'img/les/paloucek-stran.webp', 'img/les/paloucek-zima.webp', 'img/les/pokoj-domecek-steny.webp', 'img/les/pokoj-domecek.webp', 'img/les/reading-vyska.webp', 'img/les/reading.webp', 'img/les/writing-vyska.webp', 'img/les/writing.webp', 'img/postavy/kumula-leti.webp', 'img/postavy/kumula-premysli.webp', 'img/postavy/kumula-spi.webp', 'img/postavy/kumula-stoji.webp', 'img/postavy/posypka-premysli.webp', 'img/postavy/posypka-skace.webp', 'img/postavy/posypka-spi.webp', 'img/postavy/posypka-stoji.webp', 'img/veci/balonky.webp', 'img/veci/divadlo.webp', 'img/veci/dort.webp', 'img/veci/drahokam.webp', 'img/veci/duha.webp', 'img/veci/gauc.webp', 'img/veci/jednorozec.webp', 'img/veci/klavir.webp', 'img/veci/kniha.webp', 'img/veci/kocicka.webp', 'img/veci/kostky.webp', 'img/veci/kvetinac.webp', 'img/veci/kyticka.webp', 'img/veci/masle.webp', 'img/veci/medvidek.webp', 'img/veci/muffin.webp', 'img/veci/obrazek.webp', 'img/veci/postel.webp', 'img/veci/stojan.webp', 'img/veci/susenky.webp', 'img/veci/zidlicka.webp', 'img/zviratka/aja-spi.webp', 'img/zviratka/aja.webp', 'img/zviratka/bara-spi.webp', 'img/zviratka/bara.webp', 'img/zviratka/cipik-spi.webp', 'img/zviratka/cipik.webp', 'img/zviratka/dobik-spi.webp', 'img/zviratka/dobik.webp', 'img/zviratka/emil-spi.webp', 'img/zviratka/emil.webp', 'img/zviratka/fanynka-spi.webp', 'img/zviratka/fanynka.webp', 'img/zviratka/gabinka-spi.webp', 'img/zviratka/gabinka.webp', 'img/zviratka/jenik-spi.webp', 'img/zviratka/jenik.webp', 'img/zviratka/kuba-spi.webp', 'img/zviratka/kuba.webp', 'img/zviratka/leo-spi.webp', 'img/zviratka/leo.webp', 'img/zviratka/misa-spi.webp', 'img/zviratka/misa.webp', 'img/zviratka/olinka-spi.webp', 'img/zviratka/olinka.webp', 'img/zviratka/paja-spi.webp', 'img/zviratka/paja.webp', 'img/zviratka/pepik-spi.webp', 'img/zviratka/pepik.webp', 'img/zviratka/risa-spi.webp', 'img/zviratka/risa.webp', 'img/zviratka/sofie-spi.webp', 'img/zviratka/sofie.webp', 'img/zviratka/tonda-spi.webp', 'img/zviratka/tonda.webp', 'img/zviratka/verka-spi.webp', 'img/zviratka/verka.webp', 'img/zviratka/zofka-spi.webp', 'img/zviratka/zofka.webp', 'img/zviratka/zuzka-spi.webp', 'img/zviratka/zuzka.webp',
  'js/data/music.js', 'js/data/songs.js', 'js/notes.js', 'js/band.js', 'js/bandstand.js', 'js/songbook.js', 'js/modules/musiclessons.js', 'js/modules/nameslesson.js', 'js/modules/noteslesson.js', 'js/modules/stafflesson.js', 'js/modules/songslesson.js', 'js/modules/barlesson.js', 'js/modules/dynamicslesson.js', 'js/modules/moodlesson.js', 'js/modules/instrumentlesson.js', 'js/modules/mysonglesson.js', 'js/modules/pitchlesson.js', 'js/modules/rhythmlesson.js', 'js/modules/silencelesson.js', 'js/music-art.js', 'js/music.js', 'js/musickit.js', 'js/tones.js', 'js/xylophone.js', 'img/hudba/sal-vyska.webp', 'img/hudba/sal.webp', 'img/hudba/podium.webp', 'img/hudba/stojan.webp', 'img/hudba/akademie.webp', 'img/hudba/buben.webp', 'img/hudba/kamen-0.webp', 'img/hudba/kamen-1.webp', 'img/hudba/kamen-2.webp', 'img/hudba/kamen-3.webp', 'img/hudba/kamen-4.webp', 'img/hudba/kamen-5.webp', 'img/hudba/kamen-6.webp', 'img/hudba/kamen-7.webp', 'img/hudba/kamen-8.webp', 'img/hudba/palicka.webp', 'img/hudba/stred.webp', 'img/hudba/triangl.webp', 'img/hudba/tycka.webp', 'img/hranik/hraje.webp', 'img/hranik/posloucha.webp', 'img/hranik/spi.webp', 'img/hranik/stoji.webp', 'img/hranik/troubi.webp',
  'css/harbour.css', 'js/data/harbour.js', 'js/coins.js', 'js/harbour-art.js', 'js/harbour.js', 'js/modules/harbourlessons.js', 'js/modules/swaplesson.js', 'js/modules/coinslesson.js', 'js/modules/changelesson.js', 'img/pristav/molo.webp', 'img/pristav/molo-vyska.webp', 'img/pristav/lod.webp', 'img/pristav/stanek.webp', 'img/pristav/prasatko.webp', 'img/pristav/miska.webp', 'img/claudie/stoji.webp', 'img/claudie/sedi.webp', 'img/claudie/skace.webp', 'img/claudie/premysli.webp', 'img/claudie/spi.webp',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];

// Obrázek se pod stejným jménem nikdy nemění, takže se z minulé verze jen překopíruje. Ostatní se stáhne; no-cache = ověřit, že prohlížeč nemá starší soubor.
const PICTURE = /\.(webp|png|jpe?g)$/;
async function store() {
  const c = await caches.open(CACHE); const list = [...FILES];
  const one = async (f) => {
    const old = PICTURE.test(f) && await caches.match(new URL(f, location.href).href);
    if (old) await c.put(f, old); else await c.add(new Request(f, { cache: 'no-cache' }));
  };
  const lane = async () => { while (list.length) await one(list.shift()); }; // po malých dávkách, ať ukládání nezdržuje hru
  await Promise.all([lane(), lane(), lane(), lane()]);
}
self.addEventListener('install', (e) => {
  e.waitUntil(store().then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE && k !== VOICES && k !== PICKER).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Celá hra se bere z iPadu a vždy z jedné verze: na slabou síť se nečeká a staré soubory se nepotkají s novými.
// Novou verzi stáhne stranou install a js/main.js ji pustí, jakmile to hru nepřeruší.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.endsWith('.mp3')) { e.respondWith(voice(e.request)); return; }
  if (url.pathname.includes('/vendor/')) { e.respondWith(picker(e.request)); return; }
  e.respondWith(stored(e.request));
});

async function stored(req) {
  const c = await caches.open(CACHE); const hit = await c.match(req.mode === 'navigate' ? './' : req, { ignoreSearch: true }); if (hit) return hit;
  const r = await fetch(req); if (r.ok) c.put(req, r.clone());
  return r;
}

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
