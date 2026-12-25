// Malované obrázky ke slovům, větám a příběhům. V datech zůstává znak (třeba 🐕) a h() ho v prvcích .emoji a .pic vymění za obrázek.
// Nové slovo: přidat kresbu (nebo cestu k hotovému obrázku) do js/words/ a jeho znak do dat.
import { draw, still } from './art.js';
import { rich } from './icons.js';
import { ZVIRATA } from './words/zvirata.js';
import { JIDLO, PRIRODA } from './words/priroda.js';
import { LIDE, TELO, VECI, DOMECEK } from './words/veci.js';

const plain = (e) => e.replace(/\uFE0F/g, '');
const KRESBY = Object.fromEntries([ZVIRATA, JIDLO, PRIRODA, LIDE, TELO, VECI, DOMECEK].flat().map(([id, name, e, art]) => [plain(e), { id, name, art }]));
// Delší znaky první, aby se 🐈‍⬛ (Posypka) nečetla jako 🐈.
const HLEDEJ = new RegExp(`(${Object.keys(KRESBY).sort((a, b) => b.length - a.length).join('|')})\\uFE0F?`, 'gu');
const cache = {};
function picture(e) {
  const { id, name, art } = KRESBY[e];
  const i = new Image(); i.src = (cache[e] ||= typeof art === 'string' ? art : still(draw('-4 -4 108 108', art, 'width="270" height="270"')));
  i.className = 'wpic'; i.alt = name; i.draggable = false; i.dataset.slovo = id; return i;
}
// Text s obrázky ke slovům; ostatní znaky (✨, 📦…) se mění na ikony jako jinde.
export function pictures(text) {
  const out = []; let at = 0;
  for (const m of text.matchAll(HLEDEJ)) { if (m.index > at) out.push(...rich(text.slice(at, m.index))); out.push(picture(m[1])); at = m.index + m[0].length; }
  if (at < text.length || !out.length) out.push(...rich(text.slice(at)));
  return out;
}
