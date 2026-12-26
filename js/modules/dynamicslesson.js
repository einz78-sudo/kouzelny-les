// Lekce Potichu a nahlas: stejná melodie jako myška i medvěd, vlastní nastavení síly a tempa, zesilování a zeslabování.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { bar } from '../tones.js';
import { loudness } from '../music-art.js';
import { fresh, moreTunes, moreGuesses, moreScenes, moreHills } from '../music-tasks.js';
import { lesson, sparing, rounds, pic, quiet } from '../musickit.js';
import { parse, playNotes } from '../notes.js';

const TUNE1 = parse('0 2 4 2 5 4 2 0:2'); export const VOL = [0.09, 0.32, 0.9]; export const BEAT = [0.72, 0.42, 0.22];
const WHO = { mys: ['🐭', 'myška', 0, 2], medved: ['🐻', 'medvěd', 2, 0], snek: ['🐌', 'šnek', 0, 0], kun: ['🐴', 'kůň', 2, 2] }; const GUESS1 = ['medved', 'mys', 'kun', 'snek'];
const SET1 = [['🐱', 'Teď ty. Kočka se pomalu plíží a nikdo ji nesmí slyšet. Jak bude znít?', 0, 0], ['🚂', 'Kolem se řítí vlak.', 2, 2], ['🐘', 'Slon si vykračuje a dupe.', 2, 0], ['🐝', 'Maličká včelka spěchá na květinu.', 0, 2]];
const up = (l) => l[0] === 0 && l[3] === 2 && l.every((v, i) => !i || v >= l[i - 1]);
const HILL1 = [
  { say: 'Teď ty. Průvod je daleko a pomalu jde až k nám. Nastav, jak bude sílit.', ok: up, miss: 'Průvod má začít potichu a u nás být nejhlasitější.', tip: 'První kousek dej na nejslabší a poslední na nejsilnější.' },
  { say: 'Bouřka odchází. Začni nahlas a postupně zeslabuj.', ok: (l) => up([...l].reverse()), miss: 'Na začátku burácí a na konci už je skoro ticho.', tip: 'První kousek dej na nejsilnější a poslední na nejslabší.' },
  { say: 'Ozvěna v horách: zavoláš nahlas a ozve se potichu. Dvakrát za sebou.', ok: (l) => l.join() === '2,0,2,0', miss: 'Zavolání je nahlas, ozvěna potichu.', tip: 'Silně, slabě, silně, slabě.' },
];
const PHRASE = ['0 2 4', '2 4 5', '4 5 4', '2 1 0:2'].map(parse);

export const dynamicsLesson = () => partsLesson(lesson({
  id: 'sila', names: ['Myška, nebo medvěd?', 'Nastav hudbu', 'Zesiluj a zeslabuj'], state: { guessed: 0, set: 0, shaped: 0 },
  learned: 'Lekce je hotová. V altánu teď můžeš měnit sílu i rychlost.', again: 'Potichu se hudebně řekne piano a nahlas forte.',
}), (L) => {
  const { st, room, present, offer } = L; const TUNE = L.me.done.sila ? moreTunes() : TUNE1; const say = sparing(L); const tune = (v, t, run, on) => playNotes(L, run, TUNE, { beat: BEAT[t], hit: (n, at) => bar(n, at, VOL[v]), on });

  // ---- 1. Kdo takhle chodí ----
  function guess(again) {
    const GUESS = fresh(L, 0, GUESS1, moreGuesses); const r = rounds(L, 0, 'guessed', GUESS.length); const ear = h('button.mu-ear.small', { 'aria-label': 'Poslechnout melodii', onclick: () => { if (!L.locked) hear(); } }, h('span', '🎵'));
    const cards = Object.entries(WHO).map(([k, [e, name]]) => h('button.mu-card', { 'data-k': k, 'aria-label': name, onclick: () => { if (!L.locked) pick(k); } }, h('span.emoji', e))); const card = (k) => cards.find((c) => c.dataset.k === k);
    async function hear() { const run = ++L.run; ear.classList.add('on'); await quiet(250); if (L.alive(run)) await tune(WHO[GUESS[r.k]][2], WHO[GUESS[r.k]][3], run); ear.classList.remove('on'); }
    async function pick(k) {
      const run = ++L.run; L.locked = true; ear.classList.remove('on'); card(k).classList.add('on'); const [, , v, t] = WHO[k]; const ok = await tune(v, t, run); card(k).classList.remove('on'); if (!ok) return;
      if (k !== GUESS[r.k]) { L.locked = false; return void say(`Takhle by zněl ${WHO[k][1]}. Bylo to stejně silné a stejně rychlé?`.replace('zněl myška', 'zněla myška'), 'premysli'); }
      const more = r.won(); await say('Ano, zní to stejně.', 'napad'); await wait(300); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Byla to pořád ta samá melodie. Měnila se jen síla a rychlost. Rychlosti se říká tempo.', 'postoj');
    }
    room.replaceChildren(ear, h('div.mu-cards', ...cards), r.count, L.foot);
    async function deal() { L.tips(['Bylo to potichu, nebo nahlas? A pomalu, nebo rychle?', 'Velké zvíře dupe nahlas, malé našlapuje potichu.', () => ['Zkus tohle zvíře.', card(GUESS[r.k])]]); const run = L.run; await say(r.k ? 'Kdo jde teď?' : 'Teď ty. Poslouchej a řekni, kdo takhle chodí.', 'postoj'); if (L.alive(run)) hear(); }
    if (st.met1 && !again) return deal();
    present([() => L.say('Stejnou melodii zahraju dvakrát. Poprvé potichu, tomu se říká piano.', 'postoj'), () => tune(0, 1, L.run), () => L.say('A teď nahlas. To je forte.', 'napad'), () => tune(2, 1, L.run)], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Nastavení síly a tempa podle obrázku ----
  function control(again) {
    const SET = fresh(L, 1, SET1, moreScenes); const r = rounds(L, 1, 'set', SET.length); let v = 1; let t = 1; const pet = h('span.mu-pet'); const track = h('div.mn-road', pet); const place = (i, ms = 0) => { pet.style.transition = `left ${ms}ms linear`; pet.style.left = `${6 + (i / TUNE.length) * 84}%`; };
    const knob = (label, faces, set) => { const bs = faces.map((f, i) => h('button', { 'aria-label': `${label} ${i + 1}`, onclick: () => { if (L.locked) return; sfx.pop(); set(i); paint(); } }, f)); return Object.assign(h('div.mn-knob', h('b', label), ...bs), { bs }); };
    const force = knob('Síla', [1, 2, 3].map((n) => pic(loudness(n))), (i) => { v = i; }); const tempo = knob('Tempo', ['🐌', '🐴', '🐰'].map((e) => h('span.emoji', e)), (i) => { t = i; }); const paint = () => { force.bs.forEach((b, i) => b.classList.toggle('on', i === v)); tempo.bs.forEach((b, i) => b.classList.toggle('on', i === t)); };
    const go = h('button.btn.green.mu-more', { onclick: () => { if (!L.locked) test(); } }, '▶ Zahrát'); room.replaceChildren(track, h('div.mn-ctrl', force, tempo), go, r.count, L.foot);
    const walk = (run) => tune(v, t, run, (i) => { if (i < 0) return; place(i + 1, BEAT[t] * 900); pet.style.setProperty('--b', `${6 + v * 12}px`); pet.classList.remove('hop'); void pet.offsetWidth; pet.classList.add('hop'); });
    async function test() {
      const run = ++L.run; L.locked = true; place(0); await wait(80); if (!await walk(run)) return; const [, , wv, wt] = SET[r.k];
      if (v !== wv || t !== wt) { L.locked = false; return void say(v !== wv && t !== wt ? 'Zkus jinou sílu i tempo.' : v !== wv ? 'Tempo už se hodí. A co síla?' : 'Síla už se hodí. A co tempo?', 'premysli'); }
      const more = r.won(); await say('To je přesně ono!', 'napad'); await wait(300); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Silou a tempem dokáže hudba vyprávět, i když v ní nejsou slova.', 'postoj');
    }
    const scene = (e) => { pet.replaceChildren(h('span.emoji', e)); pet.classList.toggle('turn', ['🐌', '🐴'].includes(e)); place(0); }; const deal = () => { v = t = 1; paint(); scene(SET[r.k][0]); L.tips(['Představ si to. Bylo by to slyšet daleko?', 'Vyber nejdřív sílu, potom tempo.', () => ['Zkus tohle.', force.bs[SET[r.k][2]], tempo.bs[SET[r.k][3]]]]); say(SET[r.k][1], 'postoj'); };
    if (st.met2 && !again) return deal();
    scene('🐸'); v = 1; t = 1; paint(); present([() => L.say('Žabka si skáče na procházce. Není tichá ani hlučná a nespěchá.', 'postoj'), () => L.say('Nastavím střední sílu a střední tempo.', 'maluje'), () => walk(L.run)], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Čtyři kousky melodie, každý s vlastní silou ----
  function shape(again) {
    const HILL = fresh(L, 2, HILL1, moreHills); const r = rounds(L, 2, 'shaped', HILL.length); let l = [1, 1, 1, 1]; const cols = l.map((_, i) => h('div.mn-vol', { 'data-i': i }, ...[2, 1, 0].map((n) => h('button', { 'data-n': n, 'aria-label': `Kousek ${i + 1}, síla ${n + 1}`, onclick: () => { if (L.locked) return; l[i] = n; paint(); playNotes(L, ++L.run, PHRASE[i], { beat: 0.3, hit: (q, at) => bar(q, at, VOL[n]), tail: 0 }); } })))); const paint = () => cols.forEach((c, i) => [...c.children].forEach((b) => b.classList.toggle('on', +b.dataset.n <= l[i])));
    const go = h('button.btn.green.mu-more', { onclick: () => { if (!L.locked) test(); } }, '▶ Zahrát celé'); room.replaceChildren(h('div.mn-vols', ...cols), go, r.count, L.foot);
    async function sing(run) { for (const [i, p] of PHRASE.entries()) { cols.forEach((c, k) => c.classList.toggle('now', k === i)); if (!await playNotes(L, run, p, { beat: 0.38, hit: (n, at) => bar(n, at, VOL[l[i]]), tail: 0 })) return false; } cols.forEach((c) => c.classList.remove('now')); await wait(400); return L.alive(run); }
    async function test() { const run = ++L.run; L.locked = true; if (!await sing(run)) return; if (!HILL[r.k].ok(l)) { L.locked = false; return void say(HILL[r.k].miss, 'premysli'); } const more = r.won(); await say('To bylo slyšet!', 'napad'); await wait(300); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Mám hotovo'); say('Když hudba postupně sílí, říká se tomu crescendo.', 'postoj'); }
    const deal = () => { l = [1, 1, 1, 1]; paint(); L.tips(['Víc barevných políček znamená větší sílu.', HILL[r.k].miss, HILL[r.k].tip]); say(HILL[r.k].say, 'postoj'); };
    if (st.met3 && !again) return deal();
    l = [1, 1, 1, 1]; paint(); present([() => L.say('Tahle melodie má čtyři kousky a každý může být jinak silný.', 'postoj'), () => { l[1] = 2; l[2] = 2; paint(); sfx.pop(); return wait(500); }, () => sing(L.run), () => L.say('Uprostřed to bylo nejsilnější.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [guess, control, shape];
});
