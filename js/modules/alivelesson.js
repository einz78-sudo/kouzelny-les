// Lekce Živé a neživé: co se za rok změní, třídění věcí ze zahrady a chytáky, které se hýbou, a přesto nežijí.
// Podle Montessori: Bibi nejdřív hádá, potom posune čas a sama uvidí, co vyrostlo.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { bit, plantPic } from '../garden-art.js';
import { lesson, sparing, rounds, intro, ending, sorter, face } from '../gardenkit.js';

// [jméno, teď, za rok, vyroste?]; štěně předvádí průvodkyně
const YEAR = {
  stene: ['štěně', { e: '🐶' }, { e: '🐕' }, 1], lopatka: ['lopatka', { pic: bit('lopatka') }, null, 0],
  kote: ['kotě', { e: '🐱' }, { e: '🐈' }, 1], kamen: ['kámen', { pic: bit('kamen') }, null, 0], strom: ['stromek', { e: '🌳', small: 1 }, { e: '🌳' }, 1], bota: ['bota', { e: '👢' }, null, 0], tele: ['tele', { e: '🐮' }, { e: '🐄' }, 1],
  konev: ['konev', { pic: bit('konev') }, null, 0], klic: ['klíč', { e: '🔑' }, null, 0], kytka: ['slunečnice', { pic: plantPic('slunecnice', 1) }, { pic: plantPic('slunecnice', 4) }, 1], kure: ['kuře', { e: '🐥' }, { e: '🐦' }, 1], zvon: ['balónek', { e: '🎈' }, null, 0],
};
const SHELF = [['kote', 'kamen', 'bota'], ['konev', 'strom', 'klic', 'kytka'], ['zvon', 'tele', 'lopatka']];
const TWO = [{ id: 'zive', name: 'Živé' }, { id: 'nezive', name: 'Neživé' }];
const THINGS = [
  { id: 'beruska', name: 'beruška', e: '🐞', to: 'zive' }, { id: 'kamen', name: 'kámen', pic: bit('kamen'), to: 'nezive' }, { id: 'tulipan', name: 'tulipán', e: '🌷', to: 'zive' }, { id: 'kosik', name: 'košík', e: '🧺', to: 'nezive' },
  { id: 'zizala', name: 'žížala', pic: bit('zizala'), to: 'zive' }, { id: 'kvetinac', name: 'květináč', pic: bit('kvetinac'), to: 'nezive' }, { id: 'strom', name: 'strom', e: '🌳', to: 'zive' }, { id: 'jezek', name: 'ježek', e: '🦔', to: 'zive' }, { id: 'bota', name: 'bota', e: '👢', to: 'nezive' },
];
const TRICKY = [
  { id: 'auto', name: 'auto', e: '🚗', to: 'nezive', why: 'Auto jezdí a potřebuje benzín nebo elektřinu. Samo ale nevyroste.' }, { id: 'strom', name: 'strom', e: '🌲', to: 'zive', why: 'Strom stojí na místě. Každý rok je ale o kousek vyšší.' },
  { id: 'robot', name: 'robot', e: '🤖', to: 'nezive', why: 'Robot umí chodit i mluvit. Vyrobili ho lidé a nic nejí.' }, { id: 'houba', name: 'houba', e: '🍄', to: 'zive', why: 'Houba není rostlina ani zvíře. Vyrostla ze země a pořád roste.' },
  { id: 'mrak', name: 'mrak', e: '☁️', to: 'nezive', why: 'Mrak se hýbe, protože ho žene vítr. Je z drobných kapek vody.' }, { id: 'ryba', name: 'ryba', e: '🐟', to: 'zive', why: 'Ryba dýchá pod vodou žábrami.' }, { id: 'medvidek', name: 'plyšový medvídek', e: '🧸', to: 'nezive', why: 'Plyšového medvídka máš třeba ráda. Večeři ale nesní.' },
];

export const aliveLesson = () => partsLesson(lesson({
  id: 'zive', names: ['Co za rok vyroste?', 'Živé, nebo neživé?', 'Chytáky'], state: { grown: 0, sorted: 0, tricky: 0 },
  learned: 'Lekce je hotová. Na zahradě teď máš vlastní záhon a konev.', again: 'Živé roste, dýchá a potřebuje potravu.',
}), (L) => {
  const { st, room } = L; const say = sparing(L);

  // ---- 1. Hádám, posunu čas a podívám se ----
  function year(again) {
    const r = rounds(L, 0, 'grown', SHELF.length); let picked = new Set(); let els = {}; const shelf = h('div.gd-shelf'); const go = h('button.btn.green.gd-time', { onclick: () => { if (!L.locked && picked.size) turn(); } }, '⏩ O rok později');
    const item = (id, old) => { const [name, now, later, up] = YEAR[id]; const q = old && later ? later : now; return h(`button.gd-item${old && up ? '.big' : ''}${now.small && !old ? '.tiny' : ''}`, { 'data-k': id, 'aria-label': name, onclick: () => { if (L.locked) return; sfx.pop(); picked.has(id) ? picked.delete(id) : picked.add(id); els[id].classList.toggle('on', picked.has(id)); go.disabled = !picked.size; L.waitMore(); } }, face(q), h('b', name)); };
    const put = (ids, old) => { els = Object.fromEntries(ids.map((id) => [id, item(id, old)])); shelf.replaceChildren(...ids.map((id) => els[id])); };
    async function turn() {
      const ids = SHELF[r.k]; const run = ++L.run; L.locked = true; go.disabled = true; shelf.classList.add('spin'); await wait(900); if (!L.alive(run)) return; const mine = picked; put(ids, true); shelf.classList.remove('spin'); mine.forEach((id) => els[id].classList.add('on')); await wait(500);
      const right = ids.every((id) => mine.has(id) === !!YEAR[id][3]); const up = ids.filter((id) => YEAR[id][3]).map((id) => YEAR[id][0]);
      if (!right) { await say('Podívej se, co vyrostlo a co zůstalo stejné. Zkusíme to ještě jednou.', 'premysli'); await wait(900); if (!L.alive(run)) return; return deal(); }
      const more = r.won(); await L.say(`${up.join(' a ').replace(/^./, (c) => c.toUpperCase())}: ${up.length > 1 ? 'to vyrostlo' : 'jen to vyrostlo'}. Ostatní zůstalo stejné.`, 'napad'); await wait(700); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, 0, 'To, co samo roste, je živé.');
    }
    function deal() { picked = new Set(); L.locked = false; go.disabled = true; put(SHELF[r.k], false); L.tips(['Co z toho jí, pije nebo dýchá?', 'Představ si, že se sem za rok vrátíš. Co bude větší?', () => ['Zkus vybrat tohle.', ...SHELF[r.k].filter((id) => YEAR[id][3]).map((id) => els[id])]]); say(r.k ? 'A co vyroste tady?' : 'Teď ty. Ťukni na všechno, co podle tebe za rok vyroste.', 'postoj'); }
    room.replaceChildren(shelf, go, r.count, L.foot); go.disabled = true;
    intro(L, 'sawYear', again, [() => { put(['stene', 'lopatka'], false); return L.say('Tady je štěně a lopatka. Podíváme se, jak budou vypadat za rok.', 'postoj'); }, async () => { shelf.classList.add('spin'); await wait(900); shelf.classList.remove('spin'); put(['stene', 'lopatka'], true); await wait(500); }, () => L.say('Ze štěněte je pes. Lopatka je pořád stejná.', 'napad')], deal);
  }
  const demo = (q, basket, words) => [() => { const box = Object.fromEntries(TWO.map((b) => [b.id, h('div.gd-basket', h('div.gd-title', h('b', b.name)), h('div.gd-in'))])); const el = h('div.gd-card', face(q), h('b', q.name)); room.replaceChildren(h('div.gd-baskets', ...Object.values(box)), h('div.gd-table', h('div.gd-hand', el)), L.foot); demo.put = () => { box[basket].querySelector('.gd-in').append(el); sfx.pop(); return wait(700); }; return L.say(words[0], 'postoj'); }, () => L.say(words[1], 'premysli'), () => demo.put(), () => L.say(words[2], 'napad')];

  function sort(again) { intro(L, 'sawSort', again, demo({ e: '🐸', name: 'žába' }, 'zive', ['Tohle je žába. Roste? Ano, z malého pulce.', 'Dýchá? Ano. Potřebuje potravu? Ano, loví mouchy.', 'Žába je živá.']), () => sorter(L, say, { part: 1, key: 'sorted', baskets: TWO, items: THINGS, ask: 'Teď ty. Roste to, dýchá to a potřebuje to potravu? Dej to do správného košíku.', off: 'Podívej se ještě na to orámované. Roste to samo?', done: 'Živé roste, dýchá a potřebuje potravu. I rostliny jsou živé.', tips: ['Vyroste to samo, když se to nechá být?', 'Vyrobili to lidé, nebo se to narodilo či vyrostlo ze země?'] })); }
  function tricky(again) { intro(L, 'sawTricky', again, demo({ e: '🔥', name: 'oheň' }, 'nezive', ['Pozor, teď přijdou chytáky. Oheň se hýbe a zvětšuje.', 'Nedýchá ale jako my a nemá mláďata.', 'Oheň není živý, i když tak trochu vypadá.']), () => sorter(L, say, { part: 2, key: 'tricky', baskets: TWO, items: TRICKY, ask: 'Teď ty. Pozor, co se hýbe, nemusí být živé.', off: 'Ještě se podívej na to orámované. Hýbe se to samo a roste to?', done: 'Nenechala ses nachytat. Pohyb nestačí, živé musí samo růst.', tips: ['Vyroste to? A potřebuje to jíst nebo pít?', 'Kdo to udělal? Vyrobili to lidé, nebo to vyrostlo samo?'] })); }
  return [year, sort, tricky];
});
