// Lekce Mince 1, 2, 5 a 10: Bibi přikládá k mincím korálky, dává k nim jména a porovnává hromádky.
// Kontrola je na rubu mince: má tolik teček, kolik je korun.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, slots } from '../musickit.js';
import { lesson, clink } from '../harbour.js';
import { VALUES, COIN, coin, bar, korun, total } from '../coins.js';

const COUNT = [5, 10, 1]; const DEMO = 2;
const PILES = [[[2], [1, 1, 1]], [[2, 2], [5]], [[5, 5], [10]], [[2, 2, 2, 2], [10]], [[5, 2, 1], [2, 2, 2, 1]], [[5], [2, 2, 1]]];

export const coinsLesson = () => partsLesson(lesson({
  id: 'mince', names: ['Mince a korálky', 'Jména mincí', 'Kde je víc korun'], state: { counted: 0, named: 0, piled: 0 },
  learned: 'Lekce je hotová. U stánku na tebe čeká pokladnička.', again: 'Nezáleží na tom, kolik je mincí, ale jakou mají hodnotu.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Kolik korálků patří k minci ----
  function count(again) {
    const r = rounds(L, 0, 'counted', COUNT.length); const spot = h('div.hb-one'); const track = h('div.hb-track'); let v = 0; let n = 0; let c = null;
    const draw = () => { track.replaceChildren(...Array.from({ length: n }, () => h('button.hb-bead', { 'aria-label': 'Ubrat korálek', onclick: () => { if (L.locked) return; sfx.pop(); n--; fresh(); } }, bar(1, '#74b8e4')))); };
    const fresh = () => { c.turn(false); draw(); check.disabled = !n; };
    const more = h('button.hb-add', { 'aria-label': 'Přidat korálek', onclick: () => { if (L.locked || n >= 12) return; sfx.tap(); n++; fresh(); } }, bar(1, '#74b8e4'), h('b', '+'));
    const check = h('button.btn', { onclick: () => { if (!L.locked) turn(); } }, 'Otočit minci'); room.replaceChildren(spot, track, h('div.hb-line', more, check), r.count, L.foot);
    const lay = (val) => { v = val; n = 0; c = coin(v, null, '.big'); spot.replaceChildren(c); fresh(); };
    async function turn() {
      const run = ++L.run; L.locked = true; clink(); c.turn(true); await wait(900); if (!L.alive(run)) return;
      if (n !== v) { L.locked = false; return void L.write('Porovnej tečky na minci s korálky. Ke každé tečce patří jeden korálek.', 'premysli'); }
      const beads = [...track.children]; for (const b of beads) { b.classList.add('lit'); sfx.pop(); await wait(v > 5 ? 150 : 230); if (!L.alive(run)) return; }
      const on = r.won(); await say(v === 1 ? 'Jeden korálek, jedna koruna.' : `Sedí to. ${v === 5 ? 'Pětikoruna má hodnotu pěti korun, i když je to jedna mince.' : 'Desetikoruna má hodnotu deseti korun.'}`, 'napad'); if (!L.alive(run)) return;
      if (on) { L.locked = false; return deal(); } offer('Další část ➜'); say('Číslo na minci říká, kolik korálků k ní patří.', 'postoj');
    }
    const deal = () => { lay(COUNT[r.k]); L.tips(['Jaké číslo je na minci?', 'Přidávej korálky a počítej nahlas. Potom minci otoč.', () => ['Na druhé straně jsou tečky. Podívej se na ně.', check]]); say(r.k ? 'A k téhle minci?' : 'Teď ty. Kolik korálků patří k téhle minci? Potom ji otoč.', 'postoj'); };
    if (st.met1 && !again) return deal();
    lay(DEMO); present([() => L.say('Tohle je dvoukoruna.', 'postoj'), () => { n = 1; sfx.tap(); draw(); return wait(500); }, () => { n = 2; sfx.tap(); draw(); return wait(500); }, () => L.say('Dávám k ní korálky. Na druhé straně mince si to ověřím.', 'premysli'), () => { clink(); c.turn(true); return wait(1000); }, () => L.say('Dvě tečky, dva korálky. Sedí to.', 'napad'), () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Korálkové tyčinky a jména k mincím, potom seřadit podle hodnoty ----
  function names() {
    const r = rounds(L, 1, 'named', 3); const row = h('div.hb-pairs'); const bank = h('div.mu-bank.hb-tiles', { 'data-spot': 'bank' }); room.replaceChildren(row, bank, r.count, L.foot); let b = null; let coins = [];
    const value = (el) => +el.dataset.v; const mix = (l) => { let o = shuffle(l); if (o.join() === l.join()) o = o.reverse(); return o; };
    const right = (on) => (r.k === 2 ? VALUES.every((v, i) => value(on[i]) === v) : coins.every((c, i) => value(on[i]) === +c.dataset.v));
    async function settled(on) {
      L.hideNext(); const run = ++L.run; const all = r.k === 2 ? [...row.querySelectorAll('.hb-coin')] : coins; all.forEach((c) => c.turn(false)); if (!b.full()) return; await wait(500); if (!L.alive(run)) return;
      if (r.k !== 1) all.forEach((c) => c.turn(true)); if (!right(on)) return void say(['Mince ukázaly tečky. Kde se korálky liší? Prohoď je.', 'Přečti si jména ještě jednou a porovnej je s čísly.', 'Mince ukázaly tečky. Která nestojí na svém místě?'][r.k], 'premysli');
      L.locked = true; for (const v of VALUES) { const c = all.find((q) => +q.dataset.v === v); c.classList.add('ring'); clink(v); if (r.k === 1) await L.say(`${COIN[v].name[0].toUpperCase()}${COIN[v].name.slice(1)}.`); await wait(260); if (!L.alive(run)) return; }
      const more = r.won(); await say('Všechno sedí.', 'napad'); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Když jdou mince od nejmenší hodnoty, je to jedna, dvě, pět, deset.', 'postoj');
    }
    const deal = () => {
      const k = r.k; const order = mix(VALUES); const tile = (v) => (k === 0 ? h('button.hb-rod', { 'data-v': v, 'aria-label': `${v} korálků` }, bar(v)) : k === 1 ? h('button.hb-name', { 'data-v': v }, COIN[v].name) : coin(v));
      coins = k === 2 ? [] : order.map((v) => coin(v)); coins.forEach((c) => c.addEventListener('click', () => { if (!L.locked) { clink(); if (k === 1) L.write(korun(+c.dataset.v)); } })); const spots = VALUES.map((_, i) => h(`div.hb-slot${k === 2 ? '.round' : ''}`, { 'data-spot': i })); row.classList.toggle('order', k === 2); row.replaceChildren(...spots.map((s, i) => h('div.hb-col', coins[i] || h('i.hb-size', { style: `--s:${i + 1}` }), s)));
      const own = mix(VALUES).map(tile); bank.replaceChildren(...own); b = slots(L, { spots, bank, settled, tap: () => sfx.pop() }); own.forEach(b.add);
      const first = () => own.find((t) => t.parentNode === bank); const home = (t) => (k === 2 ? spots[VALUES.indexOf(value(t))] : coins.find((c) => c.dataset.v === t?.dataset.v));
      L.tips([['Spočítej korálky a hledej minci se stejným číslem.', 'Podívej se na začátek slova: dvou, pěti, deseti.', 'Která mince má nejmenší hodnotu? Ta patří první.'][k], ['Začni tou nejkratší tyčinkou.', 'Koruna je jen jedna. Začni u ní.', 'Potom hledej o kousek větší číslo.'][k], () => { const t = first() || own.find((q) => home(q)?.closest('.hb-col') !== q.closest('.hb-col')); return ['Tohle patří k sobě.', t, t && home(t)]; }]);
      say(['Dej ke každé minci tyčinku se správným počtem korálků.', 'Každá mince má jméno. Přečti kartičky a dej je k mincím.', 'A teď mince seřaď od nejmenší hodnoty po největší.'][k], 'postoj');
    };
    deal();
  }

  // ---- 3. Víc mincí ještě neznamená víc korun ----
  function piles(again) {
    const r = rounds(L, 2, 'piled', PILES.length); const row = h('div.hb-piles'); const same = h('button.btn.hb-same', { onclick: () => choose(2) }, 'Stejně'); room.replaceChildren(row, same, r.count, L.foot); let now = []; let els = [];
    const lay = (d, on) => { now = d; els = d.map((l, i) => h('button.hb-pile', { 'data-i': i, 'aria-label': i ? 'Pravá hromádka' : 'Levá hromádka', onclick: () => on(i) }, h('div.hb-heap', ...l.map((v) => { return h('i', { 'data-v': v }, coin(v).firstChild); }).map((c, k) => { c.style.setProperty('--k', COIN[l[k]].size); return c; })), h('div.hb-beads'))); row.replaceChildren(...els); };
    const show = () => els.forEach((e, i) => e.querySelector('.hb-beads').replaceChildren(...now[i].map((v) => bar(v))));
    async function choose(i) {
      if (L.locked) return; const [a, b] = now.map(total); const right = a === b ? 2 : a > b ? 0 : 1; const run = ++L.run; L.locked = true; sfx.tap(); show(); (els[i] || same).classList.add('on'); await wait(700); if (!L.alive(run)) return; (els[i] || same).classList.remove('on');
      if (i !== right) { L.locked = false; return void L.write('Podívej se na korálky pod mincemi. Kde jich je víc? Nebo je jich stejně?', 'premysli'); }
      clink(); els[i]?.classList.add('won'); const more = r.won(); await say(right === 2 ? `Na obou stranách je ${korun(a)}.` : `${korun(Math.max(a, b))} ${Math.max(a, b) > 4 ? 'je' : 'jsou'} víc než ${korun(Math.min(a, b))}.`.replace(/^./, (q) => q.toUpperCase()), 'napad'); if (!L.alive(run)) return; await wait(300); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Mincí může být málo, a přesto mají velkou hodnotu.', 'postoj');
    }
    const deal = () => { lay(PILES[r.k], choose); L.tips(['Nepočítej mince, ale koruny. Co je na nich napsané?', () => { show(); return 'Pod mince jsem ti dala korálky.'; }, () => { const [a, b] = now.map(total); return ['Tady to je.', a === b ? same : els[a > b ? 0 : 1]]; }]); say(r.k ? 'A tady?' : 'Teď ty. Ťukni na hromádku, kde je víc korun.', 'postoj'); };
    if (st.met3 && !again) return deal();
    lay([[5], [1, 1, 1, 1]], () => {}); present([() => L.say('Vpravo je mincí víc. Je tam ale i víc korun?', 'premysli'), () => { show(); clink(); return wait(900); }, () => L.say('Vlevo je pět korun, vpravo jen čtyři. Víc je vlevo.', 'napad'), () => { els[0].classList.add('won'); return wait(500); }, () => L.say('Někdy to vyjde stejně. Na to máš dole tlačítko.', 'postoj')], () => { st.met3 = 1; save(); deal(); });
  }
  return [count, names, piles];
});
