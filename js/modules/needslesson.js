// Lekce Co rostlina potřebuje: pokus se světlem, pokus s vodou a pomoc rostlinám, kterým něco chybí.
// Podle Montessori: dvě rostliny se liší jen jednou věcí a Bibi posouvá dny. Co se stalo, vidí, nemusí jí to nikdo říkat.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { bit, potScene } from '../garden-art.js';
import { lesson, sparing, rounds, intro, ending, pic, carrier } from '../gardenkit.js';

const SICK = [{ dry: 1, kind: 0 }, { dark: 1, kind: 1 }, { small: 1, kind: 0 }, { dry: 1, dark: 1, kind: 1 }]; // komu co chybí
const LOOK = { dry: 'Listy visí a hlína je popraskaná.', dark: 'Je bledá a natahuje se do dálky.', small: 'Kořeny lezou ven z květináče.' }; const FIX = { dry: ['konev', 'konev', 'Napila se a zvedla listy.'], dark: ['okno', 'okno', 'Na světle zase zezelená.'], small: ['kvetinac', 'větší květináč', 'Ve větším květináči mají kořeny místo.'] };

export const needsLesson = () => partsLesson(lesson({
  id: 'potreby', names: ['Světlo, nebo tma?', 'S vodou, nebo bez?', 'Pomoz rostlinám'], state: { light: 0, water: 0, saved: 0 },
  learned: 'Lekce je hotová. Skleník je otevřený a čekají v něm nová semínka.', again: 'Rostlina potřebuje světlo, vodu, vzduch a místo pro kořeny.',
}), (L) => {
  const { st, room } = L; const say = sparing(L); const pot = (o, cls = '') => h(`div.gd-pot${cls}`, { html: potScene(o) });

  // ---- 1. a 2. část: přiřadit podmínky, posouvat dny, porovnat ----
  function test(part, key, { sides, ask, days, which, right, wrong, done, tips, after }) {
    const r = rounds(L, part, key, 1); let day = 0; const placed = {}; const spots = [0, 1].map((i) => h('div.gd-place', { 'data-spot': i })); const bank = h('div.gd-cards', { 'data-spot': 'bank' }); const cal = h('div.gd-days', ...[1, 2, 3, 4, 5].map((n) => h('i', `${n}`))); const next = h('button.btn.green.gd-time', { disabled: true, onclick: () => { if (!L.locked) tick(); } }, '⏩ Další den'); let asking = false;
    const paint = () => { spots.forEach((e, i) => { const s = placed[i]; e.className = `gd-place${s ? ` c-${s.id}` : ''}`; const tag = s ? h('span.gd-cond', pic(bit(s.pic))) : h('span.gd-cond.empty', '?'); const p = pot({ kind: 0, light: !s || s.light !== false, water: !s || s.water !== false, day }); e.replaceChildren(p, tag); e.onclick = () => { if (asking && !L.locked) answer(i); }; }); [...cal.children].forEach((e, i) => e.classList.toggle('on', i < day)); };
    const carry = carrier(L, { tap: () => {}, drop(el, s) { if (s === bank || day) return; const i = +s.dataset.spot; const q = sides.find((x) => x.id === el.dataset.k); if (placed[i]) bank.append(tool(placed[i])); placed[i] = q; el.remove(); sfx.pop(); paint(); const ok = placed[0] && placed[1]; next.disabled = !ok; if (ok) say(days, 'premysli'); } });
    const tool = (q) => carry.add(h('button.gd-card', { 'data-k': q.id, 'aria-label': q.name }, pic(bit(q.pic)), h('b', q.name)));
    async function tick() {
      day++; sfx.pop(); paint(); L.waitMore(); if (day < 5) return; next.hidden = true; const run = ++L.run; L.locked = true; await wait(900); if (!L.alive(run)) return; L.locked = false; asking = true; spots.forEach((e) => e.classList.add('gd-ask')); say(which, 'premysli');
    }
    async function answer(i) {
      if (placed[i].bad) return void say(wrong, 'premysli'); asking = false; L.locked = true; spots[i].classList.add('on'); const run = ++L.run; r.won(); await L.say(right, 'napad'); await wait(400); if (!L.alive(run)) return;
      if (after) { const bad = placed[0].bad ? 0 : 1; spots[bad].querySelector('.gd-pot').replaceWith(pot({ kind: 0, light: true, water: true, day: 3 })); spots[bad].classList.add('saved'); sfx.ok(); await L.say(after, 'maluje'); if (!L.alive(run)) return; } ending(L, say, part, done);
    }
    const go = () => { L.locked = false; bank.replaceChildren(...sides.map(tool)); paint(); room.replaceChildren(h('div.gd-duo', ...spots), h('div.gd-table', bank, cal, next), r.count, L.foot); L.tips([tips[0], () => (asking ? 'Která má zelené listy a drží rovně?' : tips[1]), () => (asking ? ['Podívej se na tuhle.', spots[placed[0].bad ? 1 : 0]] : bank.children.length ? ['Dej to k jedné z rostlin.', bank.firstChild, spots[placed[0] ? 1 : 0]] : ['Ťukej na další den a sleduj, co se mění.', next])]); say(ask, 'postoj'); }; return go;
  }
  const demo = (o1, o2, words) => { const box = h('div.gd-duo'); return [() => { box.replaceChildren(h('div.gd-place', pot(o1)), h('div.gd-place', pot(o1))); room.replaceChildren(box, L.foot); return L.say(words[0], 'postoj'); }, async () => { await wait(500); box.replaceChildren(h('div.gd-place', pot(o1)), h('div.gd-place', pot(o2))); sfx.pop(); return L.say(words[1], 'napad'); }]; };
  const light = (again) => intro(L, 'sawTest', again, demo({ kind: 1, day: 2 }, { kind: 1, day: 5, happy: true }, ['Když chci něco zjistit, dám dvě stejné rostliny vedle sebe.', 'Změním jen jednu věc a pak je porovnám.']), test(0, 'light', {
    sides: [{ id: 'okno', name: 'na okno', pic: 'okno' }, { id: 'skrin', name: 'do skříně', pic: 'skrin', light: false, bad: 1 }], ask: 'Teď ty. Jednu rostlinu dej na okno a druhou do tmavé skříně. Vodu dostanou obě.', days: 'Co se podle tebe stane? Posouvej dny a dívej se.', which: 'Uběhlo pět dní. Která rostlina je zdravější?',
    right: 'Na světle je zelená a pevná. Ve tmě je bledá a natahuje se, protože hledá světlo.', wrong: 'Je sice dlouhá, ale podívej se na barvu a na tloušťku stonku.', done: 'Rostlina potřebuje světlo.', tips: ['Kde je víc světla?', 'Každé rostlině dej jen jedno místo.'],
  }));
  const water = (again) => intro(L, 'sawWater', again, demo({ day: 3 }, { day: 5, happy: true }, ['Druhý pokus bude s vodou. Obě rostliny stojí na okně.', 'Ta, kterou zalévám, už kvete.']), test(1, 'water', {
    sides: [{ id: 'konev', name: 'zalévat', pic: 'konev' }, { id: 'nic', name: 'nezalévat', pic: 'kvetinac', water: false, bad: 1 }], ask: 'Teď ty. Jednu rostlinu budeš zalévat a druhou ne. Světlo mají obě.', days: 'Hádej, co se stane. Potom posouvej dny.', which: 'Kterou rostlinu bys chtěla doma na okně?', right: 'Ta s vodou drží rovně. Druhá zvadla, protože neměla co pít.', wrong: 'Téhle je něco potřeba. Všimni si listů.', after: 'Neboj, zalila jsem ji. Podívej, už se zvedá.', done: 'Voda drží rostlinu rovně. Zvadlou rostlinu často zachrání zalití.', tips: ['Která rostlina bude mít co pít?', 'Každé rostlině dej jinou kartičku.'],
  }));

  // ---- 3. Pomoz rostlinám ----
  function help(again) {
    const r = rounds(L, 2, 'saved', SICK.length); const o = (q) => ({ kind: q.kind, light: !q.dark, water: !q.dry, day: 3, big: !q.small, roots: !!q.small });
    function deal() {
      const q = { ...SICK[r.k] }; const view = h('div.gd-place.one', { 'data-spot': 0 }); const need = () => Object.keys(FIX).filter((k) => q[k]); const paint = () => view.replaceChildren(pot(o(q))); paint(); L.locked = false;
      const tools = Object.values(FIX).map(([p, name]) => h('button.gd-card', { 'data-k': p, 'aria-label': name }, pic(bit(p)), h('b', name))); const carry = carrier(L, { keep: false, tap: () => {}, drop: (el, s) => { if (s === view) use(el); } }); tools.forEach((t) => carry.add(t)); const find = (k) => tools.find((t) => t.dataset.k === FIX[k][0]);
      async function use(el) {
        const k = Object.keys(FIX).find((x) => FIX[x][0] === el.dataset.k); if (!q[k]) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); return void say(`To jí teď nechybí. ${LOOK[need()[0]]}`, 'premysli'); }
        q[k] = 0; sfx.ok(); paint(); L.waitMore(); if (need().length) return void say(`${FIX[k][2]} Ještě jí ale něco chybí.`, 'postoj'); const run = ++L.run; L.locked = true; view.replaceChildren(pot({ kind: q.kind, day: 5, happy: true })); view.classList.add('on'); const more = r.won(); await L.say(FIX[k][2], 'napad'); await wait(700); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, 2, 'Rostlina neumí mluvit. Ukáže ti ale, co jí chybí.');
      }
      L.tips(['Dívej se na listy, na barvu a na květináč.', () => LOOK[need()[0]], () => ['Zkus tohle.', find(need()[0]), view]]); room.replaceChildren(view, h('div.gd-cards', ...tools), r.count, L.foot); say(['Teď ty. Prohlédni si rostlinu. Co jí asi chybí?', 'A co chybí téhle?', 'Téhle je něco těsné. Pomoz jí.', 'Téhle chybí dvě věci najednou.'][r.k], 'premysli');
    }
    intro(L, 'sawHelp', again, [() => { room.replaceChildren(h('div.gd-place.one', pot({ kind: 0, day: 5 })), L.foot); return L.say('Tahle rostlina je spokojená. Je zelená, stojí rovně a kvete.', 'postoj'); }, () => L.say('Podle toho poznám, když něco není v pořádku.', 'premysli')], deal);
  }
  return [light, water, help];
});
