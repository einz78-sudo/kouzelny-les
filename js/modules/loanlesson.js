// Lekce Půjčit a vrátit: půjčená věc patří tomu, kdo ji půjčil. Kontrola je obrys na polici, u mincí řada korálků, v sešitě neodškrtnutý řádek.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { puppet } from '../puppet.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, carrier } from '../musickit.js';
import { lesson, clink } from '../harbour.js';
import { GOODS } from '../data/harbour.js';
import { coin, korun, total } from '../coins.js';
import { track, tray, solved, btn, big } from '../harbour-kit.js';

const WHO = { leo: 'Leo', tonda: 'Tonda', sofie: 'Sofie', verka: 'Věrka', misa: 'Míša', pepik: 'Pepík' };
const BACK = [[['leo', '📕'], ['sofie', '🧢']], [['tonda', '⚽'], ['verka', '🗺️'], ['misa', '🥁']], [['pepik', '🪀'], ['leo', '☂️'], ['sofie', '🧸']]];
const COINS = [['verka', [5], [1, 2]], ['tonda', [2, 2, 2], [1, 5]], ['misa', [10], [1, 2, 5]], ['leo', [5, 2, 1], [1, 2]]]; // [kdo, co půjčil, čím se dá vrátit]
const LOG = [[['misa', '🧢'], ['pepik', '📕'], ['verka', '⚽']], [['sofie', '🗺️'], ['leo', '🥁'], ['tonda', '☂️']]];
const thing = (g) => h('button.hb-item.emoji', { 'data-g': g, 'aria-label': GOODS[g][0] }, g);
export const row = (name, what, on) => h('button.hb-entry', { onclick: on ? (e) => on(e.currentTarget) : null }, h('i'), h('b', name), h('span', what));

export const loanLesson = () => partsLesson(lesson({
  id: 'pujcka', names: ['Komu to patří', 'Vrátit stejně', 'Sešit půjček'], state: { given: 0, same: 0, logged: 0 },
  learned: 'Lekce je hotová. Sešit půjček teď najdeš i na molu.', again: 'Když si půjčku zapíšeš, nikdo na ni nezapomene.',
}), (L) => {
  const { st, room, present } = L; const say = sparing(L);
  const friend = (who, i) => h('div.hb-friend', puppet(who, WHO[who]).el, h('b', WHO[who]), h('div.hb-place', { 'data-spot': i }));

  // ---- 1. Podle zápisu vrátit věci tomu, komu patří ----
  function give(again) {
    const r = rounds(L, 0, 'given', BACK.length); const book = h('div.hb-book'); const people = h('div.hb-friends'); const bank = h('div.mu-bank.hb-stock', { 'data-spot': 'bank' }); room.replaceChildren(book, people, bank, r.count, L.foot);
    const lay = (list) => { book.replaceChildren(h('b', 'Kdo co půjčil'), ...shuffle(list).map(([w, g]) => h('span', `${WHO[w]}: ${GOODS[g][0]}`))); people.replaceChildren(...list.map(([w], i) => friend(w, i))); return [...people.querySelectorAll('.hb-place')]; };
    const deal = () => {
      const list = BACK[r.k]; const spots = lay(list); const outline = () => spots.forEach((s, i) => { if (!s.children.length) s.append(h('span.hb-outline.emoji', list[i][1])); });
      const carry = carrier(L, { tap: () => sfx.pop(), drop(el, s) {
        if (s === bank) return; const i = +s.dataset.spot; if (el.dataset.g !== list[i][1]) { sfx.pop(); outline(); return void L.write('Do obrysu na polici to nesedí. Podívej se do zápisu, kdo to půjčil.', 'premysli'); }
        s.replaceChildren(h('div.hb-item.emoji.won', el.dataset.g)); el.remove(); clink(i); if (!bank.children.length) solved(L, say, r, deal, 'Na policích nic nechybí. Všechno je zpátky doma.', 'Další část ➜', 'Půjčená věc není moje, jen ji na chvíli mám.');
      } });
      bank.replaceChildren(...shuffle(list).map(([, g]) => carry.add(thing(g)))); const first = () => bank.firstChild; const owner = () => list.findIndex(([, g]) => g === first().dataset.g);
      L.tips(['Najdi v zápisu jméno věci. Kdo je napsaný před ním?', () => { outline(); return 'Na policích jsou teď vidět obrysy.'; }, () => ['Patří sem.', first(), spots[owner()]]]); say(r.k ? 'Komu patří tyhle věci? Zápis ti pomůže.' : 'Teď ty. Přečti si zápis a vrať každou věc tomu, kdo ji půjčil.', 'postoj');
    };
    if (st.met1 && !again) return deal();
    const spots = lay([['tonda', '🗺️']]); const mine = thing('🗺️'); bank.replaceChildren(mine);
    present([() => L.say('Tonda půjčuje mapu. Zapíšu si to, abych nezapomněla.', 'postoj'), () => L.say('Mapa teď pomáhá mně, ale pořád patří Tondovi.', 'premysli'), () => { spots[0].append(mine); clink(); return L.say('Když ji nepotřebuju, vrátím ji.', 'napad'); }, () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Vrátit stejnou hodnotu, i když jinými mincemi ----
  function same(again) {
    const r = rounds(L, 1, 'same', COINS.length); const lent = h('div.hb-have'); const line = track(1); const t = tray(L, (_l, sum) => line.set(0, sum)); let goal = 0; let done = null;
    const ok = btn('Vrátit', () => { if (L.locked) return; sfx.tap(); const s = t.sum(); if (s !== goal) return void L.write(s < goal ? 'V řadě je ještě prázdné místo. Něco chybí.' : 'Korálky přečnívají. To je víc, než kolik bylo půjčeno.', 'premysli'); done(); }, '.green'); room.replaceChildren(lent, line, t.el, t.bank, ok, r.count, L.foot);
    const lay = (who, list, values) => { goal = total(list); line.n = goal; line.set(0); t.set(values); lent.replaceChildren(h('div.hb-face', puppet(who, WHO[who]).el), h('span', `${WHO[who]} půjčuje`), ...list.map((v) => coin(v))); };
    const deal = () => {
      const [who, list, values] = COINS[r.k]; lay(who, list, values); done = () => solved(L, say, r, deal, `Vráceno je ${korun(goal)}, přesně tolik, kolik bylo půjčeno.`, 'Další část ➜', 'Mince můžou být jiné, ale musí jich být za stejně korun.');
      L.tips(['Kolik korun je to dohromady?', 'Zaplň celou řadu prázdných míst, ani víc, ani míň.', () => ['Zkus tuhle minci.', t.next(goal, values) || t.el.lastChild]]); say(r.k ? `${WHO[who]} taky půjčuje mince. Kolik vrátíš?` : 'Teď ty. Stejné mince nemáš, ale můžeš vrátit stejně korun jinak.', 'postoj');
    };
    if (st.met2 && !again) return deal();
    lay('sofie', [2], [1]); present([() => L.say('Sofie mi půjčuje dvě koruny.', 'postoj'), () => L.say('Dvoukorunu už nemám, ale mám koruny.', 'premysli'), () => { t.add(1); return wait(500); }, () => { t.add(1); return L.say('Jedna a jedna, to jsou zase dvě. Vracím stejně.', 'napad'); }, () => wait(300)], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Vést si sešit: zapsat, odškrtnout a najít, co ještě chybí ----
  function log() {
    const r = rounds(L, 2, 'logged', LOG.length); const book = h('div.hb-book.lines'); const picks = h('div.hb-picks'); room.replaceChildren(book, picks, r.count, L.foot);
    const deal = () => {
      const list = LOG[r.k]; const people = shuffle(list.map((q) => q[0])); const things = shuffle(list.map((q) => q[1])); const back = shuffle([0, 1, 2]); let step = 0; let who = null; let what = null; book.replaceChildren(h('b', 'Sešit půjček'));
      const rows = []; const faces = people.map((w) => h('button.hb-face', { 'data-who': w, 'aria-label': WHO[w], onclick: () => choose(w, null) }, puppet(w, WHO[w]).el, h('b', WHO[w]))); const items = things.map((g) => { const e = thing(g); e.addEventListener('click', () => choose(null, g)); return e; });
      picks.replaceChildren(h('div.hb-friends', ...faces), h('div.hb-items.small', ...items)); const mark = () => { faces.forEach((f) => f.classList.toggle('on', f.dataset.who === who)); items.forEach((f) => f.classList.toggle('on', f.dataset.g === what)); };
      const ask = () => { const [w, g] = list[step]; say(`${WHO[w]} si půjčuje ${GOODS[g][1]}. Zapiš, kdo a co.`, 'postoj'); };
      function choose(w, g) {
        if (L.locked || step > 2) return; sfx.pop(); if (w) who = w; if (g) what = g; mark(); if (!who || !what) return; const [ow, og] = list[step];
        if (who !== ow || what !== og) { L.write(who !== ow ? 'Kdo si to půjčuje? Přečti si větu ještě jednou.' : 'Co si půjčuje? Přečti si větu ještě jednou.', 'premysli'); if (who !== ow) who = null; else what = null; return mark(); }
        const n = step; const el = row(WHO[ow], GOODS[og][0], () => tick(n)); rows.push(el); book.append(el); clink(step); who = what = null; mark(); step++; if (step < 3) return ask(); picks.replaceChildren(); returned();
      }
      const returned = () => { const [w, g] = list[back[step - 3]]; say(step === 5 ? 'Co se ještě nevrátilo? Ukaž ten řádek.' : r.k ? `${WHO[w]} vrací půjčku. Který řádek odškrtneš?` : `${big(GOODS[g][0])} je zpátky. Který řádek odškrtneš?`, 'postoj'); };
      function tick(n) {
        if (L.locked || step < 3) return; if (rows[n].classList.contains('on')) { sfx.pop(); return void L.write('Tenhle řádek už je odškrtnutý.', 'postoj'); }
        if (n !== back[step - 3]) { sfx.pop(); return void L.write('To je jiná půjčka. Přečti si jméno i věc na řádku.', 'premysli'); }
        if (step === 5) { rows[n].classList.add('won'); return void solved(L, say, r, deal, `Ano, ještě chybí ${GOODS[list[n][1]][0]}. Bez zápisu by se na to zapomnělo.`, 'Mám hotovo', 'Kdo půjčuje i kdo vrací, má v sešitě jasno.'); }
        rows[n].classList.add('on'); clink(n); step++; returned();
      }
      L.tips([() => (step < 3 ? 'Najdi dole nejdřív, kdo to je.' : step < 5 ? 'Hledej řádek se stejným slovem, jaké říkám.' : 'Vrácené řádky mají fajfku.'), () => (step < 3 ? 'Potom vyber věc, o které se mluví.' : 'Přečti si řádky jeden po druhém.'), () => (step < 3 ? ['Je to tohle.', faces.find((f) => f.dataset.who === list[step][0]), items.find((f) => f.dataset.g === list[step][1])] : ['Je to tenhle řádek.', rows[back[step - 3]]])]); ask();
    }; deal();
  }
  return [give, same, log];
});
