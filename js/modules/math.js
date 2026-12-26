// Houbový kopec čísel – počítání (průvodce Kumula).
// Montessori: od konkrétního (korálky, houby) k abstraktnímu (číslice a znaménka).
import { h, wiggle, wait, pick, pickNew, chance } from '../ui.js';
import { runExercise } from '../engine.js';
import { speak, sfx } from '../speech.js';
import { hopRound } from './play.js';
import { numbers } from '../tiles.js';
import { NUM } from '../words-num.js';

export { NUM };
export const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
// Všechny dvojice, ze kterých se losují příklady.
export const pairs = (as, bs) => as.flatMap((a) => bs(a).map((b) => [a, b]));
const sayK = (t) => speak(t, 'kumula');

// Správné skloňování: 1 houbu, 2–4 houby, 5+ hub; 1 korálek, 2–4 korálky, 5+ korálků.
const MASC = { 1: 'jeden', 2: 'dva' };
const FEM_ACC = { 1: 'jednu', 2: 'dvě' };
export const form = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);
const houby = (n) => `${FEM_ACC[n] || NUM[n]} ${form(n, 'houbu', 'houby', 'hub')}`;
const koralky = (n) => `${MASC[n] || NUM[n]} ${form(n, 'korálek', 'korálky', 'korálků')}`;

// Korálky jako montessori tyčinky: po pěti v řadě, aby šlo počítat očima.
export function beads(n, cls = '', small = false) {
  const row = h('div.bead-row' + (small ? '.small' : ''));
  for (let i = 0; i < n; i++) {
    const b = h('div.bead' + (cls ? '.' + cls : ''));
    if (i > 0 && i % 5 === 0 && !small) b.style.marginLeft = '16px';
    row.append(b);
  }
  return row;
}

// Nabídka je celá řada čísel po sobě, ne tři tlačítka: hádat se nevyplatí a řada sama ukazuje, co je víc a míň.
export function numberChoices(correct, lo, hi) {
  if (hi - lo > 10 || correct > hi) {
    if (correct <= 10 && lo <= 1) hi = 10;
    else { lo = Math.max(lo, Math.floor((correct - 1) / 10) * 10 + 1); hi = lo + 9; }
  }
  return Array.from({ length: hi - lo + 1 }, (_, k) => lo + k);
}

// Kontrola chyby v materiálu: korálky, které se počítají, ukážou svoje pořadí. Dítě si číslo najde samo.
const LIT = '.tenframe i.pink, .tenframe i.blue, .tenbar i:not(.gone), .bead:not(.gone)';
export function showCount(stage, correct) {
  const all = [...stage.querySelectorAll(LIT)];
  const blue = all.filter((b) => b.matches('.bead.blue'));
  const empty = [...stage.querySelectorAll('.tenframe i:not(.pink):not(.blue)')];
  const set = [all, blue, empty].find((x) => x.length === correct);
  if (!set) return;
  set.forEach((b, k) => { b.classList.add('num'); b.textContent = k + 1; });
}

// after(číslo) = co má dítě ještě udělat po správném čísle, než kolo skončí (celá odpověď ke slovní úloze)
export function numberButtons(stage, api, correct, opts, key, wrongText, label, after) {
  stage.append(h('div.row.numrow', ...opts.map((o) => {
    const c = h('button.card', ...numbers(o));
    c.addEventListener('click', async () => {
      if (c.parentNode.dataset.done) return;
      if (o === correct) { c.parentNode.dataset.done = 1; c.classList.add('ok'); const q = stage.querySelector('.q'); if (q) q.replaceChildren(...numbers(o)); if (after) await after(o); api.ok(key, ['Ano!', `${NUM[o] ?? o}.`], label); } else { wiggle(c); showCount(stage, correct); api.miss(key, wrongText(o)); }
    });
    return c;
  })));
}

// Kumula skáče po kamenech: k číslu, o tolik dál, o tolik zpátky.
const hop = (stage, api, o) => hopRound(stage, Object.assign(api, { num: NUM }), o);
export function hopCountRound(stage, api, max) {
  const n = pickNew(range(1, max), (x) => `m:${x}`);
  return hop(stage, api, { max, from: 0, goal: n, key: `m:${n}`, label: String(n), top: [countable(n)], ask: 'Kolik je tu korálků? Doskákej se mnou na to číslo.', wrong: 'Zkus je spočítat ještě jednou, ťukej na každý korálek.' });
}
export function hopAddRound(stage, api, max) {
  const [a, b] = pickNew(pairs(range(1, max - 1), (x) => range(1, max - x)), ([x, y]) => `ex:${x}+${y}`);
  return hop(stage, api, { max, from: a, goal: a + b, hops: b, key: `ex:${a}+${b}`, label: `${a} + ${b} = ${a + b}`, top: [h('div.eq', ...numbers(`${a} + ${b} = `), h('div.q', '?'))], ask: ['Kolik je', NUM[a], 'a', `${NUM[b]}?`, 'Skákej se mnou po kamenech dopředu.'], wrong: HOP_AGAIN });
}
export function hopSubRound(stage, api, max) {
  const [a, b] = pickNew(pairs(range(2, max), (x) => range(1, x - 1)), ([x, y]) => `ex:${x}-${y}`);
  return hop(stage, api, { max, from: a, goal: a - b, hops: b, key: `ex:${a}-${b}`, label: `${a} − ${b} = ${a - b}`, top: [h('div.eq', ...numbers(`${a} − ${b} = `), h('div.q', '?'))], ask: ['Kolik je', NUM[a], 'mínus', `${NUM[b]}?`, 'Skákej se mnou po kamenech zpátky.'], wrong: HOP_AGAIN });
}
const HOP_AGAIN = 'Každý korálek je jeden skok. Zkus to ještě jednou.';

// Řada korálků, na které se dá ťukat a počítat nahlas.
function countable(n) {
  const row = beads(n); let counted = 0;
  [...row.children].forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.c) return; counted++; b.dataset.c = 1; b.style.transform = 'scale(1.2)'; sfx.pop(); sayK(`${NUM[counted]}.`);
  }));
  return row;
}

// Kolik je korálků?
export function countRound(stage, api, max) {
  const n = pickNew(range(1, max), (x) => `m:${x}`);
  api.say('Kolik je tu korálků? Můžeš na ně ťukat a počítat.');
  stage.append(countable(n));
  numberButtons(stage, api, n, numberChoices(n, 1, max), `m:${n}`, () => 'Zkus je spočítat ještě jednou, ťukej na každý korálek.', String(n));
}

export function count(node) {
  runExercise({ area: 'math', node, rounds: 5, intro: 'Vrrr! Ahoj {jmeno}, já jsem Kumula! Hop hop, budeme počítat korálky.', round: (s, i, api) => (i % 2 ? countRound : hopCountRound)(s, api, node.max) });
}

// Nasbírej N hub do košíku
export function collectRound(stage, api, max) {
  return new Promise((resolve) => {
    const n = pickNew(range(2, max), (x) => `m:${x}`);
    const total = Math.min(max + 3, 12);
    let got = 0;
    const basketNum = h('b', '0');
    const basket = h('div.basket', '🧺', basketNum);
    const big = h('div', { style: 'font-size:110px;font-weight:900' }, ...numbers(n));
    const field = h('div.row', { style: 'max-width:760px' });
    for (let i = 0; i < total; i++) {
      const m = h('button.mush', '🍄');
      m.addEventListener('click', async () => {
        if (m.classList.contains('picked')) return;
        if (got >= n) { api.miss(`m:${n}`, ['V košíku už je', `${houby(n)}.`, 'To stačí!']); return; }
        got++; m.classList.add('picked'); basketNum.textContent = got; sfx.pop(); sayK(`${NUM[got]}.`);
        if (got === n) { await wait(500); await api.ok(`m:${n}`, ['Přesně', `${houby(n)}.`]); resolve(); }
      });
      field.append(m);
    }
    api.say(['Dej do košíku', `${houby(n)}.`]);
    stage.append(h('div.row', { style: 'align-items:center;gap:40px' }, big, basket), field);
  });
}

export function collect(node) {
  runExercise({ area: 'math', node, rounds: 4, intro: 'Hop hop! Na kopci rostou houbičky. Nasbíráme je!', round: (s, i, api) => collectRound(s, api, node.max) });
}

// Kde je víc?
export function moreRound(stage, api, max) {
  const [a, b] = pickNew(pairs(range(1, max), () => range(1, max)).filter(([x, y]) => x !== y), ([x, y]) => `v:${Math.min(x, y)},${Math.max(x, y)}`);
  const emo = pick(['🍓', '🌰', '🐞', '🌸', '🍄']);
  const bigger = Math.max(a, b);
  api.say('Kde je víc?');
  const mk = (n) => {
    const g = h('button.group', ...Array.from({ length: n }, () => h('span', emo)));
    g.addEventListener('click', () => {
      if (n === bigger) { g.style.background = '#c6f0c0'; api.ok(`m:${n}`, ['Ano!', NUM[n], 'je víc než', `${NUM[a + b - n]}.`], `${n} je víc než ${a + b - n}`); } else { wiggle(g); api.miss(`m:${n}`, 'Spočítej obě hromádky a porovnej.'); }
    });
    return g;
  };
  stage.append(h('div.groups', mk(a), mk(b)));
}
export function more(node) {
  runExercise({ area: 'math', node, rounds: 5, intro: 'Hop hop! Podíváme se, kde je víc.', round: (s, i, api) => moreRound(s, api, node.max) });
}

// Dvojice k porovnání, která tu ještě nebyla. Každá pátá je stejná.
export const drawPair = (nums) => { const same = chance(0.2); return pickNew(pairs(nums, (a) => nums.filter((b) => (a === b) === same)), () => 'c:', ([a, b]) => `cp:${a},${b}`); };
// Větší, menší, rovná se
export function compareRound(stage, api, max) {
  const [a, b] = drawPair(range(0, max));
  const sign = a > b ? '>' : a < b ? '<' : '=';
  const q = h('div.q', '?');
  api.say('Které znaménko patří doprostřed? Zobáček se otvírá k většímu číslu.');
  stage.append(
    h('div', { style: 'display:flex;align-items:center;gap:30px' },
      h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:10px' }, beads(a, '', true), h('div', { style: 'font-size:80px;font-weight:900' }, ...numbers(a))),
      q,
      h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:10px' }, beads(b, 'blue', true), h('div', { style: 'font-size:80px;font-weight:900' }, ...numbers(b)))),
    h('div.row', ...['<', '=', '>'].map((s) => {
      const c = h('button.card.sign', s);
      c.addEventListener('click', () => {
        if (s === sign) { q.textContent = s; q.style.background = '#c6f0c0'; api.ok(`c:${sign}`, [NUM[a], s === '=' ? 'se rovná' : s === '>' ? 'je větší než' : 'je menší než', `${NUM[b]}.`], `${a} ${s} ${b}`); } else { wiggle(c); api.miss(null, 'Kde je víc korálků? Tam se zobáček otvírá.'); }
      });
      return c;
    })),
  );
}
export function compare(node) {
  runExercise({ area: 'math', node, rounds: 5, intro: 'Vrrr! Znaménka větší, menší a rovná se. Krokodýlí zobáček chce vždycky to větší!', round: (s, i, api) => compareRound(s, api, node.max) });
}

// Rozklad čísla: 5 = 2 + ?
export function splitRound(stage, api, total) {
  const a = pickNew(range(0, total), (x) => `sp:${total}-${x}`); const b = total - a;
  const row = h('div.bead-row');
  for (let i = 0; i < total; i++) row.append(h('div.bead' + (i < a ? '.pink' : '.blue')));
  api.say([NUM[total], 'je', NUM[a], 'a kolik?']);
  stage.append(row, h('div.eq', ...numbers(`${total} = ${a} + `), h('div.q', '?')));
  numberButtons(stage, api, b, numberChoices(b, 0, total), `m:${total}`, () => 'Spočítej modré korálky.', `${total} = ${a} + ${b}`);
}
export function split(node) {
  const totals = [node.total].flat(); // jedno číslo, nebo dvě, která se střídají
  runExercise({ area: 'math', node, rounds: totals.length > 1 ? 6 : 5, intro: `${totals.length > 1 ? `Čísla ${totals.join(' a ')} se dají` : `Číslo ${totals[0]} se dá`} rozložit na dvě hromádky. Zkusíme to!`, round: (s, i, api) => splitRound(s, api, totals[i % totals.length]) });
}

// Sčítání s korálky
export function addRound(stage, api, max) {
  const [a, b] = pickNew(pairs(range(1, max - 1), (x) => range(1, max - x)), ([x, y]) => `ex:${x}+${y}`);
  api.say(['Kolik je', NUM[a], 'a', `${NUM[b]}?`]);
  stage.append(h('div.row', { style: 'align-items:center;gap:20px' }, beads(a, 'pink'), h('div', { style: 'font-size:60px;font-weight:900' }, '+'), beads(b, 'blue')));
  stage.append(h('div.eq', ...numbers(`${a} + ${b} = `), h('div.q', '?')));
  numberButtons(stage, api, a + b, numberChoices(a + b, 2, max), `ex:${a}+${b}`, () => 'Spočítej všechny korálky dohromady.', `${a} + ${b} = ${a + b}`);
}
export function add(node) {
  runExercise({ area: 'math', node, rounds: 5, intro: 'Hop hop! Sčítání! Dáme korálky dohromady.', round: (s, i, api) => (i % 2 ? addRound : hopAddRound)(s, api, node.max) });
}

// Odčítání: některé korálky odletí
export function subRound(stage, api, max) {
  const [a, b] = pickNew(pairs(range(2, max), (x) => range(1, x - 1)), ([x, y]) => `ex:${x}-${y}`);
  const row = h('div.bead-row');
  for (let i = 0; i < a; i++) row.append(h('div.bead' + (i >= a - b ? '.gone' : '')));
  api.say([`${form(a, 'Byl', 'Byly', 'Bylo')} ${koralky(a)}.`, `${koralky(b)}`, `se ${form(b, 'odkutálel', 'odkutálely', 'odkutálelo')}.`, 'Kolik zůstalo?']);
  stage.append(row, h('div.eq', ...numbers(`${a} − ${b} = `), h('div.q', '?')));
  numberButtons(stage, api, a - b, numberChoices(a - b, 0, max), `ex:${a}-${b}`, () => 'Spočítej jen ty korálky, které zůstaly svítit.', `${a} − ${b} = ${a - b}`);
}
export function sub(node) {
  runExercise({ area: 'math', node, rounds: 5, intro: 'Hop hop! Odčítání. Některé korálky se odkutálí pryč.', round: (s, i, api) => (i % 2 ? subRound : hopSubRound)(s, api, node.max) });
}

const either = (a, b) => (...args) => (chance(0.5) ? a : b)(...args);
const KINDS = {
  count: either(countRound, hopCountRound), collect: collectRound, more: moreRound, compare: compareRound, add: either(addRound, hopAddRound), sub: either(subRound, hopSubRound),
  split5: (s, a) => splitRound(s, a, 5), split: (s, a) => splitRound(s, a, pick([5, 6, 7, 8, 9, 10])),
};
export const BOSS_KINDS = ['count', 'more', 'compare', 'add', 'sub', 'split'];
export const mathBossRound = (stage, api, node) => KINDS[pick(node.kinds || BOSS_KINDS)](stage, api, node.max);

export const MATH = { count, collect, more, compare, split, add, sub };
