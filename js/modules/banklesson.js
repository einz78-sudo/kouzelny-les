// Lekce Banka hlídá mince: za každý celý týden přibude k deseti korunám jedna. Bez procent, vždy celé koruny a nejvýš do dvaceti.
// Kontrola jsou korálky: žluté byly na začátku, modrý je úrok. V poslední části nic není špatně.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { puppet } from '../puppet.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { lesson, clink } from '../harbour.js';
import { harbourPic } from '../harbour-art.js';
import { GOODS } from '../data/harbour.js';
import { coin, korun } from '../coins.js';
import { track, solved, btn, ware } from '../harbour-kit.js';

const PUT = 10; const WEEKS = [2, 3, 5];
const EARLY = [['leo', 'Leo', 3, 'po třech dnech'], ['sofie', 'Sofie', 9, 'po devíti dnech'], ['tonda', 'Tonda', 14, 'po čtrnácti dnech'], ['verka', 'Věrka', 6, 'po šesti dnech']];
const CHOICE = [['🪀', '🥁', 2, 'dva týdny'], ['📕', '🧸', 5, 'pět týdnů']]; // co je hned za deset, na co se čeká a jak dlouho
const DAYS = ['po', 'út', 'st', 'čt', 'pá', 'so', 'ne'];
// Kalendář: řádek je týden, na jeho konci čeká místo na korálek od banky
export function calendar(weeks) {
  const el = h('div.hb-cal'); const cells = []; const gains = []; for (let w = 0; w < weeks; w++) { for (const d of DAYS) { const c = h('i', d); cells.push(c); el.append(c); } const g = h('u'); gains.push(g); el.append(g); }
  el.set = (day, show = true) => { cells.forEach((c, i) => c.classList.toggle('on', i < day)); gains.forEach((g, i) => g.classList.toggle('on', show && day >= (i + 1) * 7)); }; el.set(0); return el;
}

export const bankLesson = () => partsLesson(lesson({
  id: 'banka', names: ['Týden v bance', 'Vybrat dřív', 'Hned, nebo počkat'], state: { weeks: 0, early: 0, chosen: 0 },
  learned: 'Lekce je hotová. Námořní spořitelnu teď najdeš na molu u sklenic.', again: 'Koruně navíc od banky se říká úrok.',
}), (L) => {
  const { st, room, present } = L; const say = sparing(L); const house = () => h('img.hb-house', { src: harbourPic('banka'), alt: 'Banka', draggable: 'false' });
  const numbers = (list, on) => h('div.hb-nums', ...list.map((n) => h('button.hb-num', { 'data-n': n, onclick: (e) => { if (!L.locked) on(n, e.currentTarget); } }, String(n))));

  // ---- 1. Otáčet dny a sledovat, co přibývá ----
  function week(again) {
    const r = rounds(L, 0, 'weeks', WEEKS.length); const top = h('div.hb-vault'); const box = h('div'); const act = h('div.hb-act'); room.replaceChildren(top, box, act, r.count, L.foot);
    const lay = (weeks) => { const cal = calendar(weeks); const line = track(PUT + weeks); line.set(PUT); top.replaceChildren(house(), coin(PUT), line); box.replaceChildren(cal); return (day) => { cal.set(day); line.set(PUT, Math.floor(day / 7)); }; };
    const deal = () => {
      const weeks = WEEKS[r.k]; const turn = lay(weeks); const by = r.k ? 7 : 1; let day = 0;
      const next = btn(r.k ? 'Další týden ➜' : 'Další den ➜', () => { if (L.locked) return; day += by; turn(day); if (day % 7) sfx.tap(); else clink(day / 7); if (day === 7 && by === 1) L.write('Je tu celý týden a přibyl modrý korálek. Pokračuj.', 'napad'); if (day === weeks * 7) ask(); }); act.replaceChildren(next);
      L.tips(['Otáčej dny a sleduj konec řádku.', 'Korálek od banky přibude vždycky po celém týdnu.', () => ['Pokračuj tady.', next]]); say(r.k ? `Teď tam mince necháme ${weeks === 3 ? 'tři týdny' : 'pět týdnů'}.` : 'Teď ty. Nech mince v bance dva týdny a otáčej dny.', 'postoj');
      function ask() {
        const n = PUT + weeks; act.replaceChildren(numbers([n - 1, n, n + 1], (q, el) => { sfx.tap(); if (q !== n) return void L.write('Žluté korálky jsou uložené mince, modré přidala banka. Spočítej všechny.', 'premysli'); el.classList.add('won'); solved(L, say, r, deal, `V bance je ${korun(n)}. ${weeks === 5 ? 'Pět' : weeks === 3 ? 'Tři' : 'Dvě'} z toho přidala banka.`, 'Další část ➜', 'Čím déle mince čekají, tím víc jich je.'); }));
        L.tips(['Kolik je žlutých korálků a kolik modrých?', 'Začni od deseti a připočítej modré.', () => ['Je to tolik.', act.querySelector(`[data-n="${n}"]`)]]); say('Kolik korun je v bance teď?', 'premysli');
      }
    };
    if (st.met1 && !again) return deal();
    const turn = lay(1); act.replaceChildren(); const days = async (alive) => { for (let d = 1; d <= 7; d++) { if (!alive()) return; turn(d); if (d < 7) sfx.tap(); else clink(3); await wait(330); } };
    present([() => L.say('Dávám do banky deset korun. Banka mi je pohlídá.', 'postoj'), days, () => L.say('Uběhl týden a banka přidala jednu korunu. Té koruně navíc se říká úrok.', 'napad'), () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Počítají se jen celé týdny, uložené mince se nikdy neztratí ----
  function early() {
    const r = rounds(L, 1, 'early', EARLY.length); const top = h('div.hb-vault'); const box = h('div'); const act = h('div.hb-act'); room.replaceChildren(top, box, act, r.count, L.foot);
    const deal = () => {
      const [who, name, day, when] = EARLY[r.k]; const gain = Math.floor(day / 7); const n = PUT + gain; const cal = calendar(2); cal.set(day, false); const line = track(PUT + 2); line.set(PUT); top.replaceChildren(h('div.hb-face', puppet(who, name).el), coin(PUT), line); box.replaceChildren(cal);
      act.replaceChildren(numbers([10, 11, 12], (q, el) => { sfx.tap(); if (q !== n) return void L.write('Podívej se, kolik řádků kalendáře je plných až do neděle.', 'premysli'); el.classList.add('won'); cal.set(day); line.set(PUT, gain); clink(gain); solved(L, say, r, deal, ['Vrátí se všech deset korun. Celý týden ještě neuběhl, a tak nic nepřibylo.', 'Je to jedenáct korun. Plný týden byl jeden.', 'Je to dvanáct korun. Uběhly dva celé týdny.', 'Zase deset korun. K celému týdnu chyběl jeden den.'][r.k], 'Další část ➜', 'Uložené mince se neztratí. Jen úrok potřebuje čas.'); }));
      L.tips(['Kolik celých týdnů uběhlo?', 'Plný řádek kalendáře je jeden korálek od banky.', () => ['Je to tolik.', act.querySelector(`[data-n="${n}"]`)]]); say(`${name} má v bance deset korun a vybírá je ${when}. Kolik to bude?`, 'premysli');
    }; deal();
  }

  // ---- 3. Koupit hned, nebo počkat: rozhoduje Bibi ----
  function choose() {
    const r = rounds(L, 2, 'chosen', CHOICE.length); const top = h('div.hb-vault'); const box = h('div.hb-wares'); const act = h('div.hb-act'); room.replaceChildren(top, box, act, r.count, L.foot);
    const deal = () => {
      const [now, later, weeks, long] = CHOICE[r.k]; const price = PUT + weeks; top.replaceChildren(h('span.hb-cash', 'Máš 10 Kč'), coin(PUT)); act.replaceChildren(); const got = (g, text) => solved(L, say, r, deal, text, 'Mám hotovo', 'Někdy je lepší hned, jindy se vyplatí počkat. Rozhoduješ ty.');
      const buy = ware(now, PUT, (el) => { if (L.locked) return; el.classList.add('won'); clink(); got(now, `Dobře, ${GOODS[now][1]} máš hned dnes.`); });
      const keep = ware(later, price, () => { if (L.locked) return; sfx.tap(); L.hideNext(); L.tips(null); const cal = calendar(weeks); const line = track(price); let w = 0; line.set(PUT); top.replaceChildren(house(), line); box.replaceChildren(cal);
        const go = btn('Další týden ➜', () => { if (L.locked) return; w++; cal.set(w * 7); line.set(PUT, w); clink(w); if (w < weeks) return; act.replaceChildren(h('div.hb-item.emoji.won', later)); got(later, `Máš ${korun(price)} a stačí to na ${GOODS[later][1]}. Trvalo to ${long}.`); }); act.replaceChildren(go); L.write('Mince jsou v bance. Otáčej týdny, dokud jich nebude dost.', 'postoj'); });
      box.replaceChildren(h('div.hb-option', h('b', 'Hned'), buy), h('div.hb-option', h('b', `Za ${long}`), keep)); L.tips(['Co by tě potěšilo víc?', `Na dražší věc by se čekalo ${long}.`, 'Vyber si, co chceš. Tady není nic špatně.']); say(r.k ? 'A co teď? Tentokrát se čeká déle.' : 'Máš deset korun. Koupíš si něco hned, nebo je necháš v bance a počkáš na dražší věc?', 'postoj');
    }; deal();
  }
  return [week, early, choose];
});
