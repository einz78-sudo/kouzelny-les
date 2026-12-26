// Opakování na dnešní den: čtyři krátké úkoly namíchané z toho, co už dítě prošlo. Začíná se na mapě lesa, v každém domečku nebo kartičkou v plánu a je dobrovolné.
// Přednost má to, co se pletlo, a to, co už dlouho nebylo, zbytek rozhodne náhoda.
import { S, save, today } from './state.js';
import { AREAS } from './data/curriculum.js';
import { nav } from './nav.js';
import { workDone } from './plan.js';
import { speak, sfx } from './speech.js';
import { confetti } from './ui.js';

const TASKS = 4; const ROUNDS = 2; // úkolů celkem, kol v jednom
// Jen úkoly, které se dají zkrátit na dvě kola. Příběhy, lektvary a mosty jsou celky, ty se nekrájejí.
const SHORT = ['pairs', 'read', 'build', 'act', 'write', 'syl', 'sylpic', 'sylbuild', 'long', 'phono', 'count', 'collect', 'more', 'compare', 'split', 'add', 'sub', 'teen', 'teenbuild', 'line', 'compare20', 'add20', 'sub20', 'make10', 'cross', 'crosssub', 'sentence', 'command', 'order', 'word', 'copy', 'dictate', 'clock', 'setclock', 'later', 'wordprob', 'shapes'];
const DAY = 86400000;

let task = null; // rozehrané procvičování: { list, at, from }, from = id domečku, nebo číslo části lesa na mapě

function need({ n, rec, kind }) {
  const days = Math.min(30, (Date.now() - (S().practice?.at?.[n.id] || rec?.firstAt || 0)) / DAY);
  const wrong = (n.letters || []).reduce((sum, l) => { const st = S().stats[`${kind[0]}:${l}`]; return sum + (st ? st.err / (st.ok + st.err) : 0); }, 0);
  const fresh = days < 0.8 && S().practice?.at?.[n.id] ? 0.15 : 1; // co se procvičilo dnes, přijde na řadu až nakonec
  return fresh * (1 + days / 5 + Math.min(5, wrong * 4) + (rec?.bud ? 6 : 0)) * (0.5 + Math.random());
}
function choose() {
  const all = Object.entries(AREAS).flatMap(([area, a]) => a.nodes.filter((n) => SHORT.includes(n.type)).map((n, k) => ({ area, kind: a.kind, n, k, rec: S().nodes[n.id] })));
  let known = all.filter((x) => x.rec?.stars); if (!known.length) known = all.filter((x) => AREAS[x.area].chapter === 1 && x.k < 3); // ještě nic hotového: začátek lesa
  const rest = known.map((x) => ({ ...x, need: need(x) })).sort((a, b) => b.need - a.need); const list = [];
  const take = (ok) => { const i = rest.findIndex((x) => ok(x)); if (i >= 0) list.push(rest.splice(i, 1)[0]); };
  for (const kind of ['reading', 'math', 'writing']) take((x) => x.kind === kind); // z každého předmětu jeden
  while (list.length < TASKS && rest.length) take((x) => !list.some((y) => y.n.type === x.n.type) || !rest.some((z) => !list.some((y) => y.n.type === z.n.type)));
  return list.sort((a, b) => (a.kind === 'writing') - (b.kind === 'writing')); // psaní nakonec, je nejpomalejší
}

export const practisedToday = () => S().practice?.day === today();
// Opakovat jde, až je co: aspoň tři hotové úkoly.
export const canPractise = () => Object.values(AREAS).flatMap((a) => a.nodes).filter((n) => SHORT.includes(n.type) && S().nodes[n.id]?.stars).length >= 3;
export function startPractice(from) { task = { list: choose(), at: -1, from }; step(); }
const back = (from, why) => (typeof from === 'number' ? nav.map(from, why && { why }) : nav.house(from));
function step() {
  task.at++; const x = task.list[task.at]; if (!x) return done();
  task.armed = true; nav.node(x.area, x.n);
}
function done() {
  const s = S(); const p = (s.practice ||= {}); p.at ||= {}; for (const x of task.list) p.at[x.n.id] = Date.now();
  p.day = today(); const { from } = task; task = null; const planned = workDone('practice'); save(); back(from, planned && 'back');
  sfx.win(); confetti(['⭐', '🌸', '✨']);
  if (planned && typeof from === 'number') return; // na mapě mluví proužek s plánem
  const camp = document.querySelector('.housescr[data-home="tabor"]');
  const log = [...(camp?.querySelectorAll('.item') || [])].find((i) => i.dataset.id === 'klada'); // kdo má kládu, sedne si s kamarády k ohni a poslechne příběh
  speak(['Mňau, procvičování je hotové!', ...(log ? ['Pojď k ohni, povím ti příběh.'] : [])], 'posypka').then((said) => { if (said && log?.isConnected) log.onTap(); });
}
// Rámec cvičení (js/engine.js) se sem zeptá, jestli je tohle cvičení součást procvičování, a podle toho ho zkrátí.
export function shorten(spec) {
  if (!task?.armed) return spec; task.armed = false; const { at, list, from } = task;
  return { ...spec, rounds: Math.min(ROUNDS, spec.rounds), intro: null, tapes: null, onDone: step, label: `${at + 1}. úkol ${[2, 3, 4].includes(list.length) ? 'ze' : 'z'} ${list.length}`, exit: () => { task = null; back(from); } };
}
