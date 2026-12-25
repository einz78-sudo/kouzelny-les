// Akademie umění: barevná cesta technik. Co Muchomůrka předvedla, je vybarvené, další kroky čekají. Vybírá si Bibi, nic se neboduje.
import { h, show } from './ui.js';
import { S } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { STEPS } from './data/academy.js';

const PAINT = ['#e8584a', '#f29a3c', '#f2c84e', '#8cc152', '#4bb58f', '#64aee6', '#6a7fe0', '#a070e0', '#e07ac0', '#e8584a'];
export const academy = () => { const s = S(); s.academy ||= { seen: {}, made: {}, facts: {} }; return s.academy; };

export function academyScreen() {
  stop(); const me = academy(); const known = (id) => !!me.seen[id]; const open = (t) => t.lesson && (!t.need || known(t.need));
  const next = STEPS.find((t) => open(t) && !known(t.id));
  const doll = puppet('postoj', 'Muchomůrka'); const text = h('span'); let last = '';
  async function say(t, pose = 'postoj') { last = t; text.textContent = t; doll.pose(pose); doll.react(); doll.talk(true); await speak(t, 'muchomurka'); if (last === t) doll.talk(false); }
  const leave = (go) => { stop(); sfx.tap(); go(); };

  const steps = STEPS.map((t, i) => h(`button.ac-step${known(t.id) ? '.known' : open(t) ? '.open' : '.later'}${t === next ? '.next' : ''}`, { 'aria-label': t.name, style: `--c:${PAINT[i]}`, onclick: () => {
    if (open(t)) return leave(() => nav.lesson(t.id)); sfx.pop();
    say(t.lesson ? `Nejdřív ti ukážu ${STEPS.find((q) => q.id === t.need).name.toLowerCase()}.` : `${t.name}. Tuhle lekci teprve chystám.`, 'premysli');
  } }, h('span.ac-tray', h('img', { src: `img/technika/${t.id}.webp`, alt: '', draggable: 'false' })), h('b', t.name), known(t.id) ? h('i.ac-mark', { 'aria-label': 'už znám' }, '✓') : !t.lesson ? h('small', 'chystá se') : null));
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
      h('div.ac-list', ...mine.map((t) => h(`button.ac-fact${me.facts[t.id] ? '' : '.shut'}`, { onclick: () => { sfx.tap(); speak(me.facts[t.id] ? t.fact : `Tuhle zajímavost najdeš v lekci ${t.name}.`, 'muchomurka'); } }, h('span.ac-tray', h('img', { src: `img/technika/${t.id}.webp`, alt: '', draggable: 'false' })), h('div', h('b', t.name), h('p', me.facts[t.id] ? t.fact : 'Najdeš ji v této lekci.')), h('span', me.facts[t.id] ? '🔊' : '')))));
    screen.append(panel);
  }

  const screen = h('div.screen.ac', h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět do galerie', onclick: () => leave(() => nav.gallery()) }, '⬅️'), h('div.chip', '🎓 Akademie umění'), h('div.spacer'), h('button.gal-lesson.ac-book', { onclick: facts }, '💡 Zajímavosti')),
    path, h('div.ac-foot', h('div.ac-girl', doll.el), h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) say(last); } }, '🔊'), text)));
  show(screen); lay(); const ro = new ResizeObserver(() => { if (screen.isConnected) lay(); else ro.disconnect(); }); ro.observe(path);
  say(known('mix') ? 'Co tě dnes láká? Můžeš zkusit něco nového, nebo se vrátit k tomu, co už znáš.' : 'Vítej v Akademii umění! Tady ti ukážu, jak se maluje. Začneme mícháním barev.');
}
