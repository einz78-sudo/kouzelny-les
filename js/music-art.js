// Kresby do hudebního altánu a Hudební akademie. Stejný základ jako ostatní kresby (js/art.js), švestková kontura.
import { draw, vol, line, el, box, at, still } from './art.js';

const INK = '#5b3a52'; const o = (w = 8, sw = 5) => ({ w, sw, ink: INK });
const turn = (x, y, r, s, body) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
export const COLORS = ['#dc4f4a', '#f2913f', '#f6cd4c', '#3f9a5f', '#5bb9b0', '#3f74bd', '#a07ac2', '#e986a8']; // barvy kamenů od c1 do c2
const bar = (x, y, len, c, w = 34) => vol(box(x - w / 2, y, w, len, 11), c, o(6));
const head = (x, y, s = 1, c = INK) => turn(x, y, -20, s, `<ellipse rx="25" ry="18" fill="${c}" stroke="${INK}" stroke-width="5"/>`);
const note = (x, y, s = 1, c = INK) => head(x, y, s, c) + line(`M${x + 23 * s} ${y - 6 * s}V${y - 104 * s}`, INK, 8 * s);
const foot = (x, y, r, s, c = '#c98a5e') => turn(x, y, r, s, vol('M-16 40Q-26 8-16-18Q0-34 14-18Q24 6 12 40Q-2 54-16 40Z', c, o(6)) + [[-15, -32, 7], [-2, -39, 7], [11, -35, 6.5], [21, -25, 6]].map(([x, y, r]) => vol(el(x, y, r), c, o(3, 4))).join(''));
const waves = (x, y, n, s = 1) => Array.from({ length: n }, (_, i) => line(`M${x + i * 17 * s} ${y - (16 + i * 13) * s}Q${x + (14 + i * 23) * s} ${y} ${x + i * 17 * s} ${y + (16 + i * 13) * s}`, INK, 7 * s)).join('');
const drumBody = (x, y, s) => at(x, y, s, vol('M-70-10V46Q0 84 70 46V-10Z', '#e8564a', o(9)) + line('M-70 0L-46 62L-22 14L0 70L24 14L46 62L70 0', '#fff0c8', 6) + vol(el(0, -10, 72, 28), '#fff6e2', o(6)));

const ART = {
  // ucho, které poslouchá
  ticho: () => vol('M118 246Q92 246 92 212Q92 190 78 168Q52 122 80 82Q110 44 158 54Q210 68 208 124Q206 158 178 180Q160 194 158 216Q152 246 118 246Z', '#f4b9a4', o(12, 6)) + line('M104 122Q106 86 142 88Q174 92 172 126Q170 146 148 152M124 126Q146 128 134 162Q128 180 140 188', '#a05a52', 7) + waves(226, 126, 2, 1.1),
  rytmus: () => drumBody(150, 164, 1.25) + turn(96, 84, 38, 1, line('M0 0V-64', INK, 18) + line('M0 0V-64', '#c98f62', 9) + vol(el(0, 8, 15), '#e8b878', o(5))) + turn(212, 78, -34, 1, line('M0 0V-64', INK, 18) + line('M0 0V-64', '#c98f62', 9) + vol(el(0, 8, 15), '#e8b878', o(5))),
  vyska: () => [0, 2, 4, 5, 6].map((c, i) => bar(62 + i * 44, 52 + i * 20, 200 - i * 34, COLORS[c], 36)).join(''),
  jmena: () => ['C', 'D', 'E'].map((t, i) => bar(80 + i * 70, 48 + i * 14, 204 - i * 28, COLORS[i], 56) + `<text x="${80 + i * 70}" y="${162}" font-size="50" font-weight="900" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="9" paint-order="stroke" font-family="system-ui">${t}</text>`).join(''),
  noty: () => note(76, 206, 1.05) + note(160, 206, 1.05) + note(232, 206, 1.05) + line('M184 100H256', INK, 18),
  osnova: () => [0, 1, 2, 3, 4].map((i) => line(`M34 ${88 + i * 32}H266`, INK, 5)).join('') + head(88, 216, 1, COLORS[0]) + head(150, 168, 1, COLORS[2]) + head(212, 120, 1, COLORS[4]),
  pisnicky: () => vol('M34 84Q92 62 150 88Q208 62 266 84V232Q208 212 150 236Q92 212 34 232Z', '#fff6e2', o(9, 6)) + line('M150 90V234', INK, 5) + [0, 1].map((k) => [0, 1, 2].map((i) => line(`M${56 + k * 116} ${112 + i * 34 - k * 0}H${128 + k * 116}`, '#c9a8bd', 4)).join('') + note(78 + k * 116, 158, 0.5, COLORS[k * 5]) + note(112 + k * 116, 190, 0.5, COLORS[2 + k * 4])).join(''),
  takt: () => vol('M106 52H194L234 246H66Z', '#c98f62', o(13, 6)) + vol('M118 84H182L200 196H100Z', '#fff1d4', o(5)) + line('M150 210L196 78', INK, 9) + vol(el(180, 124, 15), '#f2c84e', o(5)),
  sila: () => at(92, 190, 0.8, vol(el(0, 0, 42), '#b9b3c4', o(8)) + vol(el(-36, -38, 24), '#b9b3c4', o(6)) + vol(el(36, -38, 24), '#b9b3c4', o(6)) + `<circle cx="-13" cy="-6" r="6" fill="${INK}"/><circle cx="13" cy="-6" r="6" fill="${INK}"/>` + vol(el(0, 14, 8, 6), '#e986a8', o(2, 3))) + at(200, 150, 1.25, vol(el(-36, -40, 18), '#a9744f', o(6)) + vol(el(36, -40, 18), '#a9744f', o(6)) + vol(el(0, 0, 52), '#a9744f', o(9)) + vol(el(0, 20, 24, 18), '#e8c49a', o(4, 3)) + `<circle cx="-18" cy="-8" r="6" fill="${INK}"/><circle cx="18" cy="-8" r="6" fill="${INK}"/><ellipse cy="12" rx="9" ry="6" fill="${INK}"/>`),
  nalada: () => at(104, 122, 1.1, vol(el(0, 0, 54), '#f6cd4c', o(9)) + line('M-26-8Q-18-22-10-8M10-8Q18-22 26-8M-28 14Q0 44 28 14', INK, 7)) + at(196, 186, 1.1, vol(el(0, 0, 54), '#7fa8dc', o(9)) + line('M-28-14Q-18-6-8-12M8-12Q18-6 28-14M-22 30Q0 8 22 30', INK, 7)),
  nastroje: () => turn(136, 160, 32, 1.05, vol('M0-34Q40-40 38-4Q24 12 40 34Q52 84 0 86Q-52 84-40 34Q-24 12-38-4Q-40-40 0-34Z', '#c9713f', o(9)) + vol(box(-9, -122, 18, 112, 6), INK, o(3)) + line('M-4-100V58M4-100V58', '#fff0c8', 2.5) + line('M-16 58H16', '#fff0c8', 6)) + line('M70 250L254 84', INK, 13) + line('M70 250L254 84', '#e8b878', 6),
  moje: () => vol('M150 34L176 104L250 108L192 154L212 226L150 184L88 226L108 154L50 108L124 104Z', '#f6cd4c', o(12, 6)) + note(134, 172, 0.72, COLORS[0]),
  // jen do lekcí a zpěvníku
  beranek: () => line('M106 214V262M194 214V262', INK, 16) + vol('M84 112Q92 74 132 82Q156 52 188 78Q230 74 232 112Q264 134 244 168Q250 208 208 212Q184 238 152 218Q116 238 94 212Q52 206 62 168Q40 134 84 112Z', '#fffaf0', o(14, 6)) + vol('M62 132Q34 126 26 146Q40 162 60 154Z', '#e8b9a0', o(4)) + vol(el(88, 158, 40, 46), '#e8b9a0', o(8, 6)) + `<circle cx="74" cy="150" r="6" fill="${INK}"/><circle cx="102" cy="150" r="6" fill="${INK}"/>` + line('M80 180Q88 187 96 180', INK, 6),
  zvonek: () => vol('M150 58Q208 62 212 142Q214 188 240 208H60Q86 188 88 142Q92 62 150 58Z', '#f2c84e', o(13, 6)) + vol(el(150, 228, 20), '#c98f62', o(5)) + line('M150 58V40', INK, 12),
  hodiny: () => vol(el(150, 154, 98), '#e8564a', o(12, 6)) + vol(el(150, 154, 74), '#fffaf0', o(4)) + line('M150 154V104M150 154L184 172', INK, 10) + vol(el(82, 62, 26), '#f2c84e', o(6)) + vol(el(218, 62, 26), '#f2c84e', o(6)),
  krok: () => foot(150, 156, 8, 2),
  beh: () => foot(98, 178, 6, 1.35) + foot(204, 124, 12, 1.35),
  pst: () => vol(el(150, 146, 108), '#f6cd4c', o(12, 6)) + `<circle cx="112" cy="122" r="13" fill="${INK}"/><circle cx="188" cy="122" r="13" fill="${INK}"/><circle cx="116" cy="117" r="4.5" fill="#fff"/><circle cx="192" cy="117" r="4.5" fill="#fff"/>` + line('M92 92Q108 82 124 90M176 90Q192 82 208 92', INK, 7)
    // místo pusy zip: tmavá páska, kovové zoubky a jezdec s poutkem u pravého kraje
    + line('M84 186Q150 200 214 190', INK, 34) + line('M84 186Q150 200 214 190', '#8fa3b8', 24) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = (i + 0.4) / 8; const x = (1 - t) ** 2 * 84 + 2 * t * (1 - t) * 150 + t * t * 214; const y = (1 - t) ** 2 * 186 + 2 * t * (1 - t) * 200 + t * t * 190; return line(`M${x} ${y + (i % 2 ? -9 : 1)}V${y + (i % 2 ? -1 : 9)}`, '#fffdf8', 7); }).join('') + line('M86 187Q150 200 210 190', INK, 3)
    + turn(214, 190, 0, 1, vol(box(-10, 14, 20, 46, 9), '#c3cedb', o(6)) + `<circle cy="46" r="5" fill="${INK}"/>` + vol(box(-17, -20, 34, 40, 9), '#dfe6ee', o(6))),
  vesela: () => vol(el(150, 150, 104), '#f6cd4c', o(13, 6)) + line('M98 132Q114 108 130 132M170 132Q186 108 202 132M96 174Q150 234 204 174', INK, 10),
  smutna: () => vol(el(150, 150, 104), '#7fa8dc', o(13, 6)) + line('M98 122Q114 138 132 128M168 128Q186 138 202 122M104 208Q150 162 196 208', INK, 10) + vol('M206 146Q226 178 206 184Q188 178 206 146Z', '#d5ecfb', o(4, 4)),
  fletna: () => turn(150, 150, 45, 1, vol(box(-20, -150, 40, 52, 12), '#e8c08a', o(6)) + vol(box(-24, -106, 48, 18, 7), '#fff0c8', o(4)) + vol(box(-20, -92, 40, 190, 10), '#c98f62', o(8)) + vol(box(-26, 92, 52, 46, 12), '#e8c08a', o(6)) + vol(box(-10, -132, 20, 12, 3), '#5b3a52', o(1, 2)) + [-62, -34, -6, 22, 50, 76].map((y) => `<circle cy="${y}" r="7.5" fill="${INK}"/>`).join('')),
  housle: () => turn(138, 162, 34, 1.12, vol('M0-34Q42-42 42-4Q24 14 42 36Q56 90 0 92Q-56 90-42 36Q-24 14-42-4Q-42-42 0-34Z', '#c9713f', o(10)) + vol(box(-9, -128, 18, 124, 6), INK, o(3)) + vol(el(0, -132, 13), '#8a4b2c', o(4)) + line('M-5-118V62M5-118V62', '#fff0c8', 2.6) + line('M-18 52H18', '#fff0c8', 7) + line('M-27 14Q-18 26-27 40M27 14Q18 26 27 40', INK, 4)) + line('M54 250L262 74', INK, 13) + line('M54 250L262 74', '#e8b878', 6),
  trubka: () => vol('M34 126H190Q226 122 254 78V206Q226 162 190 158H34Z', '#f2c84e', o(12, 6)) + vol(el(254, 142, 15, 65), '#c98f2f', o(4)) + vol(box(18, 120, 22, 44, 8), '#e0a93a', o(5)) + line('M82 158V190Q82 214 106 214H154Q178 214 178 190V158', INK, 20) + line('M82 158V190Q82 214 106 214H154Q178 214 178 190V158', '#f2c84e', 10) + [100, 130, 160].map((x) => vol(box(x - 9, 92, 18, 40, 6), '#e0a93a', o(4, 4)) + vol(el(x, 88, 12, 8), '#fff0c8', o(3, 4))).join(''),
  roh: () => vol('M44 138H172Q214 134 252 82V228Q214 176 172 172H44Z', '#f2c84e', o(13, 6)) + vol(el(252, 155, 17, 74), '#c98f2f', o(4)) + vol(box(26, 130, 24, 50, 9), '#e0a93a', o(5)),
};
const cache = {};
export const musicPic = (id) => (cache[id] ||= still(draw('0 0 300 300', ART[id], 'width="300" height="300"')));
// Vlnky hlasitosti na víčku krabičky a čára melodie (výšky 0 až 7)
export const loudness = (n) => still(draw('0 0 100 60', () => Array.from({ length: 5 }, (_, i) => { const t = 5 + n * 9 * Math.sin(((i + 1) / 6) * Math.PI); return line(`M${18 + i * 16} ${30 - t}V${30 + t}`, INK, 8); }).join('')));
export const tune = (hs) => still(draw('0 0 150 120', () => { const p = hs.map((v, i) => [24 + (i * 102) / (hs.length - 1), 102 - v * 12]); return line(`M${p.map((q) => q.join(' ')).join('L')}`, '#c9a8bd', 7) + p.map(([x, y]) => vol(el(x, y, 13), '#f2c84e', { w: 4, sw: 4, ink: INK })).join(''); }));
