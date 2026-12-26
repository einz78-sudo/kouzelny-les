// Lekce Jména tónů: Hraník tóny pojmenuje, Bibi je hledá, popíše kameny kartičkami a zahraje melodii podle písmen.
// Kontrola je v kamenech: po ťuknutí ukážou svoje písmeno, takže Bibi omyl uvidí sama.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { NOTES } from '../tones.js';
import { stone } from '../xylophone.js';
import { fresh, isOld, moreFinds, moreLabels, morePlays } from '../music-tasks.js';
import { lesson, sparing, rounds, slots } from '../musickit.js';
import { keys, follower, playNotes } from '../notes.js';

const FIND1 = [[0, 1, 2], [3, 4, 5, 6], [2, 5, 7, 1, 3]]; // které tóny Hraník představí a potom hledá Bibi; naposledy všechny dohromady
const LABEL1 = [[2, 3, 4], [4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7]];
const DEMO = [2, 1, 0]; const PLAY1 = [[0, 2, 4, 7], [4, 2, 3, 1, 0], [0, 0, 4, 4, 5, 5, 4], [2, 2, 3, 4, 4, 3, 2, 1]];
const N = (n) => NOTES[n].name;

export const namesLesson = () => partsLesson(lesson({
  id: 'jmena', names: ['Najdi tón', 'Popiš kameny', 'Hraj podle písmen'], state: { found: 0, named: 0, played: 0 },
  learned: 'Lekce je hotová. Kameny v altánu teď mají svá písmena.', again: 'Tónů je sedm a potom začínají znovu.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Pojmenovat, hledat ----
  function find(again) {
    const FIND = fresh(L, 0, FIND1, moreFinds); const r = rounds(L, 0, 'found', FIND.length); let want = []; let kb = null; const card = h('div.mn-ask'); const place = h('div'); room.replaceChildren(card, place, r.count, L.foot);
    const lay = () => { kb = keys(L, { hit }); place.replaceChildren(kb.el); };
    const meet = (n) => [() => { kb.glow(n); kb.name(true, n); kb.ring(n); return wait(500); }, () => L.say(n === 7 ? 'A tady začínáme znovu. Zase tón C, jen vyšší.' : `Tohle je tón ${N(n)}.`, 'postoj'), () => wait(250)];
    async function ask() { if (!want.length) return won(); const n = want[0]; card.replaceChildren(h('b.mn-tile', N(n)), n === 7 ? h('span', 'vyšší') : ''); L.tips(['Počítej od nejdelšího kamene: C, D, E, F, G, A, H.', 'Ťukni na kameny kolem. Každý ti řekne svoje jméno.', () => ['Je to tenhle kámen.', kb.by[want[0]]]]); await L.say(n === 7 ? 'Najdi vyšší tón C.' : `Najdi tón ${N(n)}.`, 'premysli'); }
    let miss = 0;
    async function hit(n, s) {
      if (!want.length) return; const run = ++L.run; kb.name(false); kb.name(true, n); s.classList.toggle('good', n === want[0]);
      if (n !== want[0]) { if (++miss >= 2) kb.glow(want[0]); L.write(n % 7 === want[0] % 7 ? 'To je také tón C. Hledáme ten druhý.' : `To je tón ${N(n)}. Hledáme ${N(want[0])}.`, 'premysli'); await wait(1300); if (L.alive(run)) kb.name(false, n); return; }
      miss = 0; kb.glow(null); want.shift(); sfx.pop(); L.locked = true; await wait(700); if (!L.alive(run)) return; s.classList.remove('good'); kb.name(false, n); L.locked = false; ask();
    }
    async function won() { const run = ++L.run; card.replaceChildren(); L.locked = true; const more = r.won(); await say(more ? 'Tyhle tóny už znáš.' : 'Znáš jména všech tónů.', 'napad'); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(true); } kb.name(true); offer('Další část ➜'); say('Je jich jen sedm: C, D, E, F, G, A, H. Potom začínají znovu.', 'postoj'); }
    // Každou skupinu Hraník nejdřív představí, poslední už je opakování.
    function deal(show) {
      lay(); const set = FIND[r.k]; const go = () => { kb.glow(null); kb.name(false); st.met1 = 1; save(); want = shuffle(set); ask(); };
      if (r.k === 2) { if (!show && st.met8) return go(); st.met8 = 1; }
      present([() => L.say(r.k ? 'Poznáš další tóny. Poslouchej.' : 'Každý tón má svoje jméno. Je to jen jedno písmeno.', 'postoj'), ...(r.k === 2 ? [7] : set).flatMap(meet)], go);
    }
    deal(again || !st.met8);
  }

  // ---- 2. Kartičky ke kamenům. Písmena na kamenech se ukážou, až když má každý kartičku. ----
  function label(again) {
    const LABEL = fresh(L, 1, LABEL1, moreLabels); const r = rounds(L, 1, 'named', LABEL.length); const row = h('div.mn-label'); const bank = h('div.mu-bank.tiles', { 'data-spot': 'bank' }); room.replaceChildren(row, bank, r.count, L.foot); let b = null; let own = []; let stones = []; let open = false;
    const tile = (n) => h('button.mn-tile', { 'data-n': n, 'aria-label': `Písmeno ${N(n)}` }, N(n));
    function lay(set, order) { open = false; stones = set.map((n) => { const s = stone(n); s.append(h('b.mn-letter', N(n))); s.onclick = () => { if (!L.locked) s.ring(); }; return s; }); const spots = set.map((_, i) => h('div.mn-spot', { 'data-spot': i })); row.replaceChildren(...set.map((_, i) => h('div.mn-col', stones[i], spots[i]))); own = order.map(tile); bank.replaceChildren(...own); b = slots(L, { spots, bank, settled, tap: () => sfx.pop() }); own.forEach(b.add); return { spots }; }
    async function settled(on, at) {
      L.hideNext(); const run = ++L.run; if (at != null) stones[at].ring(); if (!b.full()) return; await wait(open ? 200 : 700); if (!L.alive(run)) return; open = true; stones.forEach((s) => s.classList.add('named'));
      if (!stones.every((s, i) => NOTES[s.dataset.n].name === on[i].textContent)) return void say('Kameny ukázaly písmena. Která kartička se liší? Prohoď ji.', 'premysli');
      L.locked = true; for (const s of stones) { s.ring(); await wait(230); if (!L.alive(run)) return; } const more = r.won(); await say('Všechno sedí.', 'napad'); await wait(300); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Všimla sis? Písmeno C tu bylo dvakrát, na začátku i na konci.', 'postoj');
    }
    const deal = () => { const set = LABEL[r.k]; let o = shuffle(set); if (o.join() === set.join()) o = o.reverse(); lay(set, o); L.tips(['Ťukni na kámen a řekni si: C, D, E, F, G, A, H.', 'Písmena jdou za sebou stejně jako kameny, zleva doprava.', () => ['Tahle kartička patří k tomuhle kameni.', own.find((t) => t.dataset.n === `${set[0]}`), stones[0]]]); say(r.k ? 'A co tyhle kameny?' : 'Teď ty. Dej ke každému kameni jeho písmeno. Pomůžou ti barvy i zvuk.', 'postoj'); };
    if (st.met2 && !again) return deal();
    const { spots } = lay([0, 1], [1, 0]);
    present([() => L.say('Ke kamenům patří písmena.', 'postoj'), () => { stones[0].ring(); return wait(800); }, () => L.say('Tohle je tón C.', 'premysli'), () => { spots[0].append(own[1]); sfx.pop(); return wait(500); }, () => { stones[1].ring(); return wait(800); }, () => L.say('A tohle tón D.', 'napad'), () => { spots[1].append(own[0]); sfx.pop(); return wait(600); }], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Melodie zapsaná písmeny ----
  function play(again) {
    const PLAY = fresh(L, 2, PLAY1, morePlays); const old = isOld(L, 2); const r = rounds(L, 2, 'played', PLAY.length); const strip = h('div.mn-strip'); let kb = null; const place = h('div'); room.replaceChildren(strip, place, r.count, L.foot);
    const lay = (list) => { strip.replaceChildren(...list.map((n) => h('b.mn-tile', N(n)))); }; const mark = (i) => [...strip.children].forEach((t, k) => { t.classList.toggle('now', k === i); t.classList.toggle('full', k < i); });
    kb = keys(L, { hit: (n) => f.hit(n) }); place.append(kb.el); const f = follower(kb, mark, (n) => { kb.name(true, n); say('Pomůžu ti. Tenhle kámen svítí.', 'postoj'); });
    async function done() { const run = ++L.run; L.locked = true; await wait(500); if (!L.alive(run) || !await say('Poslechni si to celé.', 'maluje') || !L.alive(run)) return; if (!await playNotes(L, run, PLAY[r.k].map((n) => [n, 1]), { beat: 0.42, hit: (n, t) => kb.ring(n, t), on: mark })) return; const more = r.won(); if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Přečetla jsi hudbu jako slovo, písmeno po písmenu.', 'napad'); }
    const deal = () => { kb.name(false); lay(PLAY[r.k]); f.start(PLAY[r.k], done); L.tips(['Čti písmena zleva doprava. To, které je na řadě, je žluté.', () => { kb.name(true); return 'Písmena jsem ti ukázal i na kamenech.'; }, () => ['Teď je na řadě tenhle kámen.', kb.by[f.next]]]); say(['Teď ty. Zahraj, co je napsané. Čti zleva doprava.', 'A tuhle umíš?', old ? 'Nepřipomíná ti to nějakou písničku?' : 'Tahle je delší. Možná ji poznáš.', old ? 'A ještě jedna.' : 'Poslední je od pana Beethovena.'][r.k], 'postoj'); };
    if (st.met3 && !again) return deal();
    lay(DEMO); present([() => L.say('Melodie se dá napsat písmeny. Zahraju tuhle.', 'postoj'), () => playNotes(L, L.run, DEMO.map((n) => [n, 1]), { beat: 0.7, hit: (n, t) => kb.ring(n, t), on: mark })], () => { st.met3 = 1; save(); deal(); });
  }
  return [find, label, play];
});
