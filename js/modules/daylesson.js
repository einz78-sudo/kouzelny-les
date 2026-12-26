// Lekce Co potřebuje moje tělo: jídlo, pohyb a odpočinek, vlastní den a signály, které tělo posílá.
// Den nemá jedno správné řešení. Tělo po vyzkoušení samo řekne, co mu chybělo. O jídle se nemluví jako o dobrém a špatném.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { doll } from '../puppet.js';
import { bodyScene } from '../garden-art.js';
import { lesson, sparing, rounds, intro, ending, sorter, asker, carrier } from '../gardenkit.js';
import { GUIDES } from '../guides.js';

const NEED = [{ id: 'jidlo', name: 'Jídlo a pití', e: '🍲' }, { id: 'pohyb', name: 'Pohyb', e: '🏃' }, { id: 'klid', name: 'Odpočinek', e: '💤' }];
const THINGS = [{ id: 'chleba', name: 'chléb', e: '🍞', to: 'jidlo' }, { id: 'kolo', name: 'jízda na kole', e: '🚲', to: 'pohyb' }, { id: 'pohadka', name: 'pohádka', e: '📖', to: 'klid' }, { id: 'voda', name: 'voda', e: '💧', to: 'jidlo' }, { id: 'spanek', name: 'spánek', e: '💤', to: 'klid' }, { id: 'kolobezka', name: 'koloběžka', e: '🛴', to: 'pohyb' }, { id: 'jablko', name: 'jablko', e: '🍎', to: 'jidlo' }, { id: 'mic', name: 'hra s míčem', e: '🏀', to: 'pohyb' }, { id: 'medvidek', name: 'mazlení', e: '🧸', to: 'klid' }];
const TIMES = ['ráno', 'dopoledne', 'poledne', 'odpoledne', 'večer', 'noc']; const DO = { jidlo: ['jídlo', '🍲', 'raduje'], pohyb: ['pohyb', '🏃', 'raduje'], uceni: ['učení', '📐', 'premysli'], klid: ['odpočinek', '📖', 'sedi'], spanek: ['spánek', '💤', 'spi'] };
const LACK = { jidlo: 'V břiše mi kručí.', pohyb: 'Nohy se mi vrtí, chtěly by se proběhnout.', klid: 'Hlava je unavená, potřebovala by chvíli klidu.', spanek: 'V noci jsem nespala a zavírají se mi oči.' };
const SIGNAL = [
  { ok: ['najist'], ask: 'V břiše to kručí. Co ti tělo říká?', at: [150, 236, 34], right: 'Tělo si říká o jídlo.' }, { ok: ['napit'], ask: 'V puse je sucho. Co tělo potřebuje?', at: [150, 124, 26], right: 'Tělo má žízeň. Voda pomůže.' }, { ok: ['vyspat'], ask: 'Zíváš a mneš si oči. Co tělo chce?', at: [150, 92, 42], right: 'Tělo je ospalé.' },
  { ok: ['probehnout'], ask: 'Dlouho jsi seděla a nohy se vrtí. Co jim pomůže?', at: [150, 346, 50], right: 'Nohy se chtějí hýbat.' }, { ok: ['oblect'], ask: 'Máš husí kůži a drkotají ti zuby. Co uděláš?', at: [150, 216, 74], right: 'Tělu je zima. Obleč se.' },
];
const HELP = [{ id: 'najist', name: 'najíst se', e: '🍲' }, { id: 'napit', name: 'napít se', e: '💧' }, { id: 'vyspat', name: 'vyspat se', e: '🛏️' }, { id: 'probehnout', name: 'proběhnout se', e: '🏃' }, { id: 'oblect', name: 'obléct se', e: '🧢' }];

export const dayLesson = () => partsLesson(lesson({
  id: 'den', names: ['Co tělo potřebuje?', 'Můj den', 'Co mi tělo říká?'], state: { sorted: 0, day: 0, heard: 0 },
  learned: 'Lekce je hotová. Na zahradě teď stojí houpačka.', again: 'Když se ty staráš o tělo, ono se stará o tebe.',
}), (L) => {
  const { st, room } = L; const say = sparing(L);
  function sort(again) {
    intro(L, 'sawSort', again, [() => { room.replaceChildren(h('div.gd-self', doll('holka', 'raduje')), L.foot); return L.say('Bibi skáče. To je pohyb, ten tělo potřebuje každý den.', 'postoj'); }, () => { room.firstChild.firstChild.mood('spi'); return L.say('Potom potřebuje zase odpočinek.', 'premysli'); }], () => sorter(L, say, { part: 0, key: 'sorted', baskets: NEED, items: THINGS, ask: 'Teď ty. Co je jídlo a pití, co pohyb a co odpočinek?', off: 'Podívej se na to orámované. Co přitom tělo dělá?', done: 'Tělo potřebuje všechno: jídlo a pití, pohyb i odpočinek.', tips: ['Co přitom tvoje tělo dělá? Jí, hýbe se, nebo odpočívá?', 'Zkus to zahrát. Jsi u toho zadýchaná?'] }));
  }

  // ---- 2. Den ze šesti částí ----
  function day(again) {
    const r = rounds(L, 1, 'day', 1); const plan = []; const girl = doll('holka', 'stoji'); const NEEDS = ['jidlo', 'pohyb', 'klid', 'spanek'];
    const spots = TIMES.map((t, i) => h(`div.gd-hour${i > 4 ? '.h-noc' : ''}`, { 'data-spot': i }, h('b', t), h('div.gd-in'))); const meter = h('div.gd-needs', ...NEEDS.map((k) => h('span', { 'data-n': k }, h('span.emoji', DO[k][1]), h('b', DO[k][0])))); const go = h('button.btn.green.gd-time', { disabled: true, onclick: () => { if (!L.locked) live(); } }, '▶ Vyzkoušet den');
    const carry = carrier(L, { tap: () => {}, drop(el, s) { const from = el.closest('.gd-hour'); if (s === bank) { if (from) { plan[+from.dataset.spot] = null; el.remove(); } return paint(); } const i = +s.dataset.spot; const k = el.dataset.k; if (from) { plan[+from.dataset.spot] = null; } plan[i] = k; sfx.pop(); draw(); } });
    const chip = (k) => carry.add(h('button.gd-card.tool', { 'data-k': k, 'aria-label': DO[k][0] }, h('span.emoji', DO[k][1]), h('b', DO[k][0]))); const bank = h('div.gd-cards', { 'data-spot': 'bank' }, ...Object.keys(DO).map(chip));
    const has = (k) => plan.includes(k); const paint = () => { meter.querySelectorAll('[data-n]').forEach((e) => e.classList.toggle('on', has(e.dataset.n))); go.disabled = TIMES.some((_, i) => !plan[i]); L.waitMore(); }; const draw = () => { spots.forEach((s, i) => s.lastChild.replaceChildren(...(plan[i] ? [chip(plan[i])] : []))); paint(); };
    async function live() {
      const run = ++L.run; L.locked = true; sfx.tap(); for (const [i, k] of plan.entries()) { spots.forEach((s, n) => s.classList.toggle('now', n === i)); girl.mood(DO[k][2]); await wait(1100); if (!L.alive(run)) return; } spots.forEach((s) => s.classList.remove('now')); girl.mood('stoji');
      const miss = NEEDS.filter((k) => !has(k)); if (miss.length) { L.locked = false; girl.mood('premysli'); return void L.say(`${LACK[miss[0]]} Zkus den trochu změnit.`, 'premysli'); }
      const late = plan[5] !== 'spanek'; r.won(); girl.mood('raduje'); await L.say(late ? 'Tělo má všechno. V noci by sice radši spalo, ale den to byl pěkný.' : 'V takovém dni má tělo všechno, co potřebuje.', 'napad'); if (!L.alive(run)) return; ending(L, say, 1, 'Každý den může vypadat jinak. Důležité je na nic nezapomenout.');
    }
    const deal = () => { L.locked = false; room.replaceChildren(h('div.gd-daytop', h('div.gd-girl', girl), h('div.gd-hours', ...spots)), h('div.gd-table', bank), h('div.gd-table', meter, go), L.foot); paint(); L.tips(['Co děláš ty hned po probuzení?', 'Obrázky dole svítí, když je na ně v tvém dni místo.', () => { const k = NEEDS.find((x) => !has(x)); const i = TIMES.findIndex((_, n) => !plan[n]); return k ? [`V tvém dni ještě chybí ${DO[k][0]}.`, bank.querySelector(`[data-k=${k}]`), spots[k === 'spanek' ? 5 : i < 0 ? 4 : i]] : i >= 0 ? ['Tady je ještě volno.', spots[i]] : ['Vyzkoušej ho.', go]; }]); say('Teď ty. Slož Bibi celý den, jak chceš. Kartičky se dají použít víckrát.', 'postoj'); };
    intro(L, 'sawDay', again, [() => { room.replaceChildren(h('div.gd-self', h('img', { src: GUIDES.garden.pic, alt: '' })), L.foot); return L.say('Můj den: ráno snídám, potom zalévám záhony a v poledne odpočívám ve stínu.', 'postoj'); }, () => L.say(GUIDES.garden.day, 'napad')], deal);
  }
  function signals(again) {
    const body = (at) => h('div.gd-signal', { html: bodyScene(undefined, [], at ? `<circle class="gd-pulse" cx="${at[0]}" cy="${at[1]}" r="${at[2]}" fill="#ff9d2e" fill-opacity=".35" stroke="#ff8c28" stroke-width="6"/>` : '') });
    intro(L, 'sawSignals', again, [() => { room.replaceChildren(h('div.gd-self', h('img', { src: GUIDES.garden.pic, alt: '' })), L.foot); return L.say('Když se mi na sluníčku točí hlava, tělo mi říká: schovej se do stínu.', 'postoj'); }, () => L.say('Tělo neumí mluvit. Posílá ale znamení.', 'premysli')], () => asker(L, say, { part: 2, key: 'heard', cards: HELP, tasks: SIGNAL, view: (t, won) => body(won ? null : t.at), nudge: 'To by tělu teď nepomohlo. Vzpomeň si, kdy se ti to stalo.', done: 'Když tělo posílá znamení, stačí ho poslechnout. A když tě něco bolí, řekni to dospělému.', tips: ['Kdy se to stalo tobě? Co ti tehdy pomohlo?', 'Podívej se, které místo na těle svítí.'] }));
  }
  return [sort, day, signals];
});
