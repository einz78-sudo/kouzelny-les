// Akademie umění: barevná cesta technik. Co Bibi dokončila, je vybarvené, rozdělaná lekce jen zčásti, další kroky čekají. Vybírá si Bibi, nic se neboduje.
import { h, show } from './ui.js';
import { S, save } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { diploma } from './diploma.js';
import { STEPS } from './data/academy.js';

const PAINT = ['#e8584a', '#f29a3c', '#f2c84e', '#8cc152', '#4bb58f', '#64aee6', '#6a7fe0', '#a070e0', '#e07ac0', '#e8584a'];
// seen = předvedeno, prog = jak velký kus lekce je hotový (0 až 1), done = dokončeno. Fajfka a nový nástroj patří k done.
export function academy() {
  const s = S(); const a = s.academy ||= { seen: {}, made: {}, facts: {} }; a.prog ||= {};
  if (!a.done) { a.done = {}; for (const id of ['mix', 'more', 'shade']) if (a.facts[id]) a.done[id] = 1; } // starší postup: zajímavost se dávala za všechny kartičky
  return a;
}
export function finished(id) { const a = academy(); a.done[id] = 1; a.prog[id] = 1; save(); }

export const wholeWay = () => { const a = academy(); return STEPS.every((t) => a.done[t.id]); };

export function academyScreen(paper = false) {
  stop(); const me = academy(); const known = (id) => !!me.done[id]; const begun = (id) => !known(id) && !!(me.seen[id] || me.prog[id]); const open = (t) => t.lesson && (!t.need || known(t.need));
  const next = STEPS.find((t) => open(t) && !known(t.id));
  const doll = puppet('postoj', 'Muchomůrka'); const text = h('span'); let last = '';
  async function say(t, pose = 'postoj') { last = t; text.textContent = t; doll.pose(pose); doll.react(); doll.talk(true); await speak(t, 'muchomurka'); if (last === t) doll.talk(false); }
  const leave = (go) => { stop(); sfx.tap(); go(); };

  const steps = STEPS.map((t, i) => h(`button.ac-step${known(t.id) ? '.known' : open(t) ? '.open' : '.later'}${open(t) && begun(t.id) ? '.part' : ''}${t === next ? '.next' : ''}`, { 'aria-label': t.name, style: `--c:${PAINT[i]};--p:${Math.max(0.08, me.prog[t.id] || 0)}`, onclick: () => {
    if (open(t)) return leave(() => nav.lesson(t.id)); sfx.pop();
    say(t.lesson ? `Nejdřív dokonči lekci ${STEPS.find((q) => q.id === t.need).name}.` : `${t.name}. Tuhle lekci teprve chystám.`, 'premysli');
  } }, h('span.ac-tray', h('img', { src: `img/technika/${t.img || t.id}.webp`, alt: '', draggable: 'false' })), h('b', t.name), known(t.id) ? h('i.ac-mark', { 'aria-label': 'hotovo' }, '✓') : !t.lesson ? h('small', 'chystá se') : open(t) && begun(t.id) ? h('small', 'rozdělané') : null));
  const line = h('div.ac-line'); const path = h('div.ac-path', line, ...steps);
  // Cesta se vine tam a zpátky; kolik je zastávek v řadě, záleží na tvaru displeje.
  function lay() {
    const w = path.clientWidth; const ht = path.clientHeight; if (!w || !ht) return; const cols = w > ht * 1.15 ? 5 : 3; const rows = Math.ceil(STEPS.length / cols);
    const at = STEPS.map((_, i) => { const r = (i / cols) | 0; const c = i % cols; return [((r % 2 ? cols - 1 - c : c) + 0.5) * (w / cols), (r + 0.44) * (ht / rows) + (c % 2 ? 1 : -1) * Math.min(14, ht / rows / 14)]; });
    const size = Math.min((w / cols) * 0.62, (ht / rows) * 0.62, 150); path.style.setProperty('--s', `${size}px`);
    steps.forEach((b, i) => { b.style.left = `${at[i][0]}px`; b.style.top = `${at[i][1]}px`; });
    const seg = (i) => { const [a, b] = at[i]; const [c, d] = at[i + 1]; const turn = Math.abs(a - c) < 5; const k = turn ? (a > w / 2 ? 1 : -1) * (w / cols) * 0.42 : 0; return turn ? `M${a} ${b}C${a + k} ${b + (d - b) * 0.2} ${c + k} ${d - (d - b) * 0.2} ${c} ${d}` : `M${a} ${b}Q${(a + c) / 2} ${(b + d) / 2 + (i % 2 ? 16 : -16)} ${c} ${d}`; };
    line.innerHTML = `<svg width="${w}" height="${ht}" fill="none" stroke-linecap="round">${at.slice(1).map((_, i) => `<path d="${seg(i)}" stroke="#fff" stroke-width="${size * 0.2}" opacity=".85"/>`).join('')}${at.slice(1).map((_, i) => (known(STEPS[i].id) ? `<path d="${seg(i)}" stroke="${PAINT[i]}" stroke-width="${size * 0.14}"/>` : `<path d="${seg(i)}" stroke="#c9b6c4" stroke-width="5" stroke-dasharray="2 14"/>`)).join('')}</svg>`;
  }

  // Zajímavosti: každá lekce jednu přinese, dají se kdykoli znovu přečíst a poslechnout.
  function facts() {
    sfx.tap(); if (screen.querySelector('.ac-facts')) return; const mine = STEPS.filter((t) => t.fact);
    const panel = h('div.ac-facts', h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); stop(); panel.remove(); } }, '⬅️'), h('h2', 'Zajímavosti')),
      h('div.ac-list', ...mine.map((t) => h(`button.ac-fact${me.facts[t.id] ? '' : '.shut'}`, { onclick: () => { sfx.tap(); speak(me.facts[t.id] ? t.fact : `Tuhle zajímavost najdeš v lekci ${t.name}.`, 'muchomurka'); } }, h('span.ac-tray', h('img', { src: `img/technika/${t.img || t.id}.webp`, alt: '', draggable: 'false' })), h('div', h('b', t.name), h('p', me.facts[t.id] ? t.fact : 'Najdeš ji v této lekci.')), h('span', me.facts[t.id] ? '🔊' : '')))));
    screen.append(panel);
  }

  const hello = () => say(known('mix') ? 'Co tě dnes láká? Můžeš zkusit něco nového, nebo se vrátit k tomu, co už znáš.' : 'Vítej v Akademii umění! Tady ti ukážu, jak se maluje. Začneme mícháním barev.');
  // Diplom za celou cestu: poprvé se ukáže sám, pak čeká pod tlačítkem
  function award() {
    if (screen.querySelector('.ac-award')) return; stop(); const text = 'umí míchat barvy, stínovat, malovat vodovkami, tisknout i kreslit v zrcadle.';
    const panel = h('div.ac-facts.ac-award', h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); stop(); panel.remove(); if (!last) hello(); } }, '⬅️'), h('h2', 'Diplom')), h('div.ac-paper', diploma({ id: 'umeni', title: 'Diplom z Akademie umění', text, sign: 'Muchomůrka', who: [puppet('napad', 'Muchomůrka').el, h('img', { src: 'img/muchomurka/maluje.webp', alt: '' })] })));
    screen.append(panel); speak('Prošla jsi celou akademii. Tenhle diplom je tvůj. Všechny nástroje na tebe čekají v editoru.', 'muchomurka');
  }

  const screen = h(wholeWay() ? 'div.screen.ac.whole' : 'div.screen.ac', h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět do galerie', onclick: () => leave(() => nav.gallery()) }, '⬅️'), h('div.chip', '🎓 Akademie umění'), h('div.spacer'), wholeWay() ? h('button.gal-lesson.ac-book.ac-dip', { onclick: () => { sfx.tap(); award(); } }, '🎓 Diplom') : null, h('button.gal-lesson.ac-book', { onclick: facts }, '💡 Zajímavosti')),
    path, h('div.ac-foot', h('div.ac-girl', doll.el), h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) say(last); } }, '🔊'), text)));
  show(screen); lay(); const ro = new ResizeObserver(() => { if (screen.isConnected) lay(); else ro.disconnect(); }); ro.observe(path);
  if (wholeWay() && (paper || !S().diplomas?.umeni)) return award();
  hello();
}
