// Klid na přemýšlení u čtení: rychlé ťukání naslepo se nevyplatí, ale nic se za něj nebere.
// 1. chyba: tlačítka na chvilku usnou. 2. chyba: slovo od začátku a zamíchat. Další chyby: nápověda.
import { shuffle } from './ui.js';

const NAP = 2000;
const TILES = 'button.card, .firefly, .hideout';

// Přehází tlačítka v řádku tak, aby se pořadí opravdu změnilo.
function mix(row) {
  const old = [...row.children]; let next = old;
  while (next.every((x, k) => x === old[k])) next = shuffle(old);
  row.append(...next);
}

// more: restart() = vrátit rozdělané na začátek, hint() = ukázat správné tlačítko, again/help = co říct po 2. / další chybě
// only = která tlačítka usnou; mixing: false = pořadí zůstává (číselná řada se míchat nesmí)
export function calm(stage, { only = TILES, mixing = true } = {}) {
  let misses = 0; let timer = 0;
  const wake = () => { clearTimeout(timer); stage.classList.remove('napping'); };
  stage.addEventListener('click', (e) => {
    if (stage.classList.contains('napping') && e.target.closest('button')?.matches(only)) e.stopPropagation();
  }, true);
  return {
    reset() { misses = 0; wake(); },
    miss(more = {}) {
      misses++;
      wake(); stage.classList.add('napping'); timer = setTimeout(wake, NAP);
      if (misses === 2) {
        more.restart?.();
        if (mixing) for (const row of stage.querySelectorAll('.row, .board, .hideouts')) if (row.children.length > 1 && [...row.children].every((x) => x.matches(TILES))) mix(row);
        return more.again;
      }
      if (misses > 2) { more.hint?.(); return more.help; }
      return null;
    },
  };
}

// Počítání: po chybě jen krátký klid, aby šlo korálky v klidu přepočítat.
export const calmMath = (stage) => calm(stage, { only: 'button.card, button.group, .row > button.clockpick, .step, .stay', mixing: false });

// Nápověda: správné tlačítko se rozzáří, dokud se na něj neťukne.
export function shine(el) {
  if (!el) return;
  el.classList.add('shining'); el.addEventListener('click', () => el.classList.remove('shining'), { once: true });
}
