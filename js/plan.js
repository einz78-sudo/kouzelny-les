// Výprava po ostrově: dítě si na mapě vybere tři zastávky a jejich pořadí, jedna z nich je Kouzelný les. Zastávku splní jedna lekce (v lese jeden úkol), v jakémkoli pořadí.
// Domeček a Palouček zastávka není: otevřou se po první splněné a čas na hraní si dítě zvolí předem.
import { S, save, today } from './state.js';

export const CARDS = {
  map: { name: 'Kouzelný les' }, gallery: { name: 'Galerie' }, gazebo: { name: 'Altán' }, garden: { name: 'Zahrada' }, harbour: { name: 'Přístav' }, observatory: { name: 'Hvězdárna' }, lighthouse: { name: 'Maják' },
  house: { name: 'Domeček' }, meadow: { name: 'Palouček' },
  reading: { name: 'Čtení' }, writing: { name: 'Psaní' }, math: { name: 'Počítání' }, practice: { name: 'Opakování' }, // starší plány v rodičovském koutku
};
const IN_FOREST = ['reading', 'writing', 'math', 'practice'];
export const TIMES = [5, 10, 15]; // minuty hraní na výběr
const STOPS = 3; const LOG = 14; // kolik minulých plánů se pamatuje

export const planOn = () => S().settings.plan !== false;
const weekend = (date) => { const [y, m, d] = date.split('-').map(Number); return [0, 6].includes(new Date(y, m - 1, d).getDay()); };

// Dnešní výprava. Nový den začíná čistou mapou; co se včera nestihlo, nikam nemizí, lekce i otázky čekají na svém místě.
export function plan() {
  const s = S(); const last = s.plan;
  if (last?.v === 2 && last.date === today()) return last;
  if (s.playLeft != null) { s.bonus = Math.min(30, Math.round(s.playLeft / 60)); s.playLeft = null; } // minuty ze starého „hraní za úkoly“ se nabídnou jednou navíc
  if (last?.begun) s.planLog = [...(s.planLog || []), logged(last)].slice(-LOG);
  s.plan = { v: 2, date: today(), todo: [], size: STOPS, from: 0, round: 0, started: false, begun: false, fun: null, play: null }; save(); return s.plan;
}
// Zápis pro rodičovský koutek. Umí i plány uložené starší verzí (hotové kartičky měla zvlášť v done).
export function logged(p) { const all = [...(p.done || []).map((c) => ({ ...c, did: true })), ...p.todo.filter(Boolean)]; return { date: p.date, done: all.filter((c) => c.did).map((c) => c.k), left: all.filter((c) => !c.did).map((c) => c.k), fun: p.fun }; }

const most = (p) => p.size + (!p.round && weekend(p.date) ? 1 : 0); // o víkendu se první výprava může o zastávku protáhnout
export const picking = () => planOn() && !plan().started;
export const inPlan = (k) => plan().todo.some((c) => c.k === k);
export const missing = () => Math.max(0, plan().size - plan().todo.length);
export const canAddMore = () => { const p = plan(); return p.todo.length >= p.size && p.todo.length < most(p); };
export const needsForest = () => { const p = plan(); return p.todo.length >= p.size && !inPlan('map'); };
// Přidá nebo vyndá zastávku. Vrátí 'in', 'out', 'full' (nejdřív je potřeba něco vyndat), nebo 'stays' (splněná zůstává).
export function toggle(k) {
  const p = plan(); const c = p.todo.find((x) => x.k === k); if (c?.did) return 'stays';
  if (c) p.todo = p.todo.filter((x) => x !== c); else if (p.todo.length >= most(p)) return 'full'; else p.todo.push({ k });
  save(); return c ? 'out' : 'in';
}
export const ready = () => picking() && !missing() && !needsForest();
export function begin() { if (!ready()) return false; const p = plan(); p.started = p.begun = true; save(); return true; }
export const canEdit = () => { const p = plan(); return p.started && p.todo.some((c) => !c.did); };
export function edit() { plan().started = false; save(); }
// Po celé výpravě si dítě může přidat další zastávku a s ní další hraní.
export function addStop() { const p = plan(); Object.assign(p, { size: p.todo.length + 1, from: p.todo.length, round: p.round + 1, started: false, play: null }); save(); }

export const remaining = () => { const p = plan(); return p.started ? p.todo.filter((c) => !c.did) : []; };
export const nextCard = () => remaining()[0];
export const finished = () => { const p = plan(); return p.started && p.todo.every((c) => c.did); };
export const onTrip = () => planOn() && plan().started;
// Hotová lekce splní zastávku svého místa, ať je v pořadí kdekoliv. Vrátí ji, když se tím něco splnilo.
export function workDone(kind, at) {
  if (!planOn()) return null; const k = IN_FOREST.includes(kind) ? 'map' : kind;
  const s = S(); (s.visited ||= {})[k] = Date.now(); const c = plan().todo.find((x) => x.k === k && !x.did); if (!c || !plan().begun) { save(); return null; }
  c.did = true; c.at = at; save(); return c;
}
// Místo, kde Bibi nebyla nejdéle. Mapa ho při vybírání jemně připomene.
export const longAgo = (places) => { const seen = S().visited || {}; return places.filter((k) => !inPlan(k)).sort((a, b) => (seen[a] || 0) - (seen[b] || 0))[0]; };

// ---------- Čas v domečku a na Paloučku ----------
const active = (k) => { const c = plan().play; return c && c.k === k && c.left > 0 ? c : null; };
// 'open' hraje se, 'time' může si zvolit čas, 'wait' přijde po první zastávce, 'used' dnešní hraní už proběhlo, 'none' výprava ještě není vybraná
export function playState(k) {
  if (!planOn() || active(k)) return 'open';
  const p = plan(); if (p.play) return 'used'; if (!p.begun) return 'none';
  return p.todo.filter((c) => c.did).length > p.from ? 'time' : 'wait';
}
export function startPlay(k, minutes, withBonus) {
  if (playState(k) !== 'time') return; const s = S(); const min = minutes + (withBonus ? s.bonus || 0 : 0); if (withBonus) s.bonus = 0;
  plan().play = { k, min, left: min * 60 }; save();
}
export const playing = () => (plan().play?.left > 0 ? plan().play.k : null);
export const sand = (k) => { const c = active(k); return c ? c.left / (c.min * 60) : 0; };
export const secondsLeft = (k) => active(k)?.left || 0;
export function spend(k, sec) { const c = active(k); if (c) c.left = Math.max(0, c.left - sec); }
// Kdo si zrovna něco vyrobil, má mít chvilku si s tím pohrát.
export function atLeast(k, sec) { const c = planOn() && plan().play; if (c?.k === k) { c.left = Math.max(c.left, sec); save(); } }
