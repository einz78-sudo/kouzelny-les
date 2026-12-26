// Mince a korálky: mince má na rubu tolik teček, kolik je korun, korálkové tyčinky mají barvy jako v Montessori.
import { h } from './ui.js';
import { draw, vol, el, still } from './art.js';

const INK = '#5b3a52';
export const VALUES = [1, 2, 5, 10];
export const BIG = [...VALUES, 20]; // s dvacetikorunou až po lekci Kolik je to korun
export const COIN = { 1: { name: 'koruna', size: 0.8, c: '#cfd3dc' }, 2: { name: 'dvoukoruna', size: 0.86, c: '#cfd3dc' }, 5: { name: 'pětikoruna', size: 0.93, c: '#cfd3dc' }, 10: { name: 'desetikoruna', size: 1, c: '#d08a58' }, 20: { name: 'dvacetikoruna', size: 1.06, c: '#e6bb45' } };
const WORD = ['nula', 'jedna', 'dvě', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset', 'jedenáct', 'dvanáct', 'třináct', 'čtrnáct', 'patnáct', 'šestnáct', 'sedmnáct', 'osmnáct', 'devatenáct', 'dvacet'];
const TENS = ['', '', 'dvacet', 'třicet', 'čtyřicet', 'padesát', 'šedesát', 'sedmdesát', 'osmdesát', 'devadesát', 'sto'];
const word = (n) => WORD[n] || [TENS[Math.floor(n / 10)], n % 10 === 2 ? 'dva' : n % 10 ? WORD[n % 10] : ''].filter(Boolean).join(' ');
export const korun = (n) => `${word(n)} ${n === 1 ? 'koruna' : n > 1 && n < 5 ? 'koruny' : 'korun'}`;
export const total = (list) => list.reduce((a, b) => a + b, 0);

const DOTS = { 1: [[0, 0]], 2: [[-22, 0], [22, 0]], 5: [[-26, -26], [26, -26], [0, 0], [-26, 26], [26, 26]], 10: [[-30, -42], [0, -42], [30, -42], [-45, -14], [-15, -14], [15, -14], [45, -14], [-30, 14], [0, 14], [30, 14]].map(([x, y]) => [x, y + 14]), 20: Array.from({ length: 20 }, (_, i) => [((i % 5) - 2) * 22, (Math.floor(i / 5) - 1.5) * 25]) };
// Dvoukoruna má jedenáct hran, dvacetikoruna třináct, ostatní jsou kulaté
const EDGES = { 2: 11, 20: 13 };
const rim = (v, r) => (!EDGES[v] ? el(100, 100, r) : `M${Array.from({ length: EDGES[v] }, (_, i) => { const a = (i / EDGES[v]) * 2 * Math.PI - Math.PI / 2; return `${(100 + Math.cos(a) * r * 1.03).toFixed(1)} ${(100 + Math.sin(a) * r * 1.03).toFixed(1)}`; }).join('L')}Z`);
const cache = {};
export const coinPic = (v, back) => (cache[`${v}${back ? 'b' : ''}`] ||= still(draw('0 0 200 200', () => vol(rim(v, 88), COIN[v].c, { w: 11, sw: 7, ink: INK }) + `<circle cx="100" cy="100" r="71" fill="none" stroke="${INK}" stroke-opacity=".28" stroke-width="4"/>` +
  (back ? DOTS[v].map(([x, y]) => `<circle cx="${100 + x}" cy="${100 + y}" r="${v === 20 ? 8.5 : 11.5}" fill="${INK}"/>`).join('') : `<text x="100" y="${v >= 10 ? 118 : 120}" font-size="${v >= 10 ? 82 : 92}" font-weight="900" text-anchor="middle" fill="${INK}" font-family="system-ui, sans-serif">${v}</text><text x="100" y="149" font-size="26" font-weight="800" text-anchor="middle" fill="${INK}" font-family="system-ui, sans-serif">Kč</text>`), 'width="260" height="260"')));
const img = (src) => h('img', { src, alt: '', draggable: 'false' });
// Mince jako tlačítko; .turn(true) ji otočí na stranu s tečkami
export function coin(v, on, cls = '') {
  const b = h(`button.hb-coin${cls}`, { 'data-v': v, 'aria-label': COIN[v].name, style: `--k:${COIN[v].size}` }, h('span', img(coinPic(v)), img(coinPic(v, true)))); if (on) b.addEventListener('click', () => on(b, v));
  b.turn = (back) => b.classList.toggle('back', back); return b;
}
const BEAD = { 1: '#e0503f', 2: '#4fa45c', 5: '#74b8e4', 10: '#eebb3c' };
// Tyčinka z n korálků; barva patří hodnotě mince
export function bar(n, c = BEAD[n] || BEAD[1]) { return h('i.hb-bar', { style: `--n:${n}` }, img(cache[`t${n}${c}`] ||= still(draw(`0 0 ${n * 40} 44`, () => `<path d="M4 22H${n * 40 - 4}" stroke="${INK}" stroke-width="5"/>` + Array.from({ length: n }, (_, i) => vol(el(20 + i * 40, 22, 17), c, { w: 4, sw: 4, ink: INK })).join(''), `width="${n * 80}" height="88"`)))); }
export const bars = (list) => list.map((v) => bar(v));
