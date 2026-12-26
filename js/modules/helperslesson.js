// Lekce Pomocníci v zahradě: kdo se schovává, co kdo dělá (Bibi sama opyluje, kypří a chytá mšice) a koho zavolat na pomoc.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { bit, flowerArt } from '../garden-art.js';
import { lesson, sparing, rounds, intro, ending, asker, face, pic } from '../gardenkit.js';
import { GUIDES } from '../guides.js';

const WHO = { vcela: { id: 'vcela', name: 'včela', e: '🐝' }, zizala: { id: 'zizala', name: 'žížala', pic: bit('zizala') }, beruska: { id: 'beruska', name: 'beruška', e: '🐞' }, jezek: { id: 'jezek', name: 'ježek', e: '🦔' }, motyl: { id: 'motyl', name: 'motýl', e: '🦋' } };
// [x, y v procentech, čím je přikrytý, kdo tam je (nikdo = prázdno)]
const HIDE = [[14, 70, 'kamen', 'zizala'], [36, 78, 'list', null], [56, 66, 'kvet', 'vcela'], [80, 76, 'listi', 'jezek'], [30, 46, 'list', 'beruska'], [70, 42, 'kvet', 'motyl'], [90, 50, 'kamen', null]];
const FOUND = { zizala: 'Žížala! Bydlí v hlíně.', vcela: 'Včela! Sedí v květu.', jezek: 'Ježek! Přes den spí v listí.', beruska: 'Beruška! Hledá na listu mšice.', motyl: 'Motýl! Pije sladkou šťávu z květu.' };
const CALL = [
  { ok: ['beruska'], art: () => h('div.gd-trouble', pic(flowerArt('ruze')), pic(bit('msice'))), ask: 'Růži olezly mšice a pijí z ní šťávu. Koho zavoláš?', right: 'Beruška sní za den desítky mšic.' }, { ok: ['zizala'], art: () => h('div.gd-trouble', pic(bit('hlina')), pic(bit('lopatka'))), ask: 'Hlína je tvrdá jako kámen. Kořeny se nemají kudy protáhnout. Kdo pomůže?', right: 'Žížala dělá v hlíně chodbičky. Projde jimi vzduch i voda.' },
  { ok: ['vcela', 'motyl'], art: () => h('div.gd-trouble', h('span.emoji', '🌸'), h('span.emoji', '🌸'), h('span.emoji', '🍎')), ask: 'Jabloň kvete a chce mít jablka. Kdo jí přenese pyl z květu na květ?', right: (q) => (q.id === 'vcela' ? 'Včela přenáší pyl. Umí to i motýl.' : 'Motýl přenáší pyl. Nejvíc ho ale přenese včela.') }, { ok: ['jezek'], art: () => h('div.gd-trouble', h('span.emoji', '🌙'), h('span.emoji', '🍃')), ask: 'V noci lezou po záhonu brouci a housenky. Který lovec v noci nespí?', right: 'Ježek loví v noci a přes den spí.' },
];

export const helpersLesson = () => partsLesson(lesson({
  id: 'pomocnici', names: ['Kdo se tu schovává?', 'Co kdo dělá?', 'Koho zavoláš?'], state: { found: 0, worked: 0, called: 0 },
  learned: 'Lekce je hotová. Na zahradě ožil hmyzí domeček.', again: 'Včela opyluje, žížala kypří hlínu a beruška loví mšice.',
}), (L) => {
  const { st, room } = L; const say = sparing(L); const cover = (k) => (k === 'kamen' ? pic(bit('kamen')) : k === 'listi' ? h('span.emoji', '🍃🍃') : k === 'kvet' ? pic(flowerArt('tulipan')) : h('span.emoji', '🍃'));

  // ---- 1. Najdi je ----
  function find(again) {
    const all = HIDE.filter((q) => q[3]).length; const r = rounds(L, 0, 'found', 1); let n = 0; const row = h('div.gd-row.gd-foundrow');
    const deal = () => {
      const els = HIDE.map(([x, y, c, who]) => { const b = h(`button.gd-hide.k-${c}`, { 'aria-label': 'Podívat se pod to', style: `left:${x}%;top:${y}%`, onclick: () => { if (L.locked || b.classList.contains('up')) return; b.classList.add('up'); L.waitMore(); if (!who) { sfx.tap(); return L.write('Tady nikdo není. Zkus to jinde.', 'premysli'); } sfx.ok(); row.append(h('div.gd-card.small', face(WHO[who]), h('b', WHO[who].name))); n++; if (n < all) return void L.say(FOUND[who], 'postoj'); last(who); } }, who ? h('span.gd-in2', face(WHO[who])) : null, h('span.gd-lid', cover(c))); b.who = who; return b; });
      L.locked = false; room.replaceChildren(h('div.gd-meadow', ...els), row, L.foot); L.tips(['Kde bys spala, kdybys byla úplně malá?', 'Zvedni kámen, podívej se pod listy a do květů.', () => ['Zkus to tady.', els.find((b) => b.who && !b.classList.contains('up'))]]); say('Teď ty. Najdi pět pomocníků. Ťukni a zvedni, co je přikrývá.', 'postoj');
    };
    async function last(who) { const run = ++L.run; L.locked = true; await L.say(FOUND[who], 'postoj'); if (!L.alive(run)) return; r.won(); ending(L, say, 0, 'Našla jsi všechny. Každý z nich zahradě pomáhá.'); }
    intro(L, 'sawFind', again, [() => { const lid = h('button.gd-hide.k-listi', { style: 'left:50%;top:60%' }, h('span.gd-in2', h('span.emoji', '🐌')), h('span.gd-lid', cover('listi'))); room.replaceChildren(h('div.gd-meadow', lid), L.foot); return L.say('V zahradě se schovávají pomocníci. Podívám se pod listí.', 'postoj'); }, () => { room.querySelector('.gd-hide').classList.add('up'); sfx.ok(); return wait(700); }, () => L.say('To je můj bratranec. Uklízí spadané listí, protože ho jí.', 'napad')], deal);
  }

  // ---- 2. Práce: Bibi vede včelu, žížalu a berušku prstem. goals = místa, kterých se mají dotknout. ----
  function work(again) {
    const JOBS = [
      { who: 'vcela', cls: 'sky', ask: 'Teď ty. Veď včelu prstem z květu na květ.', goals: [[18, 30], [40, 62], [62, 28], [84, 58]], before: () => h('span.emoji', '🌸'), after: () => h('span.emoji', '🍎'), done: 'Včela přenesla pyl a z květů jsou jablka. Říká se tomu opylení.' },
      { who: 'zizala', cls: 'soil', ask: 'Veď žížalu hlínou. Rozdrobí všechny tvrdé hroudy.', goals: [[22, 44], [40, 74], [58, 40], [74, 72], [88, 46]], before: () => pic(bit('kamen'), '.clod'), after: () => h('i.gd-crumb'), done: 'V hlíně jsou chodbičky. Kořeny teď dostanou vzduch i vodu.' },
      { who: 'beruska', cls: 'leafy', ask: 'Mšice pijí z listu šťávu. Doveď k nim berušku.', goals: [[24, 34], [44, 66], [66, 30], [82, 64]], before: () => pic(bit('msice')), after: () => null, done: 'List je čistý. Beruška má plné bříško a rostlina má klid.' },
    ];
    const r = rounds(L, 1, 'worked', JOBS.length);
    function deal() {
      const j = JOBS[r.k]; L.locked = false; const field = h(`div.gd-field.f-${j.cls}`); const goals = j.goals.map(([x, y]) => { const e = h('span.gd-goal', { style: `left:${x}%;top:${y}%` }, j.before()); e.at = [x, y]; return e; }); const me = h('span.gd-hero', face(WHO[j.who])); let pos = [8, 84]; let id = null; const place = () => { me.style.left = `${pos[0]}%`; me.style.top = `${pos[1]}%`; }; place(); field.append(...goals, me);
      const move = (e) => { const q = field.getBoundingClientRect(); const x = Math.max(4, Math.min(96, ((e.clientX - q.left) / q.width) * 100)); const y = Math.max(6, Math.min(94, ((e.clientY - q.top) / q.height) * 100)); me.classList.toggle('left', x < pos[0] - 0.2); pos = [x, y]; place(); if (j.cls === 'soil') field.prepend(h('i.gd-tunnel', { style: `left:${x}%;top:${y}%` })); for (const g of goals) if (!g.did && Math.hypot(((g.at[0] - x) / 100) * q.width, ((g.at[1] - y) / 100) * q.height) < 52) hit(g); };
      const hit = (g) => { g.did = 1; sfx.pop(); const a = j.after(); g.replaceChildren(...(a ? [a] : [])); g.classList.add('gd-did'); L.waitMore(); if (goals.every((x) => x.did)) end(); };
      field.addEventListener('pointerdown', (e) => { if (L.locked || id !== null) return; e.preventDefault(); id = e.pointerId; try { field.setPointerCapture(id); } catch (err) { /* už je pryč */ } move(e); }); field.addEventListener('pointermove', (e) => { if (e.pointerId === id && !L.locked) move(e); }); for (const t of ['pointerup', 'pointercancel']) field.addEventListener(t, (e) => { if (e.pointerId === id) id = null; });
      async function end() { const run = ++L.run; L.locked = true; const more = r.won(); await L.say(j.done, 'napad'); await wait(700); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, 1, 'Včela opyluje, žížala kypří a beruška loví mšice.'); }
      L.tips(['Polož prst na pomocníka a posouvej ho.', 'Na každém místě se zastav, dokud se něco nezmění.', () => ['Ještě sem.', goals.find((g) => !g.did)]]); room.replaceChildren(field, r.count, L.foot); say(j.ask, 'postoj');
    }
    intro(L, 'sawWork', again, [() => { room.replaceChildren(h('div.gd-field.f-leafy', h('span.gd-hero', { style: 'left:20%;top:50%' }, pic(GUIDES.garden.pic)), h('span.gd-goal', { style: 'left:74%;top:52%' }, h('span.emoji', '🍃'))), L.foot); return L.say('Já v zahradě taky pracuju. Zvolna si dolezu pro spadaný list.', 'postoj'); }, async () => { const m = room.querySelector('.gd-hero'); m.style.transition = 'left 1.6s'; m.style.left = '70%'; await wait(1700); room.querySelector('.gd-goal').replaceChildren(); sfx.pop(); await wait(400); }, () => L.say('Snědl jsem ho a zahrada je zase uklizená.', 'napad')], deal);
  }

  // ---- 3. Koho zavoláš? ----
  function call(again) {
    intro(L, 'sawCall', again, [() => { room.replaceChildren(h('div.gd-view', h('div.gd-trouble', h('span.emoji', '🍃'), h('span.emoji', '🍃'), h('span.emoji', '🐌'))), L.foot); return L.say('Když je na záhonu moc spadaného listí, zavolej mě.', 'postoj'); }, () => L.say('Když má zahrada jiné trápení, pomůže někdo jiný.', 'premysli')], () => asker(L, say, { part: 2, key: 'called', cards: Object.values(WHO), tasks: CALL, view: (t) => t.art(), nudge: 'Ten umí něco jiného. Vzpomeň si, co kdo dělá.', done: 'Zahradník má spoustu malých pomocníků. Stačí je nerušit.', tips: ['Co kdo dělal v minulé části?', 'Kdo by si na tom pochutnal, nebo kdo tam bydlí?'] }));
  }
  return [find, work, call];
});
