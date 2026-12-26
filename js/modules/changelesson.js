// Lekce Rozměňování: Bibi skládá na váhu stejnou hodnotu z menších mincí, hledá různé způsoby a nakonec co nejméně mincí.
// Kontrola je váha: vyrovná se, jen když je na obou stranách stejně korun.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { lesson, clink, fewest } from '../harbour.js';
import { coin, bar, korun, total } from '../coins.js';

const TRADE = [{ goal: 5, bank: [1, 2] }, { goal: 10, bank: [1, 2, 5] }, { goal: 10, bank: [1, 2] }];
const WAYS = [{ goal: 5, bank: [1, 2], n: 3 }, { goal: 10, bank: [1, 2, 5], n: 4 }];
const FEW = [[7, '🍯'], [12, '⚽'], [9, '🧀'], [16, '🧸']];
const sorted = (l) => [...l].sort((a, b) => b - a);

export const changeLesson = () => partsLesson(lesson({
  id: 'rozmena', names: ['Vyměň minci', 'Různé způsoby', 'Co nejméně mincí'], state: { traded: 0, ways: 0, few: 0, found: [] },
  learned: 'Lekce je hotová. U stánku máš misku, ve které mince rozměníš.', again: 'Stejnou hodnotu jde složit mnoha způsoby.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // Váha: vlevo mince nebo cenovka, vpravo misky na mince. changed(mince, součet) po každé změně.
  function scale(changed) {
    const left = h('div.hb-pan'); const right = h('div.hb-pan'); const beam = h('div.hb-beam', left, right); const bank = h('div.hb-purse'); const el = h('div.hb-scale', beam, h('i.hb-post')); let list = []; let goal = 0;
    const tilt = () => { const d = Math.max(-1, Math.min(1, (total(list) - goal) / 5)); beam.style.setProperty('--t', d); el.classList.toggle('even', total(list) === goal); };
    const draw = () => { right.replaceChildren(...list.map((v, i) => coin(v, () => { if (L.locked) return; sfx.pop(); list.splice(i, 1); draw(); changed(list, total(list)); }))); tilt(); };
    const add = (v) => { if (total(list) + v > goal + 10) { sfx.pop(); return void L.write('Miska je plná. Ťukni na minci v misce a vrátí se.', 'postoj'); } list.push(v); clink(list.length % 4); draw(); changed(list, total(list)); };
    return { el, bank, right, get list() { return list; }, add, set(g, values, what) { goal = g; list = []; left.replaceChildren(what); bank.replaceChildren(...values.map((v) => coin(v, () => { if (!L.locked) add(v); }))); draw(); }, clear() { list = []; draw(); } };
  }
  const tag = (n, good) => h('div.hb-tag', h('span.emoji', good), h('b', `${n} Kč`));
  const auto = (go) => { let timer = 0; return (list, sum) => { clearTimeout(timer); L.hideNext(); const run = L.run; timer = setTimeout(() => { if (L.alive(run) && !L.locked) go(list, sum); }, 650); }; }; // počká, jestli Bibi ještě nepřidává

  // ---- 1. Jedna velká mince za menší ----
  function trade(again) {
    const r = rounds(L, 0, 'traded', TRADE.length); let now = TRADE[0]; const s = scale(auto(async (list, sum) => {
      if (sum !== now.goal) { if (sum > now.goal) L.write('Teď je pravá strana těžší. Něco uber.', 'premysli'); return; }
      const run = ++L.run; L.locked = true; s.el.classList.add('won'); sfx.ok(); const more = r.won(); await say(['Pět korun je pět korun, i v malých mincích.', 'Váha je rovně. Vyměněno!', 'I bez pětikoruny to šlo.'][r.k - (more ? 1 : 0)] || 'Váha je rovně.', 'napad'); if (!L.alive(run)) return; s.el.classList.remove('won');
      if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Mincí je víc, ale hodnota zůstala stejná.', 'postoj');
    })); room.replaceChildren(s.el, s.bank, r.count, L.foot);
    const deal = () => { now = TRADE[r.k]; s.set(now.goal, now.bank, coin(now.goal)); L.tips(['Váha se srovná, až bude vpravo stejně korun jako vlevo.', () => `Vlevo je ${korun(now.goal)}. Kolik je vpravo?`, () => { const d = now.goal - total(s.list); const v = [...now.bank].reverse().find((q) => q <= d); return d > 0 ? ['Přidej tuhle minci.', s.bank.querySelector(`[data-v="${v}"]`)] : ['Uber jednu minci z misky.', s.right.lastChild]; }]); say(['Teď ty. Vyměň pětikorunu za menší mince.', 'A co desetikoruna?', 'Zkus to ještě jednou, tentokrát bez pětikoruny.'][r.k], 'postoj'); };
    if (st.met1 && !again) return deal();
    s.set(2, [1], coin(2)); present([() => L.say('Potřebuju drobné. Vyměním dvoukorunu.', 'postoj'), () => { s.add(1); return wait(900); }, () => L.say('Jedna koruna je málo. Váha je nakřivo.', 'premysli'), () => { s.add(1); return wait(900); }, () => L.say('Dvě koruny. Váha je rovně!', 'napad'), () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Stejná hodnota, různé mince ----
  function ways(again) {
    const r = rounds(L, 1, 'ways', WAYS.length); const shelf = h('div.hb-ways'); let now = WAYS[0]; const fresh = () => { st.found = st.found.filter((w) => total(w) === now.goal); };
    const draw = (list = st.found, n = now.n) => shelf.replaceChildren(...Array.from({ length: n }, (_, i) => h(`div.hb-way${list[i] ? '.full' : ''}`, ...(list[i] || []).map((v) => { const c = coin(v); c.tabIndex = -1; return c; }))));
    const s = scale(auto(async (list, sum) => {
      if (sum !== now.goal) return; const way = sorted(list); if (st.found.some((w) => w.join() === way.join())) { sfx.pop(); return void L.write('Tenhle způsob už na polici máš. Vyměň některou minci za jiné.', 'premysli'); }
      const run = ++L.run; L.locked = true; st.found.push(way); save(); sfx.ok(); draw(); s.el.classList.add('won'); await wait(800); if (!L.alive(run)) return; s.el.classList.remove('won');
      if (st.found.length < now.n) { s.clear(); L.locked = false; return void L.write('Našla jsi nový způsob. Zkus to ještě jinak.', 'napad'); }
      const more = r.won(); st.found = []; save(); await say(more ? 'Pět korun umíš složit třemi způsoby.' : 'Čtyři způsoby a jde to ještě i jinak!', 'napad'); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Je jedno, které mince dáš. Důležité je, kolik je to dohromady.', 'postoj');
    })); room.replaceChildren(shelf, s.el, s.bank, r.count, L.foot);
    const missing = () => { const all = []; const go = (rest, top, list) => { if (!rest) return void all.push(list); for (const v of [...now.bank].reverse()) if (v <= top && v <= rest) go(rest - v, v, [...list, v]); }; go(now.goal, 10, []); return all.find((w) => !st.found.some((q) => q.join() === w.join())) || []; };
    const deal = () => { now = WAYS[r.k]; fresh(); s.set(now.goal, now.bank, coin(now.goal)); draw(); L.tips(['Zkus jinou minci než minule.', () => (missing().includes(5) ? 'Zkus použít pětikorunu.' : 'Vezmi dvoukorunu a vyměň ji za dvě koruny.'), () => [`Zkus třeba tohle: ${missing().join(' + ')}.`]]); say(r.k ? 'A deset korun? Najdi čtyři způsoby.' : 'Teď ty. Slož pět korun třemi různými způsoby.', 'postoj'); };
    if (st.met2 && !again) return deal();
    s.set(4, [1, 2], bar(4)); draw([], 2); present([() => L.say('Chci složit čtyři koruny. Zkusím dvě dvoukoruny.', 'postoj'), () => { s.add(2); return wait(500); }, () => { s.add(2); return wait(700); }, () => { draw([[2, 2]], 2); s.clear(); return L.say('A jde to i jinak.', 'premysli'); }, () => { s.add(2); return wait(400); }, () => { s.add(1); return wait(400); }, () => { s.add(1); return wait(700); }, () => { draw([[2, 2], [2, 1, 1]], 2); return L.say('Pokaždé jsou to čtyři koruny.', 'napad'); }, () => wait(400)], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Zaplatit co nejmenším počtem mincí ----
  function few(again) {
    const r = rounds(L, 2, 'few', FEW.length); let goal = 0; const s = scale(auto(async (list, sum) => {
      if (sum !== goal) return; const best = fewest(goal); if (list.length > best.length) return void L.write('Sedí to. Zvládneš to i s méně mincemi?', 'premysli');
      const run = ++L.run; L.locked = true; s.el.classList.add('won'); sfx.ok(); const more = r.won(); await say(`Stačily ${{ 2: 'dvě', 3: 'tři' }[best.length]} mince.`, 'napad'); if (!L.alive(run)) return; s.el.classList.remove('won'); await wait(250); if (!L.alive(run)) return;
      if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Začneš největší mincí, která se vejde, a máš v ruce co nejméně mincí.', 'postoj');
    })); room.replaceChildren(s.el, s.bank, r.count, L.foot);
    const deal = () => { const [n, good] = FEW[r.k]; goal = n; s.set(n, [1, 2, 5, 10], tag(n, good)); L.tips(['Kterou největší minci můžeš použít?', () => `Zkus začít mincí ${fewest(goal)[0]}.`, () => [`Potřebuješ ${fewest(goal).join(' a ')}.`, ...[...new Set(fewest(goal))].map((v) => s.bank.querySelector(`[data-v="${v}"]`))]]); say(['Teď ty. Zaplať med co nejmenším počtem mincí.', 'Kolik mincí stačí na míč?', 'A na sýr?', 'Poslední je medvídek.'][r.k], 'postoj'); };
    if (st.met3 && !again) return deal();
    s.set(6, [1, 2, 5, 10], tag(6, '🐟')); present([() => L.say('Ryba stojí šest korun. Nechci nosit moc mincí.', 'postoj'), () => L.say('Desetikoruna je moc. Pětikoruna se vejde.', 'premysli'), () => { s.add(5); return wait(700); }, () => L.say('A chybí jedna.', 'premysli'), () => { s.add(1); return wait(800); }, () => L.say('Stačily dvě mince.', 'napad'), () => wait(300)], () => { st.met3 = 1; save(); deal(); });
  }
  return [trade, ways, few];
});
