// Lekce Placení a vracení: dopočítat od ceny k tomu, co zákazník dal. Kontrola je řada korálků, která se má přesně zaplnit.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { puppet } from '../puppet.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { lesson } from '../harbour.js';
import { coin, bar, korun, total } from '../coins.js';
import { ware, track, tray, auto, solved, btn } from '../harbour-kit.js';

// [kdo, zboží, cena, čím zaplatil]
const FILL = [['leo', '🥛', 8, [10]], ['verka', '🌰', 4, [5]], ['tonda', '🍞', 5, [10]]];
const GIVE = [['misa', '🍯', 7, [10]], ['olinka', '🥚', 3, [5]], ['kuba', '🥕', 2, [10]]];
const TILL = [['sofie', '⚽', 12, [10, 5]], ['pepik', '📕', 16, [10, 10]], ['jenik', '🎈', 4, [5, 2]], ['paja', '🧀', 13, [10, 10]]];
const BANK = [1, 2, 5];

export const payLesson = () => partsLesson(lesson({
  id: 'vraceni', names: ['Kolik zbývá', 'Vracíme mince', 'U pokladny'], state: { filled: 0, given: 0, till: 0 },
  learned: 'Lekce je hotová. Teď umíš zákazníkům vracet.', again: 'Vrací se to, co zbývá od ceny k zaplaceným penězům.',
}), (L) => {
  const { st, room, present } = L; const say = sparing(L);
  // Zákazník se zbožím a mincemi na pultu
  const desk = h('div.hb-till'); const lay = ([who, g, n, coins]) => { const d = puppet(who); desk.replaceChildren(h('div.hb-guest', d.el), h('div.hb-gave', h('span', 'Platí'), ...coins.map((v) => { const c = coin(v); c.tabIndex = -1; return c; })), ware(g, n)); return d; };

  function fill(again) {
    const r = rounds(L, 0, 'filled', FILL.length); const line = track(10); let now = FILL[0]; let b = 0; const add = h('button.hb-add', { 'aria-label': 'Přidat korálek', onclick: () => { if (L.locked) return; if (b > 11) return; b++; sfx.tap(); line.set(now[2], b); check(); } }, bar(1, '#74b8e4'), h('b', '+')); const less = h('button.hb-add', { 'aria-label': 'Ubrat korálek', onclick: () => { if (L.locked || !b) return; b--; sfx.pop(); line.set(now[2], b); check(); } }, h('b', '−'));
    room.replaceChildren(desk, line, h('div.hb-line', less, add), r.count, L.foot); const rest = () => total(now[3]) - now[2];
    const check = auto(L, () => { if (b > rest()) return void L.write('Korálky přečnívají. Uber, ať se řada vejde přesně.', 'premysli'); if (b < rest()) return; solved(L, say, r, deal, `Zbývá ${korun(rest())}. Tolik vrátíš.`.replace('Zbývá dvě', 'Zbývají dvě'), 'Další část ➜', 'Počítáš od ceny nahoru, dokud nejsi u zaplacené mince.'); });
    const set = (q) => { now = q; b = 0; line.n = total(q[3]); line.set(q[2]); lay(q); };
    const deal = () => { set(FILL[r.k]); L.tips(['Žluté korálky jsou cena. Kolik jich ještě chybí do konce řady?', () => `Počítej dál od čísla ${now[2]}.`, () => [b > rest() ? 'Uber korálek.' : 'Přidej další korálek.', b > rest() ? less : add]]); say(r.k ? 'A kolik zbývá teď?' : 'Teď ty. Přidávej korálky, až bude řada plná.', 'postoj'); };
    if (st.met1 && !again) return deal();
    set(['zofka', '🐟', 6, [10]]); present([() => L.say('Žofka kupuje rybu za šest korun. Dala mi desetikorunu.', 'postoj'), () => L.say('Žluté korálky jsou cena. Počítám dál: sedm, osm, devět, deset.', 'premysli'), ...[1, 2, 3, 4].map((k) => () => { b = k; line.set(6, k); sfx.pop(); return wait(420); }), () => L.say('Přidala jsem čtyři. Vrátím jí čtyři koruny.', 'napad'), () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  // Vracení mincemi. hide = korálky se ukážou, až když si Bibi řekne o kontrolu
  const give = (part, key, LIST, met, hide) => (again) => {
    const r = rounds(L, part, key, LIST.length); const line = track(10); let now = LIST[0]; const rest = () => total(now[3]) - now[2]; const peek = (on) => { line.style.visibility = on ? '' : 'hidden'; };
    const t = tray(L, (list, sum) => { line.set(now[2], sum); if (hide) peek(false); else check(); }); const b = hide ? btn('Vrátit', () => { if (L.locked) return; if (!t.list.length) return void L.write('Nejdřív dej do misky mince, které vrátíš.', 'postoj'); sfx.tap(); peek(true); judge(); }) : null;
    room.replaceChildren(...[desk, line, t.el, t.bank, b, r.count, L.foot].filter(Boolean));
    const judge = () => { const s = t.sum(); if (s > rest()) return void L.write('To je moc. Korálky přečnívají, něco uber.', 'premysli'); if (s < rest()) return void L.write('Do konce řady ještě něco chybí.', 'premysli'); solved(L, say, r, deal, `Vrátila jsi ${korun(s).replace('jedna koruna', 'jednu korunu')}. Sedí to.`, hide ? 'Mám hotovo' : 'Další část ➜', hide ? 'V obchodě si můžeš vrácené peníze přepočítat stejně.' : 'Cena a vrácené peníze dají dohromady to, co zákazník zaplatil.'); };
    const check = auto(L, () => { if (t.sum() >= rest()) judge(); });
    const set = (q) => { now = q; line.n = total(q[3]); line.set(q[2]); peek(!hide); t.set(BANK); return lay(q); };
    const deal = () => { set(LIST[r.k]); L.tips(['Začni u ceny a dopočítej se k tomu, co zákazník dal.', () => { peek(true); return `Od ${now[2]} do ${total(now[3])}. Kolik je to?`; }, () => [rest() > t.sum() ? 'Přidej tuhle minci.' : 'Uber minci z misky.', t.next(rest(), BANK)]]); say(hide ? (r.k ? 'Další zákazník. Kolik vrátíš?' : 'Teď bez korálků. Ukážou se, až ťukneš na Vrátit.') : r.k ? 'Kolik vrátíš tady?' : 'Teď ty. Dej do misky mince, které vrátíš.', 'postoj'); };
    if (hide || (st[met] && !again)) return deal();
    set(['dobik', '🍪', 9, [10]]); present([() => L.say('Jirka platí devět korun desetikorunou.', 'postoj'), () => L.say('Od devíti do deseti chybí jedna.', 'premysli'), () => { t.add(1); return wait(800); }, () => L.say('Vrátím jednu korunu.', 'napad'), () => wait(300)], () => { st[met] = 1; save(); deal(); });
  };
  return [fill, give(1, 'given', GIVE, 'met2', false), give(2, 'till', TILL, '', true)];
});
