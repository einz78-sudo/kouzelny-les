// Most přes desítku – 2. kapitola počítání (průvodce Kumula).
// Montessori: zlatá desítková tyčinka + jednotlivé korálky (desítkové tabulky), desítkový rámeček
// a doplnění do desítky. Od konkrétního (korálky) k abstraktnímu (číslice).
import { h, rand, wiggle, wait, pick, pickNew, chance } from '../ui.js';
import { runExercise } from '../engine.js';
import { speak, sfx } from '../speech.js';
import { NUM, beads, numberChoices, numberButtons, range, pairs } from './math.js';
import { planks } from './planks.js';
import { numbers } from '../tiles.js';

const sayK = (t) => speak(t, 'kumula');
// Desítková tyčinka: deset zlatých korálků spojených drátkem.
const tenBar = (small = false) => h('div.tenbar' + (small ? '.small' : ''), ...Array.from({ length: 10 }, () => h('i')));
const units = (n, cls = '', small = false) => beads(n, cls, small);
// Číslo jako desítka a jednotky.
const asBeads = (n, small = false, cls = '') => h('div.teenview' + (small ? '.small' : ''), n >= 10 ? tenBar(small) : null, units(n >= 10 ? n - 10 : n, cls, small));
// Desítkový rámeček: 2 řady po 5 políčkách.
function tenFrame(a, b = 0) {
  return h('div.tenframe', ...Array.from({ length: 10 }, (_, k) => h('i', { class: k < a ? 'pink' : k < a + b ? 'blue' : '' })));
}

// --- Desítka a jednotky: kolik je to? ---
export function teenRound(stage, api) {
  const n = pickNew(range(11, 19), (x) => `m:${x}`); const u = n - 10;
  api.say('Kolik je to dohromady? Tyčinka je deset.');
  stage.append(asBeads(n));
  numberButtons(stage, api, n, numberChoices(n, 11, 19), `m:${n}`, () => ['Tyčinka je deset. A', `${NUM[u]}.`, 'Kolik je deset a', `${NUM[u]}?`], `10 + ${u} = ${n}`);
}
export function teen(node) {
  runExercise({ area: node.area, node, rounds: 6, intro: 'Vrrr! Vítej u mostu! Deset korálků se spojí do jedné zlaté tyčinky. To je desítka.', round: (s, i, api) => teenRound(s, api) });
}

// --- Postav číslo: přidávej korálky k desítce ---
export function teenbuildRound(stage, api) {
  return new Promise((resolve) => {
    const n = pickNew(range(11, 19), (x) => `m:${x}`); let u = 0;
    const row = h('div.bead-row');
    const view = h('div.teenview', tenBar(), row);
    const count = h('b', '10');
    const add = h('button.btn.big', '+ korálek');
    const done = h('button.btn.big.pink', 'Hotovo ✔');
    const redraw = () => { row.replaceChildren(...Array.from({ length: u }, (_, k) => { const b = h('div.bead'); b.addEventListener('click', () => { u--; sfx.pop(); redraw(); }); return b; })); count.textContent = 10 + u; };
    add.addEventListener('click', () => { if (u >= 9) return; u++; sfx.pop(); sayK(`${NUM[10 + u]}.`); redraw(); });
    done.addEventListener('click', async () => {
      if (10 + u === n) { await api.ok(`m:${n}`, ['Ano!', `${NUM[n]}.`], String(n)); resolve(); } else { wiggle(view); api.miss(`m:${n}`, 10 + u > n ? 'Je tam moc korálků. Ťukni na korálek a vrátí se pryč.' : 'Ještě chybí korálky. Přidej je.'); }
    });
    api.say(['Postav číslo', `${NUM[n]}.`, 'Desítku už máš, přidej korálky.']);
    stage.append(h('div', { style: 'font-size:96px;font-weight:900' }, ...numbers(n)), view, h('div.row', add, done));
  });
}
export function teenbuild(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Hop hop! Postavíme čísla z desítky a korálků.', round: (s, i, api) => teenbuildRound(s, api) });
}

// --- Číselná řada: které číslo chybí? ---
export function lineRound(stage, api) {
  const miss = pickNew(range(1, 18), (x) => `m:${x}`); const start = Math.min(14, Math.max(0, miss - rand(1, 4)));
  const q = h('div.q', '?');
  api.say('Které číslo chybí v řadě?');
  stage.append(h('div.numline', ...Array.from({ length: 6 }, (_, k) => (start + k === miss ? q : h('span', ...numbers(start + k))))));
  numberButtons(stage, api, miss, numberChoices(miss, 0, 20), `m:${miss}`, () => 'Počítej po jedné od začátku řady.');
}
export function line(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Vrrr! Čísla stojí v řadě jako kamínky na mostě.', round: (s, i, api) => lineRound(s, api) });
}

// --- Porovnej do 20 ---
export function compare20Round(stage, api) {
  const a = rand(5, 20); const b = chance(0.2) ? a : rand(5, 20);
  const sign = a > b ? '>' : a < b ? '<' : '=';
  const q = h('div.q', '?');
  api.say('Které znaménko patří doprostřed?');
  stage.append(h('div', { style: 'display:flex;align-items:center;gap:30px' },
    h('div.col', asBeads(a, true), h('div', { style: 'font-size:70px;font-weight:900' }, ...numbers(a))), q,
    h('div.col', asBeads(b, true, 'blue'), h('div', { style: 'font-size:70px;font-weight:900' }, ...numbers(b)))));
  stage.append(h('div.row', ...['<', '=', '>'].map((s) => {
    const c = h('button.card.sign', s);
    c.addEventListener('click', () => {
      if (s === sign) { q.textContent = s; q.style.background = '#c6f0c0'; api.ok(`c:${sign}`, [NUM[a], s === '=' ? 'se rovná' : s === '>' ? 'je větší než' : 'je menší než', `${NUM[b]}.`], `${a} ${s} ${b}`); } else { wiggle(c); api.miss(null, 'Porovnej nejdřív desítky, pak korálky.'); }
    });
    return c;
  })));
}
export function compare20(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Hop hop! Porovnáme větší čísla. Zobáček chce to větší!', round: (s, i, api) => compare20Round(s, api) });
}

// --- Sčítání do 20 bez přechodu ---
export function add20Round(stage, api) {
  const [a, b] = pickNew(pairs(range(11, 18), (x) => range(1, 19 - x)), ([x, y]) => `ex:${x}+${y}`);
  api.say(['Kolik je', NUM[a], 'a', `${NUM[b]}?`]);
  stage.append(h('div.row', { style: 'align-items:center;gap:20px' }, asBeads(a, true), h('div', { style: 'font-size:60px;font-weight:900' }, '+'), units(b, 'blue', true)));
  stage.append(h('div.eq', ...numbers(`${a} + ${b} = `), h('div.q', '?')));
  numberButtons(stage, api, a + b, numberChoices(a + b, 11, 20), `ex:${a}+${b}`, () => 'Desítku nech být a sečti jen korálky.', `${a} + ${b} = ${a + b}`);
}
export function add20(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Vrrr! Sčítání do dvaceti. Desítka zůstane, přidáváme korálky.', round: (s, i, api) => add20Round(s, api) });
}

// --- Odčítání do 20 bez přechodu ---
export function sub20Round(stage, api) {
  const [a, b] = pickNew(pairs(range(12, 19), (x) => range(1, x - 10)), ([x, y]) => `ex:${x}-${y}`); const u = a - 10;
  const row = h('div.bead-row.small'); for (let k = 0; k < u; k++) row.append(h('div.bead' + (k >= u - b ? '.gone' : '')));
  api.say(['Kolik je', NUM[a], 'bez', `${NUM[b]}?`]);
  stage.append(h('div.teenview.small', tenBar(true), row), h('div.eq', ...numbers(`${a} − ${b} = `), h('div.q', '?')));
  numberButtons(stage, api, a - b, numberChoices(a - b, 10, 19), `ex:${a}-${b}`, () => 'Desítka zůstává. Spočítej korálky, které svítí.', `${a} − ${b} = ${a - b}`);
}
export function sub20(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Hop hop! Odčítání do dvaceti. Desítka zůstane, korálky se odkutálí.', round: (s, i, api) => sub20Round(s, api) });
}

// --- Doplň do desítky ---
export function make10Round(stage, api) {
  const a = pickNew(range(1, 9), (x) => `ex:10-${x}`);
  api.say(['V rámečku je', `${NUM[a]}.`, 'Kolik chybí do deseti?']);
  stage.append(tenFrame(a), h('div.eq', ...numbers(`${a} + `), h('div.q', '?'), ...numbers(' = 10')));
  numberButtons(stage, api, 10 - a, numberChoices(10 - a, 1, 9), `ex:10-${a}`, () => 'Spočítej prázdná políčka v rámečku.', `${a} + ${10 - a} = 10`);
}
export function make10(node) {
  runExercise({ area: node.area, node, rounds: 6, intro: 'Vrrr! Kamarádi desítky: kolik chybí, aby byl rámeček plný?', round: (s, i, api) => make10Round(s, api) });
}

// --- Přes desítku: 8 + 5 = 8 + 2 + 3 ---
// Rozklad dělá dítě samo: ťukáním přenáší modré korálky do rámečku, dokud není plný.
export function crossRound(stage, api) {
  const [a, b] = pickNew(pairs(range(5, 9), (x) => range(11 - x, 9)), ([x, y]) => `ex:${x}+${y}`); const fill = 10 - a; const rest = b - fill;
  let moved = 0;
  const left = h('div.slotbox'); const right = h('div.slotbox'); const hint = h('div.hint', ' ');
  const redraw = () => {
    left.replaceChildren(tenFrame(a, moved));
    const row = units(b - moved, 'blue', true);
    row.classList.toggle('movable', moved < fill);
    row.addEventListener('click', () => {
      if (moved >= fill) { wiggle(left); return; }
      moved++; sfx.pop(); redraw();
    });
    right.replaceChildren(row);
    if (moved === fill) hint.textContent = `${a} + ${fill} = 10, a ještě ${rest}`;
  };
  redraw();
  api.say(['Kolik je', NUM[a], 'a', `${NUM[b]}?`, 'Nejdřív doplň desítku.']);
  stage.append(h('div.row', { style: 'align-items:center;gap:20px' }, left, h('div', { style: 'font-size:50px;font-weight:900' }, '+'), right), hint,
    h('div.eq', ...numbers(`${a} + ${b} = `), h('div.q', '?')));
  numberButtons(stage, api, a + b, numberChoices(a + b, 11, 18), `ex:${a}+${b}`, () => (moved < fill ? 'Nejdřív doplň desítku.' : ['Rámeček je plný, to je deset. A ještě', `${NUM[rest]}.`]), `${a} + ${b} = ${a + b}`);
}
export function cross(node) {
  runExercise({ area: node.area, node, rounds: 6, intro: 'Hop hop! Přes most přes desítku: nejdřív naplníme rámeček, pak přidáme zbytek.', round: (s, i, api) => crossRound(s, api) });
}

// --- Přes desítku mínus: 13 − 5 = 13 − 3 − 2 ---
// Korálky odebírá dítě: nejdřív jednotlivé, potom z desítky.
export function crosssubRound(stage, api) {
  const [a, b] = pickNew(pairs(range(11, 18), (x) => range(x - 9, 9)), ([x, y]) => `ex:${x}-${y}`); const u = a - 10; const more = b - u;
  let gone = 0;
  const view = h('div.teenview.small.movable'); const hint = h('div.hint', ' ');
  const redraw = () => {
    const fromUnits = Math.min(gone, u); const fromBar = gone - fromUnits;
    view.replaceChildren(
      h('div.tenbar.small', ...Array.from({ length: 10 }, (_, k) => h('i', { class: k >= 10 - fromBar ? 'gone' : '' }))),
      h('div.bead-row.small', ...Array.from({ length: u }, (_, k) => h('div.bead' + (k >= u - fromUnits ? '.gone' : '')))));
    view.classList.toggle('movable', gone < b);
    if (gone >= u) hint.textContent = `${a} − ${u} = 10, a ještě − ${more}`;
  };
  view.addEventListener('click', () => { if (gone >= b) { wiggle(view); return; } gone++; sfx.pop(); redraw(); });
  redraw();
  api.say(['Kolik je', NUM[a], 'bez', `${NUM[b]}?`, 'Nejdřív odeber korálky, pak sáhni do desítky.']);
  stage.append(view, hint, h('div.eq', ...numbers(`${a} − ${b} = `), h('div.q', '?')));
  numberButtons(stage, api, a - b, numberChoices(a - b, 1, 9), `ex:${a}-${b}`, () => (gone < b ? 'Nejdřív odeber korálky, pak sáhni do desítky.' : ['Z desítky ubereš ještě', `${NUM[more]}.`]), `${a} − ${b} = ${a - b}`);
}
export function crosssub(node) {
  runExercise({ area: node.area, node, rounds: 6, intro: 'Vrrr! Teď opačně: nejdřív odebereme korálky a pak sáhneme do desítky.', round: (s, i, api) => crosssubRound(s, api) });
}

const KINDS = { teen: teenRound, teenbuild: teenbuildRound, line: lineRound, compare20: compare20Round, add20: add20Round, sub20: sub20Round, make10: make10Round, cross: crossRound, crosssub: crosssubRound };
export const bridgeBossRound = (stage, api, node) => KINDS[pick(node.kinds || Object.keys(KINDS))](stage, api);
export const BRIDGE = { teen, teenbuild, line, compare20, add20, sub20, make10, cross, crosssub, planks };
