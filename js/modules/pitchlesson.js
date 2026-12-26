// Lekce Vysoké a hluboké tóny: dvojice kamenů, řada od nejhlubšího a cesta melodie.
// Kameny jsou bez barvy a stejně velké, aby se poznávaly jen sluchem. Barvy a délky se ukážou, až když jsou všechny na místě, a prozradí případnou chybu samy.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { bar, now, until } from '../tones.js';
import { tune } from '../music-art.js';
import { stone } from '../xylophone.js';
import { fresh, morePairs, moreRows, moreWays } from '../music-tasks.js';
import { lesson, sparing, pic, tally, carrier, quiet } from '../musickit.js';

// Čísla jsou kameny 0 až 7 (C až horní C). Co předvede Hraník, se v úlohách neopakuje.
const PAIR_SHOW = [2, 7]; const PAIRS1 = [[0, 3, 6], [1, 4, 6, 3], [0, 1, 4, 5]];
const ROW_SHOW = [1, 6]; const ROWS1 = [[0, 4, 7], [1, 3, 5, 7], [0, 2, 3, 4, 6]];
const WAY_SHOW = [2, 5]; // skok nahoru
const WAYS1 = [[[6, 3, 0], [[0, 3, 6]]], [[1, 3, 5], [[5, 3, 1], [3, 3, 3]]], [[4, 4, 4], [[2, 4, 6], [6, 4, 2]]], [[0, 5, 0], [[5, 0, 5], [0, 3, 5]]], [[7, 2, 7], [[2, 7, 2], [7, 4, 2]]], [[0, 2, 4, 1], [[4, 2, 0, 3], [0, 2, 4, 6]]]]; // [melodie, jiné čáry na výběr]

export const pitchLesson = () => partsLesson(lesson({
  id: 'vyska', names: ['Najdi dvojici', 'Postav řadu', 'Kudy jde melodie?'], state: { paired: 0, lined: 0, ways: 0 },
  learned: 'Lekce je hotová. V altánu teď můžeš nahrát, co zahraješ, a poslechnout si to.', again: 'Dlouhý kámen zní hluboko a krátký vysoko.',
}), (L) => {
  const { st, room, keep, present, offer, passed } = L; const done = (n) => st.part > n; const say = sparing(L);
  // Kameny na místa: společné pro dvojice i řadu. spots = prvky s data-spot, bank = kde kameny čekají
  function board(spots, bank, settled) {
    const on = {}; const carry = carrier(L, { swap: false, tap: (el) => { L.run++; el.ring(); }, drop(el, s) {
      const old = Object.keys(on).find((k) => on[k] === el); const to = s.dataset.spot; if (to === 'bank') { if (old != null) delete on[old]; bank.append(el); sfx.pop(); return settled(on, null); }
      const there = on[to]; if (there === el) return; if (old != null) delete on[old]; if (there) { if (old != null) { on[old] = there; spots[old].append(there); } else bank.append(there); }
      on[to] = el; spots[to].append(el); settled(on, to);
    } }); return { on, add: carry.add, clear: carry.clear };
  }
  const chord = async (list, run, gap = 0.5) => { const from = now() + 0.1; for (const [i, el] of list.entries()) { el.ring(from + i * gap); await until(from + i * gap); if (!L.alive(run)) return false; } await wait(gap * 1000 + 300); return L.alive(run); };

  // ---- 1. Dvojice stejných tónů ----
  function pairs(again) {
    const PAIRS = fresh(L, 0, PAIRS1, morePairs); let k = done(0) ? 0 : st.paired; const count = tally(PAIRS.length); const top = h('div.mu-pairs'); const bank = h('div.mu-bank.stones', { 'data-spot': 'bank' }); let b = null; let fixed = []; let open = false; room.replaceChildren(top, bank, count, L.foot); count.set(k);
    function lay(set, loose) { open = false; fixed = set.map((n) => stone(n, true)); const spots = fixed.map((f, i) => h('div.mu-spot', { 'data-spot': i })); top.replaceChildren(...fixed.map((f, i) => h('div.mu-pair', f, spots[i]))); fixed.forEach((f) => { f.onclick = () => { if (!L.locked) f.ring(); }; }); const own = loose.map((n) => stone(n, true)); bank.replaceChildren(...own); b = board(spots, bank, settled); own.forEach(b.add); return { spots, own }; }
    async function settled(on, at) {
      L.hideNext(); const all = Object.keys(on).length === fixed.length; if (open && !all) return; const run = ++L.run;
      if (at != null) { L.locked = all; fixed[at].ring(); await wait(480); if (!L.alive(run)) return; on[at]?.ring(); await wait(620); if (!L.alive(run)) return; L.locked = false; } if (!all) return;
      open = true; for (const [i, f] of fixed.entries()) { f.reveal(true); on[i].reveal(true); }
      if (!fixed.every((f, i) => f.dataset.n === on[i].dataset.n)) return void say('Kameny ukázaly barvy. Nemá některý pod sebou jinou? Přetáhni ho na jiné místo a poslouchej.', 'premysli');
      L.locked = true; if (k + 1 > st.paired && !done(0)) st.paired = k + 1; count.set(k + 1); if (k + 1 < PAIRS.length) keep(done(0) ? 0 : (k + 1) / PAIRS.length); else passed(1);
      await say('Každý kámen má svou dvojici.', 'napad'); await wait(500); if (!L.alive(run)) return; if (++k < PAIRS.length) { L.locked = false; return deal(); } offer('Další část ➜'); say('Stejný tón poznáš i se zavřenýma očima.', 'postoj');
    }
    const deal = () => { let own = shuffle(PAIRS[k]); if (own.join() === PAIRS[k].join()) own = own.reverse(); lay(shuffle(PAIRS[k]), own); say(k ? 'Teď si tóny budou podobnější. Najdi dvojice.' : 'Ťukni na kameny a poslouchej. Ke každému nahoře polož ten, který zní stejně.', 'postoj'); };
    if (st.met1 && !again) return deal();
    const { spots, own } = lay(PAIR_SHOW, [7, 2]);
    present([() => L.say('Tyhle kameny vypadají stejně. Rozlišíš je jen podle zvuku.', 'postoj'), () => { fixed[0].ring(); return wait(1000); }, () => { own[0].ring(); return wait(900); }, () => L.say('Ten zní jinak.', 'premysli'), () => { fixed[0].ring(); return wait(900); }, () => { own[1].ring(); return wait(900); }, () => L.say('Tenhle zní stejně. Patří k sobě.', 'napad'), () => { spots[0].append(own[1]); sfx.pop(); return wait(900); }], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Řada od nejhlubšího tónu k nejvyššímu ----
  function line(again) {
    const ROWS = fresh(L, 1, ROWS1, moreRows); let k = done(1) ? 0 : st.lined; const count = tally(ROWS.length); const row = h('div.mu-row'); const bank = h('div.mu-bank.stones', { 'data-spot': 'bank' }); let b = null; let size = 0; let open = false; const say2 = (p) => say(p, 'postoj');
    const listen = h('button.btn.mu-more', { onclick: async () => { if (L.locked) return; const run = ++L.run; const set = Array.from({ length: size }, (_, i) => b.on[i]).filter(Boolean); if (set.length) await chord(set, run, 0.42); } }, '▶ Zahrát řadu');
    room.replaceChildren(row, bank, listen, count, L.foot); count.set(k);
    function lay(set) { open = false; size = set.length; const spots = set.map((_, i) => h('div.mu-spot', { 'data-spot': i })); row.replaceChildren(h('b.mu-end', 'hluboko'), ...spots, h('b.mu-end', 'vysoko')); const own = set.map((n) => stone(n, true)); bank.replaceChildren(...own); b = board(spots, bank, settled); own.forEach(b.add); return { spots, own }; }
    async function settled(on, at) {
      L.hideNext(); const run = ++L.run; if (at != null) on[at].ring(); if (Object.keys(on).length < size) return; L.locked = true; await wait(900); if (!L.alive(run)) return; if (!open) say('Zahraju celou řadu.', 'maluje'); await wait(open ? 0 : 1300); if (!L.alive(run)) return; const list = Array.from({ length: size }, (_, i) => on[i]); if (!await chord(list, run, 0.45)) return;
      open = true; list.forEach((s) => s.reveal(true)); sfx.pop(); L.locked = false; if (!list.every((s, i) => !i || +list[i - 1].dataset.n < +s.dataset.n)) return void say('Kameny ukázaly svou délku. Dělají pravidelné schody? Když ne, přetáhni je na správné místo.', 'premysli');
      L.locked = true; if (k + 1 > st.lined && !done(1)) st.lined = k + 1; count.set(k + 1); if (k + 1 < ROWS.length) keep(done(1) ? 0 : (k + 1) / ROWS.length); else passed(2);
      await say('Krásné schody, od nejhlubšího tónu k nejvyššímu.', 'napad'); await wait(500); if (!L.alive(run)) return; if (++k < ROWS.length) { L.locked = false; return deal(); } offer('Další část ➜'); say2('Všimla sis? Čím delší kámen, tím hlubší tón.');
    }
    const deal = () => { let set = shuffle(ROWS[k]); if (set.every((n, i) => !i || set[i - 1] < n)) set = set.reverse(); lay(set); say2(k ? 'Teď je kamenů víc. Začni zase nejhlubším.' : 'Teď ty. Nejhlubší tón dej vlevo a nejvyšší vpravo.'); };
    if (st.met2 && !again) return deal();
    const { spots, own } = lay([...ROW_SHOW].reverse());
    present([() => L.say('Tóny jsou hluboké a vysoké. Poslouchej.', 'postoj'), () => { own[0].ring(); return wait(1000); }, () => L.say('Tenhle zní vysoko, jako ptáček.', 'napad'), () => { spots[1].append(own[0]); sfx.pop(); return wait(500); }, () => { own[1].ring(); return wait(1000); }, () => L.say('A tenhle hluboko, jako medvěd.', 'premysli'), () => { spots[0].append(own[1]); sfx.pop(); return wait(900); }], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Kudy jde melodie: každá čára po ťuknutí zahraje, jak zní, takže ji Bibi porovná sama ----
  function ways(again) {
    const WAYS = fresh(L, 2, WAYS1, moreWays); let k = done(2) ? 0 : st.ways; const count = tally(WAYS.length); const bank = h('div.mu-ways'); const ear = h('button.mu-ear.small', { 'aria-label': 'Poslechnout melodii', onclick: () => { if (!L.locked) hear(); } }, h('span', '🎵')); room.replaceChildren(ear, bank, count, L.foot); count.set(k);
    const way = (hs) => h('button.mu-way', { 'aria-label': 'Čára melodie' }, pic(tune(hs)));
    async function play(hs, run, el) { const from = now() + 0.1; el?.classList.add('on'); for (const [i, n] of hs.entries()) bar(n, from + i * 0.52); await until(from + hs.length * 0.52 + 0.35); el?.classList.remove('on'); return L.alive(run); }
    async function hear() { const run = ++L.run; L.locked = true; if (!await say('Poslouchej melodii.', 'premysli') || !L.alive(run)) return; await quiet(300); if (!L.alive(run) || !await play(WAYS[k][0], run, ear)) return; L.locked = false; say('Která čára ukazuje, kudy melodie šla?', 'postoj'); }
    function deal() { const [good, others] = WAYS[k]; bank.replaceChildren(...shuffle([good, ...others]).map((hs) => { const w = way(hs); w.onclick = () => { if (!L.locked) choose(w, hs, good); }; return w; })); hear(); }
    async function choose(w, hs, good) {
      const run = ++L.run; L.locked = true; if (!await play(hs, run, w)) return; if (hs !== good) { L.locked = false; return void say('Takhle zní tahle čára. Byla melodie stejná? Můžeš si ji pustit znovu.', 'premysli'); }
      w.classList.add('right'); if (k + 1 > st.ways && !done(2)) st.ways = k + 1; count.set(k + 1); if (k + 1 < WAYS.length) keep(done(2) ? 0 : (k + 1) / WAYS.length); else passed(3);
      await say('Ano, tudy melodie šla.', 'napad'); await wait(300); if (!L.alive(run)) return; if (++k < WAYS.length) return deal(); offer('Mám hotovo'); say('Melodie umí stoupat, klesat i zůstat na místě. Jako cesta krajinou.', 'postoj');
    }
    if (st.met3 && !again) return deal();
    const demo = way(WAY_SHOW); bank.replaceChildren(demo);
    present([() => L.say('Melodie se umí hýbat. Poslouchej.', 'postoj'), () => play(WAY_SHOW, L.run, ear), () => L.say('Šla nahoru, stejně jako tahle čára.', 'napad'), () => play(WAY_SHOW, L.run, demo)], () => { st.met3 = 1; save(); deal(); });
  }
  return [pairs, line, ways];
});
