// Lekce Notová osnova: kam která nota patří, čtení not a psaní vlastní melodie prstem.
// Nota zní a barví se podle toho, jak vysoko leží, takže Bibi hned slyší i vidí, jestli patří ke svému kameni.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { NOTES } from '../tones.js';
import { stone } from '../xylophone.js';
import { fresh, isOld, moreClimbs, moreNotes, moreDraws } from '../music-tasks.js';
import { lesson, sparing, rounds } from '../musickit.js';
import { keys, pad, staff, playNotes } from '../notes.js';

const PLACE = ['pod osnovou na malé lince', 'těsně pod první linkou', 'na první lince odspodu', 'v první mezeře', 'na druhé lince', 've druhé mezeře', 'na třetí lince', 've třetí mezeře'];
const CLIMB1 = [[2, 4, 6], [3, 5, 7], [0, 6, 2, 5]]; const READ1 = [[2, 4, 6], [3, 5, 7], [0, 4, 6, 3, 5]];
const hill = (l) => { const top = Math.max(...l); const at = l.indexOf(top); return l[0] < top && l.at(-1) < top && l.every((n, i) => !i || (i <= at ? n >= l[i - 1] : n <= l[i - 1])); };
const DRAW1 = [
  { n: 5, say: 'Teď ty. Napiš melodii, která vyleze na kopec a zase sleze dolů.', ok: hill, miss: 'Kopec má vrchol uprostřed. Podívej se, kudy noty vedou, a posuň je.', tip: 'Začni dole, uprostřed buď nejvýš a skonči zase dole.' },
  { n: 5, say: 'Napiš melodii, která jde dolů po schodech. Žádný schod nepřeskoč.', ok: (l) => l.every((n, i) => !i || n === l[i - 1] - 1), miss: 'Každá další nota má být jen o jeden schod níž.', tip: 'Začni nahoře. Každou další notu dej o jeden schod níž.' },
  { n: 8, say: 'A teď napiš, co chceš ty. Jen ať v melodii zazní aspoň tři různé tóny.', ok: (l) => new Set(l).size > 2, miss: 'Zkus přidat ještě jiný tón.', tip: 'Zkus třeba nízko, vysoko a zase nízko.' },
];
const DEMO = [0, 2, 4, 7];

export const staffLesson = () => partsLesson(lesson({
  id: 'osnova', names: ['Kam patří nota?', 'Přečti notu', 'Napiš melodii'], state: { climbed: 0, read: 0, drawn: 0 },
  learned: 'Lekce je hotová. Co v altánu zahraješ, to se hned samo zapíše do not.', again: 'Čím výš nota sedí, tím výš zní.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Pod každým sloupcem leží kámen a nota nad ním má znít stejně ----
  function climb(again) {
    const CLIMB = fresh(L, 0, CLIMB1, moreClimbs); const old = isOld(L, 0); const r = rounds(L, 0, 'climbed', CLIMB.length); const place = h('div.mn-climb'); room.replaceChildren(place, r.count, L.foot); let p = null; let stones = []; let bad = 0;
    function lay(set) { p = pad(L, { cols: set.length, step: 84, set: (c) => settled(set, c) }); stones = set.map((n) => { const s = stone(n); s.onclick = () => { if (!L.locked) s.ring(); }; return s; }); place.style.setProperty('--cols', set.length); place.replaceChildren(p.el, h('div.mn-under', { style: `--n:${set.length}` }, ...stones)); }
    async function settled(set) {
      L.hideNext(); const run = ++L.run; if (!p.full()) return; await wait(600); if (!L.alive(run)) return; const off = set.findIndex((n, i) => p.list[i][0] !== n);
      if (off >= 0) { L.locked = true; stones[off].ring(); await wait(500); if (!L.alive(run)) return; if (!await playNotes(L, run, [[p.list[off][0], 1]], { tail: 0.3 })) return; L.locked = false; return void (++bad > 2 ? L.say(`${NOTES[set[off]].name} patří ${PLACE[set[off]]}.`, 'postoj') : say('Tenhle kámen a jeho nota zní každý jinak. Posuň notu.', 'premysli')); }
      bad = 0; L.locked = true; if (!await playNotes(L, run, p.list, { beat: 0.4, hit: (n, t, d, i) => stones[i].ring(t), on: (i) => p.paint({ on: i }) })) return; const more = r.won(); await say(old ? 'Každá nota má svoje místo.' : ['Tyhle tři noty leží na linkách.', 'A tyhle bydlí v mezerách.', 'I nízké C má svoje místo.'][r.k - 1], 'napad'); await wait(400); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Noty lezou po osnově jako po žebříku: linka, mezera, linka, mezera.', 'postoj');
    }
    const deal = () => { lay(CLIMB[r.k]); L.tips(['Ťukni na kámen a potom na notu nad ním. Zní stejně?', 'Když nota zní moc hluboko, posuň ji výš. Pomůže ti i barva.', () => { const c = CLIMB[r.k]; const i = Math.max(0, c.findIndex((n, k) => p.list[k]?.[0] !== n)); return [`Nota k tomuhle kameni patří ${PLACE[c[i]]}.`, stones[i]]; }]); say(old && r.k ? 'Další kameny. Poslouchej je a napiš.' : ['Teď ty. Ťukni nad kámen a posouvej notu, až bude znít stejně.', 'Další tři kameny. Poslouchej je a napiš.', 'Tady je i C. To nejnižší už se na osnovu nevejde a má svou malou linku.'][r.k], 'postoj'); };
    if (st.met1 && !again) return deal();
    lay([4]); present([() => L.say('Tohle je notová osnova. Má pět linek a píšou se na ni noty.', 'postoj'), () => { stones[0].ring(); return wait(900); }, () => { p.list[0] = [1, 1]; p.paint(); return playNotes(L, L.run, [[1, 1]]); }, () => L.say('Moc nízko.', 'premysli'), () => { p.list[0] = [4, 1]; p.paint(); return playNotes(L, L.run, [[4, 1]]); }, () => L.say('Teď zní stejně a má i stejnou barvu.', 'napad')], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Čtení: černá nota, Bibi zahraje její kámen. Omyl se zapíše vedle, aby bylo vidět, o kolik se liší. ----
  function read(again) {
    const READ = fresh(L, 1, READ1, moreNotes); const old = isOld(L, 1); const r = rounds(L, 1, 'read', READ.length); const board = h('div.mn-staff.one'); const kb = keys(L, { letters: true, hit }); room.replaceChildren(board, kb.el, r.count, L.foot); let want = []; let miss = 0;
    const paint = (list) => { board.innerHTML = staff({ list, cols: 3, step: 62 }); };
    const ask = () => { miss = 0; kb.glow(null); paint([null, [want[0], 1]]); };
    async function hit(n) {
      if (!want.length) return; const run = ++L.run; const w = want[0];
      if (n !== w) { paint([null, [w, 1], [n, 1, { color: true }]]); if (++miss >= 3) kb.glow(w); L.write(n > w ? 'Zahrála jsi tu barevnou, ta leží výš. Hledej hlubší kámen.' : 'Zahrála jsi tu barevnou, ta leží níž. Hledej vyšší kámen.', 'premysli'); return; }
      L.locked = true; kb.glow(null); paint([null, [w, 1, { color: true }]]); want.shift(); await wait(750); if (!L.alive(run)) return; L.locked = false; if (want.length) return ask();
      const more = r.won(); L.locked = true; await say(more ? 'Přečetla jsi všechny.' : 'Čteš noty!', 'napad'); await wait(300); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Nemusíš si je pamatovat všechny. Vždycky můžeš počítat schody od té, kterou znáš.', 'postoj');
    }
    const deal = () => { want = shuffle(READ[r.k]); ask(); L.tips(['Na první lince odspodu leží E.', 'Od ní počítej schody nahoru, nebo dolů. Linka, mezera, linka.', () => (want.length ? ['Zkus tenhle kámen.', kb.by[want[0]]] : 'Zkus to.')]); say(old ? ['Teď ty. Který kámen zahraje tuhle notu?', 'A tyhle?', 'Naposledy jich bude víc.'][r.k] : ['Teď ty. Který kámen zahraje tuhle notu? Tyhle leží na linkách.', 'Teď budou noty v mezerách.', 'A teď všechny dohromady.'][r.k], 'postoj'); };
    if (st.met2 && !again) return deal();
    paint([null, [1, 1]]); present([() => L.say('Tahle nota je hned pod první linkou. To je tón D.', 'postoj'), () => { kb.glow(1); return wait(500); }, () => { kb.ring(1); paint([null, [1, 1, { color: true }]]); return wait(1000); }], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Vlastní melodie podle zadání ----
  function draw(again) {
    const DRAW = fresh(L, 2, DRAW1, moreDraws); const r = rounds(L, 2, 'drawn', DRAW.length); const place = h('div.mn-wide'); let p = null;
    const btn = h('button.btn.green.mu-more', { onclick: () => { if (!L.locked && p.full()) listen(); } }, '▶ Zahrát'); room.replaceChildren(place, btn, r.count, L.foot);
    const lay = (cols) => { p = pad(L, { cols, step: 58, set: () => { btn.disabled = !p.full(); } }); place.replaceChildren(p.el); btn.disabled = true; };
    async function listen() {
      const run = ++L.run; L.locked = true; if (!await playNotes(L, run, p.list, { beat: 0.42, on: (i) => p.paint({ on: i }) })) return;
      if (!DRAW[r.k].ok(p.list.map(([n]) => n))) { L.locked = false; return void say(DRAW[r.k].miss, 'premysli'); }
      if (r.k === DRAW.length - 1) { st.mine = p.list.map(([n]) => n); save(); } const more = r.won(); await say(more ? 'Přesně tudy melodie šla.' : 'To je tvoje melodie, od začátku do konce.', 'napad'); await wait(400); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); offer('Mám hotovo'); say('Můžeš noty ještě posouvat a poslouchat, co se změní.', 'postoj');
      r.k = DRAW.length - 1;
    }
    const deal = () => { lay(DRAW[r.k].n); L.tips(['Ťukni na osnovu a nota se objeví. Prstem ji můžeš posouvat.', 'Vyplň všechna místa a potom ťukni na zahrát.', DRAW[r.k].tip]); say(r.k === 0 && isOld(L, 2) ? `Teď ty. ${DRAW[0].say}` : DRAW[r.k].say, 'postoj'); };
    if (st.met3 && !again) return deal();
    lay(4); present([() => L.say('Napíšu melodii, která jde nahoru.', 'postoj'), ...DEMO.map((n, i) => () => { p.list[i] = [n, 1]; p.paint(); sfx.pop(); return wait(350); }), () => playNotes(L, L.run, p.list, { beat: 0.45, on: (i) => p.paint({ on: i }) })], () => { st.met3 = 1; save(); deal(); });
  }
  return [climb, read, draw];
});
