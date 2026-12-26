// Obrázky lekcí Lodní školy. Stejný základ jako ostatní kresby (js/art.js), švestková kontura.
import { draw, vol, line, el, box, at, still } from './art.js';

const INK = '#5b3a52'; const o = (w = 8, sw = 6) => ({ w, sw, ink: INK });
const coin = (x, y, r, t, c = '#cfd3dc') => vol(el(x, y, r), c, o(7)) + `<text x="${x}" y="${y + r * 0.36}" font-size="${r * 1.05}" font-weight="900" text-anchor="middle" fill="${INK}" font-family="system-ui, sans-serif">${t}</text>`;
const arrow = (d, tip) => line(d, INK, 15) + line(d, '#8cc152', 7) + `<path d="${tip}" fill="#8cc152" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
const apple = (x, y, s) => at(x, y, s, vol('M0-26Q36-46 46-8Q46 42 14 46Q0 40-14 46Q-46 42-46-8Q-36-46 0-26Z', '#e2574c', o(8)) + line('M0-26Q2-44 12-52', INK, 7));
const fish = (x, y, s) => at(x, y, s, vol('M-54 0Q-18-40 26-10L54-30Q46 0 54 30L26 10Q-18 40-54 0Z', '#74b8e4', o(8)) + `<circle cx="-28" cy="-6" r="6" fill="${INK}"/>`);
const jar = (x, c) => vol(box(x, 110, 66, 116, 16), '#dff0f8', o(6)) + vol(box(x + 9, 160, 48, 56, 9), c, o(4, 4)) + vol(box(x + 4, 92, 58, 22, 7), '#c98f62', o(4));
const tag = (x, y, t, r, c) => `<g transform="translate(${x} ${y}) rotate(${r})">${vol('M-62-38H34L66 0L34 38H-62Z', c, o(8))}<circle cx="40" cy="0" r="8" fill="#fff" stroke="${INK}" stroke-width="4"/><text x="-14" y="17" font-size="48" font-weight="900" text-anchor="middle" fill="${INK}" font-family="system-ui, sans-serif">${t}</text></g>`;

const ART = {
  vymena: () => apple(84, 156, 1.05) + fish(214, 154, 1.05) + arrow('M76 78Q150 26 218 74', 'M232 92L236 56L202 82Z') + arrow('M224 230Q150 282 82 234', 'M66 216L64 252L98 228Z'),
  mince: () => coin(94, 98, 48, 1) + coin(210, 92, 52, 2) + coin(92, 212, 57, 5) + coin(212, 208, 63, 10, '#d08a58'),
  rozmena: () => coin(82, 150, 58, 5) + arrow('M148 150H172', 'M190 150L166 132V168Z') + coin(238, 78, 38, 2) + coin(238, 160, 38, 2) + coin(238, 236, 32, 1),
  platba: () => coin(188, 108, 72, 20, '#e6bb45') + coin(88, 190, 50, 5) + coin(196, 226, 40, 2),
  cenovky: () => tag(142, 100, '3', -10, '#fff0c8') + tag(158, 204, '8', 8, '#cfe8f4'),
  vraceni: () => coin(104, 106, 60, 10, '#d08a58') + coin(200, 214, 36, 2) + coin(122, 224, 32, 1) + arrow('M182 82Q250 96 240 156', 'M238 176L220 146L258 148Z'),
  potrebuju: () => vol(box(48, 124, 204, 130, 20), '#c98f62', o(10)) + line('M112 124V96Q112 80 128 80H172Q188 80 188 96V124', INK, 13) + line('M48 176H252', INK, 5) + vol(box(134, 160, 32, 32, 8), '#f2c84e', o(4)),
  seznam: () => vol(box(74, 40, 152, 220, 14), '#fffaf0', o(8)) + [0, 1, 2, 3].map((i) => vol(box(94, 72 + i * 44, 24, 24, 6), i < 2 ? '#8cc152' : '#fff', o(2, 4)) + line(`M134 ${84 + i * 44}H${200 - (i % 2) * 18}`, INK, 6)).join(''),
  sklenice: () => jar(34, '#f0958a') + jar(117, '#a8d6a0') + jar(200, '#f2c84e'),
  odkud: () => vol('M62 252V148Q62 72 150 72Q238 72 238 148V252Z', '#e0a27a', o(12)) + vol('M106 252V190Q106 150 150 150Q194 150 194 190V252Z', '#5b3a52', o(4)) + vol('M128 246Q120 208 150 184Q180 208 172 246Z', '#f6a03c', o(5, 4)) + vol(box(178, 38, 34, 54, 6), '#c9805a', o(5)),
  obchudek: () => vol(box(66, 130, 168, 126, 8), '#f7dfb8', o(8)) + vol(box(82, 176, 136, 80, 6), '#c9804f', o(7)) + Array.from({ length: 5 }, (_, i) => vol(`M${70 + i * 32} 58H${102 + i * 32}L${98 + i * 40 - 10} 118Q${88 + i * 40 - 10} 146 ${58 + i * 40 - 10 + 10} 118Z`, i % 2 ? '#fff6e2' : ['#f0958a', '', '#a8d6a0', '', '#9accea'][i], o(5))).join(''),
  pujcka: () => vol(box(58, 40, 184, 222, 16), '#e2857a', o(10)) + vol(box(84, 40, 158, 222, 10), '#fffaf0', o(6, 5)) + [0, 1, 2].map((i) => line(`M150 ${98 + i * 58}H${218 - i * 10}`, INK, 7) + (i < 2 ? line(`M100 ${98 + i * 58}L112 ${110 + i * 58}L132 ${82 + i * 58}`, '#6fae3c', 10) : vol(box(102, 200, 26, 26, 6), '#fff', o(2, 4)))).join(''),
  banka: () => vol(box(48, 226, 204, 32, 8), '#c9b6c4', o(6)) + vol(box(66, 128, 168, 100, 6), '#f7e3c4', o(8)) + [78, 134, 190].map((x) => vol(box(x, 132, 32, 94, 8), '#fffaf0', o(6, 5))).join('') + vol('M38 130L150 40L262 130Z', '#9accea', o(9)) + coin(150, 98, 25, 1, '#eebb3c'),
};
const cache = {};
export const harbourPic = (id) => (cache[id] ||= still(draw('0 0 300 300', ART[id], 'width="300" height="300"')));
