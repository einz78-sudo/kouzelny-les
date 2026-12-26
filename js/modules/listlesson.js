// Lekce Nákup podle seznamu: přečíst lístek, zaplatit za celý nákup a vybrat si, když na všechno peníze nestačí.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { lesson } from '../harbour.js';
import { GOODS } from '../data/harbour.js';
import { korun, total, VALUES } from '../coins.js';
import { ware, track, tray, auto, solved, btn, beadsOf } from '../harbour-kit.js';

const READ = [[['🍯', '🥕', '🍪'], ['🐟', '🍪', '🍎', '🥕', '🍯', '🌰']], [['🍄', '🥚', '🍋'], ['🥛', '🍋', '🍄', '🧀', '🌻', '🥚']], [['🍞', '🐟', '🌰', '🍓'], ['🍓', '🧸', '🌰', '🎈', '🍞', '🐟']]];
const PAY = [[['🍞', '🥛'], { '🍞': 5, '🥛': 4, '🍯': 8, '🍎': 2 }], [['🧀', '🥚', '🍎'], { '🥕': 1, '🧀': 7, '🍎': 2, '🥚': 3, '🐟': 6 }], [['🐟', '🍋', '🍪'], { '🍪': 4, '🍓': 1, '🐟': 9, '🍄': 3, '🍋': 5 }]];
const CHOOSE = [[10, { '🍞': 5, '🍓': 3, '🎈': 4, '🍎': 2 }], [20, { '🧸': 9, '⚽': 7, '📕': 10, '🍪': 3, '🌷': 4 }]];

export const listLesson = () => partsLesson(lesson({
  id: 'seznam', names: ['Přečti lístek', 'Zaplať nákup', 'Všechno se nevejde'], state: { read: 0, paid: 0, chose: 0 },
  learned: 'Lekce je hotová. K tvému stánku začnou chodit zákazníci s lístky.', again: 'Peníze na všechno nestačí, a tak si vybíráme.',
}), (L) => {
  const { st, room, present } = L; const say = sparing(L);
  const slip = (list) => { const el = h('div.hb-slip', ...list.map((g) => h('div', { 'data-g': g }, h('i'), GOODS[g][0]))); el.tick = (g) => el.querySelector(`[data-g="${g}"]`)?.classList.add('on'); return el; };
  const shelf = (list, prices, on) => list.map((g) => (prices ? ware(g, prices[g], on) : h('button.hb-item.emoji', { 'data-g': g, onclick: (e) => on(e.currentTarget, g) }, g)));
  // Hledání věcí z lístku; all() = všechno je v košíku
  const seek = (list, note, all) => { const got = new Set(); const tap = (el, g) => { if (L.locked || got.has(g) || got.size === list.length) return; if (!list.includes(g)) { sfx.pop(); return void L.write(`To je ${GOODS[g][0]}. Na lístku to není.`, 'premysli'); } sfx.pop(); got.add(g); el.classList.add('taken'); note.tick(g); if (got.size === list.length) all(); }; tap.next = () => list.find((g) => !got.has(g)); return tap; };

  function read(again) {
    const r = rounds(L, 0, 'read', READ.length); const box = h('div.hb-shop'); room.replaceChildren(box, r.count, L.foot);
    const deal = () => { const [list, all] = READ[r.k]; const note = slip(list); const tap = seek(list, note, () => solved(L, say, r, deal, 'V košíku je všechno, co bylo na lístku.', 'Další část ➜', 'Lístek si pamatuje za tebe.')); const row = h('div.hb-items.small', ...shelf(all, null, tap)); box.replaceChildren(note, row);
      L.tips(['Přečti první slovo na lístku.', () => `Slovo začíná na ${GOODS[tap.next()][0][0].toUpperCase()}. Co to je?`, () => ['Hledáš tohle.', row.querySelector(`[data-g="${tap.next()}"]`)]]); say(r.k ? 'Tady je další lístek.' : 'Teď ty. Přečti lístek a ťukni na věci, které jsou na něm.', 'postoj'); };
    if (st.met1 && !again) return deal();
    const note = slip(['⚽']); const row = h('div.hb-items.small', ...shelf(['📕', '⚽'], null, () => {})); box.replaceChildren(note, row); present([() => L.say('Na lístku je napsáno míč.', 'premysli'), () => { row.lastChild.classList.add('taken'); note.tick('⚽'); sfx.pop(); return L.say('Tady je. Na lístku si ho odškrtnu.', 'napad'); }, () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  function pay() {
    const r = rounds(L, 1, 'paid', PAY.length); const box = h('div.hb-shop'); const bill = h('div.hb-bill'); let need = 0; const t = tray(L, auto(L, (_l, sum) => { if (sum < need) return; if (sum > need) return void L.write('To je víc, než nákup stojí. Uber nějakou minci.', 'premysli'); solved(L, say, r, deal, `Celý nákup stál ${korun(sum)}.`, 'Další část ➜', 'Ceny všech věcí se sečtou dohromady.'); }));
    const kasa = h('div.hb-kasa', bill, t.el, t.bank); room.replaceChildren(box, kasa, r.count, L.foot);
    const deal = () => { const [list, prices] = PAY[r.k]; const note = slip(list); need = 0; t.set(VALUES); kasa.classList.add('wait'); const tap = seek(list, note, () => { need = total(list.map((g) => prices[g])); bill.replaceChildren(...list.map((g) => h('div', h('span', `${prices[g]}`), h('div.hb-beads', ...beadsOf(prices[g]))))); kasa.classList.remove('wait'); say('Teď zaplať celý nákup dohromady.', 'postoj'); }); const row = h('div.hb-wares.small', ...shelf(Object.keys(prices), prices, tap)); bill.replaceChildren(); box.replaceChildren(note, row);
      L.tips([() => (need ? 'Sečti ceny všech věcí. Pomůžou ti korálky.' : 'Nejdřív najdi všechno z lístku.'), () => (need ? `Celý nákup stojí ${korun(need)}.` : `Hledej slovo ${GOODS[tap.next()][0]}.`), () => (need ? [t.sum() < need ? 'Přidej tuhle minci.' : 'Uber minci z misky.', t.next(need, VALUES)] : ['Tady to je.', row.querySelector(`[data-g="${tap.next()}"]`)])]); say(r.k ? 'Další nákup.' : 'Najdi věci z lístku. Potom je zaplatíš.', 'postoj'); }; deal();
  }

  function choose() {
    const r = rounds(L, 2, 'chose', CHOOSE.length); const row = h('div.hb-wares'); const line = track(10); const have = h('b.hb-cash'); const ok = btn('Zaplatit', () => { if (!L.locked) finish(); }); room.replaceChildren(row, h('div.hb-budget', have, line), ok, r.count, L.foot); let on = []; let max = 0; let prices = {};
    const sum = () => total(on.map((g) => prices[g])); const draw = () => { line.set(0, sum()); ok.disabled = !on.length || sum() > max; };
    const finish = () => { sfx.tap(); const left = max - sum(); solved(L, say, r, deal, left ? `Zaplatila jsi ${korun(sum()).replace('jedna koruna', 'jednu korunu')} a ještě ti něco zbylo.` : 'Utratila jsi všechno do poslední koruny.', 'Mám hotovo', 'Proč zrovna tohle? Každý by si vybral jinak.'); };
    const deal = () => { [max, prices] = CHOOSE[r.k]; on = []; line.n = max; have.textContent = `Máš ${max} Kč`; row.replaceChildren(...Object.keys(prices).map((g) => ware(g, prices[g], (el) => { if (L.locked) return; sfx.pop(); if (on.includes(g)) on = on.filter((q) => q !== g); else on.push(g); el.classList.toggle('on', on.includes(g)); draw(); if (sum() > max) L.write('Korálky přečnívají, na tolik věcí peníze nestačí. Co vrátíš?', 'premysli'); }))); draw(); L.tips(['Co chceš nejvíc? Začni tím.', 'Sleduj řadu korálků. Dokud je v ní místo, máš ještě peníze.', 'Můžeš klidně zaplatit i dřív, než řadu zaplníš.']); say(r.k ? 'Teď máš dvacet korun. Co si vybereš?' : 'Všechno koupit nejde, máš jen deset korun. Co si vybereš?', 'postoj'); }; deal();
  }
  return [read, pay, choose];
});
