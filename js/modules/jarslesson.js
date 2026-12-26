// Lekce Tři sklenice: utratit, ušetřit, darovat. V šetření a v dělení mincí se nic neopravuje, rozhoduje Bibi.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, carrier } from '../musickit.js';
import { lesson, clink } from '../harbour.js';
import { GOODS } from '../data/harbour.js';
import { coin, korun, total } from '../coins.js';
import { solved, btn, track, kc } from '../harbour-kit.js';

export const JARS = [['utratit', 'Utratit', '#f0958a'], ['usetrit', 'Ušetřit', '#a8d6a0'], ['darovat', 'Darovat', '#f2c84e']];
export const jar = (i) => { const [id, name, c] = JARS[i]; return h('div.hb-jar', { 'data-spot': i, 'data-jar': id, style: `--c:${c}` }, h('b', name), h('div.hb-in')); };
const CARDS = [['🍦', 'Dáš si zmrzlinu hned.', 0], ['🚲', 'Přeješ si kolo. To stojí hodně peněz.', 1], ['🌷', 'Koupíš kytku babičce.', 2], ['🥁', 'Na bubínek ti ještě peníze chybí.', 1], ['🎁', 'Kamarád má narozeniny.', 2], ['🍪', 'Koupíš si sušenku k svačině.', 0]];
const GOALS = [['⚽', 8, [2, 1]], ['🧸', 15, [2, 2, 1]]];

export const jarsLesson = () => partsLesson(lesson({
  id: 'sklenice', names: ['Tři sklenice', 'Počkat a našetřit', 'Rozděl si mince'], state: { sorted: 0, saved: 0, split: 0 },
  learned: 'Lekce je hotová. Tři sklenice teď stojí i na molu.', again: 'Kdo počká a šetří, může si koupit i větší věc.',
}), (L) => {
  const { st, room, present } = L; const say = sparing(L);

  function sort(again) {
    const r = rounds(L, 0, 'sorted', CARDS.length); const jars = [0, 1, 2].map(jar); const bank = h('div.mu-bank.hb-stock', { 'data-spot': 'bank' }); room.replaceChildren(h('div.hb-jars', ...jars), bank, r.count, L.foot);
    const make = ([g, t]) => h('button.hb-wish', h('span.emoji', g), h('b', t));
    const deal = () => { const card = CARDS[r.k]; const el = make(card); bank.replaceChildren(el); const carry = carrier(L, { tap: () => sfx.pop(), drop(e, s) { if (s === bank) return; if (+s.dataset.spot !== card[2]) { sfx.pop(); return void L.write(['Je to něco, co si kupuješ hned?', 'Musíš na to ještě počkat?', 'Je to pro tebe, nebo pro někoho jiného?'][card[2]], 'premysli'); } clink(); s.lastChild.append(h('span.emoji', card[0])); e.remove(); solved(L, say, r, deal, ['To je na utracení.', 'Na to se šetří.', 'To je dárek pro druhého.'][card[2]], 'Další část ➜', 'Každá sklenice je na něco jiného.'); } }); carry.add(el);
      L.tips(['Přečti si kartičku. Je to hned, za dlouho, nebo pro někoho?', ['Kupuje se to hned.', 'Bude potřeba počkat.', 'Potěší to někoho jiného.'][card[2]], () => ['Patří sem.', el, jars[card[2]]]]); say(r.k ? 'Kam patří tohle?' : 'Teď ty. Přečti kartičku a dej ji do správné sklenice.', 'postoj'); };
    if (st.met1 && !again) return deal();
    const show = [['🍬', 'Bonbón hned teď.', 0], ['⛺', 'Stan na léto.', 1], ['🐶', 'Granule pro pejsky v útulku.', 2]]; const put = (k) => () => { jars[k].lastChild.append(h('span.emoji', show[k][0])); clink(); return wait(500); }; const see = (k) => () => { bank.replaceChildren(make(show[k])); return wait(300); };
    present([() => L.say('Mám tři sklenice na mince.', 'postoj'), see(0), () => L.say('Z první utrácím hned.', 'postoj'), put(0), see(1), () => L.say('Do druhé šetřím na něco většího.', 'postoj'), put(1), see(2), () => L.say('Třetí je pro druhé.', 'postoj'), put(2)], () => { st.met1 = 1; save(); jars.forEach((j) => j.lastChild.replaceChildren()); deal(); });
  }

  function saving() {
    const r = rounds(L, 1, 'saved', GOALS.length); const goal = h('div.hb-aimed'); const line = track(10); const jars = [0, 1].map(jar); const bank = h('div.mu-bank.hb-stock', { 'data-spot': 'bank' }); const day = h('b.hb-cash'); const next = btn('Další den ➜', () => { if (!L.locked) sunrise(); }); room.replaceChildren(h('div.hb-budget', goal, line), h('div.hb-jars', ...jars), bank, h('div.hb-line', day, next), r.count, L.foot);
    let n = 0; let got = 0; let kept = 0; const inside = (j) => total([...j.lastChild.querySelectorAll('.hb-coin')].map((c) => +c.dataset.v)); let carry; const sweet = h('span.hb-sweets');
    const draw = () => { line.set(got, inside(jars[1])); next.disabled = !!bank.children.length; const have = got + inside(jars[1]) >= GOALS[r.k][1]; next.replaceChildren(have ? 'Koupit ➜' : 'Další den ➜'); };
    const coins = () => { bank.replaceChildren(...GOALS[r.k][2].map((v) => carry.add(coin(v)))); day.textContent = `${n}. den`; draw(); };
    function sunrise() {
      if (bank.children.length) return; const spent = inside(jars[0]); got += inside(jars[1]); kept = Math.max(kept, n); jars.forEach((j) => j.lastChild.querySelectorAll('.hb-coin').forEach((c) => c.remove())); if (spent) { sweet.append(...h('span.emoji', '🍬').childNodes); jars[0].lastChild.append(sweet); } clink(2);
      const [g, price] = GOALS[r.k]; if (got >= price) { line.set(Math.min(got, price)); return void solved(L, say, r, deal, `${GOODS[g][0].replace(/^./, (c) => c.toUpperCase())} je tvůj! Trvalo to ${n === 1 ? 'jeden den' : n < 5 ? `${['', '', 'dva', 'tři', 'čtyři'][n]} dny` : `${n} dní`}.`, 'Další část ➜', 'Na větší věc jde počkat a našetřit.'); }
      n++; coins(); L.write(spent ? 'Za utracené mince máš bonbón. Kolik dáš stranou dnes?' : 'Ušetřených korálků přibylo. Je tu nový den a nové mince.', 'postoj');
    }
    const deal = () => { const [g, price] = GOALS[r.k]; n = 1; got = 0; sweet.replaceChildren(); jars.forEach((j) => j.lastChild.replaceChildren()); goal.replaceChildren(h('span.emoji', g), h('b', kc(price))); line.n = price; carry = carrier(L, { tap: () => clink(), drop(e, s) { (s === bank ? bank : s.lastChild).append(e); clink(); draw(); } }); coins(); L.tips(['Každý den dostaneš mince. Kolik utratíš a kolik ušetříš?', 'Do řady se počítají jen mince ze sklenice Ušetřit.', () => (bank.firstChild ? ['Dej minci do některé sklenice.', bank.firstChild, ...jars] : ['Teď pokračuj dalším dnem.', next])]); say(r.k ? 'Medvídek stojí víc. Jak dlouho to potrvá teď?' : 'Chceš míč za osm korun. Každý den dostaneš tři koruny. Rozděl je do sklenic.', 'postoj'); }; deal();
  }

  function split() {
    const SETS = [[5, 2, 1, 1, 1], [10, 5, 2, 2, 1]]; const r = rounds(L, 2, 'split', SETS.length); const jars = [0, 1, 2].map(jar); const bank = h('div.mu-bank.hb-stock', { 'data-spot': 'bank' }); const ok = btn('Takhle to chci', () => { if (L.locked || bank.children.length) return; sfx.tap(); const s = jars.map((j) => total([...j.lastChild.children].map((c) => +c.dataset.v))); const most = s.indexOf(Math.max(...s)); solved(L, say, r, deal, ['Nejvíc máš na utracení. Už víš, co si koupíš?', 'Nejvíc chceš ušetřit. Na co to bude?', 'Nejvíc chceš darovat. Koho potěšíš?'][most], 'Mám hotovo', 'Každý si peníze rozdělí jinak.'); }); room.replaceChildren(h('div.hb-jars', ...jars), bank, ok, r.count, L.foot);
    const deal = () => { jars.forEach((j) => j.lastChild.replaceChildren()); const carry = carrier(L, { tap: () => clink(), drop(e, s) { (s === bank ? bank : s.lastChild).append(e); clink(); ok.disabled = !!bank.children.length; } }); bank.replaceChildren(...SETS[r.k].map((v) => carry.add(coin(v)))); ok.disabled = true; L.tips(['Na co bys peníze chtěla?', 'Můžeš dát něco do každé sklenice, ale nemusíš.', () => ['Vezmi minci a dej ji, kam chceš.', bank.firstChild]]); say(r.k ? 'Teď máš dvacet korun.' : `Máš ${korun(10)}. Rozděl si je, jak chceš ty.`, 'postoj'); }; deal();
  }
  return [sort, saving, split];
});
