// Výprava po ostrově: dítě si na mapě vybere zastávky a jejich pořadí, jedna z nich je Kouzelný les. Zastávku splní jedna lekce (v lese jeden úkol), v jakémkoli pořadí.
// Domeček a Palouček zastávka není: otevřou se po první splněné a čas na hraní si dítě zvolí předem.
import { S, save, today } from './state.js';
import { guideReady } from './guides.js';

export const CARDS = {
  map: { name: 'Kouzelný les' }, gallery: { name: 'Začarovaná galerie' }, gazebo: { name: 'Zpívající altán' }, garden: { name: 'Šeptající zahrada' }, harbour: { name: 'Duhový přístav' }, observatory: { name: 'Měsíční hvězdárna' }, lighthouse: { name: 'Tajemný maják' },
  house: { name: 'Domeček' }, meadow: { name: 'Palouček' },
  reading: { name: 'Čtení' }, writing: { name: 'Psaní' }, math: { name: 'Počítání' }, practice: { name: 'Opakování' }, // starší plány v rodičovském koutku
};
const IN_FOREST = ['reading', 'writing', 'math', 'practice'];
export const TIMES = [5, 10, 15]; // minuty hraní na výběr
const SPOTS = ['map', 'gallery', 'gazebo', 'garden', 'harbour', 'observatory', 'lighthouse'];
// Zastávek je tolik, kolik je otevřených míst, nejvýš tři.
const places = () => SPOTS.filter(guideReady).length; const stops = () => Math.min(3, places()); const LOG = 14; // kolik minulých plánů se pamatuje

export const planOn = () => S().settings.plan !== false;
const weekend = (date) => { const [y, m, d] = date.split('-').map(Number); return [0, 6].includes(new Date(y, m - 1, d).getDay()); };

// Dnešní výprava. Nový den začíná čistou mapou; co se včera nestihlo, nikam nemizí, lekce i otázky čekají na svém místě.
export function plan() {
  const s = S(); const last = s.plan;
  if (last?.v === 2 && last.date === today()) {
    // Místo, které se mezitím schovalo do mlhy, z výpravy zmizí a dítě si vybere jiné.
    const gone = (c) => !c.did && !guideReady(c.k); if (last.todo.some(gone)) { last.todo = last.todo.filter((c) => !gone(c)); last.size = Math.max(last.todo.length, Math.min(last.size, stops())); if (last.todo.length < last.size || !last.todo.length) last.started = false; save(); }
    return alone(last);
  }
  if (s.playLeft != null) { s.bonus = Math.min(30, Math.round(s.playLeft / 60)); s.playLeft = null; } // minuty ze starého „hraní za úkoly“ se nabídnou jednou navíc
  if (last?.begun) s.planLog = [...(s.planLog || []), logged(last)].slice(-LOG);
  s.plan = { v: 2, date: today(), todo: [], size: stops(), from: 0, round: 0, started: false, begun: false, fun: null, play: null }; save(); return alone(s.plan);
}
// Dokud je otevřený jen les, není co vybírat: výprava má jednu zastávku a rovnou začne.
function alone(p) { if (places() === 1 && !p.started && (!p.todo.length || p.todo.every((c) => c.k === 'map'))) { if (!p.todo.length) p.todo = [{ k: 'map' }]; p.size = 1; p.started = p.begun = true; save(); } return p; }
// Zápis pro rodičovský koutek. Umí i plány uložené starší verzí (hotové kartičky měla zvlášť v done).
export function logged(p) { const all = [...(p.done || []).map((c) => ({ ...c, did: true })), ...p.todo.filter(Boolean)]; return { date: p.date, done: all.filter((c) => c.did).map((c) => c.k), left: all.filter((c) => !c.did).map((c) => c.k), fun: p.fun }; }

const most = (p) => Math.max(p.size, Math.min(places(), p.size + (!p.round && weekend(p.date) ? 1 : 0))); // o víkendu se první výprava může o zastávku protáhnout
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
export const canEdit = () => { const p = plan(); return p.started && places() > 1 && p.todo.some((c) => !c.did); };
export function edit() { plan().started = false; save(); }
// Po celé výpravě si dítě může přidat další zastávku a s ní další hraní.
export function addStop() { const p = plan(); Object.assign(p, { size: p.todo.length + 1, from: p.todo.length, round: p.round + 1, started: false, play: null, ask: null }); save(); }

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
// Kdo se dnes ptá: nejvýš dva kamarádi (u tří otevřených míst jeden), u kterých Bibi dlouho nebyla (nebo ještě vůbec). Kde bývá často, tam ji nikdo volat nemusí.
// Když nikde dlouho nechybí, jednou za tři dny se zeptá ten, u koho nebyla nejdéle, a jinak nikdo. Výběr se přes den nemění, po návštěvě otázka zmizí.
const LONG = 3; // po kolika dnech je to dlouho
const daysSince = (t) => Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / 864e5);
export function askers(places) {
  if (!planOn()) return [];
  const s = S(); const p = plan();
  if (!s.visited) s.visited = { map: Math.max(0, ...Object.values(s.nodes).map((n) => n.firstAt || 0)) }; // kdo už v lese hrál, toho les napoprvé nevolá
  const seen = s.visited; const turn = p.date.split('-').reduce((n, x) => n * 31 + Number(x), p.round); // kde ještě nebyla vůbec, tam se den po dni střídají
  if (!p.ask) {
    const list = places.map((k, i) => ({ k, t: seen[k] || 0, i: (i + turn) % places.length })).filter((c) => !c.t || daysSince(c.t) > 0).sort((a, b) => a.t - b.t || a.i - b.i);
    const long = list.filter((c) => !c.t || daysSince(c.t) >= LONG); p.ask = (long.length ? long.slice(0, places.length > 3 ? 2 : 1) : Math.round(Date.parse(p.date) / 864e5) % 3 ? [] : list.filter((c) => daysSince(c.t) > 1).slice(0, 1)).map((c) => c.k); save();
  }
  return p.ask.filter((k) => places.includes(k) && !(seen[k] && daysSince(seen[k]) === 0));
}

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
