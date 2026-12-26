// Lekce Země a moře: otáčení glóbem, co patří na souš a co do moře, a pokus se špendlíky, čeho je na Zemi víc.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { lesson, sparing, rounds } from '../lightkit.js';
import { carrier } from '../musickit.js';
import { globe, partAt } from '../globe.js';

const FIND = [['more', 'Ťukni na moře.'], ['zeme', 'Ťukni na pevninu.'], ['druha', 'Otoč glóbem na druhou stranu a ťukni na moře tam.'], ['led', 'Najdi místo, kde je bílý led.'], ['zeme', 'A ještě jednou na pevninu, na jinou než předtím.']];
const THINGS = [['🐳', 'velryba', 0], ['🚗', 'auto', 1], ['🐙', 'chobotnice', 0], ['🌳', 'strom', 1], ['⛵', 'plachetnice', 0], ['🐘', 'slon', 1], ['🐠', 'rybka', 0], ['🏠', 'dům', 1]]; // koně a rybu předvádí papoušek
const PINS = 10;

export const earthLesson = () => partsLesson(lesson({
  id: 'zeme', names: ['Otáčej glóbem', 'Pevnina, nebo moře?', 'Čeho je víc?'], state: { found: 0, sorted: 0, pins: '' },
  learned: 'Lekce je hotová. Na ochozu teď najdeš glóbus. Otáčej jím, jak chceš.', again: 'Moře zabírá většinu Země.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Hledání na glóbu ----
  function turn(again) {
    const r = rounds(L, 0, 'found', FIND.length); let free = false; let way = 0; let old = null; let from = 0;
    const g = globe({ tap: hit, moved: (d) => { way += d; if (free && way > 300) { free = false; roamed(); } } }); room.replaceChildren(g.el, r.count, L.foot);
    async function roamed() { const run = ++L.run; await say('Obletěla jsi celou Zemi!', 'napad'); if (L.alive(run)) ask(); }
    function ask() { const [k, t] = FIND[r.k]; [from] = g.at; L.tips([k === 'led' ? 'Kde je na Zemi největší zima?' : 'Moře je modré. Pevnina je zelená, nebo bílá.', () => { if (k === 'led') { g.go(0, -65); return 'Úplně dole na glóbu je Antarktida.'; } if (k === 'druha') { g.go(from + 180, 0); return 'Tohle je druhá strana Země.'; } return 'Otáčej glóbem, dokud neuvidíš, co hledáš. Potom na to ťukni.'; }]); say(t, 'premysli'); }
    async function hit(part, at) {
      if (L.locked || free || !at) return; const k = FIND[r.k][0]; const run = ++L.run; sfx.tap(); g.marks([[...at, part ? '#8cc37b' : '#4f93c4']]); const far = Math.abs(((at[0] - from + 540) % 360 + 360) % 360 - 180);
      const good = { more: !part, zeme: part && part !== 'an' && part !== old, druha: !part && far > 90, led: part === 'an' }[k];
      if (!good) return void L.write(k === 'druha' && !part ? 'To je moře, ale na stejné straně. Otoč glóbem víc.' : part === old && k === 'zeme' ? 'Tady už jsi byla. Najdi jinou pevninu.' : part ? 'Tady bys stála na pevnině.' : 'Tady by to žbluňklo. To je moře.', 'premysli');
      L.locked = true; if (k === 'zeme') old = part; const more = r.won(); await say(k === 'led' ? 'Ano, to je Antarktida, země z ledu.' : part ? 'Ano, tady je pevnina.' : 'Žbluňk! Ano, tady je moře.', 'napad'); await wait(300); if (!L.alive(run)) return; g.marks([]);
      if (more) { L.locked = false; return ask(); } offer('Další část ➜'); say('Glóbus je zmenšená Země. Je kulatá, a tak nemá žádný kraj.', 'postoj');
    }
    const start = () => { if (r.k) return ask(); free = true; way = 0; L.tips(['Polož prst na glóbus a táhni.', 'Zkus táhnout prstem pořád doleva.']); say('Teď ty. Otoč glóbem prstem jednou dokola.', 'postoj'); };
    if (st.met1 && !again) return start();
    present([() => L.say('Tohle je Země. My bydlíme na ní.', 'postoj'), () => g.go(140, 10, 2200), () => L.say('Modrá je moře. Zelená je pevnina, po té se chodí.', 'maluje'), () => { g.go(15, 25, 900); return wait(900); }, () => { g.marks([[15, 50, '#e0574f']]); return L.say('A tady bydlíš ty.', 'napad'); }, () => wait(700)], () => { g.marks([]); st.met1 = 1; save(); start(); });
  }

  // ---- 2. Co je na souši a co v moři: omyl se ukáže sám, auto se potápí a velryba lapá po dechu ----
  function sort(again) {
    const r = rounds(L, 1, 'sorted', 1); const one = h('div.mu-one', { 'data-spot': 'bank' }); let queue = [];
    const land = h('div.mj-zone.land', { 'data-spot': 1 }, h('b', 'Pevnina'), h('div.mu-in')); const sea = h('div.mj-zone.sea', { 'data-spot': 0 }, h('b', 'Moře'), h('div.mu-in')); room.replaceChildren(h('div.mj-zones', land, sea), one, L.foot);
    const item = ([e, name, on]) => h('button.mj-thing', { 'data-on': on, 'aria-label': name }, h('span.emoji', e));
    const carry = carrier(L, { keep: true, tap: () => sfx.pop(), drop(el, s) { if (s === one || el.closest('[data-spot]') === s) return; const fresh = el.parentNode === one; s.querySelector('.mu-in').append(el); el.classList.remove('sink', 'gasp'); sfx.pop(); if (fresh && queue.length) return hand(); if (!one.children.length) check(); } });
    const hand = () => { const el = carry.add(item(queue.shift())); one.replaceChildren(el); carry.hold(el); };
    async function check() {
      const run = ++L.run; await wait(400); if (!L.alive(run)) return; const wrong = [...room.querySelectorAll('.mj-thing')].filter((e) => e.dataset.on !== e.closest('[data-spot]').dataset.spot); wrong.forEach((e) => e.classList.add(e.dataset.on === '1' ? 'sink' : 'gasp'));
      if (wrong.length) return void say(wrong[0].dataset.on === '1' ? 'Něco se potápí! Kam to patří?' : 'Někomu chybí voda. Kam patří?', 'premysli');
      L.locked = true; r.won(); await say('Všichni jsou doma.', 'napad'); await wait(300); if (!L.alive(run)) return; offer('Další část ➜'); say('Kdo žije v moři, potřebuje vodu. Kdo žije na pevnině, potřebuje pevnou zem.', 'postoj');
    }
    const deal = () => { for (const z of [land, sea]) z.querySelector('.mu-in').replaceChildren(); queue = [...THINGS]; hand(); L.tips(['Kde bys to potkala? Na louce, nebo na vlnách?', () => { const el = room.querySelector('.sink, .gasp') || one.firstChild; return el ? ['Ťukni sem.', el, el.dataset.on === '1' ? land : sea] : 'Zkus to.'; }]); say('Teď ty. Ťukni na místo, kam věc patří.', 'postoj'); };
    if (st.met2 && !again) return deal();
    const horse = item(['🐴', 'kůň', 1]); const crab = item(['🦀', 'krab', 0]);
    present([() => { one.replaceChildren(horse); return L.say('Kůň běhá po louce. Patří na pevninu.', 'postoj'); }, () => { land.lastChild.append(horse); sfx.pop(); return wait(700); }, () => { one.replaceChildren(crab); return L.say('Krab žije ve vodě. Patří do moře.', 'premysli'); }, () => { sea.lastChild.append(crab); sfx.pop(); return wait(800); }], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Pokus: glóbus se točí, Bibi ho zastavuje a sčítá, kam padl špendlík ----
  function count(again) {
    let log = L.st.part > 2 ? '' : st.pins || ''; let spin = false; const g = globe({ start: [40, 10], tap: () => { if (spin && !L.locked) halt(); } }); const row = (cls, name) => h(`div.mj-tally.${cls}`, h('b', name), h('div.mj-beads')); const sea = row('sea', 'Moře'); const land = row('land', 'Pevnina');
    const btn = h('button.btn.green.mj-stop', { onclick: () => { if (!L.locked) (spin ? halt() : go()); } }); room.replaceChildren(h('div.mj-exp', g.el, h('div.mj-tallies', sea, land)), h('div.mj-row', btn), L.foot); g.el.append(h('i.mj-aim'));
    const beads = () => { for (const [el, k] of [[sea, 'm'], [land, 'z']]) el.lastChild.replaceChildren(...[...log].filter((c) => c === k).map(() => h('i'))); btn.replaceChildren(spin ? 'Stop!' : log.length ? 'Roztočit znovu' : 'Roztočit'); };
    const tilt = () => Math.asin(Math.random() * 1.9 - 0.95) * 57.3; // každé místo na kouli má stejnou šanci
    function go() { L.run++; spin = true; g.marks([]); const [x] = g.at; g.set(x, tilt()); g.spin(7 + Math.random() * 3); beads(); L.waitMore(); }
    async function halt() {
      const run = ++L.run; spin = false; const at = g.stop(); const part = partAt(...at); g.marks([[...at, part ? '#8cc37b' : '#4f93c4']]); sfx.pop(); log += part ? 'z' : 'm'; if (st.part <= 2) { st.pins = log; L.keep((log.length / PINS) * 0.9); } beads();
      if (log.length < PINS) return void L.write(part ? 'Špendlík je na pevnině.' : 'Špendlík je v moři.', 'postoj'); L.locked = true; btn.hidden = true; L.tips(null); const m = [...log].filter((c) => c === 'm').length; await wait(500); if (!L.alive(run)) return;
      await say(m > 5 ? `V moři je ${m} korálků, na pevnině ${PINS - m}. Moře je víc.` : m === 5 ? 'Tentokrát je to stejně. Při dalším pokusu bude nejspíš víc moře.' : 'Tentokrát vyhrála pevnina. To se při pokusu může stát, moře je ale ve skutečnosti víc.', 'premysli'); if (!L.alive(run)) return;
      const world = h('div.mj-tenths', ...Array.from({ length: 10 }, (_, i) => h(`i${i < 7 ? '.sea' : ''}`))); room.querySelector('.mj-row').replaceChildren(world); L.passed(3); offer('Mám hotovo'); say('Kdybys Zemi rozdělila na deset stejných dílků, moře by jich mělo sedm a pevnina tři.', 'napad');
    }
    const start = () => { beads(); L.tips(['Ťukni na tlačítko. Glóbus se roztočí a dalším ťuknutím ho zastavíš.', () => [spin ? 'Teď ho zastav.' : 'Roztoč ho.', btn]]); say(log ? 'Pokračuj v pokusu.' : 'Teď ty. Co myslíš, bude víc korálků u moře, nebo u pevniny? Zkus to desetkrát.', 'postoj'); };
    if (log.length >= PINS) log = ''; if (st.met3 && !again) return start(); beads();
    present([() => L.say('Čeho je na Zemi víc? Zjistíme to pokusem.', 'premysli'), () => { g.spin(8); return wait(1500); }, () => { g.stop(); g.set(-30, 5); g.marks([[-30, 5, '#4f93c4']]); sfx.pop(); return L.say('Špendlík spadl do moře. Dám korálek k moři.', 'postoj'); }, () => { sea.lastChild.append(h('i')); return wait(900); }], () => { g.marks([]); st.met3 = 1; save(); start(); });
  }
  return [turn, sort, count];
});
