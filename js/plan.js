// Plán dne: dítě si vybere kartičky, seřadí je a hotové odkládá na stranu „hotovo“.
// Hranice jsou v pravidlech, ne v napomínání: tři kartičky, z toho dvě pracovní, a volná až po práci.
// Když kartička někam nesmí, sama popojede na nejbližší místo, kde být může.
import { S, save, today } from './state.js';
import { guideReady } from './guides.js';

export const CARDS = {
  reading: { name: 'Čtení', work: true }, writing: { name: 'Psaní', work: true }, math: { name: 'Počítání', work: true }, practice: { name: 'Opakování', work: true },
  harbour: { name: 'Přístav', work: true, away: true }, // away = mimo les
  garden: { name: 'Zahrada', work: true, away: true }, // away = mimo les
  observatory: { name: 'Hvězdárna', work: true, away: true }, lighthouse: { name: 'Maják', work: true, away: true },
  house: { name: 'Domeček' }, meadow: { name: 'Palouček' },
};
export const TIMES = [5, 10, 15]; // minuty hraní na výběr
const LOG = 14; // kolik minulých plánů se pamatuje

export const planOn = () => S().settings.plan !== false;
const work = (c) => CARDS[c.k].work;
const weekend = (date) => { const [y, m, d] = date.split('-').map(Number); return [0, 6].includes(new Date(y, m - 1, d).getDay()); };

// Kolik je v kole míst a co je v něm nejmíň potřeba. První kolo je plán dne (o víkendu s místem navíc), další jsou přidané dvojice.
export const extraSlot = (p = plan()) => !p.round && weekend(p.date);
const size = (p) => (p.round ? 2 : 3 + extraSlot(p));
const least = (p) => (p.round ? { all: 2, work: 1 } : { all: 3, work: 2 });

// Dnešní plán. Nový den začíná čistou tabulkou; co včera zbylo, je v old a hra to jen nabídne.
export function plan() {
  const s = S(); const last = s.plan;
  if (last?.date === today()) {
    // Kartička místa, které se mezitím schovalo do mlhy, z plánu zmizí a dítě si na její místo vybere jinou.
    if (last.todo.some((c) => c && !c.did && !guideReady(c.k))) { last.todo = last.todo.map((c) => (c && !c.did && !guideReady(c.k) ? null : c)); last.started = false; save(); }
    return last;
  }
  // Minuty nasbírané ve starém „hraní za úkoly“ se nabídnou jednou navíc.
  if (s.playLeft != null) { s.bonus = Math.min(30, Math.round(s.playLeft / 60)); s.playLeft = null; }
  let old = [];
  if (last) {
    const used = last.begun; old = used ? last.todo.filter((c) => c && !c.did && !c.min).map((c) => c.k) : last.old;
    old = old.filter(guideReady);
    if (used) s.planLog = [...(s.planLog || []), { date: last.date, done: [...last.done, ...last.todo.filter((c) => c?.did)].map((c) => c.k), left: old, fun: last.fun }].slice(-LOG);
  }
  s.plan = { date: today(), todo: [], done: [], from: 0, round: 0, started: false, begun: false, fun: null, old };
  s.plan.todo = Array(size(s.plan)).fill(null); save(); return s.plan;
}

const inRound = (p) => p.done.slice(p.from);
const plays = (list) => list.filter((c) => c && !work(c)).length;
const playMax = (p) => size(p) - least(p).work - plays(inRound(p));
// Před každou volnou kartičkou musí být víc prací než volných (prázdné místo se počítá jako práce).
function firstWrong(p, t) {
  let ahead = inRound(p).reduce((n, c) => n + (work(c) ? 1 : -1), 0);
  return t.findIndex((c) => { if (!c || work(c)) { ahead++; return false; } return ahead-- <= 0; });
}
function settle(p, t) {
  for (let i = firstWrong(p, t); i >= 0; i = firstWrong(p, t)) {
    const j = t.findIndex((c, k) => k > i && (!c || work(c))); if (j < 0) return null;
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}
const commit = (p, t) => { p.todo = t; save(); };

export const inPlan = (k) => plan().todo.some((c) => c?.k === k);
// Položí kartičku na místo i (bez i na první volné). Vrátí 'ok', 'moved' (popojela jinam), nebo null (nevešla se).
export function put(k, i = -1) {
  const p = plan(); let t = [...p.todo]; const was = t.findIndex((c) => c?.k === k); let want = i;
  if (was >= 0) { if (i < 0 || i === was) return null; [t[was], t[i]] = [t[i], t[was]]; } else {
    const card = { k };
    if (!CARDS[k].work && plays(t) >= playMax(p)) { // volná už tam je: vymění se
      want = t.findIndex((c) => c && !work(c) && !c.min); if (want < 0) return null; t[want] = card;
    } else {
      if (i >= 0 && t[i]?.min) return null;
      if (i < 0) { const free = t.map((c, j) => (c ? -1 : j)).filter((j) => j >= 0); if (!free.length) return null; want = free.find((j) => { const q = [...t]; q[j] = card; return firstWrong(p, q) < 0; }) ?? free[0]; if (want !== free[0]) i = free[0]; }
      t[want] = card;
    }
  }
  t = settle(p, t); if (!t) return null;
  const at = t.findIndex((c) => c?.k === k); commit(p, t);
  return (i >= 0 && at !== i && want !== i) || at !== want ? 'moved' : 'ok';
}
// Zpátky na poličku. Rozehraný domeček se nevrací, ten má svůj čas.
export function takeOut(k) { const p = plan(); const c = p.todo.find((x) => x?.k === k); if (!c || c.min) return false; commit(p, p.todo.map((x) => (x === c ? null : x))); return true; }

// V plánu dne má být aspoň jedna práce z lesa, ať čtení, psaní a počítání nevypadnou.
export const needsForest = () => { const p = plan(); const w = [...inRound(p), ...p.todo.filter(Boolean)].filter(work); return !p.round && w.length >= least(p).work && w.every((c) => CARDS[c.k].away); };
export function ready() {
  const p = plan(); const cards = [...inRound(p), ...p.todo.filter(Boolean)]; const min = least(p);
  return !p.started && !needsForest() && cards.length >= min.all && cards.filter(work).length >= min.work && !!settle(p, p.todo.filter(Boolean));
}
export function begin() { if (!ready()) return; const p = plan(); p.started = p.begun = true; commit(p, settle(p, p.todo.filter(Boolean))); }
// Změna plánu během dne: hotové kartičky se odloží, zbytek jde přeházet nebo vyměnit.
export function edit() {
  const p = plan(); p.done.push(...p.todo.filter((c) => c.did)); const t = p.todo.filter((c) => !c.did);
  while (t.length < p.from + size(p) - p.done.length) t.push(null);
  p.started = false; commit(p, t);
}
export const canEdit = () => { const p = plan(); return p.started && p.todo.some((c) => !c.did && !c.min); };
export function addPair() { const p = plan(); Object.assign(p, { from: p.done.length, round: p.round + 1, started: false }); commit(p, [null, null]); }

// Kartičky tohoto kola v pořadí: napřed odložené, pak zbytek.
export const roundCards = () => { const p = plan(); return [...inRound(p).map((c) => ({ ...c, aside: true })), ...p.todo.filter(Boolean)]; };
export const remaining = () => { const p = plan(); return p.started ? p.todo.filter((c) => !c.did) : []; };
// Všechno je splněné, jen ještě nejsou odložené poslední kartičky.
export const allDone = () => { const p = plan(); return p.started && p.todo.length > 0 && p.todo.every((c) => c.did); };
export const finished = () => { const p = plan(); return p.started && !p.todo.length; };
export const nextCard = () => plan().todo.find((c) => c && !c.did);
// Hotový úkol v lese splní kartičku svého předmětu, ať je v pořadí kdekoliv.
export function workDone(kind, at) {
  const c = planOn() && plan().started && plan().todo.find((x) => x.k === kind && !x.did); if (!c) return null;
  c.did = true; c.at = at; save(); return c;
}
export function putAside(k) {
  const p = plan(); const c = p.started && p.todo.find((x) => x.k === k && (x.did || x.min)); if (!c) return false;
  c.did = true; p.done.push(c); commit(p, p.todo.filter((x) => x !== c)); return true;
}

// ---------- Čas v domečku a na Paloučku ----------
const active = (k) => { const p = plan(); return p.started ? p.todo.find((c) => c.k === k && c.min && !c.did && c.left > 0) : null; };
// 'open' hraje se, 'time' je na řadě a čeká na výběr času, 'wait' přijde později, 'none' v plánu není
export function playState(k) {
  if (!planOn() || active(k)) return 'open';
  const p = plan(); const i = p.todo.findIndex((c) => c?.k === k && !c.did); if (i < 0) return 'none';
  return p.started && p.todo.slice(0, i).every((c) => c.did) ? 'time' : 'wait';
}
export function startPlay(k, minutes, withBonus) {
  if (playState(k) !== 'time') return; const s = S(); const c = plan().todo.find((x) => x.k === k && !x.did);
  c.min = minutes + (withBonus ? s.bonus || 0 : 0); if (withBonus) s.bonus = 0;
  c.left = c.min * 60; save();
}
export const sand = (k) => { const c = active(k); return c ? c.left / (c.min * 60) : 0; };
export const secondsLeft = (k) => active(k)?.left || 0;
export function spend(k, sec) { const c = active(k); if (!c) return; c.left = Math.max(0, c.left - sec); if (!c.left) c.did = true; }
// Kdo si zrovna něco vyrobil, má mít chvilku si s tím pohrát.
export function atLeast(k, sec) { if (!planOn()) return; const c = plan().todo.find((x) => x?.k === k && x.min); if (c) { c.left = Math.max(c.left, sec); c.did = false; save(); } }
