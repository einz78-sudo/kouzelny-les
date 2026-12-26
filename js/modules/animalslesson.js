// Lekce Zvířata anglicky: slova po sluchu, nalodění v pořadí, ve kterém zazněla, a nakonec pojmenovat zvíře sama.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { lesson, sparing, rounds, listen, english, speakUp, pic } from '../lightkit.js';
import { boat } from '../lighthouse-art.js';

const A = (en, cz, e) => ({ en, cz, get face() { return h('span.emoji', e); } });
export const ANIMALS = { dog: A('dog', 'Pes', '🐕'), cat: A('cat', 'Kočka', '🐈'), fish: A('fish', 'Ryba', '🐟'), bird: A('bird', 'Pták', '🐦'), frog: A('frog', 'Žába', '🐸'), cow: A('cow', 'Kráva', '🐄'), duck: A('duck', 'Kachna', '🦆'), horse: A('horse', 'Kůň', '🐴'), mouse: A('mouse', 'Myš', '🐭') };
const BOARD = [['cat', 'duck'], ['horse', 'dog'], ['frog', 'fish', 'cow'], ['bird', 'cat', 'horse']]; const ASK = ['dog', 'fish', 'duck', 'cat', 'frog', 'horse']; // myš předvádí průvodkyně

export const animalsLesson = () => partsLesson(lesson({
  id: 'zvirata', names: ['Kdo je to?', 'Nástup na loď', 'Řekni to sama'], state: { known: 0, boarded: 0, told: 0 },
  learned: 'Lekce je hotová. Na ochozu najdeš kartičky zvířat. Můžeš si je kdykoli poslechnout.', again: 'Zkus doma anglicky pojmenovat zvířátka, která potkáš.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);
  const who = (again) => listen(L, { part: 0, key: 'known', items: ANIMALS, again,
    decks: [{ cards: ['dog', 'cat', 'fish', 'bird'], order: ['cat', 'bird', 'dog', 'fish'] }, { cards: ['frog', 'cow', 'duck', 'horse'], order: ['duck', 'frog', 'horse', 'cow'] }],
    demo: { show: ['mouse', 'cat'], steps: ({ hear }) => [() => L.say('Tohle je myš. Anglicky se řekne takhle.', 'postoj'), hear('mouse'), () => L.say('Zní to skoro jako maus.', 'premysli'), hear('mouse')] },
    start: 'Teď ty. Ťukni na každé zvíře a poslechni si, jak se řekne.', quiz: 'Teď řeknu jedno zvíře. Najdeš ho?', end: 'Osm zvířat anglicky, to je pořádná posádka.' });

  // ---- 2. Kdo nastupuje? Zvířata zazní za sebou a Bibi je ve stejném pořadí pošle na loď. ----
  function board(again) {
    const r = rounds(L, 1, 'boarded', BOARD.length); const seats = h('div.mj-seats'); const ship = h('div.mj-ferry', pic(boat('#f7cf4c', '#3f7fd8')), seats); const bank = h('div.mu-cards.mj-cards.small'); const ear = h('button.btn', { onclick: () => { if (!L.locked) { sfx.tap(); call(); } } }, '👂 Ještě jednou'); const back = h('button.btn', { onclick: () => { if (L.locked || !crew.length) return; sfx.tap(); L.run++; crew.pop(); paint(); } }, '↩ Vystoupit');
    room.replaceChildren(ship, bank, h('div.mj-row', ear, back), r.count, L.foot); let crew = []; let want = []; const paint = () => seats.replaceChildren(...want.map((_, i) => h(`div.mj-seat${crew[i] ? '.full' : ''}`, crew[i] ? ANIMALS[crew[i]].face : null))); const call = async () => { const run = ++L.run; for (const a of want) { await english(L, ANIMALS[a].en); if (!L.alive(run)) return; await wait(350); if (!L.alive(run)) return; } };
    async function add(a) {
      if (crew.length >= want.length) return; const run = ++L.run; crew.push(a); sfx.pop(); paint(); if (crew.length < want.length) return; L.locked = true; await wait(400);
      for (const [i, c] of crew.entries()) { if (!L.alive(run)) return; seats.children[i].classList.add('now'); await english(L, ANIMALS[c].en); if (!L.alive(run)) return; seats.children[i].classList.remove('now'); }
      if (crew.some((c, i) => c !== want[i])) { L.write('Posádka se ohlásila. Zní to stejně, jako jsem to říkal já? Poslechni si mě znovu.', 'premysli'); await wait(1200); if (!L.alive(run)) return; crew = []; paint(); L.locked = false; return void call(); }
      sfx.ok(); ship.classList.add('leave'); const more = r.won(); await english(L, 'Goodbye!', 'napad'); await wait(800); if (!L.alive(run)) return; ship.classList.remove('leave'); if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Zapamatovala sis tři slova za sebou, a ještě ve správném pořadí.', 'napad');
    }
    async function deal() { want = BOARD[r.k]; crew = []; paint(); const extra = shuffle(Object.keys(ANIMALS).filter((a) => a !== 'mouse' && !want.includes(a))).slice(0, 5 - want.length); const cards = shuffle([...want, ...extra]).map((a) => h('button.mu-card.mj-word', { 'data-k': a, 'aria-label': ANIMALS[a].cz, onclick: () => { if (!L.locked) add(a); } }, ANIMALS[a].face)); bank.replaceChildren(...cards); L.tips(['Ťukni na ucho a opakuj si slova nahlas.', 'Kdo zazněl jako první, ten nastoupí první.', () => [`Teď nastupuje ${ANIMALS[want[crew.length] || want[0]].cz.toLowerCase()}.`, cards.find((c) => c.dataset.k === (want[crew.length] || want[0]))]]); const run = ++L.run; if (!await say(r.k === 2 ? 'Teď nastoupí tři.' : r.k ? 'Další loď.' : 'Teď ty. Uslyšíš dvě zvířata. Pošli je na loď ve stejném pořadí.', 'postoj') || !L.alive(run)) return; call(); }
    if (st.met2 && !again) return deal(); want = ['mouse', 'mouse']; bank.replaceChildren(h('div.mu-card.mj-word', ANIMALS.mouse.face)); paint();
    present([() => L.say('Zvířata nastupují, jak je kapitán volá.', 'postoj'), () => english(L, 'mouse'), () => { crew = ['mouse']; paint(); sfx.pop(); return wait(500); }, () => english(L, 'mouse'), () => { crew = ['mouse', 'mouse']; paint(); sfx.pop(); return wait(700); }, () => L.say('Dvě myši jsou na palubě.', 'napad')], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Bibi zvíře pojmenuje, průvodkyně potom řekne totéž ----
  function tell(again) {
    const r = rounds(L, 2, 'told', ASK.length); const big = h('div.mj-big'); const desk = h('div.mj-desk'); room.replaceChildren(big, desk, r.count, L.foot);
    function deal() {
      const a = ANIMALS[ASK[r.k]]; big.replaceChildren(a.face); L.tips(['Jak to slovo začíná? Zkus ho říct, i když si nejsi jistá.', () => { english(L, a.en); return 'Poslouchej, napovím ti.'; }]); say(r.k ? 'A tohle?' : 'Teď ty. Kdo je to? Řekni to anglicky.', 'premysli');
      desk.replaceChildren(speakUp(L, { en: a.en, model: false, async done() {
        const run = ++L.run; L.helping(null); desk.replaceChildren(); L.write('Já říkám tohle.', 'maluje'); await english(L, a.en); if (!L.alive(run)) return; L.write('Řekla jsi to také tak?', 'premysli');
        desk.replaceChildren(h('div.mj-speak', h('button.btn', { onclick: () => { sfx.tap(); deal(); } }, 'Zkusím to znovu'), h('button.btn.green', { onclick: () => next() }, 'Ano ➜')));
      } }));
    }
    async function next() { const run = ++L.run; sfx.ok(); desk.replaceChildren(); L.locked = true; const more = r.won(); await wait(400); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Mluvíš anglicky! Pojmenovala jsi šest zvířat.', 'napad'); }
    if (st.met3 && !again) return deal(); big.replaceChildren(ANIMALS.mouse.face);
    present([() => L.say('Kdo je to? Vzpomenu si a řeknu to nahlas.', 'premysli'), () => wait(500), () => english(L, 'mouse'), () => L.say('Když si nevzpomenu, nic se neděje. Poslechnu si to znovu.', 'postoj')], () => { st.met3 = 1; save(); deal(); });
  }
  return [who, board, tell];
});
