// Přehled pro rodiče: co dítě zvládá samo, co se mu ještě plete a co dlouho neprocvičovalo.
// Žádné známky, procenta ani počty chyb. Všechno se počítá z uloženého postupu přímo v iPadu a nikam se neposílá.
import { h } from './ui.js';
import { S } from './state.js';
import { ALL_LETTERS } from './data/letters.js';
import { CURSIVE } from './data/cursive.js';

const DAY = 864e5;
const LONG_AGO = 7; // po kolika dnech bez procvičení se učivo připomene
const TRIES = 3;    // z méně pokusů se nic neusuzuje, mohla to být náhoda

const sum = (k) => { const m = /^ex:(\d+)([+-])(\d+)$/.exec(k); return m && { a: +m[1], b: +m[3], op: m[2] }; };
const ex = (op, test) => (k) => { const e = sum(k); return !!e && e.op === op && test(e.a, e.b); };
const starts = (...pre) => (k) => pre.some((p) => k.startsWith(p));
const pretty = (k) => { const e = sum(k); if (e) return `${e.a} ${e.op === '+' ? '+' : '−'} ${e.b}`; const t = k.slice(k.indexOf(':') + 1); return k.startsWith('sp:') ? `${t.split('-')[0]} je ${t.split('-')[1]} a …` : t; };

// each = jednotlivá písmena, slabiky a čísla se ukazují zvlášť; ostatní jako jedna dovednost s příklady.
// sheet = pracovní list, který dovednost procvičí (js/sheets.js); tip = totéž bez iPadu a bez papíru.
export const SKILLS = [
  { id: 'pismena', subject: 'Čtení', name: 'Malá písmena', test: starts('r:'), each: true, sheet: 'velka-mala', tip: 'Hledejte spolu doma věci, ve kterých je slyšet.' },
  { id: 'slabiky', subject: 'Čtení', name: 'Slabiky', test: starts('s:'), each: true, sheet: 'slabiky', tip: 'Vymýšlejte slova, která na ně začínají.' },
  { id: 'slova', subject: 'Čtení', name: 'Čtení slov', test: starts('wd:', 'wb:'), sheet: 'slova-obrazky', tip: 'Napište slova na lístečky a přiřaďte je k věcem.' },
  { id: 'mekke', subject: 'Čtení', name: 'Slabiky dě, tě, ně a ú, ů', test: starts('ph:'), sheet: 'mekke', tip: 'Hledejte je společně v pohádkové knížce.' },
  { id: 'vety', subject: 'Čtení', name: 'Čtení vět', test: starts('se:', 'cm:', 'so:', 'do:'), sheet: 'nakresli', tip: 'Schovejte doma lísteček se vzkazem, co má udělat.' },
  { id: 'psani', subject: 'Psaní', name: 'Psací písmena', test: (k) => /^w:\p{Ll}/u.test(k), each: true, sheet: 'psaci-pismena', tip: 'Zkuste je prstem do mouky nebo krupice.' },
  { id: 'psani-velka', subject: 'Psaní', name: 'Velká psací písmena', test: (k) => /^w:\p{Lu}/u.test(k), each: true, sheet: 'psaci-pismena', tip: 'Napište jména lidí z rodiny.' },
  { id: 'cislice', subject: 'Psaní', name: 'Psaní číslic', test: (k) => /^w:\d/.test(k), each: true, sheet: 'psaci-pismena', tip: 'Pište čísla prstem do mouky nebo křídou na chodník.' },
  { id: 'psani-slov', subject: 'Psaní', name: 'Psaní slov', test: starts('d:'), sheet: 'psaci-slova', tip: 'Napište spolu krátký vzkaz nebo nákupní lístek.' },
  { id: 'cisla', subject: 'Počítání', name: 'Čísla', test: starts('m:'), each: true, sheet: 'koralky', tip: 'Odpočítejte tolik fazolí nebo knoflíků, po pěti v řadě.' },
  { id: 'porovnani', subject: 'Počítání', name: 'Větší, menší, rovná se', test: starts('c:'), sheet: 'porovnej', tip: 'Postavte dva komíny z kostek a porovnejte je.' },
  { id: 'rozklad', subject: 'Počítání', name: 'Rozklad čísel', test: starts('sp:'), sheet: 'rozklad', tip: 'Rozdělte deset knoflíků na dvě hromádky pokaždé jinak.' },
  { id: 'plus10', subject: 'Počítání', name: 'Sčítání do 10', test: ex('+', (a, b) => a + b <= 10), sheet: 'plus-10', tip: 'Vyložte příklady z fazolí, po pěti v řadě.' },
  { id: 'minus10', subject: 'Počítání', name: 'Odčítání do 10', test: ex('-', (a) => a <= 10), sheet: 'minus-10', tip: 'Vyložte fazole a ty, které ubydou, odeberte.' },
  { id: 'plus20', subject: 'Počítání', name: 'Sčítání do 20', test: ex('+', (a, b) => a + b > 10 && a > 10), sheet: 'do-20', tip: 'Desítku nechte ležet stranou a počítejte jen zbytek.' },
  { id: 'minus20', subject: 'Počítání', name: 'Odčítání do 20', test: ex('-', (a, b) => a > 10 && a - b >= 10), sheet: 'do-20', tip: 'Desítku nechte ležet stranou a ubírejte jen ze zbytku.' },
  { id: 'pres10', subject: 'Počítání', name: 'Přes desítku: plus', test: ex('+', (a, b) => a <= 10 && a + b > 10), sheet: 'pres-10', tip: 'Doplňte nejdřív desítku v krabičce od vajec a potom přidejte zbytek.' },
  { id: 'pres10m', subject: 'Počítání', name: 'Přes desítku: mínus', test: ex('-', (a, b) => a > 10 && a - b < 10), sheet: 'pres-10-minus', tip: 'Uberte nejdřív k desítce a potom zbytek.' },
  { id: 'hodiny', subject: 'Počítání', name: 'Hodiny', test: starts('ho:', 'hn:', 'hz:'), sheet: 'hodiny', tip: 'Ptejte se spolu při celé hodině, kolik je hodin.' },
  { id: 'koruny', subject: 'Počítání', name: 'Koruny', test: starts('kc:', 'kp:'), sheet: 'mince', tip: 'Zahrajte si na obchod s opravdovými mincemi.' },
  { id: 'ulohy', subject: 'Počítání', name: 'Slovní úlohy', test: starts('u:'), sheet: 'ulohy', tip: 'Zahrajte příběh s hračkami a pak ho spočítejte.', plain: true },
  { id: 'tvary', subject: 'Počítání', name: 'Tvary', test: starts('sh:'), tip: 'Hledejte doma kruhy, čtverce a trojúhelníky.' },
];
export const SUBJECTS = ['Čtení', 'Psaní', 'Počítání'];

// Poslední pokusy. Postup uložený dřív, než si je hra začala pamatovat, má jen součty.
const recent = (st) => { const log = st.last || ''; return log.length >= TRIES || log.length === st.ok + st.err ? { n: log.length, err: [...log].filter((c) => c === '0').length } : { n: st.ok + st.err, err: st.err }; };
// 'sam' = jde to samo, 'plete' = ještě se plete, 'roste' = něco mezi, nebo zatím málo pokusů
function judge({ n, err }) {
  if (err >= 2 && err / n > 0.3) return 'plete';
  return n >= TRIES && err / n <= 0.2 ? 'sam' : 'roste';
}
export const stateOf = (key) => { const st = S().stats[key]; return st && st.ok + st.err ? judge(recent(st)) : ''; };

// Jedna dovednost: { skill, keys: [{ key, label, state, days }], state, days }
function look(skill) {
  const now = Date.now();
  const keys = Object.entries(S().stats).filter(([k, v]) => skill.test(k) && v.ok + v.err).map(([key, st]) => ({ key, label: pretty(key), state: judge(recent(st)), days: st.at ? Math.floor((now - st.at) / DAY) : null, ...recent(st) }));
  if (!keys.length) return null;
  // Celá dovednost se posuzuje podle naposledy procvičených příkladů.
  const total = { n: 0, err: 0 };
  for (const k of [...keys].sort((a, b) => (a.days ?? 999) - (b.days ?? 999))) { if (total.n >= 12) break; total.n += k.n; total.err += k.err; }
  const known = keys.filter((k) => k.days !== null).map((k) => k.days);
  return { skill, keys, state: judge(total), days: known.length ? Math.min(...known) : null };
}

// Tři seznamy: [{ skill, items: [popisky], days }]. Co se plete, je jen v jednom z nich, i když se to dlouho neprocvičovalo.
export function overview() {
  const out = { sam: [], plete: [], dlouho: [], roste: [] };
  for (const skill of SKILLS) {
    const s = look(skill); if (!s) continue;
    if (skill.each) {
      const groups = { sam: [], plete: [], dlouho: [], roste: [] };
      for (const k of s.keys) groups[k.state === 'plete' ? 'plete' : k.days >= LONG_AGO ? 'dlouho' : k.state].push(k);
      for (const [g, list] of Object.entries(groups)) if (list.length) out[g].push({ skill, items: order(list).map((k) => k.label), days: Math.max(...list.map((k) => k.days ?? 0)) });
    } else {
      const g = s.state === 'plete' ? 'plete' : s.days >= LONG_AGO ? 'dlouho' : s.state;
      const hard = skill.plain ? [] : s.keys.filter((k) => k.state === 'plete' || (g === 'plete' && k.err)).sort((a, b) => b.err / b.n - a.err / a.n).slice(0, 5).map((k) => k.label);
      out[g].push({ skill, items: g === 'plete' ? hard : [], days: s.days || 0 });
    }
  }
  return out;
}
const ORDER = [...ALL_LETTERS, ...Object.keys(CURSIVE)];
const order = (list) => [...list].sort((a, b) => (/^\d+$/.test(a.label) ? a.label - b.label : (ORDER.indexOf(a.label) - ORDER.indexOf(b.label)) || a.label.localeCompare(b.label, 'cs')));

const ago = (d) => (d >= 14 ? `naposledy před ${Math.floor(d / 7)} týdny` : `naposledy před ${d} dny`);

// Pohádky: přečtené bez reproduktoru, nebo s předčítáním. Předčítání není chyba, proto stojí zvlášť.
function tales() {
  const all = Object.entries(S().stats).filter(([k]) => k.startsWith('st:')).map(([k, v]) => [k.slice(3), v.last ? v.last.endsWith('1') : v.ok > 0]);
  const row = (label, alone) => { const l = all.filter((x) => x[1] === alone); return l.length ? h('div.ov-subject', h('div.ov-label.wide', label), h('div.ov-skills', h('div.ov-line', ...l.map(([t]) => h('span.ov-chip', t))))) : null; };
  return all.length ? h('div.panel.ov-box', h('div.ov-title', '📖 Pohádky'), row('Bez předčítání', true), row('S předčítáním', false)) : null;
}

// print(sheetId, items) otevře pracovní list s tím, co se právě plete.
export function overviewPanels(print) {
  const o = overview(); const none = !Object.values(o).some((l) => l.length);
  const chip = (t, cls = '') => h('span.ov-chip' + cls, t);
  const rows = (list, cls, more = () => []) => SUBJECTS.map((sub) => { const mine = list.filter((x) => x.skill.subject === sub); return mine.length ? h('div.ov-subject', h('div.ov-label', sub), h('div.ov-skills', ...mine.map((x) => h('div.ov-skill', h('div.ov-text', h('div.ov-line', h('b', x.skill.name), ...x.items.map((t) => chip(t, cls))), more(x)[0]), more(x)[1])))) : null; }).filter(Boolean);
  const box = (cls, title, sub, list, empty, more) => h('div.panel.ov-box' + cls, h('div.ov-title', title), h('div.ov-sub', sub), ...(list.length ? rows(list, cls, more) : [h('div', empty)]));
  const sheetBtn = (x) => (x.skill.sheet ? h('button.btn.ov-print', { onclick: () => print(x.skill.sheet, x.items) }, '📝 Pracovní list') : null);
  if (none) return [h('div.panel', 'Zatím tu nic není. Přehled se začne plnit, jakmile budou v lese hotové první úkoly.')];
  return [
    box('.sam', '🌼 Jde to samo', 'V posledních pokusech bez pomoci a skoro bez chyb.', o.sam, 'Tady se učivo objeví, až se několikrát povede bez pomoci.'),
    box('.plete', '🌷 Ještě se plete', 'Stačí malý kousek denně. Pomůže zkusit to jinak než na iPadu.', o.plete, 'Teď se nic výrazně neplete.', (x) => [h('div.ov-tip', x.skill.tip), sheetBtn(x)]),
    box('.dlouho', '🌿 Dlouho odpočívá', 'Týden nebo déle bez procvičení. Stojí za připomenutí.', o.dlouho, 'Všechno známé se v posledním týdnu procvičovalo.', (x) => [h('div.ov-tip', ago(x.days)), sheetBtn(x)]),
    o.roste.length ? box('.roste', '🌱 Právě se učí', 'Zatím málo pokusů na to, aby šlo říct, jak to jde.', o.roste, '') : null,
    tales(),
  ].filter(Boolean);
}

// Podrobně po písmenech a číslech: květ = jde samo, poupě = plete se, sazenice = učí se, prázdné = ještě nebylo.
export function details() {
  const MARK = { sam: '🌼', plete: '🌷', roste: '🌱' };
  const grid = (title, keys) => h('div', h('div.ov-label', title), h('div.letter-grid.ov-grid', ...keys.map(([key, label]) => { const st = stateOf(key); return h('div' + (st ? `.${st}` : ''), String(label), h('small', MARK[st] || '\u00a0')); })));
  return h('details.panel.ov-details', h('summary', 'Podrobně po písmenech a číslech'),
    h('div.ov-legend', h('span', '🌼 jde to samo'), h('span', '🌷 ještě se plete'), h('span', '🌱 právě se učí'), h('span', 'bez značky: ještě nebylo')),
    grid('Čtení: malá písmena', ALL_LETTERS.map((l) => [`r:${l}`, l])),
    ...[['Psaní: psací písmena', /^\p{Ll}/u], ['Psaní: velká psací písmena', /^\p{Lu}/u], ['Psaní: číslice', /^\d/]].map(([t, re]) => [t, Object.keys(CURSIVE).filter((l) => re.test(l))]).filter(([, l]) => l.length).map(([t, l]) => grid(t, l.map((x) => [`w:${x}`, x]))),
    grid('Počítání: čísla', Array.from({ length: 21 }, (_, n) => [`m:${n}`, n])));
}
