// Hry Podzimního lesa. Procvičují totéž co kartičky, jen se u toho něco děje:
// světlušky (písmenka), schovávaná (čtení slov) a skákání po kamenech (počítání). Bez časového limitu.
import { h, shuffle, pickNew, wait, wiggle, cheer } from '../ui.js';
import { LETTER_INFO, UPPER, wordsFor, othersFor } from '../data/letters.js';
import { speak, sfx } from '../speech.js';
import { doll } from '../puppet.js';
import { draw, still, vol, line, el, box, shadow, glow, scallop, mushroom, stone, flower, grass, at } from '../art.js';
import { numbers } from '../tiles.js';

const INK = '#2a2233';
const soundOf = (l) => LETTER_INFO[l]?.sound || l;
const cache = {};
const art = (key, vb, fn) => (cache[key] ||= still(draw(vb, fn, `width="${vb.split(' ')[2] * 2}" height="${vb.split(' ')[3] * 2}"`)));
const img = (src, cls = '') => h('img' + cls, { src, alt: '', draggable: 'false' });

// ---------- Světlušky ----------
const FLY = () => glow(70, 76, 68, '#fff3a0', 0.95) +
  [-1, 1].map((k) => `<g transform="translate(70 56) scale(${k} 1)">${vol('M8 4Q30-34 58-24Q66 2 12 14Z', '#dff4ff', { w: 5, sw: 3.5 })}</g>`).join('') +
  line('M62 24Q56 10 46 8M78 24Q84 10 94 8', INK, 4) + vol(el(70, 34, 19, 16), '#7a5aa8', { w: 5, sw: 4 }) +
  `<circle cx="63" cy="33" r="3.6" fill="#fff"/><circle cx="77" cy="33" r="3.6" fill="#fff"/><circle cx="63.6" cy="33.6" r="1.9" fill="${INK}"/><circle cx="77.6" cy="33.6" r="1.9" fill="${INK}"/>` +
  vol(el(70, 84, 38, 38), '#ffe97a', { w: 9, sw: 4.5, hi: 0.8 });
const LANTERN = () => line('M46 34Q80-14 114 34', INK, 11) + line('M46 34Q80-14 114 34', '#c98a55', 5) + shadow(84, 188, 62, 9) +
  vol(box(30, 48, 100, 124, 22), '#fff6c8', { w: 10, sw: 5 }) + vol(box(38, 30, 84, 22, 9), '#c98a55', { w: 5, sw: 4.5 }) + vol(box(22, 166, 116, 20, 9), '#c98a55', { w: 5, sw: 4.5 });
const same = (a, b) => (a === 'I' && b === 'l') || (a === 'l' && b === 'I'); // tvarem k nerozeznání

export function fireflyRound(stage, api, letters, known) {
  return new Promise((resolve) => {
    const l = pickNew(letters, (x) => `r:${x}`);
    const mine = [l, UPPER(l), l, UPPER(l)];
    const pool = [...new Set([...letters, ...known])].filter((x) => x !== l).flatMap((x) => [x, UPPER(x)]).filter((x) => !mine.some((m) => same(m, x)));
    const others = Array.from({ length: 5 }, (_, k) => shuffle(pool)[k % pool.length]);
    let got = 0, busy = false;
    const count = h('div.caught', ...mine.map(() => h('i')));
    const lantern = h('div.lantern', img(art('lantern', '0 0 160 200', LANTERN)), h('span.letter', UPPER(l)), count);
    const lowOf = (t) => [...new Set([...letters, ...known])].find((x) => x === t || UPPER(x) === t);
    const field = h('div.fireflies.dusk', ...shuffle([...mine, ...others]).map((t, k) => {
      const f = h('button.firefly', { 'aria-label': t, style: `--d:-${(k * 1.7) % 6}s;--y:${[0, 18, 4, 22, 8, 6, 20, 2, 16][k]}px` }, h('span.hover', img(art('fly', '0 0 140 130', FLY)), h('span.letter', t)));
      f.addEventListener('click', async () => {
        if (busy || f.classList.contains('gone')) return;
        if (lowOf(t) !== l) { wiggle(f); api.miss(`r:${l}`, ['Tohle je', `${soundOf(lowOf(t))}.`, 'Hledáme', `${soundOf(l)}.`]); return; }
        got++; f.classList.add('gone'); sfx.pop();
        if (got === mine.length) busy = true; else speak(`${soundOf(l)}.`, 'posypka');
        const a = f.getBoundingClientRect(), b = lantern.getBoundingClientRect(), n = got, z = +f.closest('.stage')?.style.zoom || 1; // zmenšený úkol na telefonu (js/fit.js)
        const move = `translate(${(b.x + b.width / 2 - a.x - a.width / 2) / z}px, ${(b.y + b.height / 2 - a.y - a.height / 2) / z}px) scale(.3)`;
        f.firstChild.animate?.([{ transform: 'none', opacity: 1 }, { transform: move, opacity: 0.6 }], { duration: 520, easing: 'ease-in', fill: 'forwards' });
        await wait(520);
        f.style.visibility = 'hidden'; count.children[n - 1].classList.add('on'); lantern.style.setProperty('--lit', n / mine.length); cheer(lantern);
        if (n === mine.length) { await wait(300); await api.ok(`r:${l}`, null, `${UPPER(l)} ${l}`); resolve(); }
      });
      return f;
    }));
    stage.append(field, lantern);
    api.say(['Chyť do lucerny všechny světlušky s písmenkem', `${soundOf(l)}.`]);
  });
}

// ---------- Schovávaná ----------
// Věci z úkrytů vykukují, takže se nehádá: přečtené slovo se hledá očima.
const PEEK = { ker: '60%', parez: '60%', houba: '72%', kamen: '58%', kos: '54%' }; // jak vysoko věc vykukuje
const HIDE = {
  ker: () => shadow(100, 142, 88, 13) + vol(scallop(100, 96, 84, 46, 11, 3), '#5fb85c', { w: 13, tex: line('M50 90q7-8 14 0M92 74q7-8 14 0M132 96q7-8 14 0M80 112q7-8 14 0', '#b6e88a', 4, 0.7) }) + flower(52, 100, '#ff8fc4', 0.9) + flower(140, 84, '#ffffff', 0.8) + flower(100, 112, '#ffd84d', 0.85),
  parez: () => shadow(104, 142, 82, 12) + vol('M42 60Q46 110 22 138Q60 128 100 142Q140 128 180 138Q154 110 158 60Z', '#b07448', { w: 12, tex: line('M66 74v50M92 78v56M122 76v50M144 74v40', '#6b3f22', 4, 0.5) }) + vol(el(100, 60, 58, 16), '#f0c890', { w: 5, sw: 4.5, tex: line('M66 60a34 8 0 1 0 68 0a34 8 0 1 0-68 0M84 60a16 4 0 1 0 32 0a16 4 0 1 0-32 0', '#b07448', 3, 0.8) }) + grass(34, 142, 1) + grass(168, 142, 1),
  houba: () => at(100, 142, 1.55, mushroom('#f0463c')),
  kamen: () => at(104, 96, 1.6, stone('#b3bccd')),
  kos: () => shadow(104, 142, 70, 11) + vol('M34 66H166Q160 124 142 140Q100 148 58 140Q40 124 34 66Z', '#d2935a', { w: 12, tex: line('M36 86H164M40 104H160M46 122H154M62 68v72M88 68v76M114 68v76M140 68v72', '#8a5530', 4, 0.5) }) + vol(box(26, 54, 148, 20, 10), '#e2ab6e', { w: 5, sw: 4.5 }),
};
// ask = z čeho se losuje hledané slovo, ostatní věci jsou ze všech známých slov
export function hideRound(stage, api, known, ask = wordsFor(known)) {
  return new Promise((resolve) => {
    const words = wordsFor(known);
    const [w, pic] = pickNew(ask, ([x]) => `wd:${x}`);
    const opts = shuffle([[w, pic], ...shuffle(othersFor(words, w)).slice(0, 4)]);
    const spots = shuffle(Object.keys(HIDE));
    let busy = false;
    stage.append(h('div.card', { style: 'height:auto;padding:12px 44px;font-size:100px' }, h('span.letter', w)));
    stage.append(h('div.hideouts', ...opts.map(([ow, op], k) => {
      const c = h('button.hideout', { 'aria-label': ow, style: `--y:${[0, 34, 6, 40, 12][k]}px;--b:${PEEK[spots[k]]}` }, h('span.thing.emoji', op), img(art(`hide-${spots[k]}`, '0 0 200 156', HIDE[spots[k]])));
      c.addEventListener('click', async () => {
        if (busy) return;
        if (ow === w) {
          busy = true; c.classList.add('found'); sfx.pop(); await wait(500);
          await api.ok(`wd:${w}`, ['Ano!', `${w}.`]); resolve();
        } else {
          c.classList.remove('peek'); void c.offsetWidth; c.classList.add('peek');
          api.miss(null, ['Tohle je', `${ow}.`, 'Přečti to ještě jednou, pomalu, písmenko po písmenku.'], { help: ['Poslouchej:', `${w}.`], slow: `${w}.` });
        }
      });
      return c;
    })));
    api.say('Přečti slovo a najdi, kde se ta věc schovává.');
  });
}

// ---------- Skákání po kamenech ----------
// Číselná řada, po které Kumula opravdu skáče. Jeden skok = jeden kámen, i zpátky. Kde má zůstat, určí dítě.
const STEP = () => shadow(52, 56, 44, 10, 0.4) + vol('M6 34Q6 10 34 8Q74 2 92 20Q102 40 84 54Q46 64 18 54Q6 48 6 34Z', '#c3cbd9', { w: 9, sw: 4.5 });
// from = kde Kumula stojí, goal = správný kámen, hops = kolik korálků se skoky rozsvěcí
export function hopRound(stage, api, { max, from, goal, hops = 0, key, ask, top, label, wrong }) {
  return new Promise((resolve) => {
    const n = max + 1; let pos = from, busy = false;
    const beads = Array.from({ length: hops }, () => h('i.bead.blue'));
    const kumula = h('div.jumper', doll('kumula'));
    const place = () => {
      kumula.style.left = `${((pos + 0.5) / n) * 100}%`;
      stones.forEach((s, k) => s.classList.toggle('here', k === pos));
      beads.forEach((b, k) => b.classList.toggle('lit', k < Math.abs(pos - from)));
    };
    const stones = Array.from({ length: n }, (_, k) => {
      const s = h('button.step', { 'aria-label': String(k) }, img(art('step', '0 0 104 68', STEP)), h('b', String(k)));
      s.addEventListener('click', async () => {
        if (busy || k === pos) return;
        busy = true;
        while (pos !== k) { pos += Math.sign(k - pos); place(); cheer(kumula); sfx.pop(); await wait(340); if (!s.isConnected) return; }
        speak(`${api.num[pos]}.`, 'kumula'); busy = false;
      });
      return s;
    });
    const here = h('button.btn.big.pink.stay', 'Tady zůstaň ✔');
    here.addEventListener('click', async () => {
      if (busy) return;
      if (pos === goal) {
        busy = true; stones[pos].classList.add('ok'); const q = stage.querySelector('.q'); if (q) q.replaceChildren(...numbers(goal));
        await api.ok(key, ['Ano!', `${api.num[goal]}.`], label); resolve();
      } else { wiggle(kumula); api.miss(key, wrong); }
    });
    stage.append(...top, h('div.stream', { style: `--n:${n}` }, ...stones, kumula));
    if (hops) stage.append(h('div.bead-row.hops', ...beads));
    stage.append(here);
    place();
    api.say(ask);
  });
}
