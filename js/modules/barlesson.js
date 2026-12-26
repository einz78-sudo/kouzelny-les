// Lekce Takt: hledání těžké doby, pochod a valčík, rozdělení not do taktů.
// Bibi si svůj odhad vždycky poslechne: triangl cinká na dobách, které vybrala, a hned je slyšet, jestli sedí k bubnu.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { drum, triangle, now, lag, until } from '../tones.js';
import { play as tone, pulse, preloadInstruments } from '../instruments.js';
import { fresh, isOld, moreHeavy, moreDances, moreFills } from '../music-tasks.js';
import { lesson, sparing, rounds, measures, quiet } from '../musickit.js';
import { CARD, SEMI, parse, onsets, playNotes } from '../notes.js';

const HEAVY1 = [[2, 8, 0], [3, 9, 0], [3, 10, 1]]; // [kolik dob má takt, kolik dob zazní, kolikátá je první těžká]
const DANCE_DEMO = [[2, '4 4 2 2 0 2 4:2', 0.44], [3, '0 1 2 4:3 3 2 1 0:3', 0.36]];
const DANCE1 = [[3, '4:2 2 5:2 4 3 2 1 0:3', 0.36], [2, '0 0 4 2 5 5 4:2', 0.42], [2, '7 4 5 2 3 1 0:2', 0.46], [3, '0 2 4 7:2 4 5:2 3 4:3', 0.38], [3, '2 3 4 4:2 2 3 1 4 0:3', 0.34]];
const FILL1 = [[2, ['krok', 'dlouha', 'beh']], [3, ['dlouha', 'beh', 'krok', 'dlouha']], [4, ['dlouha', 'krok', 'beh', 'dlouha', 'krok', 'pst']]];
const NAME = { 2: 'Pochod', 3: 'Valčík' };

export const barLesson = () => partsLesson(lesson({
  id: 'takt', names: ['Najdi těžkou dobu', 'Pochod, nebo valčík?', 'Naplň takty'], state: { heavy: 0, danced: 0, filled: 0 },
  learned: 'Lekce je hotová. V altánu ti teď zahraju doprovod k pochodu i valčíku.', again: 'První doba v taktu je těžká, ostatní jsou lehké.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L); preloadInstruments();

  // ---- 1. Které doby jsou těžké ----
  function heavy(again) {
    const HEAVY = fresh(L, 0, HEAVY1, moreHeavy); const old = isOld(L, 0); const r = rounds(L, 0, 'heavy', HEAVY.length); const row = h('div.mn-beats'); let marks = new Set(); let cfg = null; let heard = false;
    const lay = (c) => { cfg = c; marks = new Set(); row.replaceChildren(...Array.from({ length: c[1] }, (_, i) => { const b = h('button.mn-beat', { 'aria-label': `Doba ${i + 1}`, onclick: () => { if (L.locked) return; sfx.pop(); if (marks.has(i)) marks.delete(i); else marks.add(i); b.classList.toggle('on', marks.has(i)); go.disabled = !marks.size; } }); return b; })); };
    async function run2(run, bells, beat = 0.55) { const [m, n, from] = cfg; const t0 = now() + 0.2; for (let i = 0; i < n; i++) { const t = t0 + i * beat; const big = (i - from + m) % m === 0; drum(t, big ? 0.95 : 0.17); if (big) tone('kytara', -12, t, 0.5, 1.3); if (bells && marks.has(i)) triangle(t, 0.4); await until(t + lag()); if (!L.alive(run)) return false; [...row.children].forEach((b, k) => b.classList.toggle('now', k === i)); } await wait(beat * 1000); [...row.children].forEach((b) => b.classList.remove('now')); return L.alive(run); }
    const hear = async () => { const run = ++L.run; await quiet(200); if (L.alive(run)) heard = await run2(run); };
    const go = h('button.btn.green.mu-more', { onclick: () => { if (!L.locked && marks.size) judge(); } }, '▶ Zkusit s trianglem');
    async function judge() {
      const run = ++L.run; const [m, n, from] = cfg; if (!await run2(run, true)) return; const good = Array.from({ length: n }, (_, i) => i).every((i) => marks.has(i) === ((i - from + m) % m === 0));
      if (!good) return void say('Triangl má cinknout s každým velkým bumem a nikde jinde. Poslouchej a oprav to.', 'premysli');
      L.locked = true; const more = r.won(); await say('Triangl i buben hrají spolu.', 'napad'); await wait(400); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Od jedné těžké doby ke druhé je jeden takt.', 'postoj');
    }
    room.replaceChildren(row, h('div.mn-ctrl', h('button.btn.mu-more', { onclick: () => { if (!L.locked) hear(); } }, '👂 Poslechnout'), go), r.count, L.foot);
    async function deal() { lay(HEAVY[r.k]); L.tips(['Které údery jsou silnější než ostatní?', 'Počítej si nahlas a na silném začni znovu od jedné.', () => ['První těžká doba je tady.', row.children[cfg[2]]]]); go.disabled = true; heard = false; const run = L.run; await say(['Teď ty. Poslouchej buben a ťukni na kolečka, kde zazní těžká doba.', 'Tady jsou těžké doby jinde. Poslouchej.', old ? 'A tady? Nemusí to začínat těžkou dobou.' : 'Pozor, tahle možná nezačíná těžkou dobou.'][r.k], 'postoj'); if (L.alive(run)) hear(); }
    if (st.met1 && !again) return deal();
    lay([4, 8, 0]); go.disabled = true; const mark = (i) => { marks.add(i); row.children[i].classList.add('on'); sfx.pop(); };
    present([() => L.say('V hudbě jsou doby těžké a lehké. Poslouchej, které jsou silnější.', 'postoj'), () => run2(L.run), () => { mark(0); return wait(400); }, () => { mark(4); return wait(400); }, () => L.say('Na ně cinkne triangl.', 'maluje'), () => run2(L.run, true)], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Pochod se počítá na dvě, valčík na tři ----
  function dance(again) {
    const DANCE = fresh(L, 1, DANCE1, moreDances); const r = rounds(L, 1, 'danced', DANCE.length); const num = h('div.mn-num'); const card = (m) => h('button.mn-dance', { 'aria-label': NAME[m], onclick: () => { if (!L.locked) pick(m); } }, h('b', NAME[m]), h('span', ...Array.from({ length: m }, (_, i) => h('i', `${i + 1}`)))); const cards = { 2: card(2), 3: card(3) };
    const ear = h('button.mu-ear.small', { 'aria-label': 'Poslechnout hudbu', onclick: () => { if (!L.locked) hear(); } }, h('span', '🎵'));
    // count = počítá se nahlas po tolika dobách, i když je to špatně: Bibi uslyší a uvidí, že se první doba míjí s hlubokým tónem
    async function music([m, tune, beat], run, count) {
      const list = parse(tune); let pos = 0; const total = list.reduce((a, [, d]) => a + d, 0); const t0 = now() + 0.15; ear.classList.add('on');
      for (const [n, d] of list) { tone('klavir', SEMI[n], t0 + pos * beat, d * beat, 1.1); pos += d; } let k = SEMI[list[0][0]]; let at = 0; let i = 0;
      for (let b = 0; b < total; b++) { while (i < list.length && at <= b) { if (b % m === 0) k = SEMI[list[i][0]]; at += list[i++][1]; } pulse(m, b, k, t0 + b * beat, 1.1); await until(t0 + b * beat + lag()); if (!L.alive(run)) return false; if (count) { num.textContent = (b % count) + 1; num.classList.toggle('one', b % count === 0); cards[count].querySelectorAll('i').forEach((q, j) => q.classList.toggle('now', j === b % count)); } }
      await wait(beat * 1300); ear.classList.remove('on'); num.textContent = ''; room.querySelectorAll('.mn-dance i.now').forEach((q) => q.classList.remove('now')); return L.alive(run);
    }
    const hear = () => { const run = ++L.run; ear.classList.remove('on'); num.textContent = ''; return music(DANCE[r.k], run); };
    async function pick(m) {
      const run = ++L.run; L.locked = true; cards[m].classList.add('on'); const ok = await music(DANCE[r.k], run, m); cards[m].classList.remove('on'); if (!ok) return;
      if (m !== DANCE[r.k][0]) { L.locked = false; return void say('Jednička má přijít vždycky s hlubokým tónem. Tady se rozcházely. Zkus to druhé.', 'premysli'); }
      const more = r.won(); await say(m === 2 ? 'Ano, pochod. Na dvě se dobře kráčí.' : 'Ano, valčík. Na tři se dá krásně točit.', 'napad'); await wait(300); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Zkus doma pochodovat a potom se točit. Pomůže ti počítání.', 'postoj');
    }
    room.replaceChildren(h('div.mn-ctrl', ear, num), h('div.mn-ctrl', cards[2], cards[3]), r.count, L.foot);
    async function deal() { L.tips(['Zkus si u toho tleskat.', 'Slyšíš hluboký tón? To je vždycky jednička.', () => ['Zkus počítat takhle.', cards[DANCE[r.k][0]]]]); const run = L.run; await say(r.k ? 'A co tahle hudba?' : 'Teď ty. Poslouchej a počítej si. Je to pochod, nebo valčík?', 'postoj'); if (L.alive(run)) hear(); }
    if (st.met2 && !again) return deal();
    present([() => L.say('Tohle je pochod. Počítá se na dvě.', 'postoj'), () => music(DANCE_DEMO[0], L.run, 2), () => L.say('A tohle valčík. Ten se počítá na tři.', 'napad'), () => music(DANCE_DEMO[1], L.run, 3)], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Rozdělit noty do taktů: krabička je přesně tak dlouhá jako takt ----
  function fill(again) {
    const FILL = fresh(L, 2, FILL1, moreFills); const r = rounds(L, 2, 'filled', FILL.length); const place = h('div.mn-fill'); const sign = h('div.mn-num.small'); let m = null; let beats = 0; const BEAT = 0.5; const taste = (c) => { for (const [t] of CARD[c].hits) drum(now() + 0.02 + t * BEAT, 0.6); };
    const lay = (b, boxes, items) => { beats = b; sign.textContent = b; m = measures(L, { boxes, beats: b, items, taste, changed }); place.replaceChildren(h('div.mn-bars', sign, ...m.box), m.bank); };
    async function sing(run) { const t0 = now() + 0.2; const all = m.list(); let k = 0; for (const [b, list] of all.entries()) { const from = t0 + b * beats * BEAT; tone('kytara', -12, from, 0.5, 1.3); triangle(from, 0.22); onsets(list).forEach(([t, d]) => tone('trubka', 7, from + t * BEAT, d * BEAT * 0.9, 1.3)); let t = 0; for (const c of list) { await until(from + t * BEAT + lag()); if (!L.alive(run)) return false; m.lit(k++); t += CARD[c].d; } await until(from + t * BEAT); } m.lit(-1); return L.alive(run); }
    async function changed() {
      L.hideNext(); const run = ++L.run; if (m.bank.children.length || !m.full()) return; L.locked = true; await wait(350); if (!L.alive(run) || !await sing(run)) return; const more = r.won(); await say('Všechny takty jsou plné.', 'napad'); await wait(400); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Na začátku not bývá napsané číslo. To říká, kolik dob má každý takt.', 'postoj');
    }
    const deal = () => { const [b, items] = FILL[r.k]; lay(b, 2, items); L.tips(['Spočítej, kolik dob se do taktu vejde.', 'Dlouhá nota zabere dvě doby, ostatní kartičky jednu.', () => ['Začni dlouhými notami. Krátké se pak vejdou kolem nich.', ...m.bank.querySelectorAll('[data-c=dlouha]')]]); say(['Teď ty. Dej do každého taktu dvě doby, ať žádná nota nezbude.', 'Teď mají takty tři doby, jako ve valčíku.', 'A naposledy čtyři doby.'][r.k], 'postoj'); }; room.replaceChildren(place, r.count, L.foot);
    if (st.met3 && !again) return deal();
    lay(3, 1, ['krok', 'dlouha']); const put = () => { m.box[0].append(m.bank.firstChild); sfx.pop(); return wait(600); };
    present([() => L.say('Takt je jako krabička. Do téhle se vejdou tři doby.', 'postoj'), put, () => L.say('Krok zabere jednu, dlouhá nota dvě.', 'maluje'), put, () => sing(L.run), () => L.say('Takt je plný.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [heavy, dance, fill];
});
