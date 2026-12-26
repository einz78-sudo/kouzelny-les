// Lekce Kolik je to korun: spočítat mince, poznat dvacetikorunu a zaplatit přesně. Převzala učivo o mincích z Tržiště v Jarním lese.
// Úlohy se losují, takže při opakování jsou pokaždé jiné. Součet 7 a cenu 8 předvádí Claudie, proto se nelosují. Kontrola jsou korálky.
import { h, wait, shuffle, rand, pick } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { lesson, clink } from '../harbour.js';
import { GOODS, STOCK } from '../data/harbour.js';
import { BIG, COIN, VALUES, coin, bar, korun, total } from '../coins.js';
import { ware, track, tray, auto, solved, btn } from '../harbour-kit.js';

const SUMS = [[3, 10], [6, 10], [11, 15], [12, 20], [14, 20]]; // [nejméně, nejvíc] korun v úloze
const PRICES = [[3, 6], [7, 9], [11, 14], [15, 18], [19, 20]];
const NAMED = 2; // první dvě úlohy druhé části: najít minci podle jména
const down = (l) => [...l].sort((a, b) => b - a); const korunu = (n) => korun(n).replace('jedna koruna', 'jednu korunu');

export const countLesson = () => partsLesson(lesson({
  id: 'platba', names: ['Spočítej mince', 'Dvacetikoruna', 'Zaplať přesně'], state: { sums: 0, twenty: 0, exact: 0 },
  learned: 'Lekce je hotová. V pokladničce teď najdeš i dvacetikorunu.', again: 'Když začneš největší mincí, počítá se to nejsnáz.',
}), (L) => {
  const { st, room, present } = L; const say = sparing(L);
  const face = (v) => { const c = coin(v); c.tabIndex = -1; return h('div.hb-pair', c, h('div.hb-beads')); }; const beads = (row, on = true) => [...row.children].forEach((e) => { const v = +e.firstChild.dataset.v; e.lastChild.replaceChildren(...(on ? (v === 20 ? [bar(10), bar(10)] : [bar(v)]) : [])); });

  // ---- 1. Kolik korun je to dohromady ----
  function sums(again) {
    const r = rounds(L, 0, 'sums', SUMS.length); const row = h('div.hb-coins'); const picks = h('div.hb-nums'); room.replaceChildren(row, picks, r.count, L.foot); let last = '';
    const draw = ([low, high]) => { let l; do l = down(Array.from({ length: rand(2, high > 10 ? 4 : 3) }, () => pick(VALUES))); while (total(l) < low || total(l) > high || l.join() === last || total(l) === 7); last = l.join(); return l; };
    const deal = () => {
      const list = draw(SUMS[r.k]); const sum = total(list); row.replaceChildren(...shuffle(list).map(face)); const near = shuffle([-3, -2, -1, 1, 2, 3].map((d) => sum + d).filter((n) => n > 0 && n <= 20)).slice(0, 3);
      picks.replaceChildren(...[sum, ...near].sort((a, b) => a - b).map((n) => h('button.hb-num', { 'data-n': n, onclick: (e) => { if (L.locked) return; sfx.tap(); beads(row); if (n !== sum) return void L.write('Spočítej korálky pod mincemi. Začni nejdelší řadou.', 'premysli'); e.currentTarget.classList.add('won'); clink(); solved(L, say, r, deal, `Dohromady ${korun(sum)}.`, 'Další část ➜', 'Největší mince první, menší potom přidáváš.'); } }, String(n))));
      L.tips(['Najdi největší minci a začni počítat od ní.', () => { beads(row); return 'Pod mince jsem ti dala korálky.'; }, () => ['Je to tolik.', picks.querySelector(`[data-n="${sum}"]`)]]); say(r.k ? 'A kolik je to tady?' : 'Teď ty. Kolik korun je to dohromady?', 'postoj');
    };
    if (st.met1 && !again) return deal();
    row.replaceChildren(...[2, 5].map(face)); picks.replaceChildren(); present([() => L.say('Kolik je to dohromady? Začnu největší mincí.', 'premysli'), () => { row.lastChild.firstChild.classList.add('ring'); clink(); return L.say('Pět.', 'postoj'); }, () => { beads(row); return L.say('A ještě dvě: šest, sedm. Je to sedm korun.', 'napad'); }, () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Nová mince: najít ji podle jména a složit stejnou hodnotu ----
  function twenty(again) {
    const r = rounds(L, 1, 'twenty', 4); const row = h('div.hb-coins'); const line = track(20); const t = tray(L, (list, sum) => { line.set(0, sum); check(list, sum); }); const kasa = h('div.hb-twenty', line, t.el, t.bank); room.replaceChildren(row, kasa, r.count, L.foot);
    const check = auto(L, (list, sum) => { if (sum !== 20) return; solved(L, say, r, deal, r.k === 2 ? 'Dvacet korun, stejně jako jedna dvacetikoruna.' : `Šlo to i bez desetikoruny. Mincí je ${list.length}.`, 'Další část ➜', 'Dvacetikoruna je jedna mince, ale má hodnotu dvaceti korun.'); });
    const deal = () => {
      const naming = r.k < NAMED; kasa.hidden = naming;
      if (naming) {
        const v = r.k ? pick(VALUES) : 20; row.replaceChildren(...shuffle(BIG).map((q) => coin(q, (el) => { if (L.locked) return; clink(q); if (q !== v) return void L.write(`Tohle je ${COIN[q].name}. Hledáme ${COIN[v].name.replace(/a$/, 'u')}.`, 'premysli'); el.classList.add('ring'); solved(L, say, r, deal, `Ano, ${COIN[v].name}.`, 'Další část ➜', ''); })));
        L.tips(['Podívej se na čísla na mincích.', () => `Hledáš číslo ${v}.`, () => ['Je to tahle.', row.querySelector(`[data-v="${v}"]`)]]); return void say(`Kde je ${COIN[v].name}?`, 'postoj');
      }
      const values = r.k === 2 ? VALUES : [1, 2, 5]; row.replaceChildren(face(20)); t.set(values); line.set(0); L.tips(['Doplň celou řadu korálků.', () => `Máš ${t.sum()}. Kolik ještě chybí do dvaceti?`, () => ['Přidej tuhle minci.', t.next(20, values)]]); say(r.k === 2 ? 'Vyměň dvacetikorunu za menší mince.' : 'A teď bez desetikoruny.', 'postoj');
    };
    if (st.met2 && !again) return deal();
    kasa.hidden = true; const c = face(20); row.replaceChildren(c); present([() => L.say('Tohle je dvacetikoruna. Je zlatá a má hrany.', 'postoj'), () => { c.firstChild.turn(true); clink(); return wait(900); }, () => { beads(row); return L.say('Má hodnotu dvaceti korun. To jsou dvě celé desítky korálků.', 'napad'); }, () => wait(300)], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Dát na pult přesně tolik, kolik stojí zboží ----
  function exact(again) {
    const r = rounds(L, 2, 'exact', PRICES.length); const desk = h('div.hb-till'); const line = track(10); let price = 0; let coins = VALUES; let lastGood = ''; const peek = (on) => { line.style.visibility = on ? '' : 'hidden'; };
    const t = tray(L, () => peek(false), 30); const ok = btn('Zaplatit', () => { if (L.locked) return; if (!t.list.length) return void L.write('Nejdřív dej do misky mince.', 'postoj'); sfx.tap(); line.set(0, t.sum()); peek(true); if (t.sum() !== price) return void L.write(t.sum() > price ? 'Korálky přečnívají, to je moc. Něco uber.' : 'V řadě je ještě místo. Něco přidej.', 'premysli'); solved(L, say, r, deal, `Přesně. Zaplatila jsi ${korunu(price)}.`, 'Mám hotovo', 'Když zaplatíš přesně, nemusí ti nikdo vracet.'); }); room.replaceChildren(desk, line, t.el, t.bank, ok, r.count, L.foot);
    const lay = (g, n, values) => { price = n; coins = values; line.n = n; line.set(0); peek(false); desk.replaceChildren(ware(g, n)); t.set(values); };
    const deal = () => { let g; do g = pick(STOCK); while (g === lastGood || g === '🎈'); lastGood = g; let n; do n = rand(...PRICES[r.k]); while (n === 8); lay(g, n, n < 10 ? [1, 2, 5] : BIG); L.tips(['Jaká největší mince se do ceny vejde?', () => { line.set(0, t.sum()); peek(true); return 'Tady je řada korálků. Doplň ji přesně do konce.'; }, () => [t.sum() === price ? 'Teď zaplať.' : t.sum() < price ? 'Přidej tuhle minci.' : 'Uber minci z misky.', t.sum() === price ? ok : t.next(price, coins)]]); say(`${r.k ? '' : 'Teď ty. '}Kupuješ ${GOODS[g][1]}. Stojí ${korun(n).replace('jedna koruna', 'jednu korunu')}. Zaplať přesně.`, 'postoj'); };
    if (st.met3 && !again) return deal();
    lay('🎈', 8, [1, 2, 5]); present([() => L.say('Balónek stojí osm korun. Chci zaplatit přesně.', 'postoj'), () => { t.add(5); return wait(600); }, () => { t.add(2); return wait(600); }, () => L.say('To je sedm. Ještě jedna.', 'premysli'), () => { t.add(1); return wait(500); }, () => { line.set(0, 8); peek(true); sfx.ok(); return L.say('Řada je plná. Přesně osm.', 'napad'); }, () => wait(300)], () => { st.met3 = 1; save(); deal(); });
  }
  return [sums, twenty, exact];
});
