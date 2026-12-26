// Hlavolamy v tábořišti: řady, každý jednou, přes řeku, věž z kamenů a kdo spí v kterém stanu.
// Nic se neměří ani neboduje. Chybu ukáže sám hlavolam (dvojice v řadě, husa bez dozoru, neplatná věta) a nápověda přijde na ťuknutí na žárovku.
// Každý hlavolam si umí najít další krok (tip), takže nápověda vždycky vede k řešení.
import { h, show, guide, shuffle, pick, wait, wiggle, cheer, confetti, deal } from '../ui.js';
import { S, save } from '../state.js';
import { sfx, stop, speak } from '../speech.js';
import { nav } from '../nav.js';
import { doll } from '../puppet.js';
import { present } from '../show.js';

const say = (t) => speak(t, 'posypka');
const plain = (o) => JSON.stringify(o);

// ---------- Co přijde dál ----------
const ROWS = ['AB', 'AAB', 'ABB', 'ABC', 'AABC', 'ABCB', 'AABB', 'ABBC'];
const THINGS = ['🍎', '🍄', '⭐', '🌲', '🔥', '🌙', '🥕', '🐟'];
function rowsRound(stage, i, api) {
  const [unit, things] = pick([[ROWS[Math.min(i, ROWS.length - 1)], shuffle(THINGS)]]);
  const at = (k) => things['ABC'.indexOf(unit[k % unit.length])]; const shown = Math.max(unit.length * 2, 6); const total = shown + 2; let pos = shown;
  const cells = Array.from({ length: total }, (_, k) => h('div.pz-cell.emoji' + (k >= shown ? '.empty' : ''), k < shown ? at(k) : ''));
  const kinds = [...new Set(unit)].map((c) => things['ABC'.indexOf(c)]); if (kinds.length < 3) kinds.push(things[3]);
  const buttons = shuffle(kinds).map((e) => { const b = h('button.card.emoji', e); b.dataset.e = e; b.addEventListener('click', () => put(b)); return b; });
  const mark = () => cells.forEach((c, k) => c.classList.toggle('now', k === pos));
  async function put(b) {
    if (pos >= total) return;
    if (b.dataset.e !== at(pos)) { wiggle(b); api.miss('Řekni si celou řadu nahlas od začátku. Uslyšíš, jak se opakuje.'); return; }
    cells[pos].replaceChildren(...h('div.emoji', b.dataset.e).childNodes); cells[pos].classList.remove('empty'); sfx.pop(); pos++; mark();
    if (pos === total) api.ok('Ano! Našla jsi, jak se řada opakuje.');
  }
  stage.append(h('div.pz-row', ...cells), h('div.row', ...buttons)); mark();
  api.tip = () => ['Podívej se, co se v řadě pořád opakuje.', pos < total && buttons.find((b) => b.dataset.e === at(pos))];
  api.say('Co patří na prázdná místa?');
}

// ---------- Každý jednou (malé sudoku 4 × 4) ----------
const SQ = 4; const PETS = ['🦊', '🐻', '🐰', '🦉'];
const clash = (g, k, v) => g.some((x, n) => n !== k && x === v && (Math.floor(n / SQ) === Math.floor(k / SQ) || n % SQ === k % SQ));
function solutions(g, max = 2) {
  let best = -1; let free = null; // políčko s nejméně možnostmi
  g.forEach((x, k) => { if (x !== null) return; const f = [0, 1, 2, 3].filter((v) => !clash(g, k, v)); if (!free || f.length < free.length) { best = k; free = f; } });
  if (best < 0) return 1;
  let n = 0; for (const v of free) { const c = [...g]; c[best] = v; n += solutions(c, max - n); if (n >= max) break; }
  return n;
}
function makeSquare(gaps) {
  const sh = shuffle([0, 1, 2, 3]); const rows = shuffle([0, 1, 2, 3]);
  const full = Array.from({ length: 16 }, (_, k) => sh[(rows[Math.floor(k / SQ)] + k) % SQ]); const g = [...full];
  for (const k of shuffle([...full.keys()])) { if (g.filter((x) => x === null).length >= gaps) break; const v = g[k]; g[k] = null; if (solutions(g) !== 1) g[k] = v; }
  return { g, full };
}
function squareRound(stage, i, api) {
  const { g: given, full } = pick([makeSquare([4, 5, 6, 7, 8, 9][Math.min(i, 5)])]); const g = [...given]; let sel = g.indexOf(null); let over = false;
  const cells = g.map((v, k) => { const c = h('button.pz-cell.emoji' + (v === null ? '.empty' : '.given'), v === null ? '' : PETS[v]); if (given[k] === null) c.addEventListener('click', () => { if (over) return; sfx.tap(); sel = k; draw(); }); else c.disabled = true; return c; });
  const bank = PETS.map((e, v) => { const b = h('button.card.emoji', e); b.dataset.e = v; b.addEventListener('click', () => put(v)); return b; });
  const draw = () => cells.forEach((c, k) => { c.classList.toggle('now', k === sel && !over); c.classList.toggle('clash', g[k] !== null && clash(g, k, g[k])); });
  const fill = (k, v) => { g[k] = v; cells[k].replaceChildren(...h('div.emoji', PETS[v]).childNodes); };
  function put(v) {
    if (over) return; sfx.pop(); fill(sel, v); draw();
    if (clash(g, sel, v)) { wiggle(cells[sel]); api.miss('Dvě stejná zvířátka jsou v jedné řadě nebo ve sloupci. Jedno vyměň.'); return; }
    if (g.every((x, k) => x !== null && !clash(g, k, x))) { over = true; draw(); api.ok('Výborně! V každé řadě i sloupci je každý jednou.'); return; }
    const free = g.findIndex((x) => x === null); if (free >= 0) sel = free; draw();
  }
  stage.append(h('div.pz-square', ...cells), h('div.row.pz-bank', ...bank)); draw();
  // Nejdřív opravit, co nesedí, potom políčko, kam se hodí jen jedno zvířátko.
  api.tip = () => {
    const wrong = g.findIndex((x, k) => x !== null && x !== full[k]); const single = g.findIndex((x, k) => x === null && [0, 1, 2, 3].filter((v) => !clash(g, k, v)).length === 1);
    sel = wrong >= 0 ? wrong : single >= 0 ? single : g.indexOf(null); draw();
    return [wrong >= 0 ? 'Tohle zvířátko sem nepatří. Které v řadě i sloupci chybí?' : 'Zkus tohle políčko. Kdo v jeho řadě a sloupci ještě není?', bank[full[sel]]];
  };
  api.say('V každé řadě i v každém sloupci má být každé zvířátko jen jednou.');
}

// ---------- Přes řeku ----------
const WHO = { fox: ['🦊', 'liška'], duck: ['🦆', 'kachna'], grain: ['🌾', 'obilí'] };
const EATS = [['fox', 'duck', 'Liška by honila kachnu!'], ['duck', 'grain', 'Kachna by snědla obilí!']];
const TRIPS = [['duck', 'grain'], ['fox', 'duck', 'grain']];
const trouble = (st) => EATS.find(([a, b]) => st[a] !== undefined && st[a] === st[b] && st[a] !== st.boat);
const goal = (st) => Object.values(st).every((x) => x === 1);
// Nejkratší cesta: koho vzít teď do loďky (null = nikoho)
function bestTrip(st) {
  const seen = new Set([plain(st)]); let wave = [{ st, first: undefined }];
  while (wave.length) {
    const after = [];
    for (const { st: s0, first } of wave) for (const c of [null, ...Object.keys(s0).filter((k) => k !== 'boat' && s0[k] === s0.boat)]) {
      const n = { ...s0, boat: 1 - s0.boat }; if (c) n[c] = n.boat;
      if (trouble(n) || seen.has(plain(n))) continue; seen.add(plain(n));
      const f = first === undefined ? c : first; if (goal(n)) return f; after.push({ st: n, first: f });
    }
    wave = after;
  }
  return null;
}
function riverRound(stage, i, api) {
  const who = TRIPS[Math.min(i, 1)]; let st = { boat: 0, ...Object.fromEntries(who.map((k) => [k, 0])) }; let load = null; let busy = false;
  const banks = [h('div.pz-bank-side'), h('div.pz-bank-side.far')]; const boat = h('div.pz-boat'); const river = h('div.pz-river', boat);
  const go = h('button.btn.big.pink', { onclick: () => sail() }, 'Plout ➜'); const back = h('button.btn', { onclick: () => { if (busy) return; sfx.tap(); st = Object.fromEntries(Object.keys(st).map((k) => [k, 0])); load = null; draw(); } }, '↩️ Od začátku');
  const tile = (k) => { const b = h('button.card.emoji', { 'aria-label': WHO[k][1], 'data-k': k }, WHO[k][0]); b.addEventListener('click', () => { if (busy) return; if (load !== k && st[k] !== st.boat) { wiggle(b); return; } sfx.pop(); load = load === k ? null : k; draw(); }); return b; };
  function draw() {
    banks.forEach((el, side) => el.replaceChildren(...who.filter((k) => st[k] === side && k !== load).map(tile)));
    boat.replaceChildren(h('div.pz-pilot', doll('kumula')), ...(load ? [tile(load)] : [])); river.classList.toggle('over', st.boat === 1);
  }
  async function sail() {
    if (busy) return; busy = true; const old = { ...st }; const cargo = load; const next = { ...st, boat: 1 - st.boat }; if (cargo) next[cargo] = next.boat;
    const bad = trouble(next); river.classList.toggle('over', next.boat === 1); sfx.tap(); await wait(900); if (!stage.isConnected) return;
    if (bad) { api.miss(`${bad[2]} Nemůžou zůstat sami, vrátíme se.`); river.classList.toggle('over', old.boat === 1); await wait(900); busy = false; return; }
    st = next; load = null; draw(); busy = false;
    if (goal(st)) { busy = true; api.ok('Hurá, všichni jsou na druhém břehu!'); }
  }
  stage.append(h('div.pz-ferry', banks[0], river, banks[1]), h('div.row', back, go)); draw();
  api.tip = () => { // nejdřív naložit, koho je potřeba (nebo vyložit toho, kdo přebývá), pak plout
    if (goal(st)) return ['', null];
    const k = bestTrip(st); if (k === load) return [load ? 'Teď můžete plout.' : 'Zpátky může Kumula plout i sám.', go];
    return [k ? 'Kdo nesmí zůstat na břehu s nikým jiným? Toho vezmi.' : 'Teď pluj zpátky bez nákladu.', stage.querySelector(`[data-k="${k || load}"]`)];
  };
  api.say(i ? 'Převez všechny na druhý břeh. Do loďky se vejde jen jeden. Liška nesmí zůstat sama s kachnou a kachna s obilím.' : 'Převez kachnu i obilí na druhý břeh. Do loďky se vejde jen jeden a kachna nesmí zůstat sama s obilím.');
}

// ---------- Věž z kamenů ----------
const stonesFor = (i) => Math.min(i + 2, 4);
// Další tah k přestavění věže na poslední kámen (kdokoli leží kdekoli)
function bestMove(pegs, n) {
  const key = (p) => p.map((x) => x.join('')).join('|'); const seen = new Set([key(pegs)]); let wave = [{ p: pegs }];
  while (wave.length) {
    const after = [];
    for (const { p, first } of wave) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      if (a === b || !p[a].length || (p[b].length && p[b].at(-1) < p[a].at(-1))) continue;
      const q = p.map((x) => [...x]); q[b].push(q[a].pop()); if (seen.has(key(q))) continue; seen.add(key(q));
      const f = first || [a, b]; if (q[2].length === n) return f; after.push({ p: q, first: f });
    }
    wave = after;
  }
  return null;
}
function towerRound(stage, i, api) {
  const n = stonesFor(i); const pegs = [Array.from({ length: n }, (_, k) => n - k), [], []]; let up = null; let over = false;
  const spots = pegs.map((_, k) => h('button.pz-peg' + (k === 2 ? '.goal' : ''), { 'aria-label': `${k + 1}. místo`, onclick: () => tap(k) }));
  const draw = () => spots.forEach((el, k) => { el.replaceChildren(...pegs[k].map((s, m) => h(`div.pz-stone.s${s}` + (up === k && m === pegs[k].length - 1 ? '.up' : '')))); el.dataset.top = pegs[k].at(-1) || ''; });
  function tap(k) {
    if (over) return;
    if (up === null) { if (!pegs[k].length) { wiggle(spots[k]); return; } up = k; sfx.tap(); draw(); return; }
    if (k !== up) {
      if (pegs[k].length && pegs[k].at(-1) < pegs[up].at(-1)) { wiggle(spots[k]); up = null; draw(); api.miss('Velký kámen by malý rozmáčkl. Větší patří vždycky dolů.'); return; }
      pegs[k].push(pegs[up].pop()); sfx.pop();
    }
    up = null; draw();
    if (pegs[2].length === n) { over = true; api.ok('Výborně! Celá věž stojí na novém místě.'); }
  }
  stage.append(h('div.pz-pegs', ...spots)); draw();
  api.tip = () => { if (over) return ['', null]; const [a, b] = bestMove(pegs, n); return up !== null && up !== a ? ['Tenhle kámen polož zpátky.', spots[up]] : up === null ? ['Největší kámen musí na praporek první. Uvolni mu cestu.', spots[a]] : ['Polož ho sem.', spots[b]]; };
  api.say('Přestěhuj věž k praporku. Vždycky jen jeden kámen a nikdy větší na menší.');
}

// ---------- Kdo spí ve kterém stanu ----------
const SLEEPS = [['🦊', 'Liška', 'lišky'], ['🐻', 'Medvěd', 'medvěda'], ['🐰', 'Zajíc', 'zajíce'], ['🦉', 'Sova', 'sovy']];
const TENTS = [['#e8564a', 'v červeném'], ['#4f8fe0', 'v modrém'], ['#ffc53a', 've žlutém'], ['#5fb04a', 'v zeleném']];
const orders = (n) => (n ? orders(n - 1).flatMap((o) => Array.from({ length: n }, (_, k) => [...o.slice(0, k), n - 1, ...o.slice(k)])) : [[]]); // o[stan] = kdo
function clues(n, right, level) {
  const all = []; const w = (o, a) => o.indexOf(a);
  for (let a = 0; a < n; a++) for (let t = 0; t < n; t++) all.push([right[t] === a ? 3 : 1, `${SLEEPS[a][1]} ${right[t] === a ? 'spí' : 'nespí'} ${TENTS[t][1]} stanu.`, (o) => (o[t] === a) === (right[t] === a)]);
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) {
    if (Math.abs(w(right, a) - w(right, b)) === 1) all.push([2, `${SLEEPS[a][1]} spí hned vedle ${SLEEPS[b][2]}.`, (o) => Math.abs(w(o, a) - w(o, b)) === 1]);
    if (w(right, a) < w(right, b)) all.push([2, `${SLEEPS[a][1]} spí víc vlevo než ${SLEEPS[b][1].toLowerCase()}.`, (o) => w(o, a) < w(o, b)]);
  }
  // Jeden přímý údaj na začátek (v první úrovni dva), zbytek se musí odvodit.
  let left = orders(n); const out = []; const direct = level ? 1 : 2;
  for (const c of [...shuffle(all.filter((x) => x[0] === 3)).slice(0, direct), ...shuffle(all.filter((x) => x[0] !== 3))]) { const next = left.filter(c[2]); if (next.length < left.length) { out.push(c); left = next; } if (left.length === 1) break; }
  return out;
}
function tentsRound(stage, i, api) {
  const n = i < 3 ? 3 : 4; const [right, list] = pick([(() => { const r = shuffle([...Array(n).keys()]); return [r, clues(n, r, i)]; })()]);
  const inTent = Array(n).fill(null); let hold = null; let over = false;
  const lines = list.map(([, t]) => h('div.pz-clue', h('span.letter', t), h('button.icon-btn.mini', { 'aria-label': 'Přečíst nahlas', onclick: () => say(t) }, '🔊')));
  const tents = inTent.map((_, t) => { const b = h('button.pz-tent', { onclick: () => tapTent(t) }); b.style.setProperty('--tent', TENTS[t][0]); return b; });
  const bank = h('div.row.pz-bank');
  const animal = (a) => { const b = h('button.card.emoji' + (hold === a ? '.sel' : ''), { 'data-e': a, 'aria-label': SLEEPS[a][1] }, SLEEPS[a][0]); b.addEventListener('click', () => { if (over) return; sfx.tap(); hold = hold === a ? null : a; draw(); }); return b; };
  function draw() {
    tents.forEach((el, t) => el.replaceChildren(h('i.pz-roof'), h('span.emoji', inTent[t] === null ? '' : SLEEPS[inTent[t]][0])));
    bank.replaceChildren(...[...Array(n).keys()].filter((a) => !inTent.includes(a)).map(animal));
  }
  function tapTent(t) {
    if (over) return;
    if (hold === null) { if (inTent[t] === null) { api.guide.say('Nejdřív ťukni na zvířátko.'); return; } inTent[t] = null; sfx.tap(); lines.forEach((l) => l.classList.remove('good', 'bad')); draw(); return; }
    inTent[t] = hold; hold = null; sfx.pop(); draw(); // kdo ve stanu byl, vrátí se do nabídky
    if (inTent.includes(null)) { lines.forEach((l) => l.classList.remove('good', 'bad')); return; }
    const fits = list.map((c) => c[2](inTent)); lines.forEach((l, k) => { l.classList.toggle('good', fits[k]); l.classList.toggle('bad', !fits[k]); });
    if (fits.every(Boolean)) { over = true; api.ok('Ano! Všechny věty platí. Dobrou noc, zvířátka.'); } else api.miss('Některá věta neplatí. Přečti si ji a někoho přestěhuj.');
  }
  stage.append(h('div.pz-clues', ...lines), h('div.pz-tents', ...tents), bank); draw();
  api.tip = () => {
    if (over) return ['', null]; const wrong = inTent.findIndex((a, t) => a !== null && a !== right[t]);
    if (wrong >= 0 && hold === null) return ['V tomhle stanu spí někdo jiný. Vyndej ho.', tents[wrong]];
    const sure = list.findIndex((c) => c[0] === 3); const t = hold !== null ? right.indexOf(hold) : right.findIndex((a, k) => inTent[k] === null && (sure < 0 || list[sure][1].startsWith(SLEEPS[a][1])));
    const next = t >= 0 ? t : right.findIndex((a, k) => inTent[k] === null);
    return hold !== null ? ['Zkus tenhle stan.', tents[next]] : ['Začni větou, která říká přesně, kdo kde spí.', bank.querySelector(`[data-e="${right[next]}"]`)];
  };
  api.say('Přečti věty a ulož zvířátka do správných stanů.');
}

// ---------- Rozcestník ----------
// demo = co průvodce předvede poprvé (jiné zadání, než jaké pak dostane dítě)
const lit = (d, sel) => [...d.stage.querySelectorAll(sel)];
const GAMES = [
  { id: 'rady', icon: '🍎', name: 'Co přijde dál', levels: 8, round: rowsRound, demo: { tape: [['AB', ['🐻', '🦉', '🐰', '🦊']]], async play(d) {
    await d.asked; await d.say('Medvěd, sova, medvěd, sova. Teď bude medvěd.'); const by = (e) => lit(d, '.card').find((b) => b.dataset.e === e); await d.tap(by('🐻')); await d.tap(by('🦉')); } } },
  { id: 'jednou', icon: '🦊', name: 'Každý jednou', levels: 6, round: squareRound, demo: { tape: [{ full: [0, 1, 2, 3, 1, 2, 3, 0, 2, 3, 0, 1, 3, 0, 1, 2], g: [0, 1, 2, null, 1, 2, 3, 0, 2, 3, 0, 1, null, 0, 1, 2] }], async play(d) {
    await d.asked; await d.say('V téhle řadě chybí sova.'); await d.point(lit(d, '.pz-cell')[3]); await d.tap(lit(d, '.card')[3]); await d.say('A tady taky.'); await d.tap(lit(d, '.card')[3]); } } },
  { id: 'reka', icon: '🦆', name: 'Přes řeku', levels: 2, round: riverRound },
  { id: 'vez', icon: '🪨', name: 'Věž z kamenů', levels: 3, round: towerRound },
  { id: 'stany', icon: '⛺', name: 'Kdo spí kde', levels: 6, round: tentsRound, demo: { tape: [[[1, 0, 2], [[3, 'Medvěd spí v červeném stanu.', (o) => o[0] === 1], [1, 'Zajíc nespí v modrém stanu.', (o) => o[1] !== 2]]]], async play(d) {
    await d.asked; await d.say('Medvěd spí v červeném stanu.'); await d.tap(lit(d, '[data-e="1"]')[0]); await d.tap(lit(d, '.pz-tent')[0]);
    await d.say('Zajíc nespí v modrém, takže spí ve žlutém. A na lišku zbyl modrý.'); await d.tap(lit(d, '[data-e="2"]')[0]); await d.tap(lit(d, '.pz-tent')[2]); await d.tap(lit(d, '[data-e="0"]')[0]); await d.tap(lit(d, '.pz-tent')[1]); } } },
];
const solved = (id) => S().puzzles?.[id] || 0;

function frame(title, back, extra) {
  stop(); const g = guide('posypka'); const stage = h('div.stage');
  const screen = h('div.screen.puzzles', h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { stop(); sfx.tap(); back(); } }, '⬅️'), h('div.chip', { style: 'font-size:26px' }, title), h('div.spacer'), ...extra), stage, g.el);
  show(screen); return { g, stage, screen };
}
export function puzzlesScreen() {
  const { g, stage } = frame('🧩 Hlavolamy', () => nav.house('tabor'), []);
  stage.append(h('div.pz-menu', ...GAMES.map((x) => { const n = Math.min(solved(x.id), x.levels);
    return h('button.pz-game', { 'data-game': x.id, onclick: () => { sfx.tap(); playPuzzle(x.id); } }, x.id === 'vez' ? h('div.pz-peg.icon', h('div.pz-stone.s3'), h('div.pz-stone.s2'), h('div.pz-stone.s1')) : h('span.pic', x.icon), h('b', x.name), h('div.pz-steps', ...Array.from({ length: x.levels }, (_, k) => h('i' + (k < n ? '.on' : ''))))); })));
  g.say('Tady jsou hlavolamy. Vyber si, nad kterým budeme přemýšlet.');
}
export function playPuzzle(id) {
  const x = GAMES.find((y) => y.id === id); let asked = ''; let busy = false;
  const bulb = h('button.btn', { onclick: () => hint() }, '💡 Poradit'); const look = x.demo ? h('button.icon-btn.look', { 'aria-label': 'Ukázat znovu', onclick: () => demo() }, '👀') : null;
  const { g, stage, screen } = frame(x.name, puzzlesScreen, [bulb, look].filter(Boolean));
  const level = Math.min(solved(id), x.levels - 1); let told = 0;
  const api = {
    guide: g, tip: null,
    say: (t) => { asked = t; return g.say(t); },
    miss: (t) => { sfx.oops(); g.say(t); },
    async ok(t) {
      busy = true; bulb.style.visibility = 'hidden'; stage.querySelectorAll('.shining').forEach((e) => e.classList.remove('shining'));
      (S().puzzles ||= {})[id] = Math.max(solved(id), Math.min(level + 1, x.levels)); save(); sfx.win(); g.cheer(); confetti(['⭐', '🌸', '✨']);
      stage.append(h('div.row.pz-end.pop', h('button.btn.big', { onclick: () => { sfx.tap(); puzzlesScreen(); } }, '🧩 Hlavolamy'), h('button.btn.big.green', { onclick: () => { stop(); sfx.tap(); playPuzzle(id); } }, 'Další ➜')));
      await g.say(t);
    },
  };
  // Nápověda po troškách: nejdřív jen slovem, na další ťuknutí i ukáže kam.
  function hint() { if (busy || !api.tip) return; sfx.tap(); const [t, el] = api.tip(); if (told++ % 2 === 0) { g.say(t); return; } stage.querySelectorAll('.shining').forEach((e) => e.classList.remove('shining')); el?.classList.add('shining'); if (el) cheer(el, false); }
  async function demo() { if (busy) return; busy = true; stop(); await present([x.demo], { screen, stage, guide: g, who: 'posypka', round: x.round }); busy = false; if (screen.isConnected && asked) g.say(asked); }
  (async () => {
    if (x.demo && !solved(id)) await demo();
    if (screen.isConnected) deal(() => x.round(stage, level, api));
  })();
}
