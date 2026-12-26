// Lekce Veselá a smutná: dur a moll. Jediný kámen o kousek delší promění celou náladu; Bibi ho hledá sama a nakonec staví akordy.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { pitch, now, until, NOTES } from '../tones.js';
import { musicPic } from '../music-art.js';
import { stone } from '../xylophone.js';
import { fresh, isOld, moreMoods, moreTurns, moreChords } from '../music-tasks.js';
import { lesson, sparing, rounds, slots, pic } from '../musickit.js';
import { halfStone, SEMI } from '../notes.js';

// Melodie v půltónech od c1. Dvojice se liší jen tercií, veselá je první.
const PAIR1 = [[[0, 4, 7, 4, 0], [0, 3, 7, 3, 0]], [[5, 7, 9, 10, 12], [5, 7, 8, 10, 12]], [[9, 6, 4, 2, 6, 2], [9, 5, 4, 2, 5, 2]]];
const CHANGE_DEMO = [[0, null, 7], 3, 4]; // [melodie s jedním volným místem, co v něm leží, co tam patří, další kámen na výběr, cíl]
const CHANGE1 = [[[0, 2, null, 2, 0], 4, 3, 6, 'smutna'], [[5, 7, null, 12, 5], 8, 9, 6, 'vesela'], [[2, 9, null, 4, 2], 6, 5, 8, 'smutna']];
const CHORD1 = [[3, [5, 7], 'Zní vesele, je to dur.', 'Teď ty. Postav akord od tónu F. Přidej k němu dva kameny.'], [1, [3, 5], 'Tenhle zní smutně, je to moll.', 'A teď od tónu D.'], [2, [4, 6], 'Také moll, zní smutně.', 'Poslední začíná tónem E.']];

export const moodLesson = () => partsLesson(lesson({
  id: 'nalada', names: ['Která je smutná?', 'Vyměň kámen', 'Postav akord'], state: { felt: 0, changed: 0, built: 0 },
  learned: 'Lekce je hotová. V altánu teď najdeš akordy.', again: 'Veselé se říká dur a smutné moll.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);
  // Melodie a na konci tři hlavní tóny najednou, v akordu je nálada nejvíc slyšet
  async function sing(ks, run, on = () => {}, end = true) { const b = 0.36; const from = now() + 0.12; for (const [i, k] of ks.entries()) { pitch(k, from + i * b, 0.42); await until(from + i * b); if (!L.alive(run)) return false; on(i); } on(-1); if (end) { const t = from + ks.length * b + 0.15; const root = Math.min(...ks); [root, ...ks.filter((k) => k - root === 3 || k - root === 4).slice(0, 1), root + 7].forEach((k) => pitch(k, t, 0.34)); await until(t + 1.1); } return L.alive(run); }

  // ---- 1. Dvě skoro stejné melodie ----
  function feel(again) {
    const PAIR = fresh(L, 0, PAIR1, moreMoods); const r = rounds(L, 0, 'felt', PAIR.length); const top = h('div.mn-pairs'); const bank = h('div.mu-bank.faces', { 'data-spot': 'bank' }); room.replaceChildren(top, bank, r.count, L.foot); let set = []; let b = null; let boxes = [];
    const hear = async (i, run) => { boxes.forEach((q, k) => q.classList.toggle('on', k === i)); const ok = await sing(set[i], run, (n) => [...boxes[i].querySelectorAll('.mu-stone')].forEach((s, k) => s.classList.toggle('now', k === n))); boxes[i].classList.remove('on'); return ok; };
    function lay() {
      room.classList.remove('mn-told'); boxes = set.map((ks, i) => h('button.mn-mood', { 'aria-label': `Melodie ${i + 1}`, onclick: () => { if (!L.locked) hear(i, ++L.run); } }, h('span.mn-play', '🎵'), h('div.mn-mini', ...ks.map((k, q) => { const s = halfStone(k); const d = h(`span.mu-stone${set[0][q] !== set[1][q] ? '.diff' : ''}`, { style: s.getAttribute('style') }, s.firstChild); return d; }))));
      const spots = set.map((_, i) => h('div.mn-spot.big', { 'data-spot': i })); top.replaceChildren(...set.map((_, i) => h('div.mu-pair', boxes[i], spots[i]))); const own = ['vesela', 'smutna'].map((f) => h('button.mn-face', { 'data-f': f, 'aria-label': f === 'vesela' ? 'Veselá' : 'Smutná' }, pic(musicPic(f)))); bank.replaceChildren(...own); b = slots(L, { spots, bank, settled, tap: () => sfx.pop() }); own.forEach(b.add); return { spots, own };
    }
    async function settled(on) {
      const run = ++L.run; if (!b.full()) return; const major = PAIR[r.k][0]; const good = set.every((ks, i) => (on[i].dataset.f === 'vesela') === (ks === major)); await wait(300); if (!L.alive(run)) return;
      if (!good) return void say('Poslechni si je ještě jednou těsně za sebou. Která zní smutněji?', 'premysli');
      L.locked = true; room.classList.add('mn-told'); const more = r.won(); await say('Slyšíš to dobře.', 'napad'); for (const i of [0, 1]) if (!await hear(i, run)) return; if (more) { await wait(700); if (!L.alive(run)) return; L.locked = false; return deal(); } offer('Další část ➜'); say('Podívej se na kameny. Smutná melodie má jeden o kousek delší, nic víc.', 'postoj');
    }
    const deal = () => { set = shuffle(PAIR[r.k]); lay(); L.tips(['Pusť si obě melodie hned po sobě.', 'Která by se hodila k dešti a která ke sluníčku?', () => ['Tahle je smutnější.', boxes[set.indexOf(PAIR[r.k][1])]]]); say(r.k ? 'A tyhle dvě?' : 'Teď ty. Jedna melodie zní vesele a druhá smutně. Dej ke každé obličej.', 'postoj'); };
    if (st.met1 && !again) return deal();
    set = [[7, 11, 14, 11, 7], [7, 10, 14, 10, 7]]; const { spots, own } = lay(); present([() => L.say('Hudba umí být veselá i smutná. Poslouchej.', 'postoj'), () => hear(0, L.run), () => { spots[0].append(own[0]); sfx.pop(); return wait(600); }, () => L.say('A tahle?', 'premysli'), () => hear(1, L.run), () => { spots[1].append(own[1]); sfx.pop(); return wait(600); }], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Proměnit náladu výměnou jednoho kamene ----
  function change(again) {
    const CHANGE = fresh(L, 1, CHANGE1, moreTurns); const old = isOld(L, 1); const r = rounds(L, 1, 'changed', CHANGE.length); const goal = h('div.mn-goal'); const row = h('div.mn-tune'); const bank = h('div.mu-bank.stones', { 'data-spot': 'bank' }); room.replaceChildren(goal, row, bank, r.count, L.foot); let tune = []; let spot = null; let b = null; let want = 0;
    function lay([ks, lies, right, other], aim) {
      tune = ks; want = right; spot = h('div.mu-spot', { 'data-spot': 0 }); row.replaceChildren(...ks.map((k) => (k === null ? spot : Object.assign(halfStone(k), { onclick() { if (!L.locked) this.ring(); } })))); goal.replaceChildren(...(aim ? [pic(musicPic(aim))] : []));
      const first = halfStone(lies); const own = shuffle([right, other].filter((x) => x != null)).map(halfStone); bank.replaceChildren(...own); b = slots(L, { spots: [spot], bank, settled, tap: (el) => el.ring() }); [first, ...own].forEach(b.add); spot.append(first); b.on[0] = first; return own;
    }
    const melody = () => tune.map((k) => (k === null ? +spot.firstChild?.dataset.k : k)); const show = (i) => [...row.children].forEach((s, k) => s.classList.toggle('now', k === i));
    async function settled(on) {
      const run = ++L.run; if (!on[0]) return; const k = +on[0].dataset.k; if (!await sing(melody(), run, show)) return; if (k !== want) return void say(CHANGE[r.k][1] === k ? 'To je zase ta původní nálada.' : 'Zní to zvláštně, ale tuhle náladu nehledáme. Zkus jiný kámen.', 'premysli');
      L.locked = true; const more = r.won(); await say(CHANGE[r.k - 1][4] === 'smutna' ? 'Teď je smutná.' : 'A je z ní veselá!', 'napad'); await wait(500); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Změnila jsi jen jeden tón z celé melodie. Veselé náladě se říká dur a smutné moll.', 'postoj');
    }
    async function deal() { const c = CHANGE[r.k]; lay(c, c[4]); L.tips(['Vyzkoušej postupně všechny kameny.', 'Rozdíl je malý, jen jeden schůdek.', () => ['Zkus tenhle kámen.', bank.querySelector(`[data-k="${want}"]`)]]); const run = L.run; await say(old ? `${r.k ? '' : 'Teď ty. '}${c[4] === 'smutna' ? 'Tahle zní vesele. Vyměň kámen v rámečku, ať zní smutně.' : 'Tahle je smutná. Udělej z ní veselou.'}` : ['Teď ty. Tahle zní vesele. Vyměň kámen v rámečku, ať zní smutně.', 'Tahle je smutná. Udělej z ní veselou.', 'A z téhle veselé zase smutnou.'][r.k], 'postoj'); if (L.alive(run)) sing(melody(), run, show); }
    if (st.met2 && !again) return deal();
    const own = lay(CHANGE_DEMO); present([() => L.say('Tahle melodie zní smutně.', 'postoj'), () => sing(melody(), L.run, show), () => L.say('Prostřední kámen vyměním za trochu kratší.', 'premysli'), () => { bank.append(spot.firstChild); spot.append(own[0]); sfx.pop(); return wait(600); }, () => sing(melody(), L.run, show), () => L.say('A je veselá.', 'napad')], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Akord: tři tóny najednou, vždycky ob jeden kámen ----
  function build(again) {
    const CHORD = fresh(L, 2, CHORD1, moreChords); const old = isOld(L, 2); const r = rounds(L, 2, 'built', CHORD.length); let pick = []; let base = 0; const stones = NOTES.map((_, i) => { const s = stone(i); s.append(h('b.mn-letter', NOTES[i].name)); s.classList.add('named'); s.onclick = () => { if (L.locked || i === base) return void s.ring(); sfx.pop(); s.ring(); pick = pick.includes(i) ? pick.filter((q) => q !== i) : [...pick, i].slice(-3); if (!pick.includes(base)) pick = [base, ...pick.slice(-2)]; paint(); if (pick.length === 3) test(); }; return s; });
    const paint = () => stones.forEach((s, i) => { s.classList.toggle('up', pick.includes(i)); s.classList.toggle('base', i === base); }); const strike = (l) => { const t = now() + 0.03; l.forEach((i) => { stones[i].classList.remove('rung'); void stones[i].offsetWidth; stones[i].classList.add('rung'); pitch(SEMI[i], t, 0.34); }); return wait(1300); };
    room.replaceChildren(h('div.mn-keys.chord', ...stones), r.count, L.foot);
    async function test() {
      const run = ++L.run; await wait(600); if (!L.alive(run) || pick.length < 3) return; L.locked = true; await strike(pick); if (!L.alive(run)) return; const got = [...pick].sort((a, b) => a - b); const [, need, word] = CHORD[r.k];
      if (got.slice(1).join() !== need.join()) { L.locked = false; pick = [base]; paint(); return void say('Tyhle tóny se spolu trochu přetahují. Mezi kameny akordu je vždycky jeden vynechaný.', 'premysli'); }
      const more = r.won(); await say(word, 'napad'); await wait(500); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } for (const [i, l] of CHORD) { await strike([i, ...l]); if (!L.alive(run)) return; } offer('Mám hotovo'); say('Akordy doprovázejí písničky. Hrají je třeba kytara a klavír.', 'postoj');
    }
    const deal = () => { base = CHORD[r.k][0]; pick = [base]; paint(); L.tips(['Od prvního kamene jeden přeskoč a další vyber.', 'Potom zase jeden přeskoč.', () => ['Jsou to tyhle kameny.', ...CHORD[r.k][1].map((i) => stones[i])]]); say(old ? `${r.k ? 'A teď' : 'Teď ty. Postav akord'} od tónu ${NOTES[base].name}.${r.k ? '' : ' Přidej k němu dva kameny.'}` : CHORD[r.k][3], 'postoj'); };
    if (st.met3 && !again) return deal();
    base = 0; pick = [0]; paint(); const add = (i) => () => { pick.push(i); paint(); stones[i].ring(); return wait(700); };
    present([() => L.say('Když zazní víc tónů najednou, je to akord.', 'postoj'), () => { stones[0].ring(); return wait(700); }, () => L.say('Jeden kámen vynechám a další přidám.', 'maluje'), add(2), add(4), () => strike([0, 2, 4]), () => L.say('Tóny C, E a G k sobě patří.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [feel, change, build];
});
