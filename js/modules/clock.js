// Hodiny v Hodinářství: přečíst celou hodinu, natočit ručičku, posunout se o několik hodin dál.
// Točí se jen malou ručičkou a velká jde sama s ní, jako u skutečných hodin. Řada čísel dokola je zároveň číselná řada do 12.
import { h, shuffle, pickNew, chance, wiggle } from '../ui.js';
import { runExercise } from '../engine.js';
import { sfx } from '../speech.js';
import { NUM, numberButtons, form, range, pairs } from './math.js';

const HOURS = range(1, 12); const INK = '#4a2c3c';
const hours = (n) => `${n === 1 ? 'jedna' : n === 2 ? 'dvě' : NUM[n]} ${form(n, 'hodina', 'hodiny', 'hodin')}`; // je jedna hodina, jsou dvě hodiny
const hoursAcc = (n) => `${n === 1 ? 'jednu hodinu' : hours(n)}`; // za jednu hodinu, za dvě hodiny
const be = (n) => (n >= 2 && n <= 4 ? 'jsou' : 'je');
const at = (deg, r) => { const a = (deg * Math.PI) / 180; return [100 + Math.sin(a) * r, 100 - Math.cos(a) * r].map((v) => v.toFixed(1)); };

// Ciferník; t = čas v hodinách, může být i mezi čísly, když se ručičkou točí.
function clockFace(t) {
  const ticks = HOURS.map((n) => { const [x, y] = at(n * 30, 66); const [a, b] = at(n * 30, 83); const [c, d] = at(n * 30, 78);
    return `<path d="M${a} ${b}L${c} ${d}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><text x="${x}" y="${y}" dy="6.5" text-anchor="middle" font-size="19" font-weight="800" fill="${INK}">${n}</text>`; }).join('');
  const el = h('div.clockface', { html: `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#c98f62" stroke="${INK}" stroke-width="5"/><circle cx="100" cy="100" r="85" fill="#fffaf0" stroke="${INK}" stroke-width="4"/>${ticks}
    <g class="big-hand"><path d="M100 108V48" stroke="${INK}" stroke-width="7" stroke-linecap="round"/></g>
    <g class="small-hand"><path d="M100 110V64" stroke="${INK}" stroke-width="15" stroke-linecap="round"/><path d="M100 108V65" stroke="#f0504a" stroke-width="9" stroke-linecap="round"/></g>
    <circle cx="100" cy="100" r="8" fill="#ffcf3a" stroke="${INK}" stroke-width="4"/></svg>` });
  const [big, small] = ['.big-hand', '.small-hand'].map((s) => el.querySelector(s));
  el.set = (v) => { big.setAttribute('transform', `rotate(${(v % 1) * 360} 100 100)`); small.setAttribute('transform', `rotate(${v * 30} 100 100)`); };
  el.set(t); return el;
}

// --- Kolik je hodin ---
export function clockRound(stage, api) {
  const read = chance(0.5); const t = pickNew(HOURS, (x) => `ho:${x}`);
  if (read) {
    api.say('Kolik je hodin?'); stage.append(clockFace(t));
    numberButtons(stage, api, t, HOURS, `ho:${t}`, () => 'Podívej se na malou červenou ručičku. Na které číslo ukazuje?', hours(t));
    return;
  }
  api.say(['Na kterých hodinách', be(t), `${hours(t)}?`]);
  const near = shuffle(HOURS.filter((x) => x !== t && Math.abs(x - t) < 4)).slice(0, 1); // jedny podobné, ostatní jakékoli
  const opts = shuffle([t, ...near, ...shuffle(HOURS.filter((x) => x !== t && !near.includes(x))).slice(0, 1)]);
  stage.append(h('div.row.clocks', ...opts.map((x) => {
    const b = h('button.clockpick', { 'data-hour': x }, clockFace(x));
    b.addEventListener('click', () => { if (x === t) { b.classList.add('ok'); api.ok(`ho:${t}`, ['Ano!', `${hours(t)}.`]); } else { wiggle(b); api.miss(`ho:${t}`, ['Tady', be(x), `${hours(x)}.`]); } });
    return b;
  })));
}
export function clock(node) {
  runExercise({ area: node.area, node, rounds: 6, intro: 'Vrrr! Vítej v hodinářství! Malá červená ručička ukazuje hodiny. Když je velká nahoře na dvanáctce, je celá hodina.', round: (s, i, api) => clockRound(s, api) });
}

// --- Natoč hodiny ---
export function setClockRound(stage, api) {
  const t = pickNew(HOURS, (x) => `hn:${x}`); const from = pickNew(HOURS.filter((x) => x !== t), () => 'hn:', (x) => `od:${x}`);
  let v = from; const face = clockFace(v); face.classList.add('turning'); face.dataset.goal = t;
  const angle = (e) => { const r = face.getBoundingClientRect(); return (Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 6) / Math.PI; }; // -6 až 6 hodin od dvanáctky
  let drag = null;
  face.addEventListener('pointerdown', (e) => { if (over) return; e.preventDefault(); face.setPointerCapture(e.pointerId); drag = angle(e); });
  face.addEventListener('pointermove', (e) => { // ručička jde o tolik, o kolik se pohnul prst
    if (drag === null) return; const a = angle(e); let d = a - drag; if (d > 6) d -= 12; if (d < -6) d += 12; drag = a; v += d; face.set(v);
  });
  const stop = () => { if (drag === null) return; drag = null; v = ((Math.round(v) % 12) + 12) % 12 || 12; face.set(v); sfx.pop(); }; // zapadne na celou hodinu
  face.addEventListener('pointerup', stop); face.addEventListener('pointercancel', stop);
  face.turned = (x) => { v = x; face.set(x); }; // pro předvedení (js/show.js)
  let over = false; const done = h('button.btn.big.pink', 'Hotovo ✔');
  done.addEventListener('click', () => {
    if (over) return;
    if (v === t) { over = true; api.ok(`hn:${t}`, ['Ano!', `${hours(t)}.`]); } else { wiggle(face); api.miss(`hn:${t}`, ['Teď', be(v), `${hours(v)}.`, 'Toč dál malou ručičkou.']); }
  });
  stage.append(face, done); api.say(['Natoč hodiny tak, aby', `${be(t) === 'je' && t !== 1 ? 'bylo' : t === 1 ? 'byla' : 'byly'}`, `${hours(t)}.`]);
}
export function setclock(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Hop hop! Tyhle hodiny se zastavily. Chyť malou ručičku a natoč je.', round: (s, i, api) => setClockRound(s, api) });
}

// --- Kolik bude za chvíli ---
export function laterRound(stage, api) {
  const [t, d] = pickNew(pairs(range(1, 10), (a) => range(1, Math.min(4, 12 - a))), () => 'hz:', ([a, b]) => `hz:${a}+${b}`);
  api.say(['Teď', be(t), `${hours(t)}.`, 'Kolik hodin bude za', `${hoursAcc(d)}?`]);
  stage.append(clockFace(t), h('div.later-ask', `za ${d} ${form(d, 'hodinu', 'hodiny', 'hodin')}`));
  numberButtons(stage, api, t + d, HOURS, `hz:${t}+${d}`, () => 'Začni tam, kde je malá ručička, a skákej po číslech dál.', `${t} + ${d} = ${t + d}`);
}
export function later(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Vrrr! Za hodinu se malá ručička posune o jedno číslo dál.', round: (s, i, api) => laterRound(s, api) });
}
