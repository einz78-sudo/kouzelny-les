// Lekce Odkud jsou peníze: jak věc vzniká, kdo ji vyrobí a z čeho se skládá její cena.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { puppet } from '../puppet.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, slots } from '../musickit.js';
import { lesson, clink } from '../harbour.js';
import { korun, total, VALUES } from '../coins.js';
import { tray, auto, solved, mixed, kc, beadsOf } from '../harbour-kit.js';

const WAY = [[['🌾', 'obilí na poli'], ['🥣', 'těsto z mouky'], ['🔥', 'horká pec'], ['🍞', 'chleba']], [['🌸', 'květ'], ['🐝', 'včela'], ['🍯', 'med']], [['🌲', 'strom v lese'], ['🪚', 'pila'], ['🛏️', 'postel']]];
const JOBS = [[['tonda', 'pekař', '🍞'], ['misa', 'včelař', '🍯'], ['kuba', 'zahradník', '🥕'], ['cipik', 'rybář', '🐟']], [['olinka', 'švadlena', '👗'], ['pepik', 'truhlář', '🛏️'], ['sofie', 'spisovatelka', '📕'], ['jenik', 'řidič', '🚌']]];
const COST = [['🍞', [['mouka', 3], ['mléko', 2], ['práce', 2]]], ['🍰', [['vajíčka', 4], ['jahody', 2], ['práce', 5]]], ['🧸', [['látka', 6], ['vata', 3], ['práce', 7]]]];

export const workLesson = () => partsLesson(lesson({
  id: 'odkud', names: ['Než je to na pultu', 'Kdo co dělá', 'Z čeho je cena'], state: { ways: 0, jobs: 0, costs: 0 },
  learned: 'Lekce je hotová. Na molu stojí pec a můžeš v ní péct.', again: 'Peníze dostávají lidé za svou práci.',
}), (L) => {
  const { st, room, present } = L; const say = sparing(L); const step = ([g, t]) => h('button.hb-step', { 'data-g': g }, h('span.emoji', g), h('b', t));

  function way(again) {
    const r = rounds(L, 0, 'ways', WAY.length); const row = h('div.hb-way4'); const bank = h('div.mu-bank.hb-stock', { 'data-spot': 'bank' }); room.replaceChildren(row, bank, r.count, L.foot); let b; let own = [];
    const settled = (on) => { L.hideNext(); if (!b.full()) return; const w = WAY[r.k]; if (!w.every(([g], i) => on[i].dataset.g === g)) return void L.write('Projdi cestu od začátku. Co muselo být dřív?', 'premysli'); solved(L, say, r, deal, ['Od pole až na pult. To dalo práci!', 'Bez květů by nebyl med.', 'Postel byla kdysi strom.'][r.k], 'Další část ➜', 'Než se věc dostane do obchodu, někdo na ní dlouho pracuje.'); };
    const deal = () => { const w = WAY[r.k]; const spots = w.map((_, i) => h('div.hb-place', { 'data-spot': i })); row.replaceChildren(...spots); own = mixed(w, shuffle).map(step); bank.replaceChildren(...own); b = slots(L, { spots, bank, settled, tap: () => sfx.pop() }); own.forEach(b.add); L.tips(['Čím to všechno začíná? Co roste venku?', 'Nakonec je hotová věc z obchodu.', () => { const i = w.findIndex(([g], k) => spots[k].firstChild?.dataset.g !== g); return ['Tohle patří sem.', own.find((e) => e.dataset.g === w[i]?.[0]), spots[i]]; }]); say(['Teď ty. Jak vzniká chleba? Seřaď obrázky.', 'A jak vzniká med?', 'Odkud je postel?'][r.k], 'postoj'); };
    if (st.met1 && !again) return deal();
    const w = [['🐄', 'kráva'], ['🥛', 'mléko'], ['🧀', 'sýr']]; const spots = w.map(() => h('div.hb-place')); row.replaceChildren(...spots); bank.replaceChildren(); present([() => L.say('Odkud je sýr? Napřed je kráva.', 'premysli'), () => { spots[0].append(step(w[0])); sfx.pop(); return L.say('Dává mléko.', 'postoj'); }, () => { spots[1].append(step(w[1])); sfx.pop(); return L.say('A sýrař z něj udělá sýr.', 'postoj'); }, () => { spots[2].append(step(w[2])); sfx.ok(); return wait(700); }], () => { st.met1 = 1; save(); deal(); });
  }

  function jobs() {
    const r = rounds(L, 1, 'jobs', JOBS.length); const row = h('div.hb-jobs'); const bank = h('div.mu-bank.hb-stock', { 'data-spot': 'bank' }); room.replaceChildren(row, bank, r.count, L.foot); let b; let own = [];
    const settled = async (on) => { L.hideNext(); if (!b.full()) return; if (!JOBS[r.k].every((j, i) => on[i].dataset.g === j[2])) return void L.write('Přečti si, kdo je kdo. Co ten člověk celý den dělá?', 'premysli'); [0, 1, 2, 3].forEach((i) => setTimeout(() => clink(i), i * 180)); row.classList.add('paid'); solved(L, say, r, deal, 'Každý dostal za svou práci peníze.', 'Další část ➜', 'Peníze lidé dostávají za to, co udělají pro druhé.'); };
    const deal = () => { const list = JOBS[r.k]; row.classList.remove('paid'); const spots = list.map((_, i) => h('div.hb-place', { 'data-spot': i })); row.replaceChildren(...list.map(([who, name], i) => h('div.hb-job', puppet(who).el, h('b', name), spots[i]))); own = mixed(list.map((j) => j[2]), shuffle).map((g) => h('button.hb-item.emoji', { 'data-g': g }, g)); bank.replaceChildren(...own); b = slots(L, { spots, bank, settled, tap: () => sfx.pop() }); own.forEach(b.add); L.tips(['Přečti si jméno práce.', 'Začni tím, co víš jistě.', () => { const i = list.findIndex((j, k) => spots[k].firstChild?.dataset.g !== j[2]); return ['Tohle patří k sobě.', own.find((e) => e.dataset.g === list[i]?.[2]), spots[i]]; }]); say(r.k ? 'A co dělají tihle?' : 'Kdo se stará o co? Dej ke každému, co k jeho práci patří.', 'postoj'); }; deal();
  }

  function cost(again) {
    const r = rounds(L, 2, 'costs', COST.length); const bill = h('div.hb-cost'); let need = 0; const t = tray(L, auto(L, (_l, sum) => { if (sum < need) return; if (sum > need) return void L.write('To je víc než všechny řádky dohromady. Něco uber.', 'premysli'); solved(L, say, r, deal, `Cena je ${korun(sum)}. Je v ní materiál i práce.`, 'Mám hotovo', 'V ceně nejsou jen věci, ale i práce toho, kdo je vyrobil.'); })); room.replaceChildren(bill, h('div.hb-kasa', t.el, t.bank), r.count, L.foot);
    const lay = ([g, list]) => { need = total(list.map((q) => q[1])); bill.replaceChildren(h('div.hb-item.emoji', g), h('div.hb-rows', ...list.map(([n, p]) => h('div', h('span', n), h('b', kc(p)), h('div.hb-beads', ...beadsOf(p)))))); t.set(VALUES); };
    const deal = () => { lay(COST[r.k]); L.tips(['Sečti všechny řádky.', () => `Dohromady je to ${korun(need)}.`, () => [t.sum() < need ? 'Přidej tuhle minci.' : 'Uber minci z misky.', t.next(need, VALUES)]]); say(['Teď ty. Kolik bude stát chleba? Dej do misky celou cenu.', 'Kolik bude stát dort?', 'A medvídek?'][r.k], 'postoj'); };
    if (st.met3 && !again) return deal();
    lay(['🥣', [['zelenina', 1], ['práce', 2]]]); present([() => L.say('Uvařila jsem polévku. Zelenina stála korunu.', 'postoj'), () => { t.add(1); return wait(500); }, () => L.say('A za práci si řeknu dvě koruny.', 'postoj'), () => { t.add(2); return wait(500); }, () => L.say('Polévka bude za tři koruny.', 'napad'), () => wait(300)], () => { st.met3 = 1; save(); deal(); });
  }
  return [way, jobs, cost];
});
