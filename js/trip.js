// Výprava na mapě ostrova: stopy z náměstíčka k zastávkám, čísla u cedulí a dole Posypka, která provází vybíráním i dnem.
import { h, cheer } from './ui.js';
import { save, personalize } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { CARDS, plan, picking, missing, ready, needsForest, canAddMore, begin, edit, canEdit, finished, nextCard, addStop, playState, playing } from './plan.js';
import { cardUrl } from './plan-art.js';
import { ROADS } from './island.js';

const PLUM = '#5b3a52';
const SAY = {
  hello: 'Kam se dnes vydáme? Vyber si tři zastávky.', hello2: 'Kam se dnes vydáme? Vyber si dvě zastávky.', two: 'Kam půjdeme potom?', one: 'Ještě jedna zastávka.', another: 'Vyber si ještě jednu zastávku.',
  forest: 'Jedna zastávka má být v Kouzelném lese. Kterou za ni vyměníš?', ready: 'Výprava je připravená!', weekend: 'Je víkend, můžeš si ještě jednu zastávku přidat.', full: 'Nejdřív jednu zastávku vyndej.',
  next: 'Teď nás čeká', play: 'A taky si můžeme jít hrát.', fun: 'Celá výprava je hotová! Co tě dnes nejvíc bavilo?', end: 'To byl krásný den na ostrově!',
};

// Stopy a čísla zastávek na mapě.
export function roads() {
  const now = nextCard();
  const dots = (c, color, w) => `<polyline class="wm-road${c === now ? ' now' : ''}" points="${ROADS[c.k].map((p) => p.join()).join(' ')}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 33"/>`;
  return plan().todo.map((c) => dots(c, PLUM, 23) + dots(c, c.did ? '#6bb56e' : c === now ? '#ffcf3a' : '#ff8bbd', 15)).join('');
}
export function mark(id, [x, y]) {
  const i = plan().todo.findIndex((c) => c.k === id); if (i < 0) return ''; const c = plan().todo[i]; const cx = x - 172; const cy = y - 38;
  return `<g class="wm-mark${c === nextCard() ? ' now' : ''}"><circle cx="${cx}" cy="${cy}" r="33" fill="${c.did ? '#6bb56e' : c === nextCard() ? '#ffcf3a' : '#ff8bbd'}" stroke="${PLUM}" stroke-width="4"/>${c.did ? `<path d="M${cx - 15} ${cy}l11 13l20-25" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="${cx}" y="${cy + 14}" font-size="40" font-weight="900">${i + 1}</text>`}</g>`;
}

let told = ''; // Posypka řekne každou věc jednou, další návrat na mapu ji už neopakuje

// Lišta dole. ids = otevřená místa, redraw = překreslit cedule a stopy, open = ukázat vysvětlivku místa
export function tripBar({ ids, redraw, open }) {
  const text = h('span'); const acts = h('div.trip-acts'); const row = h('div.trip-fun'); let last = [];
  const cat = h('button.trip-cat', { 'aria-label': 'Posypka', onclick: () => { sfx.tap(); cheer(cat); speak(last, 'posypka'); } }, h('img', { src: 'img/postavicky/posypka-dela.webp', alt: '', draggable: 'false' }));
  const el = h('div.trip', cat, h('div.trip-say', text, row), acts);
  const btn = (cls, label, on, aria) => h(`button.btn${cls}`, { ...(aria ? { 'aria-label': aria } : {}), onclick: () => { stop(); sfx.tap(); on(); } }, label);
  const say = (parts, loud = true) => { last = [parts].flat(); text.textContent = personalize(last.join(' ')); const key = `${plan().date}${last.join()}`; if (loud && told !== key) { told = key; return speak(last, 'posypka'); } return null; };
  function words() {
    const p = plan(); const now = nextCard();
    if (needsForest()) return SAY.forest;
    if (picking()) return missing() ? (p.round ? SAY.another : !p.todo.length ? (p.size < 3 ? SAY.hello2 : SAY.hello) : missing() > 1 ? SAY.two : SAY.one) : canAddMore() ? [SAY.ready, SAY.weekend] : SAY.ready;
    if (finished()) return p.fun || p.todo.length < 2 ? SAY.end : SAY.fun;
    return [`${SAY.next} ${CARDS[now.k].name}.`, ...(playState('house') === 'time' ? [SAY.play] : [])];
  }
  function draw(loud = true) {
    const p = plan(); const now = nextCard(); const end = finished(); const told = p.fun || p.todo.length < 2; const b = []; // po jediné zastávce není z čeho vybírat, co bavilo nejvíc
    const run = playing();
    if (ready()) b.push(btn('.green.pop', 'Vyrazit ➜', () => { begin(); refresh(); }));
    if (now) b.push(btn('.green', 'Ukázat ➜', () => open(now.k)));
    if (!picking() && (run || playState('house') === 'time')) b.push(btn('.pink', '🏡 Hrát si', () => (run === 'meadow' ? nav.meadow() : nav.house()), 'Hrát si'));
    if (end && told && ids.some((k) => !p.todo.some((c) => c.k === k))) b.push(btn('', '➕ Ještě zastávku', () => { addStop(); refresh(); }));
    if (canEdit()) b.push(btn('.trip-edit', '✏️', () => { edit(); refresh(); }, 'Změnit výpravu'));
    row.replaceChildren(...(end && !told ? p.todo.map((c) => h('button', { 'aria-label': CARDS[c.k].name, onclick: () => { p.fun = c.k; save(); sfx.ok(); refresh(); } }, h('img', { src: cardUrl(c.k), alt: '', draggable: 'false' }), h('b', CARDS[c.k].name))) : []));
    acts.replaceChildren(...b); say(words(), loud);
  }
  const refresh = () => { draw(); redraw(); };
  draw(false);
  return { el, refresh, repeat: () => { cheer(cat); speak(last, 'posypka'); }, full: () => say(SAY.full), start: () => { const w = last; last = []; return say(w); } };
}
