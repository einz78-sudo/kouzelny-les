import './pan.js';
import './fit.js';
import { nav } from './nav.js';
import { initSpeech } from './speech.js';
import { listPics } from './pictures.js';
import { S, save, addTime, giveBadge, limitReached, today } from './state.js';
import { planOn, playState } from './plan.js';
import { chooseTime } from './plan-strip.js';
import { startScreen, mapScreen, areaScreen, openNode, houseScreen, parentScreen, enoughScreen } from './screens.js';
import { meadowScreen } from './modules/meadow.js';
import { worldScreen } from './world.js';
import { galleryScreen } from './gallery.js';
import { paintScreen } from './modules/paint.js';
import { photoScreen } from './modules/photo.js';
import { academyScreen } from './academy.js';
import { mixLesson } from './modules/mixlesson.js';
import { hatchLesson } from './modules/hatchlesson.js';
import { shapesLesson } from './modules/shapeslesson.js';
import { faceLesson } from './modules/facelesson.js';
import { mirrorLesson } from './modules/mirrorlesson.js';
import { printLesson } from './modules/printlesson.js';
import { challengesScreen, challengeScreen, challengeDone } from './challenges.js';
import { sketchbook, sketchScreen } from './sketchbook.js';
import { waterLesson } from './modules/waterlesson.js';
import { warmLesson } from './modules/warmlesson.js';
import { musicScreen, musicAcademy } from './music.js';
import { LESSONS } from './modules/musiclessons.js';
import { harbourScreen, harbourSchool } from './harbour.js';
import { LESSONS as HARBOUR_LESSONS } from './modules/harbourlessons.js';
import { gardenScreen, gardenAcademy } from './garden.js';
import { GARDEN_LESSONS } from './modules/gardenlessons.js';
import { skyScreen, skyAcademy } from './sky.js';
import { LESSONS as SKY_LESSONS } from './modules/skylessons.js';
import { guideReady } from './guides.js';
import { warm } from './preload.js';
import { initLetter, letterDone } from './modules/letter.js';

let inParent = false;
nav.start = () => { inParent = false; startScreen(); };
nav.world = () => { inParent = false; worldScreen(); };
// Malování se do denního limitu nepočítá a je otevřené i po něm.
nav.photo = () => { inParent = false; photoScreen(); };
nav.gallery = (fresh, news) => { inParent = false; galleryScreen(typeof fresh === 'string' ? fresh : null, news); };
nav.paint = (id, page, open) => { away = true; inParent = false; paintScreen(typeof id === 'string' ? id : null, page, open); };
nav.academy = (paper) => { inParent = false; academyScreen(undefined, paper === true); };
nav.challenges = () => { inParent = false; challengesScreen(); }; nav.challenge = (id) => { away = true; inParent = false; challengeScreen(id); }; nav.challengeDone = (id, pic) => { inParent = false; challengeDone(id, pic); };
nav.sketchbook = () => { inParent = false; sketchbook(); }; nav.sketch = (id, back) => { inParent = false; sketchScreen(id, back); };
nav.lesson = (id) => { inParent = false; ({ warm: warmLesson, hatch: hatchLesson, shapes: shapesLesson, faces: faceLesson, print: printLesson, mirror: mirrorLesson, water: waterLesson }[id] || mixLesson)(id); };
// Hudební altán je jako galerie: volné hraní bez limitu a vedle něj akademie.
nav.music = () => { away = true; inParent = false; musicScreen(); };
nav.musicAcademy = (paper) => { inParent = false; musicAcademy(paper); };
nav.musicLesson = (id) => { inParent = false; LESSONS[id](); };
// Přístav: stánek bez limitu a vedle něj Lodní škola.
nav.harbour = () => { away = true; inParent = false; harbourScreen(); };
nav.harbourSchool = () => { inParent = false; harbourSchool(); };
nav.harbourLesson = (id) => { inParent = false; HARBOUR_LESSONS[id](); };
// Zahrada: volná péče o záhon bez limitu a vedle ní akademie.
nav.garden = () => { away = true; inParent = false; gardenScreen(); };
nav.gardenAcademy = (paper) => { inParent = false; gardenAcademy(paper); };
nav.gardenLesson = (id) => { inParent = false; GARDEN_LESSONS[id](); };
// Hvězdárna: laboratoř a dalekohled na volné hraní, vedle Akademie objevů.
nav.sky = () => { away = true; inParent = false; skyScreen(); };
nav.skyAcademy = (paper) => { inParent = false; skyAcademy(paper); };
nav.skyLesson = (id) => { inParent = false; SKY_LESSONS[id](); };
// Maják se načte, až když se do něj jde (mapy světa jsou velké).
const tower = (f) => import('./lighthouse.js').then((m) => { inParent = false; f(m); }).catch((e) => { console.error(e); nav.world(); });
nav.lighthouse = () => { away = true; tower((m) => m.lighthouseScreen()); };
nav.lightSchool = (paper) => tower((m) => m.lightSchool(paper));
nav.lightLesson = (id) => tower((m) => m.LESSONS[id]());
// Místo v mlze se neotevře žádnou cestou, vždycky se zůstane na ostrově.
for (const [place, ways] of Object.entries({ gallery: ['gallery', 'paint', 'photo', 'academy', 'lesson', 'challenges', 'challenge', 'challengeDone', 'sketchbook', 'sketch'], gazebo: ['music', 'musicAcademy', 'musicLesson'], harbour: ['harbour', 'harbourSchool', 'harbourLesson'], garden: ['garden', 'gardenAcademy', 'gardenLesson'], observatory: ['sky', 'skyAcademy', 'skyLesson'], lighthouse: ['lighthouse', 'lightSchool', 'lightLesson'] }))
  for (const w of ways) { const open = nav[w]; nav[w] = (...a) => (guideReady(place) ? open(...a) : nav.world()); }
// Po návratu z úkolu nebo z hraní mapa jednou připomene, že je zastávka v lese hotová.
let away = false;
nav.map = (ch, hint) => {
  inParent = false;
  if (limitReached()) {
    // Zvolené hraní se do limitu nepočítá, takže se k němu dá dojít i po limitu.
    if (!planOn() || !['house', 'meadow'].some((k) => ['time', 'open'].includes(playState(k)))) return enoughScreen();
  }
  mapScreen(typeof ch === 'number' ? ch : undefined, hint || (away ? { why: 'back' } : undefined)); away = false;
};
// Domeček a Palouček se otevírají po první zastávce výpravy, nejdřív se zvolí čas. Když na ně není řada, řekne to mapa lesa.
function gate(k, id, open) {
  inParent = false; const st = playState(k);
  if (st === 'open') { away = true; open(); } else if (st === 'time') chooseTime(document.querySelector('.screen'), k, id); else nav.map(undefined, { why: st });
}
nav.area = (id) => { inParent = false; if (limitReached()) return enoughScreen(); areaScreen(id); };
nav.node = (id, n) => { away = true; inParent = false; letterDone(); openNode(id, n); };
nav.plan = nav.world; // výprava se vybírá přímo na mapě ostrova (js/trip.js)
nav.house = (id = 'dum') => gate('house', id, () => houseScreen(null, id));
nav.parent = () => { inParent = true; parentScreen(); };
nav.enough = () => { inParent = false; enoughScreen(); };
nav.meadow = (id) => gate('meadow', id, () => meadowScreen(id));

// Počítání času hraní (jen když je hra vidět a nejsme v rodičovském koutku)
// a jen když si dítě v poslední minutě hrálo, takže otevřená a opuštěná hra se nepočítá.
let lastTouch = Date.now();
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { lastTouch = Date.now(); }, true);
setInterval(() => {
  // Čas v domečku a na Paloučku si dítě zvolilo v plánu, proto se do denního limitu nepočítá.
  const resting = document.querySelector(`.screen.enough, .screen.worldscr, .screen.gal, .screen.mus, .screen.hb, .screen.gdn, .screen.mj, .screen.ptscr${planOn() ? ', .screen.housescr' : ''}`);
  if (document.visibilityState === 'visible' && !inParent && !resting && Date.now() - lastTouch < 60000) {
    addTime(15);
    const days = Object.values(S().days).filter((v) => v >= 60).length;
    if (days >= 3) giveBadge('days3');
    if (days >= 10) giveBadge('days10');
  }
}, 15000);

// iPad nechává hru otevřenou na pozadí i přes noc, takže by na ní zůstalo včerejší „Pro dnešek stačí“.
// Jakmile je zase čas na hraní, vrátíme se na začátek.
const wakeUp = () => {
  if (document.visibilityState === 'visible' && document.querySelector('.screen.enough') && !limitReached()) nav.start();
  const isle = document.querySelector('.screen.worldscr'); if (isle && isle.dataset.day !== today()) nav.start(); // nový den, nová výprava
};
document.addEventListener('visibilitychange', wakeUp);
addEventListener('pageshow', wakeUp);
addEventListener('focus', wakeUp);
setInterval(wakeUp, 15000);

initSpeech();
initLetter();
// Kdo měl v galerii obrázky dřív, než se začala otevírat po strážci, tomu zůstane otevřená (js/guides.js).
if (S().pics == null) listPics().then((l) => { S().pics = l.length ? 1 : 0; save(); if (l.length && document.querySelector('.screen.worldscr')) nav.world(); }).catch(() => {});
const go = sessionStorage.getItem('go'); sessionStorage.removeItem('go'); // po výměně verze se pokračuje tam, kam se šlo
(nav[go] || nav.start)();

// Uložení celé hry do iPadu a nové verze. Poprvé až po obrázcích, které budou hned potřeba, ať se o linku neperou.
// Nová verze se stáhne stranou a hra se kvůli ní sama načte znovu jen tam, kde to nic nepřeruší.
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const sw = navigator.serviceWorker; let had = !!sw.controller; let fresh = false; let touched = false; let checked = 0;
  addEventListener('pointerdown', () => { touched = true; }, { once: true, capture: true });
  const swap = (go) => { fresh = false; if (go) sessionStorage.setItem('go', go); location.reload(); return true; };
  sw.addEventListener('controllerchange', () => { if (!had) { had = true; return; } fresh = true; if (!touched && document.querySelector('.screen.start')) swap(); });
  for (const k of ['start', 'world']) { const open = nav[k]; nav[k] = () => { if (!(fresh && swap(k))) open(); }; }
  const check = () => { if (Date.now() - checked > 6e5) { checked = Date.now(); sw.register('sw.js').then((r) => r.update()).catch(() => {}); } };
  if (had) check(); else warm().then(check);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible' || !checked) return; if (fresh && document.querySelector('.screen.start, .screen.worldscr, .screen.enough')) swap(); else check(); });
}
if (navigator.serviceWorker?.controller || location.protocol !== 'https:') warm();
navigator.storage?.persist?.().catch(() => {}); // ať iPad uloženou hru sám neuklidí
