// Lekce Od semínka k rostlině: seřadit růst, zasadit semínko krok za krokem a poznat, co z kterého semínka vyroste.
// Podle Montessori: seřazené obrázky se přehrají jako film, takže špatné pořadí je vidět; vynechaný krok při sázení má následek.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { applePic, underPic, seedPic, bornPic, bit, KINDS } from '../garden-art.js';
import { lesson, sparing, rounds, intro, ending, slots, pic } from '../gardenkit.js';

const ROWS = [['fazole', [2, 0, 4, 1, 3]], ['slunecnice', [3, 1, 4, 0, 2]]]; // [druh, jak leží obrázky na stole]
const PAIRS = ['slunecnice', 'jablko', 'dub', 'dyne', 'fazole']; const FROM = { slunecnice: 'slunečnicové semínko', jablko: 'jádra jablka', dub: 'žalud', dyne: 'dýňové semínko', fazole: 'fazole', kastan: 'kaštan' };
const STEPS = [['lopatka', 'Udělat důlek', 'lopatka'], ['seminko', 'Dát semínko', null], ['hlina', 'Přikrýt hlínou', 'hlina'], ['konev', 'Zalít', 'konev'], ['slunce', 'Dát na světlo', 'slunce']];

export const growLesson = () => partsLesson(lesson({
  id: 'rust', names: ['Jak to roste?', 'Zasaď semínko', 'Co z něj vyroste?'], state: { rows: 0, sown: 0, pairs: 0 },
  learned: 'Lekce je hotová. Na záhon si teď můžeš zasadit fazoli a slunečnici.', again: 'Růst má svoje pořadí a chce čas.',
}), (L) => {
  const { st, room } = L; const say = sparing(L);

  // ---- 1. Seřadit a přehrát ----
  const film = async (view, list, on) => { for (const src of list) { if (!on()) return; view.src = src; view.classList.remove('pop'); void view.offsetWidth; view.classList.add('pop'); await wait(750); } };
  function order(again) {
    const r = rounds(L, 0, 'rows', ROWS.length);
    function deal() {
      const [kind, mix] = ROWS[r.k]; L.locked = false; const spots = mix.map((_, i) => h('div.gd-step', { 'data-spot': i }, h('i', `${i + 1}`))); const bank = h('div.gd-steps', { 'data-spot': 'bank' }); const view = pic(underPic(kind, 0), '.gd-film'); view.style.visibility = 'hidden';
      const s = slots(L, { spots, bank, tap: () => {}, settled(on, to) { spots.forEach((e) => e.classList.remove('off')); if (to != null) sfx.pop(); if (s.full()) check(on); } }); mix.forEach((n) => bank.append(s.add(h('button.gd-photo', { 'data-k': n, 'aria-label': `Obrázek ${n + 1}` }, pic(underPic(kind, n))))));
      async function check(on) {
        const run = ++L.run; L.locked = true; view.style.visibility = ''; await film(view, mix.map((_, i) => underPic(kind, +on[i].dataset.k)), () => L.alive(run)); if (!L.alive(run)) return; const bad = mix.map((_, i) => i).filter((i) => +on[i].dataset.k !== i);
        if (bad.length) { L.locked = false; bad.forEach((i) => spots[i].classList.add('off')); return void say('Viděla jsi, jak rostlina poskočila zpátky? Prohoď orámované obrázky.', 'premysli'); }
        const more = r.won(); await L.say(kind === 'fazole' ? 'Nejdřív kořínek, potom stonek a listy. Tak roste fazole.' : 'I slunečnice začíná kořínkem. Nejdřív potřebuje pít.', 'napad'); await wait(500); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, 0, 'Růst má svoje pořadí. Nic se nedá přeskočit.');
      }
      const next = () => spots.findIndex((_, i) => +(s.on[i]?.dataset.k ?? -1) !== i);
      L.tips(['Co bylo úplně na začátku?', 'Dívej se pod zem. Kořínek je na každém dalším obrázku delší.', () => { const i = next(); return i < 0 ? 'Podívej se na film.' : ['Tenhle obrázek patří sem.', room.querySelector(`.gd-photo[data-k="${i}"]`), spots[i]]; }]);
      room.replaceChildren(view, h('div.gd-steps', ...spots), bank, r.count, L.foot); say(r.k ? 'A teď slunečnice. Seřaď, jak rostla.' : 'Teď ty. Seřaď obrázky, jak roste fazole. Potom se přehrají jako film.', 'postoj');
    }
    intro(L, 'sawRow', again, [() => { room.replaceChildren(h('div.gd-steps', ...[0, 1, 2].map((i) => h('div.gd-step', h('i', `${i + 1}`)))), L.foot); return L.say('Takhle roste jablko. Nejdřív je květ.', 'postoj'); }, ...[0, 1, 2].flatMap((i) => [async () => { const s = room.querySelectorAll('.gd-step')[i]; s.append(h('div.gd-photo', pic(applePic(i)))); sfx.pop(); await wait(500); }, ...(i ? [() => L.say(i === 1 ? 'Z květu je malé zelené jablíčko.' : 'A nakonec velké červené jablko.')] : [])])], deal);
  }

  // ---- 2. Sázení: každý krok je vidět v průřezu květináčem ----
  function sow(again) {
    const kinds = ['fazole', 'slunecnice']; const r = rounds(L, 1, 'sown', kinds.length);
    const scene = (kind, n) => { const box = h(`div.gd-ground.s${n}`, h('div.gd-hole2'), n >= 2 ? h('span.gd-seedin', pic(seedPic(kind))) : null, n >= 3 ? h('div.gd-cover') : null, n >= 4 ? h('div.gd-wetin') : null, n >= 5 ? h('div.gd-sun', h('span.emoji', '☀️')) : null); return box; };
    const face = (id, kind) => (id === 'seminko' ? pic(seedPic(kind)) : id === 'slunce' ? h('span.emoji', '☀️') : pic(bit(id)));
    function deal() {
      const kind = kinds[r.k]; let n = 0; L.locked = false; const view = h('div.gd-sow'); const paint = () => view.replaceChildren(scene(kind, n)); const order = r.k ? [3, 1, 4, 0, 2] : [2, 4, 1, 3, 0];
      const btn = order.map((i) => { const [id, name] = STEPS[i]; const b = h('button.gd-card.tool', { 'data-k': id, 'aria-label': name, onclick: () => { if (!L.locked) use(i, b); } }, face(id, kind), h('b', name)); b.n = i; return b; }); paint();
      const WHY = { 0: ['', 'Semínko zůstalo ležet nahoře. Potřebuje důlek.', 'Není co přikrýt. Nejdřív důlek.', 'Voda se rozlila po hlíně. Ještě tu není semínko.', 'Na světle by se hřála jen hlína. Co tu chybí?'], 1: ['Důlek už je.', '', 'Přikryla bys prázdný důlek. Kde je semínko?', 'Voda nateče do důlku. Semínko tu ale ještě není.', 'Na světle by se hřála jen hlína. Co tu chybí?'], 2: ['Důlek už je.', 'Semínko už tam je.', '', 'Voda by semínko vyplavila. Potřebuje peřinu.', 'Semínko by tu seschlo nebo by ho sezobali ptáci. Čím ho přikryješ?'], 3: ['Důlek už je zahrabaný.', 'Semínko už tam je.', 'Hlíny má dost.', '', 'Hlína je suchá. Co semínku ještě chybí?'], 4: ['Teď už semínko nevyhrabávej.', 'Semínko už tam je.', 'Hlíny má dost.', 'Vody má dost.', ''] };
      async function use(i, b) {
        if (i !== n) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); sfx.pop(); return void say(WHY[n][i], 'premysli'); } sfx.pop(); n++; b.classList.add('used'); b.disabled = true; paint(); L.waitMore(); if (n < STEPS.length) return;
        const run = ++L.run; L.locked = true; await wait(700); const v = pic(underPic(kind, 0), '.gd-film.big'); view.replaceChildren(v); await film(v, [0, 1, 2, 3, 4].map((s) => underPic(kind, s)), () => L.alive(run)); if (!L.alive(run)) return; const more = r.won(); await L.say(kind === 'fazole' ? 'Vyrostla! Doopravdy to trvá několik týdnů.' : 'Slunečnice vykvetla! Doopravdy na ni budeš čekat celé léto.', 'napad'); await wait(500); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, 1, 'Důlek, semínko, hlína, voda a světlo. A potom hlavně trpělivost.');
      }
      L.tips(['Co by se stalo, kdybys to udělala v zahradě?', () => (n < 2 ? 'Nejdřív musí být semínko v zemi.' : 'Semínko už je v zemi. Co potřebuje teď?'), () => ['Teď je na řadě tohle.', btn.find((b) => b.n === n)]]); room.replaceChildren(view, h('div.gd-cards', ...btn), r.count, L.foot); say(r.k ? `A teď zasaď ${KINDS[kind][1]}. Pomůcky jsou zpřeházené.` : 'Teď ty. Zasaď fazoli. Co uděláš nejdřív?', 'postoj');
    }
    const bulb = h('div.gd-sow'); intro(L, 'sawSow', again, [() => { room.replaceChildren(bulb, L.foot); bulb.replaceChildren(scene('kastan', 0)); return L.say('Sázím kaštan. Musím dávat pozor na pořadí.', 'postoj'); }, async () => { for (const n of [1, 2, 3, 4, 5]) { bulb.replaceChildren(scene('kastan', n)); sfx.pop(); await wait(800); } }, () => L.say('Teď je v teple a má vodu. Za čas z něj bude strom.', 'napad')], deal);
  }

  // ---- 3. Semínko a co z něj vyroste ----
  function pairs(again) {
    const r = rounds(L, 2, 'pairs', 1); const spots = PAIRS.map((k, i) => h('div.gd-born', h('div.gd-drop2', { 'data-spot': i }), pic(bornPic(k)))); const cell = spots.map((e) => e.firstChild); const bank = h('div.gd-seeds', { 'data-spot': 'bank' });
    const s = slots(L, { spots: cell, bank, tap: () => {}, settled(on, to) { cell.forEach((e) => e.classList.remove('off')); if (to != null) { sfx.pop(); L.write(`${FROM[on[to].dataset.k].replace(/^./, (c) => c.toUpperCase())}.`, 'postoj'); } if (s.full()) check(on); } });
    async function check(on) { const run = ++L.run; const bad = PAIRS.map((_, i) => i).filter((i) => on[i].dataset.k !== PAIRS[i]); if (bad.length) { bad.forEach((i) => cell[i].classList.add('off')); return void say('Některá semínka by se divila, co z nich vyrostlo. Porovnej barvu a velikost.', 'premysli'); } L.locked = true; r.won(); await wait(300); if (L.alive(run)) ending(L, say, 2, 'Z každého semínka vyroste jen to, z čeho pochází.'); }
    const deal = () => { L.locked = false; bank.replaceChildren(...['dyne', 'fazole', 'slunecnice', 'dub', 'jablko'].map((k) => s.add(h('button.gd-seedy', { 'data-k': k, 'aria-label': FROM[k] }, pic(seedPic(k)))))); room.replaceChildren(h('div.gd-borns', ...spots), bank, r.count, L.foot); L.tips(['Které semínko už jsi někdy našla v jídle?', 'Rozkroj si v hlavě jablko a dýni. Jaká mají semínka?', () => { const i = PAIRS.findIndex((k, n) => s.on[n]?.dataset.k !== k); return i < 0 ? 'Hotovo.' : ['Tohle semínko patří sem.', room.querySelector(`.gd-seedy[data-k="${PAIRS[i]}"]`), cell[i]]; }]); say('Teď ty. Přenes každé semínko k tomu, co z něj vyroste.', 'postoj'); };
    const demo = h('div.gd-drop2'); intro(L, 'sawPairs', again, [() => { room.replaceChildren(h('div.gd-borns', h('div.gd-born', demo, pic(bornPic('kastan')))), h('div.gd-seeds', h('div.gd-seedy', pic(seedPic('kastan')))), L.foot); return L.say('Tenhle kaštan spadl ze stromu.', 'postoj'); }, () => { demo.append(room.querySelector('.gd-seedy')); sfx.pop(); return wait(600); }, () => L.say('Když ho zasadím, vyroste z něj zase kaštan.', 'napad')], deal);
  }
  return [order, sow, pairs];
});
