import { nav } from './nav.js';
import { initSpeech } from './speech.js';
import { S, addTime, giveBadge, limitReached } from './state.js';
import { startScreen, mapScreen, areaScreen, openNode, houseScreen, parentScreen, enoughScreen } from './screens.js';
import { meadowScreen } from './modules/meadow.js';
import { worldScreen } from './world.js';
import { galleryScreen } from './gallery.js';
import { paintScreen } from './modules/paint.js';
import { academyScreen } from './academy.js';
import { mixLesson } from './modules/mixlesson.js';
import { initLetter, letterDone } from './modules/letter.js';

let inParent = false;
nav.start = () => { inParent = false; startScreen(); };
nav.world = () => { inParent = false; worldScreen(); };
// Malování se do denního limitu nepočítá a je otevřené i po něm.
nav.gallery = (fresh) => { inParent = false; galleryScreen(typeof fresh === 'string' ? fresh : null); };
nav.paint = (id, page, palette) => { inParent = false; paintScreen(typeof id === 'string' ? id : null, page, palette === true); };
nav.academy = () => { inParent = false; academyScreen(); };
nav.lesson = (id) => { inParent = false; mixLesson(id); };
nav.map = (ch) => { inParent = false; if (limitReached()) return enoughScreen(); mapScreen(typeof ch === 'number' ? ch : undefined); };
nav.area = (id) => { inParent = false; if (limitReached()) return enoughScreen(); areaScreen(id); };
nav.node = (id, n) => { inParent = false; letterDone(); openNode(id, n); };
nav.house = (id = 'dum') => { inParent = false; houseScreen('shop', id); };
nav.parent = () => { inParent = true; parentScreen(); };
nav.enough = () => { inParent = false; enoughScreen(); };
nav.meadow = (id) => { inParent = false; meadowScreen(id); };

// Počítání času hraní (jen když je hra vidět a nejsme v rodičovském koutku)
// a jen když si dítě v poslední minutě hrálo, takže otevřená a opuštěná hra se nepočítá.
let lastTouch = Date.now();
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { lastTouch = Date.now(); }, true);
setInterval(() => {
  const resting = document.querySelector('.screen.enough, .screen.worldscr, .screen.gal, .screen.ptscr');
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
};
document.addEventListener('visibilitychange', wakeUp);
addEventListener('pageshow', wakeUp);
addEventListener('focus', wakeUp);
setInterval(wakeUp, 15000);

initSpeech();
initLetter();
nav.start();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
