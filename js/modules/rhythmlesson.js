// Lekce Rytmus: pravidelný tep, opakování rytmu podle sluchu a vlastní rytmus z kartiček.
// Podle Montessori: hra neříká „špatně“, Bibi vidí svoje údery vedle Hraníkových a slyší rozdíl. K přesnosti je shovívavá, prst není hodinář.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { drum, now, lag, until } from '../tones.js';
import { musicPic } from '../music-art.js';
import { fresh, moreWalks, moreEchoes } from '../music-tasks.js';
import { lesson, sparing, pic, tally, carrier, quiet } from '../musickit.js';

// ---- 1. část: koho Bibi doprovází. [zvíře, věta, sekundy na krok]; medvěda předvede Hraník ----
const BEAR = ['🐻', 'Medvěd', 0.85]; const WALK1 = [['🐌', 'Šnek se plazí pomalu. Ťukej s ním.', 1.25], ['🐴', 'Kůň kluše. Ťukej s ním.', 0.68], ['🐰', 'Zajíc běží rychle. Ťukej s ním.', 0.5]]; const STEPS = 8; const ENOUGH = 6;
// ---- 2. část: rytmy, 1 = krok, 0.5 = běh ----
const SHOW = [1, 1, 1]; const ECHO1 = [[1, 1, 0.5, 0.5], [0.5, 0.5, 1, 1], [1, 0.5, 0.5, 1], [0.5, 0.5, 0.5, 0.5, 1], [1, 0.5, 0.5, 0.5, 0.5, 1]]; const BEAT = 0.72;
// ---- 3. část: kartičky, každá trvá jednu dobu ----
const CARDS = { krok: ['Krok', [0]], beh: ['Běh', [0, 0.5]], pst: ['Ticho', []] };

export const rhythmLesson = () => partsLesson(lesson({
  id: 'rytmus', names: ['Tep hudby', 'Zopakuj rytmus', 'Můj rytmus'], state: { walked: 0, echoed: 0, slots: [], mine: [] },
  learned: 'Lekce je hotová. V altánu teď najdeš bubínek.', again: 'Tep jde pořád stejně a rytmus si na něm hraje.',
}), (L) => {
  const { st, room, keep, present, offer, passed } = L; const done = (n) => st.part > n; const say = sparing(L);
  const skin = (hit) => { const b = h('button.mu-drum', { 'aria-label': 'Bubínek' }, pic('img/hudba/buben.webp')); b.flash = () => { b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); }; b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (L.locked) return; drum(); b.flash(); hit(now()); }); b.addEventListener('keydown', (e) => { if (e.key === ' ' && !e.repeat && !L.locked) { drum(); b.flash(); hit(now()); } }); return b; };

  // ---- 1. Tep: zvíře jde po stopách a Bibi ťuká s ním. Stopa se vybarví, když úder padne blízko kroku. ----
  function pulse(again) {
    const WALK = fresh(L, 0, WALK1, moreWalks); let k = done(0) ? 0 : st.walked; const count = tally(WALK.length); let beats = []; let gap = 1; const feet = Array.from({ length: STEPS }, () => h('i.mu-foot', pic(musicPic('krok')))); const pet = h('span.mu-pet'); const track = h('div.mu-track', ...feet, pet);
    const drumBtn = skin((t) => { let best = -1; beats.forEach((b, i) => { if (best < 0 || Math.abs(b - t) < Math.abs(beats[best] - t)) best = i; }); if (best >= 0 && Math.abs(beats[best] + lag() - t) < Math.max(0.17, gap * 0.3)) feet[best].classList.add('on'); });
    const stand = (i, ms = 0) => { pet.style.transition = `left ${ms}ms linear`; pet.style.left = `${((i + 0.5) / STEPS) * 100}%`; };
    // Napřed čtyři tiché kroky na místě, aby Bibi tep ucítila, potom osm po stopách.
    async function walk([emoji, , step], run, hranik) {
      gap = step; beats = []; feet.forEach((f) => f.classList.remove('on', 'now')); pet.replaceChildren(h('span.emoji', emoji)); pet.classList.toggle('turn', ['🐌', '🐴'].includes(emoji)); stand(-0.5); const from = now() + 0.35; const lead = hranik ? 0 : 4;
      beats = feet.map((_, i) => from + (lead + i) * step);
      for (let i = 0; i < lead + STEPS; i++) {
        const t = from + i * step; if (i < lead || hranik) drum(t, i < lead ? 0.28 : 0.8); else drum(t, 0.12); await until(t + lag()); if (!L.alive(run)) return false;
        pet.classList.remove('step'); void pet.offsetWidth; pet.classList.add('step'); if (i >= lead) { feet.forEach((f, q) => f.classList.toggle('now', q === i - lead)); stand(i - lead, step * 300); if (hranik) { feet[i].classList.add('on'); drumBtn.flash(); } }
      }
      await wait(step * 1000 * 0.6); return L.alive(run);
    }
    async function go(more) {
      const run = ++L.run; L.locked = true; L.hideNext(); start.hidden = true; if (!await say(more ? 'Poslouchej tep a ťukej s ním.' : WALK[k][1], 'postoj') || !L.alive(run)) return; L.locked = false; if (!await walk(WALK[k], run)) return;
      const lit = feet.filter((f) => f.classList.contains('on')).length; if (lit < ENOUGH) { say('Některé stopy zůstaly prázdné. Poslechni si tep a zkus to ještě jednou.', 'premysli'); start.hidden = false; return; }
      L.locked = true; if (k + 1 > st.walked && !done(0)) st.walked = k + 1; count.set(k + 1); if (k + 1 < WALK.length) keep(done(0) ? 0 : (k + 1) / WALK.length); else passed(1);
      await say('Šli jste spolu.', 'napad'); await wait(300); if (!L.alive(run)) return; if (++k < WALK.length) return go(); offer('Další část ➜'); say('Tep může být pomalý i rychlý, ale vždycky jde pravidelně. Jako tvoje srdce.', 'postoj');
    }
    const start = h('button.btn.mu-more', { hidden: true, onclick: () => { sfx.tap(); go(true); } }, '👂 Ještě jednou'); room.replaceChildren(track, drumBtn, start, count, L.foot); count.set(k); stand(-0.5);
    if (st.met1 && !again) return go();
    present([() => L.say('Hudba má tep, jako tvoje srdce. Jde pravidelně.', 'postoj'), () => L.say('Medvěd jde a já ťukám s ním.', 'maluje'), () => walk(BEAR, L.run, true)], () => { st.met1 = 1; save(); go(); });
  }

  // ---- 2. Opakování podle sluchu ----
  function echo(again) {
    const ECHO = fresh(L, 1, ECHO1, moreEchoes); let k = done(1) ? 0 : st.echoed; const count = tally(ECHO.length); const his = h('div.mu-beats', { 'aria-label': 'Hraníkův rytmus' }); const hers = h('div.mu-beats.mine', { 'aria-label': 'Tvůj rytmus' }); let taps = []; let timer = 0; let tries = 0;
    const dots = (box, times, total) => box.replaceChildren(...times.map((t) => h('i', { style: `left:${4 + (t / total) * 88}%` }))); const starts = (r) => r.map((_, i) => r.slice(0, i).reduce((a, b) => a + b, 0));
    const drumBtn = skin((t) => { clearTimeout(timer); if (taps.length >= ECHO[k].length) taps = []; taps.push(t); const len = ECHO[k].reduce((a, b) => a + b, 0) * BEAT; dots(hers, taps.map((q) => Math.min(len * 1.05, q - taps[0])), len); if (taps.length === ECHO[k].length) { L.run++; timer = setTimeout(judge, 550); } else timer = setTimeout(() => { if (room.isConnected && !L.locked) { say('Těch úderů bylo víc. Poslechni si je ještě jednou.', 'premysli'); taps = []; } }, 3200); });
    async function beat(r, run, see) { const from = now() + 0.15; const at = starts(r); if (see) dots(his, at, r.reduce((a, b) => a + b, 0)); for (const t of at) drum(from + t * BEAT); for (const [i, t] of at.entries()) { await until(from + t * BEAT + lag()); if (!L.alive(run)) return false; drumBtn.flash(); if (see) his.children[i]?.classList.add('on'); } await wait(BEAT * 1000 * 0.9); return L.alive(run); }
    // Porovnává se poměr mezer, ne rychlost: Bibi může hrát pomaleji i rychleji než Hraník.
    async function judge() {
      if (!room.isConnected || L.locked) return; const want = ECHO[k].slice(0, -1); const got = taps.slice(1).map((t, i) => t - taps[i]); const unit = got.reduce((a, b) => a + b, 0) / want.reduce((a, b) => a + b, 0); const good = want.every((w, i) => Math.abs(got[i] / unit - w) < 0.27);
      const r = ECHO[k]; dots(his, starts(r), r.reduce((a, b) => a + b, 0)); dots(hers, taps.map((t) => (t - taps[0]) / unit), r.reduce((a, b) => a + b, 0));
      if (!good) { tries++; return void say('Podívej se na tečky pod sebou. Kde se rozcházejí? Poslechni si rytmus znovu.', 'premysli'); }
      L.locked = true; const run = ++L.run; tries = 0; if (k + 1 > st.echoed && !done(1)) st.echoed = k + 1; count.set(k + 1); if (k + 1 < ECHO.length) keep(done(1) ? 0 : (k + 1) / ECHO.length); else passed(2);
      await say('Zní to stejně. Tečky sedí pod sebou.', 'napad'); await wait(300); if (!L.alive(run)) return; if (++k < ECHO.length) return ask(); offer('Další část ➜'); say('Rytmus se skládá z dlouhých kroků a krátkých běhů.', 'postoj');
    }
    async function ask() { clearTimeout(timer); const run = ++L.run; L.locked = true; taps = []; hers.replaceChildren(); his.replaceChildren(); if (!await say('Poslouchej.', 'maluje') || !L.alive(run)) return; await quiet(300); if (!L.alive(run) || !await beat(ECHO[k], run, tries > 1)) return; L.locked = false; say('Teď ty.', 'postoj'); }
    room.replaceChildren(h('div.mu-lines', his, hers), drumBtn, h('button.btn.mu-more', { onclick: () => { if (!L.locked) { sfx.tap(); ask(); } } }, '👂 Ještě jednou'), count, L.foot); count.set(k);
    if (st.met2 && !again) return ask();
    present([() => L.say('Zahraju rytmus a potom ho zopakuju. Poslouchej.', 'postoj'), () => beat(SHOW, L.run, true), () => wait(400), () => { dots(hers, starts(SHOW), 3); return beat(SHOW, L.run, true); }, () => L.say('Tečky ukazují údery. Jsou pod sebou, takže rytmus je stejný.', 'napad')], () => { st.met2 = 1; save(); ask(); });
  }

  // ---- 3. Vlastní rytmus: vybírá si Bibi, nic se nehodnotí. Hotovo je po dvou různých rytmech. ----
  function compose(again) {
    const SIZE = 4; let slots = done(2) ? [] : [...(st.slots || [])]; let playing = false; const row = h('div.mu-slots'); const count = tally(2); const drumBtn = skin(() => {});
    const face = (c) => h('span.mu-face', pic(musicPic(c)), h('b', CARDS[c][0])); const taste = (c) => CARDS[c][1].forEach((t) => drum(now() + 0.02 + t * BEAT));
    const put = (i, c) => { slots[i] = c; if (!done(2)) { st.slots = [...slots]; save(); } sfx.pop(); paint(); };
    const carry = carrier(L, { tap: (el) => taste(el.dataset.c), drop: (el, s) => put(+s.dataset.spot, el.dataset.c) });
    const bank = h('div.mu-bank', ...Object.keys(CARDS).map((c) => carry.add(h('button.mu-beat', { 'data-c': c, 'aria-label': CARDS[c][0] }, face(c)))));
    const full = () => Array.from({ length: SIZE }, (_, i) => slots[i]).every(Boolean);
    function paint() { row.replaceChildren(...Array.from({ length: SIZE }, (_, i) => h(`button.mu-slot${slots[i] ? '.full' : ''}`, { 'data-spot': i, 'aria-label': `Místo ${i + 1}` }, slots[i] ? face(slots[i]) : null))); playBtn.disabled = !full(); }
    async function run2(list, run, times) { const from = now() + 0.2; for (let r = 0; r < times; r++) for (let i = 0; i < SIZE; i++) { const t = from + (r * SIZE + i) * BEAT; CARDS[list[i]][1].forEach((q) => drum(t + q * BEAT)); await until(t + lag()); if (!L.alive(run)) return false; [...row.children].forEach((s, q) => s.classList.toggle('now', q === i)); if (CARDS[list[i]][1].length) drumBtn.flash(); } await wait(BEAT * 1000); [...row.children].forEach((s) => s.classList.remove('now')); return L.alive(run); }
    const playBtn = h('button.btn.green.mu-more', { onclick: async () => {
      if (L.locked || playing || !full()) return; playing = true; carry.clear(); const run = ++L.run; const list = [...slots]; const ok = await run2(list, run, 2); playing = false; if (!ok) return;
      const key = list.join(); if (!st.mine.includes(key)) st.mine = [...st.mine, key].slice(-6); save(); const n = Math.min(2, st.mine.length); count.set(n);
      if (n < 2) { if (!done(2)) keep(0.5); return void say('To je tvůj rytmus! Zkus si ho zaťukat na bubínek. Potom vyměň kartičky a slož jiný.', 'napad'); }
      passed(3); offer('Mám hotovo'); say('Máš dva různé rytmy. Můžeš skládat dál, nebo ťukni na hotovo.', 'napad');
    } }, '▶ Zahrát');
    room.replaceChildren(row, h('div.mu-desk', bank, drumBtn), playBtn, count, L.foot); paint(); count.set(Math.min(2, st.mine.length));
    const mine = () => { slots = done(2) ? [] : [...(st.slots || [])]; paint(); st.met3 = 1; save(); if (done(2)) offer('Hotovo'); say('Slož si vlastní rytmus. Dej kartičku na každé místo.', 'postoj'); };
    if (st.met3 && !again) return mine();
    const mineNow = [...slots]; slots = []; paint(); st.slots = mineNow;
    const demo = (i, c) => () => { slots[i] = c; sfx.pop(); paint(); return wait(500); };
    present([() => L.say('Krok je jeden dlouhý úder.', 'postoj'), () => { taste('krok'); return wait(900); }, () => L.say('Běh jsou dva krátké.'), () => { taste('beh'); return wait(1000); }, () => L.say('A tohle je ticho. I ticho patří do rytmu.', 'premysli'), demo(0, 'krok'), demo(1, 'pst'), demo(2, 'krok'), demo(3, 'pst'), () => run2(slots, L.run, 1)], mine);
  }
  return [pulse, echo, compose];
});
