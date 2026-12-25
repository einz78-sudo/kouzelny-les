// Ukázka před první fotkou: Muchomůrka vyfotí svůj hrneček, ťukne na něj, vybere styl a začne malovat.
// Nic se nepočítá ani nestahuje, obrázky jsou nakreslené tady. Bibi pak fotí svoji vlastní věc.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { box, draw, el, line, shadow, vol } from '../art.js';
import { INK } from './face.js';

const BODY = 'M116 84Q200 100 284 84L272 226Q268 252 240 254H160Q132 252 128 226Z'; const RIM = el(200, 84, 84, 17); const EAR = 'M280 116C344 104 346 204 274 200';
const DOTS = [[158, 134, 15], [212, 126, 12], [246, 160, 15], [180, 184, 17], [232, 212, 13], [152, 226, 9]];
const svg = (body) => draw('0 0 400 300', body, 'width="100%" height="100%"');
const mug = () => line(EAR, INK, 34) + line(EAR, '#d8443c', 23) + vol(BODY, '#e8584a', { w: 10, sw: 5, ink: INK }) + DOTS.map(([x, y, r]) => vol(el(x, y, r), '#fffdf8', { w: 3, sw: 0, ink: INK })).join('') + vol(RIM, '#b8322c', { w: 5, sw: 5, ink: INK }) + `<path d="${el(200, 88, 66, 9)}" fill="#6b3a2a"/>`;
const scene = () => svg(() => `<rect width="400" height="300" fill="#cfe6d8"/>${[40, 120, 200, 280, 360].map((x) => line(`M${x} 0V196`, '#b9d8c6', 10)).join('')}<path d="M0 196H400V300H0Z" fill="#dcae78"/>${line('M0 196H400', '#a9744f', 5)}${line('M20 236Q90 230 150 238M250 280Q320 272 390 282M30 284Q70 278 110 284', '#c18f5b', 4)}${shadow(204, 252, 110, 16, 0.5)}${mug()}`);
// Co se vybralo, zůstane barevné, okolí zbledne stejně jako u opravdové fotky.
const veil = () => svg(() => `<rect width="400" height="300" fill="#f3e6f7" opacity=".82"/>${mug()}`);
const hatch = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => `M${262 - i * 2} ${112 + i * 14}l-${26 - i} 12`).join('');
const inks = (l) => line(BODY, INK, l === 2 ? 3 : 5) + line(RIM, INK, l === 2 ? 3 : 5) + (l === 2 ? line('M281 108C356 94 358 214 272 209M279 126C330 116 332 194 275 190', INK, 3) : line('M281 106C358 92 360 216 272 211M279 128C328 118 330 192 275 188', INK, 5)) +
  (l ? DOTS.map(([x, y, r]) => line(el(x, y, r), INK, l === 2 ? 2.4 : 4)).join('') + line(el(200, 88, 66, 9), INK, l === 2 ? 2.4 : 4) : '') + (l === 2 ? line(hatch, INK, 1.8, 0.8) + line('M140 240q60 12 118-4M132 104l4 30M150 96q40 8 90 2M300 122q22 8 18 40', INK, 1.8, 0.8) : '');
const drawing = (l, color) => svg(() => `<rect width="400" height="300" fill="#fffdf8"/>${color ? `<g class="ph-tint">${line('M280 117C343 105 345 203 274 199', '#8fc4ee', 20)}<path d="${BODY}" fill="#8fc4ee"/><path d="${RIM}" fill="#5f9fd6"/>${DOTS.map(([x, y, r], i) => `<path d="${el(x, y, r)}" fill="${['#ffd45e', '#f29bb8'][i % 2]}"/>`).join('')}</g>` : ''}${inks(l)}`);

// stage = kam se kreslí, say(póza, věta) vrátí slib, alive() řekne, jestli ukázka ještě běží, names = jména stylů
export async function mugDemo({ stage, say, alive, names }) {
  const hand = h('i.ph-hand', '👆'); const flash = h('i.ph-flash'); const pic = h('div.ph-shot', { html: scene() }); const thumbs = h('div.ph-styles', ...names.map((n, l) => h('div.ph-style', h('span', { html: drawing(l) }), h('b', n)))); thumbs.hidden = true;
  const box0 = h('div.ph-pick.ph-demo', h('div.ph-shotbox', pic, flash), thumbs, hand); stage.replaceChildren(box0);
  // věta se dopoví a zároveň zůstane tak dlouho, aby se dala přečíst i bez zvuku
  const tell = async (pose, t) => { await Promise.all([say(pose, t), wait(1100 + t.length * 45)]); return alive(); };
  const tap = async (target, x = 0.5, y = 0.5) => { // ruka přijede a ťukne
    const a = box0.getBoundingClientRect(); const b = target.getBoundingClientRect(); hand.style.left = `${b.left - a.left + b.width * x}px`; hand.style.top = `${b.top - a.top + b.height * y}px`; hand.classList.add('in');
    await wait(950); if (!alive()) return false; hand.classList.add('down'); sfx.tap(); await wait(260); hand.classList.remove('down'); return alive();
  };
  if (!await tell('napad', 'Podívej, jak se to dělá. Vyfotím svůj hrneček.')) return;
  flash.classList.add('go'); sfx.pop(); pic.classList.add('taken'); await wait(700); if (!alive()) return;
  const told = tell('postoj', 'Teď na něj ťuknu, aby bylo jasné, co chci malovat.'); if (!await tap(pic, 0.5, 0.6)) return;
  pic.innerHTML = veil(); if (!await told) return; hand.classList.remove('in');
  pic.innerHTML = drawing(0); thumbs.hidden = false; const cards = [...thumbs.children]; cards[0].classList.add('on');
  if (!await tell('maluje', 'Z fotky vzniknou tři obrázky. Vyberu si ten, který se mi líbí.')) return;
  if (!await tap(cards[1], 0.5, 0.55)) return; cards.forEach((c, i) => c.classList.toggle('on', i === 1)); pic.innerHTML = drawing(1); await wait(900); if (!alive()) return;
  hand.classList.remove('in'); pic.innerHTML = drawing(1, true); if (!await tell('maluje', 'A můžu malovat, jak se mi zachce. Třeba na modro!')) return;
  await wait(500);
}
