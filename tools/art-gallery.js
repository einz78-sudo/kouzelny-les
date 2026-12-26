// Předloha Kouzelné galerie: stěna s podlahou (na šířku a na výšku) a stojan. Vykreslí tools/bake.js.
// Rozhraní stěny a podlahy je v FLOOR_AT výšky; stejné číslo drží css/style.css (background-position .gal).
import { draw, vol, box, line, at, shadow, lin, el } from '../js/art.js';

const PLUM = '#2a2233';
export const FLOOR_AT = 0.62;
const plant = (x, y, s, c) => at(x, y, s, shadow(4, 4, 62, 12) + line('M0-60Q-10-130-52-168M0-60Q4-140 0-200M0-60Q14-126 58-158', '#4f8f52', 7) +
  [[-52, -170, -38], [-30, -128, -60], [0, -204, 0], [6, -150, 30], [58, -160, 42], [34, -116, 62]].map(([a, b, r]) => `<g transform="translate(${a} ${b}) rotate(${r})">${vol('M0 16Q-26-12 0-52Q26-12 0 16Z', '#79bd72', { w: 6, sw: 4, tex: line('M0 14V-40', '#4f8f52', 3, 0.6) })}</g>`).join('') +
  vol('M-46-64H46L34 0Q0 8-34 0Z', c, { w: 10 }) + vol(box(-52, -78, 104, 22, 8), c, { w: 6 }));
const jar = (x, y, s) => at(x, y, s, shadow(4, 2, 46, 9) + [['#e8584a', -20, -9], ['#64aee6', 0, 2], ['#f2c84e', 20, 11]].map(([c, a, r]) => `<g transform="translate(${a} -40) rotate(${r})">${vol(box(-5, -84, 10, 90, 3), '#c98f62', { w: 3, sw: 3.5 })}${vol('M-8-80Q-14-104 0-124Q14-104 8-80Z', c, { w: 4, sw: 3.5 })}</g>`).join('') + vol('M-38-62H38L34 0Q0 7-34 0Z', '#cfe6f2', { w: 8, tex: `<path d="M-40-30H40V10H-40Z" fill="#a7c4ee"/>` }));
const splat = (x, y, s, c) => at(x, y, s, `<path d="M-40 0Q-46-24-18-20Q-4-44 16-20Q48-26 40 2Q52 20 18 16Q-4 32-20 14Q-46 18-40 0Z" fill="${c}" opacity=".6"/>`);
// Hudební sál (tools/art-music.js) má stejnou místnost v jiných barvách a na podlaze noty místo barevných kapek.
export function roomArt(tall, { wall = ['#f8dfe6', '#fbeedd'], rug = '#c9b2e6', edge = '#f7eefc', spill = null } = {}) {
  const [W, H] = tall ? [1000, 1500] : [1600, 1112]; const g = H * FLOOR_AT;
  return draw(`0 0 ${W} ${H}`, () => `<rect width="${W}" height="${H}" fill="${lin(...wall, null, 'v')}"/>` +
    Array.from({ length: Math.ceil(W / 160) }, (_, k) => `<rect x="${k * 160}" width="80" height="${g}" fill="#fff" opacity=".22"/>`).join('') +
    `<path d="M0 ${g}H${W}V${H}H0Z" fill="${lin('#e3b487', '#c98f62', null, 'v')}"/>` + line([0.12, 0.3, 0.54, 0.82].map((t) => `M0 ${g + (H - g) * t}H${W}`).join('') + [0.1, 0.36, 0.7, 0.9, 0.22, 0.56].map((t, k) => { const rows = [0, 0.12, 0.3, 0.54, 0.82, 1]; const r = k % 5; return `M${W * t} ${g + (H - g) * rows[r]}V${g + (H - g) * rows[r + 1]}`; }).join(''), '#a86f49', 3.5, 0.6) +
    vol(box(-20, g - 26, W + 40, 30, 4), '#fff4e2', { w: 7, sw: 4 }) +
    `<ellipse cx="${W * 0.46}" cy="${g + (H - g) * 0.62}" rx="${W * 0.36}" ry="${(H - g) * 0.27}" fill="${rug}" stroke="${PLUM}" stroke-width="4"/><ellipse cx="${W * 0.46}" cy="${g + (H - g) * 0.62}" rx="${W * 0.32}" ry="${(H - g) * 0.22}" fill="none" stroke="${edge}" stroke-width="7" stroke-dasharray="26 18" stroke-linecap="round"/>` +
    (spill ? spill(W, H) : splat(W * 0.86, H * 0.9, 0.9, '#f29bb8') + splat(W * 0.93, H * 0.84, 0.6, '#9cc7ee') + splat(W * 0.1, H * 0.92, 0.7, '#f7d27a')));
}
// Stojan s čistým papírem. Papír leží na 9–91 % šířky a 9–66 % výšky (stejně v css .gal-sheet).
export const easelArt = () => draw('0 0 420 500', () => shadow(210, 486, 170, 12) +
  vol('M196 14H224V340H196Z', '#c98f62', { w: 6 }) + vol('M88 326L118 326L74 486L46 486Z', '#c98f62', { w: 6 }) + vol('M302 326L332 326L374 486L346 486Z', '#c98f62', { w: 6 }) + vol('M198 330H222V452H198Z', '#b57d52', { w: 5 }) +
  vol(box(34, 44, 352, 290, 8), '#fffaf0', { w: 9, hi: 0.2, sh: 0.12 }) + vol(box(24, 330, 372, 26, 8), '#dba679', { w: 6 }) + vol(box(174, 26, 72, 30, 8), '#dba679', { w: 5 }) +
  [['#e8584a', 78], ['#f2c84e', 108], ['#64aee6', 138]].map(([c, x]) => vol(box(x, 318, 24, 13, 5), c, { w: 3, sw: 3 })).join(''));

// Věci, které se ve hře hýbou, jsou samostatné obrázky.
export const plantArt = (c) => draw('-100 -275 200 297', () => plant(0, 0, 1, c));
// Akademie umění: houbový domek se sloupy z pastelek. Jméno na ceduli píše hra (css .gal-academy b: 41–52 % výšky).
export const academyArt = () => draw('0 0 600 720', () => { const pencil = (x, c) => vol(`M${x - 24} 356H${x + 24}V650H${x - 24}Z`, c, { w: 10, tex: line(`M${x - 7} 356V650M${x + 8} 356V650`, '#fff', 4, 0.35) }) + vol(box(x - 32, 644, 64, 30, 8), '#c9d2de', { w: 6 });
  const spots = [[150, 190, 34], [262, 96, 40], [396, 128, 36], [486, 214, 26], [312, 206, 24], [90, 254, 18], [212, 262, 16], [420, 252, 18]];
  return shadow(304, 698, 280, 18) + vol('M96 320H504V676H96Z', '#fff3da', { w: 18 }) +
    vol(box(60, 668, 480, 32, 10), '#e0b88c', { w: 8 }) +
    vol('M210 672V500Q210 408 300 408Q390 408 390 500V672Z', '#ffe9a8', { w: 10 }) + `<ellipse cx="300" cy="600" rx="78" ry="90" fill="#fff6d2" opacity=".9"/>` +
    vol('M210 672V500Q210 440 246 420L262 446V690Z', '#8d63c9', { w: 8 }) + vol('M390 672V500Q390 440 354 420L338 446V690Z', '#8d63c9', { w: 8 }) + vol(el(250, 578, 7), '#ffd84d', { w: 2, sw: 3 }) + vol(el(350, 578, 7), '#ffd84d', { w: 2, sw: 3 }) +
    pencil(140, '#e8584a') + pencil(460, '#64aee6') +
    vol('M20 300Q40 60 300 40Q560 60 580 300Q440 330 300 306Q160 330 20 300Z', '#e8483a', { w: 30, tex: spots.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.82}" fill="#fff"/>`).join('') }) +
    vol(box(76, 296, 448, 82, 22), '#fdf1d6', { w: 8 }); });
// Lekce míchání barev: dřevěný stůl shora, bílá miska, kelímky s barvou a štětec.
export const tableArt = () => draw('0 0 1600 1200', () => `<rect width="1600" height="1200" fill="${lin('#f3d3ac', '#e6b98a', null, 'v')}"/>` +
  [0, 1, 2, 3, 4, 5].map((k) => `<rect y="${k * 200}" width="1600" height="200" fill="${k % 2 ? '#fff' : '#b57d52'}" opacity="${k % 2 ? 0.1 : 0.08}"/>`).join('') +
  line([1, 2, 3, 4, 5].map((k) => `M0 ${k * 200}H1600`).join('') + [[300, 0], [1180, 0], [760, 1], [220, 2], [1340, 2], [880, 3], [420, 4], [1240, 4], [700, 5]].map(([x, k]) => `M${x} ${k * 200}v200`).join(''), '#b07a52', 4, 0.45) +
  line('M80 90Q300 60 520 96M900 120Q1200 80 1500 118M60 520Q340 470 640 516M1000 700Q1240 660 1520 706M200 1090Q520 1050 820 1096', '#b07a52', 3, 0.25) +
  splat(140, 1060, 1.1, '#f29bb8') + splat(1480, 160, 1, '#9cc7ee') + splat(1420, 1080, 0.8, '#f7d27a'));
export const bowlArt = () => draw('0 0 600 600', () => shadow(306, 330, 268, 250) + `<circle cx="300" cy="296" r="272" fill="${lin('#ffffff', '#dfe6f3', null, 'v')}" stroke="${PLUM}" stroke-width="7"/><circle cx="300" cy="296" r="240" fill="#f7f8fc" stroke="#b9c3dc" stroke-width="5"/>` + line('M96 214Q140 118 236 84', '#fff', 14, 0.9));
export const potArt = (c) => draw('0 0 200 220', () => shadow(100, 206, 78, 10) + vol('M28 62H172L158 196Q100 214 42 196Z', '#eef3fa', { w: 12, tex: `<path d="M30 104Q64 92 100 104T170 102V210H30Z" fill="${c}"/>` }) +
  `<ellipse cx="100" cy="62" rx="74" ry="24" fill="#fff" stroke="${PLUM}" stroke-width="6"/><ellipse cx="100" cy="64" rx="60" ry="17" fill="${c}" stroke="${PLUM}" stroke-width="3"/>` + line('M62 60Q84 50 108 52', '#fff', 5, 0.7));
export const brushArt = () => draw('0 0 120 300', () => vol(box(50, 0, 20, 190, 8), '#c98f62', { w: 5 }) + vol(box(44, 180, 32, 40, 6), '#c9d2de', { w: 5 }) + vol('M44 218H76Q86 256 60 296Q34 256 44 218Z', '#9a6fd0', { w: 6 }));
export const jarArt = () => draw('-60 -175 120 190', () => jar(0, 0, 1));
// Krabice s kartičkami výzev (js/challenges.js)
export const boxArt = () => draw('0 0 420 330', () => { const card = (x, y, r, c) => `<g transform="translate(${x} ${y}) rotate(${r})">${vol(box(-52, -74, 104, 150, 12), '#fffdf6', { w: 8 })}${vol(el(0, -28, 25), c, { w: 5 })}</g>`;
  return shadow(210, 312, 190, 13) + vol(box(42, 112, 336, 60, 10), '#8a5632', { w: 6 }) + card(112, 104, -13, '#8fc4ee') + card(208, 84, 2, '#e8584a') + card(304, 104, 14, '#9fd3a0') + vol(box(26, 148, 368, 164, 20), '#9a6fd0', { w: 14, tex: line('M26 186H394', '#fff', 5, 0.35) }) + vol(box(74, 202, 272, 78, 14), '#fff6e4', { w: 6 }); });
