// Lekce Cenovky: číst ceny, řadit je a zjistit, na co mince stačí. Kontrola jsou korálky pod cenovkou.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, slots } from '../musickit.js';
import { lesson } from '../harbour.js';
import { GOODS } from '../data/harbour.js';
import { coin, korun, total } from '../coins.js';
import { ware, solved, btn, big, mixed, beadsOf } from '../harbour-kit.js';

const PICK = [['min', [['🍎', 2], ['🥛', 5], ['🍪', 3]]], ['max', [['⚽', 8], ['🍓', 1], ['🥕', 4]]], ['min', [['🧀', 12], ['🍞', 7], ['🍯', 9]]], ['max', [['📕', 15], ['🎈', 6], ['🧸', 18]]]];
const LINE = [[['🥚', 2], ['🌻', 5], ['🧀', 9], ['📕', 10]], [['🌰', 1], ['🍪', 4], ['🎈', 7], ['⚽', 11], ['🧸', 16]]];
const BUY = [[[5], [['🍎', 2], ['🐟', 6], ['🥛', 5], ['🧸', 9]]], [[10], [['📕', 12], ['🍞', 7], ['🍄', 3], ['⚽', 10]]], [[5, 2, 1], [['🍯', 9], ['🎈', 4], ['🧀', 8], ['🍓', 1]]]];

export const priceLesson = () => partsLesson(lesson({
  id: 'cenovky', names: ['Levnější a dražší', 'Od nejlevnější věci', 'Na co ti to stačí'], state: { picked: 0, lined: 0, bought: 0 },
  learned: 'Lekce je hotová. U stánku si teď můžeš psát vlastní cenovky.', again: 'Cena říká, kolik korun za věc zaplatíš.',
}), (L) => {
  const { st, room, present } = L; const say = sparing(L); const name = (g) => GOODS[g][0];

  function pick(again) {
    const r = rounds(L, 0, 'picked', PICK.length); const row = h('div.hb-wares'); room.replaceChildren(row, r.count, L.foot); let els = [];
    const lay = (list, on) => { els = list.map(([g, n]) => ware(g, n, on)); row.replaceChildren(...els); };
    const best = () => { const [how, list] = PICK[r.k]; return els[list.findIndex(([, n]) => n === Math[how](...list.map((q) => q[1])))]; };
    const deal = () => {
      const [how, list] = PICK[r.k]; const word = how === 'min' ? 'nejméně' : 'nejvíc';
      lay(list, (el, g) => { if (L.locked) return; sfx.tap(); els.forEach((e) => e.beads(true)); if (el !== best()) return void L.write(`Porovnej korálky pod cenovkami. Kde jich je ${word}?`, 'premysli'); el.classList.add('won'); solved(L, say, r, deal, `${big(name(g))} stojí ${word}, ${korun(+el.dataset.n)}.`, 'Další část ➜', 'Menší číslo na cenovce znamená, že je věc levnější.'); });
      L.tips([`Podívej se na čísla na cenovkách. Které je ${how === 'min' ? 'nejmenší' : 'největší'}?`, () => { els.forEach((e) => e.beads(true)); return 'Dala jsem pod věci korálky.'; }, () => ['Je to tady.', best()]]); say(how === 'min' ? 'Co stojí nejméně? Ťukni na to.' : 'A co stojí nejvíc?', 'postoj');
    };
    if (st.met1 && !again) return deal();
    lay([['🐟', 6], ['🥕', 3]]); present([() => L.say('Na cenovce je napsané, kolik věc stojí.', 'postoj'), () => L.say('Ryba stojí šest korun a mrkev tři koruny.', 'postoj'), () => { els.forEach((e) => e.beads(true)); sfx.pop(); return wait(900); }, () => L.say('Mrkev je levnější, má méně korálků.', 'napad'), () => { els[1].classList.add('won'); return wait(500); }], () => { st.met1 = 1; save(); deal(); });
  }

  function line() {
    const r = rounds(L, 1, 'lined', LINE.length); const row = h('div.hb-wares.line'); const bank = h('div.mu-bank.hb-stock', { 'data-spot': 'bank' }); room.replaceChildren(row, bank, r.count, L.foot); let b; let own = [];
    function settled(on) {
      L.hideNext(); own.forEach((e) => e.beads(false)); if (!b.full()) return; const list = LINE[r.k]; own.forEach((e) => e.beads(true));
      if (!list.every(([g], i) => on[i].dataset.g === g)) return void L.write('Korálky mají růst jako schody. Kde to nesedí? Prohoď je.', 'premysli');
      solved(L, say, r, deal, 'Ceny rostou jako schody.', 'Další část ➜', 'Když věci seřadíš podle ceny, hned vidíš, co je levné a co drahé.');
    }
    const deal = () => {
      const list = LINE[r.k]; const spots = list.map((_, i) => h('div.hb-place', { 'data-spot': i })); row.replaceChildren(...spots); own = mixed(list, shuffle).map(([g, n]) => ware(g, n)); bank.replaceChildren(...own); b = slots(L, { spots, bank, settled, tap: () => sfx.pop() }); own.forEach(b.add);
      const next = () => list.findIndex(([g], i) => spots[i].firstChild?.dataset.g !== g); L.tips(['Která cena je nejmenší? Ta patří úplně vlevo.', 'Potom hledej o kousek větší číslo.', () => { const i = next(); return ['Tohle patří sem.', own.find((e) => e.dataset.g === list[i]?.[0]), spots[i]]; }]);
      say(r.k ? 'Teď je věcí víc.' : 'Seřaď věci od nejlevnější po nejdražší.', 'postoj');
    }; deal();
  }

  function buy(again) {
    const r = rounds(L, 2, 'bought', BUY.length); const purse = h('div.hb-have'); const row = h('div.hb-wares'); const check = btn('Zkontrolovat', () => { if (!L.locked) test(); }); room.replaceChildren(purse, row, check, r.count, L.foot); let els = []; let sum = 0;
    const lay = ([coins, list], on) => { sum = total(coins); purse.replaceChildren(h('span', 'Máš'), ...coins.map((v) => coin(v)), h('div.hb-beads')); els = list.map(([g, n]) => ware(g, n, on)); row.replaceChildren(...els); };
    const beads = () => { purse.lastChild.replaceChildren(...beadsOf(sum)); els.forEach((e) => e.beads(true)); }; const wrong = () => els.filter((e) => (+e.dataset.n <= sum) !== e.classList.contains('on'));
    function test() { sfx.tap(); beads(); if (wrong().length) return void L.write('Porovnej svoje korálky s korálky pod věcmi. Na co ti stačí a na co ne?', 'premysli'); solved(L, say, r, deal, `Máš ${korun(sum)} a našla jsi všechno, na co stačí.`, 'Mám hotovo', 'Na dražší věc se dá počkat a našetřit.'); }
    const deal = () => { lay(BUY[r.k], (el) => { if (L.locked) return; sfx.pop(); el.classList.toggle('on'); }); L.tips(['Porovnej cenu s tím, kolik máš.', () => { beads(); return 'Tady jsou korálky. Věc nesmí mít víc korálků než ty.'; }, () => ['Podívej se ještě na tohle.', ...wrong()]]); say(['Ťukni na všechno, co si za svou minci můžeš koupit.', 'Teď máš desetikorunu.', 'A co s těmihle mincemi?'][r.k], 'postoj'); };
    if (st.met3 && !again) return deal();
    lay([[2], [['🍎', 1], ['🥚', 3]]]); present([() => L.say('Mám dvoukorunu. Na co mi stačí?', 'premysli'), () => { beads(); return wait(800); }, () => { els[0].classList.add('on'); return L.say('Na jablko ano, stojí jednu korunu.', 'napad'); }, () => L.say('Vajíčko stojí tři. Na to mi koruna chybí.', 'premysli'), () => wait(300)], () => { st.met3 = 1; save(); deal(); });
  }
  return [pick, line, buy];
});
