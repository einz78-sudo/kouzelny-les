// Mapy pro maják: plánek Kouzelného ostrova, svět ze sedmi světadílů a Evropa. Barvy světadílů jsou stejné jako na montessoriovské mapě.
import { h } from './ui.js';
import { draw, vol, line, el, box, at, still } from './art.js';
import { WORLD } from './data/geo.js';

const INK = '#5b3a52'; const o = (w = 6, sw = 4) => ({ w, sw, ink: INK });
// in = v kterém světadílu, on = kterou věc hledat (4. pád)
export const PARTS = {
  ev: { name: 'Evropa', find: 'Evropu', in: 'v Evropě', color: '#e0574f' }, as: { name: 'Asie', find: 'Asii', in: 'v Asii', color: '#f3cc52' }, af: { name: 'Afrika', find: 'Afriku', in: 'v Africe', color: '#63b160' },
  sa: { name: 'Severní Amerika', find: 'Severní Ameriku', in: 'v Severní Americe', color: '#f0953f' }, ja: { name: 'Jižní Amerika', find: 'Jižní Ameriku', in: 'v Jižní Americe', color: '#ee93b8' }, au: { name: 'Austrálie', find: 'Austrálii', in: 'v Austrálii', color: '#b67f52' }, an: { name: 'Antarktida', find: 'Antarktidu', in: 'v Antarktidě', color: '#fbfdff' },
};

// ---------- Kouzelný ostrov ----------
// Souřadnice plánku 800 × 600 = polovina mapy z js/island.js. side = výřez obrázku ostrova v podílech [x, y, šířka, výška] (pohled z boku)
export const SPOTS = {
  altan: { name: 'Altán', at: [246, 172], side: [0.232, 0.137, 0.158, 0.24] }, hvezdarna: { name: 'Hvězdárna', at: [462, 108], side: [0.528, 0.083, 0.095, 0.152] }, majak: { name: 'Maják', at: [630, 146], side: [0.748, 0.045, 0.078, 0.243] },
  galerie: { name: 'Galerie', at: [648, 270], side: [0.738, 0.344, 0.137, 0.178] }, les: { name: 'Les', at: [150, 316], side: [0.07, 0.36, 0.27, 0.34] }, pristav: { name: 'Přístav', at: [300, 478], side: [0.268, 0.785, 0.145, 0.145] }, zahrada: { name: 'Zahrada', at: [578, 436], side: [0.577, 0.606, 0.292, 0.237] },
  dum: { name: 'Domek', side: [0.166, 0.445, 0.132, 0.17] },
};
const treeTop = (x, y, r, c) => vol(el(x, y, r), c, { ...o(r * 0.3, 3), tex: line(`M${x - r * 0.5} ${y - r * 0.1}q${r * 0.25} ${r * 0.3} ${r * 0.5} 0M${x} ${y + r * 0.35}q${r * 0.25} ${r * 0.3} ${r * 0.5} 0`, INK, 2, 0.35) });
// Stejná místa shora, čtverec 100 × 100
export const TOP = {
  altan: () => vol('M34 8H66L92 34V66L66 92H34L8 66V34Z', '#b57748', o(8)) + line('M34 8L66 92M66 8L34 92M8 34L92 66M8 66L92 34', INK, 2.6, 0.55) + vol(el(50, 50, 9), '#8f5733', o(3, 3)),
  hvezdarna: () => vol(el(50, 50, 42), '#dfe5ee', o(9)) + vol('M42 8H58V60H42Z', '#4a5570', o(3, 3)) + vol(box(43, 10, 14, 30, 6), '#9aa7ba', o(3, 3)),
  majak: () => vol(el(50, 50, 43), '#a8a29c', o(5)) + vol(el(50, 50, 33), '#fffaf0', o(5)) + vol(el(50, 50, 23), '#e0524d', o(6)) + vol(el(50, 50, 9), '#ffe07a', o(3, 3)),
  galerie: () => vol(el(50, 50, 43), '#e0483f', o(11)) + [[50, 48, 10], [28, 34, 7], [70, 30, 8], [72, 64, 8], [34, 70, 9], [52, 82, 5], [50, 17, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0"/>`).join(''),
  les: () => treeTop(30, 32, 22, '#e5953f') + treeTop(68, 28, 20, '#d9643c') + treeTop(26, 70, 20, '#f0b545') + treeTop(72, 70, 22, '#c9503f') + treeTop(50, 50, 18, '#5f9a5e'),
  pristav: () => `<rect x="4" y="4" width="92" height="92" rx="16" fill="#8cc6dc"/>` + vol(box(36, 4, 28, 78, 3), '#c98f62', { ...o(5), tex: line('M36 18H64M36 32H64M36 46H64M36 60H64', INK, 2.4, 0.5) }) + vol('M74 44Q92 58 74 86Q60 62 74 44Z', '#e0574f', o(4, 3.4)),
  zahrada: () => vol(box(6, 8, 88, 84, 6), '#cfe3a8', o(6)) + [[14, 16], [54, 16], [14, 54]].map(([x, y]) => vol(box(x, y, 32, 30, 3), '#8a5a3c', o(4, 3)) + [[8, 9], [23, 9], [8, 21], [23, 21]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="5" fill="#67b058"/>`).join('')).join('') + vol(box(54, 54, 32, 30, 3), '#d9f0f7', { ...o(4, 3), tex: line('M70 54V84M54 69H86', INK, 2.4, 0.6) }),
  dum: () => vol(box(8, 16, 84, 68, 5), '#d9b04e', { ...o(8), tex: line('M8 50H92', INK, 3.4, 0.8) + line('M18 24V42M32 24V42M46 24V42M60 24V42M74 24V42M18 58V76M32 58V76M46 58V76M60 58V76M74 58V76', INK, 2.2, 0.35) }) + vol(box(62, 24, 14, 14, 2), '#9a9490', o(3, 3)),
};
export const topPic = (k) => h('img', { src: still(draw('0 0 100 100', TOP[k], 'width="200" height="200"')), alt: `${SPOTS[k].name} shora`, draggable: 'false' });
export function sidePic(k) { const [x, y, w, ht] = SPOTS[k].side; const ratio = (w * 4) / (ht * 3); return h('div.mj-side', { role: 'img', 'aria-label': `${SPOTS[k].name} z boku`, style: `--ar:${ratio};background-size:${100 / w}% ${100 / ht}%;background-position:${(x / (1 - w)) * 100}% ${(y / (1 - ht)) * 100}%` }); }

const COAST = [[94, 208], [138, 182], [154, 158], [200, 124], [332, 138], [380, 132], [436, 98], [496, 98], [540, 136], [592, 150], [624, 122], [672, 158], [680, 180], [602, 206], [624, 228], [690, 232], [740, 276], [766, 308], [760, 348], [708, 380], [720, 420], [740, 452], [728, 488], [660, 524], [480, 548], [412, 540], [384, 516], [312, 492], [240, 488], [152, 468], [84, 432], [48, 384], [30, 336], [60, 296], [108, 248]];
const smooth = (p) => p.map((q, i) => { const n = p.length; const a = p[(i + n - 1) % n]; const c = p[(i + 1) % n]; const d = p[(i + 2) % n]; return `${i ? '' : `M${q[0]} ${q[1]}`}C${q[0] + (c[0] - a[0]) / 6} ${q[1] + (c[1] - a[1]) / 6} ${c[0] - (d[0] - q[0]) / 6} ${c[1] - (d[1] - q[1]) / 6} ${c[0]} ${c[1]}`; }).join('') + 'Z';
const isle = smooth(COAST); const HUB = [401, 308];
export const isleSvg = (paths = true) => draw('0 0 800 600', () => `<rect width="800" height="600" fill="#a9d8e4"/>` + line('M60 90q14-10 28 0t28 0M700 90q14-10 28 0t28 0M40 540q14-10 28 0t28 0M690 560q14-10 28 0t28 0M380 40q14-10 28 0t28 0', '#fff', 4, 0.9) +
  `<path d="${isle}" fill="none" stroke="${INK}" stroke-width="30" stroke-linejoin="round"/><path d="${isle}" fill="#cfe3a8" stroke="#f6e3b4" stroke-width="23" stroke-linejoin="round"/>` +
  (paths ? Object.values(SPOTS).filter((s) => s.at).map(({ at: [x, y] }) => { const d = `M${HUB}Q${(HUB[0] + x) / 2 + (y - HUB[1]) * 0.18} ${(HUB[1] + y) / 2 - (x - HUB[0]) * 0.1} ${x} ${y}`; return line(d, '#e9d3a0', 13); }).join('') + vol(el(...HUB, 54, 40), '#d8cdbb', o(7)) : ''), 'width="100%" height="100%"');

// ---------- Svět ----------
export const seaColor = '#8fcbdd';
// Mapa světa. Každý světadíl je skupina g[data-part]; blank = jen obrysy (podložka skládačky)
export const worldSvg = ({ blank = false } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WORLD.size.join(' ')}" width="100%" height="100%"><path d="${WORLD.sea}" fill="${seaColor}" stroke="${INK}" stroke-width="4"/>${Object.entries(WORLD.parts).map(([k, p]) => `<g data-part="${k}"><path d="${p.d}" fill="none" stroke="${blank ? '#fff' : INK}" stroke-width="${blank ? 5 : 4.4}" stroke-linejoin="round"/><path class="mj-land" d="${p.d}" fill="${blank ? '#cfe6ea' : PARTS[k].color}" stroke="${blank ? '#cfe6ea' : PARTS[k].color}" stroke-width="1"/></g>`).join('')}</svg>`;
export const partSvg = (k) => { const p = WORLD.parts[k]; const [x, y, w, ht] = p.box; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - 4} ${y - 4} ${w + 8} ${ht + 8}" width="100%" height="100%"><path d="${p.d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="${p.d}" fill="${PARTS[k].color}" stroke="${PARTS[k].color}" stroke-width="1"/></svg>`; };
export { WORLD };
export const landsSvg = ({ size, lands }, { plain = '#f3e4c4', fill = {} } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size.join(' ')}" width="100%" height="100%"><rect width="${size[0]}" height="${size[1]}" fill="${seaColor}"/>${lands.map((l) => `<path data-land="${l.id || 'x'}" d="${l.d}" fill="${fill[l.id] || plain}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`).join('')}</svg>`;
