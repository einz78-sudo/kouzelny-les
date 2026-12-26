// Lekce Potřebuju, nebo chci: co v které chvíli pomůže, balení lodi a vlastní třídění.
// Druhá a třetí část nemají správnou odpověď. Claudie jen řekne, co se na výletě stalo, a zeptá se.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, carrier } from '../musickit.js';
import { lesson } from '../harbour.js';
import { solved, btn } from '../harbour-kit.js';

const WHEN = [
  ['Na moři fouká studený vítr. Co potřebuješ?', ['🎈', '🧢', '📕'], '🧢', 'Zahřeje tě to?', 'Čepice zahřeje uši.'], ['Začalo pršet. Co teď?', ['☂️', '🧸', '🍬'], '☂️', 'Schová tě to před deštěm?', 'Pod deštníkem zůstaneš v suchu.'],
  ['Máš velký hlad.', ['⚽', '🥁', '🍞'], '🍞', 'Dá se to jíst?', 'Chleba zasytí.'], ['Nevíme, kudy plout.', ['🪀', '🗺️', '🎁'], '🗺️', 'Ukáže nám to cestu?', 'Na mapě cestu najdeme.'],
];
const TRIPS = [
  { ask: 'Poplujeme na ostrov a vrátíme se až zítra. Do lodi se vejde pět věcí. Co vezmeme?', n: 5, list: ['🍞', '💧', '🧢', '☂️', '🧸', '🎈', '⚽', '📕'], need: [['🍞', 'přišel hlad'], ['💧', 'přišla žízeň'], ['🧢', 'večer foukal studený vítr'], ['☂️', 'ráno pršelo']] },
  { ask: 'Teď poplujeme tam, kde leží sníh. Vejdou se jen čtyři věci.', n: 4, list: ['🧢', '👢', '🥣', '🍫', '🥁', '🧸', '🪀', '📕'], need: [['🧢', 'mrzly uši'], ['👢', 'studil sníh do nohou'], ['🥣', 'přišel hlad']] },
];
const MINE = ['🛏️', '🍬', '👢', '🧸', '💧', '🎈'];

export const needLesson = () => partsLesson(lesson({
  id: 'potrebuju', names: ['Co pomůže', 'Balíme loď', 'Jak to máš ty'], state: { helped: 0, trips: 0 },
  learned: 'Lekce je hotová. Do bedny u stánku přibylo nové zboží.', again: 'Nejdřív to, co je potřeba, potom to, co udělá radost.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L); const thing = (g, on) => h('button.hb-item.emoji', { 'data-g': g, onclick: on ? (e) => on(e.currentTarget, g) : null }, g);

  function help(again) {
    const r = rounds(L, 0, 'helped', WHEN.length); const row = h('div.hb-items'); room.replaceChildren(row, r.count, L.foot);
    const deal = () => { const [ask, list, ok, no, yes] = WHEN[r.k]; row.replaceChildren(...list.map((g) => thing(g, (el) => { if (L.locked) return; sfx.tap(); if (g !== ok) return void L.write(`To udělá radost. ${no}`, 'premysli'); el.classList.add('won'); solved(L, say, r, deal, yes, 'Další část ➜', 'Některé věci potřebujeme, jiné nám dělají radost. Obojí je v pořádku.'); }))); L.tips([no, 'Představ si, že jsi tam. Která věc ti pomůže?', () => ['Zkus tohle.', row.querySelector(`[data-g="${ok}"]`)]]); say(ask, 'premysli'); };
    if (st.met1 && !again) return deal();
    row.replaceChildren(thing('💧'), thing('🌷')); present([() => L.say('Mám žízeň. Co potřebuju?', 'premysli'), () => L.say('Kytka je krásná, ale napít se z ní nedá.', 'postoj'), () => { row.firstChild.classList.add('won'); sfx.ok(); return L.say('Potřebuju vodu.', 'napad'); }, () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  function pack() {
    const r = rounds(L, 1, 'trips', TRIPS.length); const boat = h('div.hb-boat'); const bank = h('div.hb-items.small'); const go = h('div.hb-line'); room.replaceChildren(boat, bank, go, r.count, L.foot); let on = [];
    const deal = () => {
      const t = TRIPS[r.k]; on = []; const sail = btn('Vyplout ➜', () => { if (!L.locked) trip(); }); go.replaceChildren(sail);
      const draw = () => { boat.replaceChildren(...Array.from({ length: t.n }, (_, i) => h('div.hb-seat', on[i] ? thing(on[i], (_e, g) => { if (L.locked) return; sfx.pop(); on = on.filter((q) => q !== g); draw(); }) : null))); bank.replaceChildren(...t.list.filter((g) => !on.includes(g)).map((g) => thing(g, () => { if (L.locked) return; if (on.length >= t.n) { sfx.pop(); return void L.write('Loď je plná. Když něco vyndáš, uvolní se místo.', 'postoj'); } sfx.pop(); on.push(g); draw(); }))); sail.disabled = on.length < t.n; };
      async function trip() {
        const run = ++L.run; L.locked = true; boat.classList.add('sail'); sfx.ok(); await wait(1400); if (!L.alive(run)) return; boat.classList.remove('sail'); const miss = t.need.filter(([g]) => !on.includes(g));
        if (!miss.length) return solved(L, say, r, deal, 'Všechno potřebné bylo v lodi, a ještě zbylo místo na radost.', 'Další část ➜', 'Příště můžeš zabalit úplně jinak.');
        await L.say(`Na výletě ${miss.map((q) => q[1]).join(', ').replace(/, ([^,]*)$/, ' a $1')}. S tím, co máme v lodi, si nepomůžeme. Chceš něco vyměnit?`, 'premysli'); if (!L.alive(run)) return; L.locked = false;
        go.replaceChildren(btn('Přebalit', () => { sfx.tap(); go.replaceChildren(sail); L.write('Ťukni na věc v lodi a vyndej ji.', 'postoj'); }), btn('Nechat to tak', () => { if (!L.locked) solved(L, say, r, deal, 'Dobře, je to tvoje loď.', 'Další část ➜', 'Příště můžeš zabalit úplně jinak.'); }));
      }
      draw(); L.tips(['Co budeš celý den potřebovat? Co jíst a co pít?', 'Mysli i na počasí.', () => { const m = t.need.find(([g]) => !on.includes(g)); return m ? ['Tohle by se mohlo hodit.', bank.querySelector(`[data-g="${m[0]}"]`)] : 'To potřebné už máš. Zbytek je jen na tobě.'; }]); say(t.ask, 'postoj');
    }; deal();
  }

  function mine() {
    const bank = h('div.hb-items.small', { 'data-spot': 'bank' }); const [a, b] = ['Potřebuju', 'Chci'].map((t, i) => h('div.hb-basket', { 'data-spot': i }, h('b', t), h('div.hb-items.small'))); room.replaceChildren(h('div.hb-baskets', a, b), bank, L.foot);
    const items = shuffle(MINE).map((g) => thing(g)); bank.append(...items); let asked = false;
    const carry = carrier(L, { tap: () => sfx.pop(), drop(el, s) { (s === bank ? bank : s.lastChild).append(el); sfx.pop(); if (bank.children.length) return L.hideNext();
      offer('Mám hotovo', () => { L.passed(3); L.finish(); }); if (asked) return; asked = true; const bear = a.querySelector('[data-g="🧸"]'); say(bear ? 'Medvídka potřebuješ? Možná se ti s ním líp usíná.' : 'Medvídka jenom chceš? Někdo bez něj neusne.', 'premysli'); } });
    items.forEach(carry.add); L.tips(['Zkus si říct: bez téhle věci to nejde.', 'Když to bez ní jde, asi ji jen chceš.', 'Je to na tobě, tady není nic špatně.']); say('Jak to máš ty? Dej každou věc tam, kam podle tebe patří.', 'postoj');
  }
  return [help, pack, mine];
});
