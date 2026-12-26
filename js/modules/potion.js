// Vaření lektvaru – hra Kouzelné knihovny. Čtení a počítání, které k něčemu je: dítě přečte recept, samo odměří vodu
// a nasype přísady a Posypka, průvodkyně čtením, lektvar ochutná. Poslední lektvar si vymyslí celý samo a recept se napíše podle něj.
import { h, rand, pick, pickNew, shuffle, wait, wiggle, cheer } from '../ui.js';
import { runExercise } from '../engine.js';
import { speak, sfx } from '../speech.js';
import { doll } from '../puppet.js';
import { draw, still, vol, line, el, box, shadow, at, mushroom, glow } from '../art.js';
import { picUrl } from '../pics.js';
import { NUM, form } from './math.js';

const INK = '#2a2233';
const star = (x, y, r) => `M${Array.from({ length: 10 }, (_, i) => { const a = i * 0.628 - 1.571, q = i % 2 ? r * 0.5 : r; return `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('L')}Z`;
// Přísady: tvary slova [1, 2–4, 5 a víc, 4. pád jednotného čísla], název lektvaru a co s Posypkou udělá.
export const STUFF = {
  houba: { f: ['houba', 'houby', 'hub', 'houbu'], potion: 'Lektvar na růst', art: () => at(50, 88, 0.98, mushroom('#f0463c')) },
  pirko: { f: ['pírko', 'pírka', 'pírek', 'pírko'], potion: 'Létací lektvar', art: () => `<g transform="rotate(28 50 50)">${vol('M50 4Q82 34 66 70Q58 82 50 82Q42 82 34 70Q18 34 50 4Z', '#8fd0ff', { w: 6, sw: 4, tex: line('M50 30L30 44M50 46L30 60M50 30L70 44M50 46L70 60', '#3f86d8', 3, 0.6) })}${line('M50 22V97', INK, 7)}${line('M50 22V96', '#fff', 3)}</g>` },
  hvezda: { f: ['hvězda', 'hvězdy', 'hvězd', 'hvězdu'], potion: 'Svítící lektvar', art: () => glow(50, 50, 50, '#fff3a0', 0.9) + vol(star(50, 53, 42), '#ffcf3a', { w: 6, sw: 4.5, hi: 0.8 }) },
  vlocka: { f: ['vločka', 'vločky', 'vloček', 'vločku'], potion: 'Ledový lektvar', art: () => { const d = [0, 60, 120].map((a) => `<g transform="rotate(${a} 50 50)"><path d="M50 8V92M36 16L50 28L64 16M36 84L50 72L64 84"/></g>`).join(''); return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${INK}" stroke-width="13">${d}</g><g stroke="#c8f0ff" stroke-width="6">${d}</g></g>`; } },
  jahoda: { f: ['jahoda', 'jahody', 'jahod', 'jahodu'], potion: 'Růžový lektvar', src: () => picUrl('food', 'jahoda') },
  siska: { f: ['šiška', 'šišky', 'šišek', 'šišku'], potion: 'Točivý lektvar', art: () => vol('M50 6Q88 26 82 60Q74 92 50 95Q26 92 18 60Q12 26 50 6Z', '#a8683c', { w: 8, sw: 4.5, tex: line([24, 42, 60, 78].map((y, r) => [-2, -1, 0, 1, 2].map((k) => `M${50 + k * 20 - 10 + (r % 2) * 10} ${y}q10 15 20 0`).join('')).join(''), '#5e3822', 4, 0.75) }) },
};
const KINDS = Object.keys(STUFF);
const src = {};
const stuffUrl = (k) => (src[k] ||= STUFF[k].src ? STUFF[k].src() : still(draw('0 0 100 100', STUFF[k].art, 'width="200" height="200"')));
const img = (u, cls = '') => h('img' + cls, { src: u, alt: '', draggable: 'false' });
const amount = (n, k) => `${n} ${form(n, ...STUFF[k].f.slice(0, 3))}`;
const amountAcc = (n, k) => (n === 1 ? `1 ${STUFF[k].f[3]}` : amount(n, k));
const cap = (t) => t[0].toUpperCase() + t.slice(1);

const CAULDRON = () => shadow(160, 214, 130, 15) + [70, 250].map((x) => vol(box(x - 11, 178, 22, 38, 8), '#4a4060', { w: 5, sw: 5 })).join('') +
  vol('M26 62Q6 196 104 202H216Q314 196 294 62Z', '#5d5378', { w: 20, sw: 6, hi: 0.45 }) + vol(el(160, 60, 146, 34), '#756a94', { w: 8, sw: 6 });

function taster() { // každý účinek má svou vrstvu, takže se ve vlastním lektvaru dají skládat
  const el0 = h('div.fx', h('div.fx-lift', h('div.fx-grow', h('div.fx-spin', h('div.fx-tint', doll('posypka'))))));
  el0.apply = (bag) => {
    for (const [k, n] of Object.entries(bag)) if (n) { el0.classList.add(k); el0.style.setProperty(`--${k}`, Math.min(n, 6)); }
    if (bag.hvezda) for (let i = 0; i < 7; i++) el0.append(h('i.spark', { style: `left:${8 + i * 13}%;top:${[30, 4, 22, -6, 16, 2, 34][i]}%;animation-delay:${i * 0.17}s` }, '✨'));
  };
  return el0;
}

// Zadání: [přísada, počet, věta do receptu]. V 2. úrovni se jeden počet musí odvodit z jiného.
function recipe(level) {
  const main = pickNew(KINDS, (k) => `pt:${k}`);
  const second = pick(KINDS.filter((k) => k !== main)); const n = rand(2, level === 1 ? 5 : 4);
  const water = level === 1 ? rand(2, 10) : rand(11, 20);
  if (level === 1) { const m = rand(1, 4); return { main, water, need: { [main]: n, [second]: m }, lines: [['water', `Voda po čárku ${water}`], [main, amount(n, main)], [second, amount(m, second)]] }; }
  const third = pick(KINDS.filter((k) => k !== main && k !== second)); const more = rand(0, 2); const m = rand(1, 3); const G = (k) => STUFF[k].f[2];
  return { main, water, need: { [main]: n, [second]: n + more, [third]: m }, lines: [['water', `Nalij vodu po čárku ${water}.`], [main, `Přidej ${amountAcc(n, main)}.`],
    [second, more ? `${cap(G(second))} dej o ${more} víc než ${G(main)}.` : `${cap(G(second))} dej stejně jako ${G(main)}.`], [third, `Nakonec přidej ${amountAcc(m, third)}.`]] };
}

export function potionRound(stage, api, level = 1, free = false) {
  return new Promise((resolve) => {
    const r = free ? null : recipe(level);
    const max = level === 1 ? 10 : 20;
    const bag = {}; let water = 0; let busy = false; let hold = null;
    const shelf = free ? KINDS : shuffle([...Object.keys(r.need), ...shuffle(KINDS.filter((k) => !(k in r.need)))].slice(0, 5));

    const lines = h('div.recipe-lines');
    const title = h('b', free ? 'Můj lektvar' : STUFF[r.main].potion);
    const card = h('div.recipe' + (free ? '.own' : ''), title, lines);
    const writeOwn = () => {
      const rows = [water ? `Voda po čárku ${water}` : null, ...KINDS.filter((k) => bag[k]).map((k) => amount(bag[k], k))].filter(Boolean);
      lines.replaceChildren(...(rows.length ? rows : ['…']).map((t) => h('div.letter' + (t.startsWith('Voda') ? '.wide' : ''), t)));
    };
    if (free) writeOwn(); else lines.append(...r.lines.map(([k, t]) => h('div.letter', { 'data-k': k }, t)));

    // Kotlík: co v něm plave, jde ťuknutím zase vyndat.
    const soup = h('div.soup'); const pot = h('div.pot', img(still(draw('0 0 320 230', CAULDRON, 'width="640" height="460"'))), h('div.brew'), soup);
    const cat = taster();
    const changed = () => { if (free) writeOwn(); else [...lines.children].forEach((x) => x.classList.remove('look')); };
    const add = (k) => {
      if (busy) return;
      if (soup.children.length >= 18) { wiggle(pot); return; }
      bag[k] = (bag[k] || 0) + 1; sfx.pop(); speak(`${NUM[bag[k]]}.`, 'posypka');
      const b = h('button.bit.pop', { 'aria-label': `Vyndat: ${STUFF[k].f[0]}` }, img(stuffUrl(k)));
      b.addEventListener('click', () => { if (busy) return; bag[k]--; b.remove(); sfx.tap(); changed(); });
      soup.append(b); changed();
    };
    // Odměrka: podržením se lije, po dílcích.
    const level0 = h('div.level'); const num = h('b', '0');
    const jug = h('div.jug', { style: `--max:${max}` }, level0, ...Array.from({ length: max }, (_, k) => h('i' + ((k + 1) % 5 ? '' : '.five'), { style: `--k:${k + 1}` }, (k + 1) % 5 && max > 10 ? '' : String(k + 1))));
    const pour = (d) => { const w = Math.min(max, Math.max(0, water + d)); if (busy || w === water) return; water = w; level0.style.height = `${(water / max) * 100}%`; num.textContent = water; sfx.tap(); changed(); };
    const tap = (d, label, text) => {
      const b = h('button.pour', { 'aria-label': label }, text); const end = () => { clearInterval(hold); hold = null; };
      b.addEventListener('pointerdown', () => { end(); pour(d); hold = setInterval(() => (b.isConnected ? pour(d) : end()), 330); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, end);
      b.addEventListener('click', (e) => { if (!e.detail) pour(d); }); // klávesnice
      return b;
    };

    const mix = h('button.btn.big.pink.make-go', 'Zamíchat 🥄');
    mix.addEventListener('click', async () => {
      if (busy) return;
      if (free ? !Object.values(bag).some(Boolean) : false) { wiggle(pot); api.say('Kotlík je prázdný. Něco do něj dej.'); return; }
      if (!free) {
        const bad = Object.keys({ ...r.need, ...bag }).filter((k) => (bag[k] || 0) !== (r.need[k] || 0));
        const look = [...lines.children].find((x) => (x.dataset.k === 'water' ? water !== r.water : bad.includes(x.dataset.k)));
        if (look || bad.length) {
          wiggle(pot); look?.classList.add('look');
          api.miss(`pt:${r.main}`, look ? 'Skoro! Podívej se na řádek, který svítí.' : 'Něco v kotlíku navíc plave. Ťukni na to a vyndej to.');
          return;
        }
      }
      busy = true; clearInterval(hold); mix.style.visibility = 'hidden';
      pot.classList.add('mixing'); sfx.pop(); await wait(1500); if (!stage.isConnected) return;
      pot.classList.add('done'); cheer(cat); sfx.win(); await wait(350);
      cat.apply(free ? bag : { [r.main]: r.need[r.main] });
      await wait(1700); if (!stage.isConnected) return;
      await api.ok(free ? null : `pt:${r.main}`, free ? 'Prrr, takový lektvar ještě nikdo neuvařil!' : 'Podívej, co lektvar umí!', free ? 'Vlastní lektvar' : STUFF[r.main].potion);
      resolve();
    });

    stage.append(h('div.kitchen' + (level === 2 ? '.hard' : ''), card, pot, cat),
      h('div.shelf', h('div.measure', jug, h('div.measure-side', num, tap(1, 'Přilít vodu', '💧+'), tap(-1, 'Odlít vodu', '💧−'))),
        ...shelf.map((k) => { const b = h('button.jar', { 'aria-label': STUFF[k].f[0] }, img(stuffUrl(k))); b.addEventListener('click', () => add(k)); return b; })), mix);
    api.say(free ? 'Teď vymysli vlastní lektvar! Dej do kotlíku, co chceš. Recept se napíše sám.' : 'Přečti recept a uvař lektvar.');
  });
}

export function potion(node) {
  runExercise({
    area: node.area, node, rounds: 4, again: false,
    intro: node.level === 1 ? 'Mňau! V knihovně jsem našla knihu kouzel! Přečti recept a dej do kotlíku přesně to, co se v něm píše. Hotový lektvar ochutnám.' : 'Mrrr. Těžší kouzla! Někdy si musíš sama spočítat, kolik čeho dát.',
    round: (s, i, api) => potionRound(s, api, node.level, i === 3),
  });
}
