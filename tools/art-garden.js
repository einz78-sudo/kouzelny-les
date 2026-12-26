// Předloha zahrady: krajina s plotem, kůlna zahradní akademie, skleník, záhony, strom, hmyzí domeček.
// Vykreslí tools/bake.js (node tools/bake.js zahrada/), stejným stylem jako galerii a hudební sál.
import { draw, vol, box, line, at, shadow, lin, el, tree, grass, flower, cloud, hillPath, rng, lite } from '../js/art.js';

const PLUM = '#2a2233'; const WOOD = '#c98f62'; const SOIL = '#8a5a3e'; const POT = '#e08a5a';
const picket = (x, y, h) => vol(`M${x - 17} ${y}V${y - h}L${x} ${y - h - 20}L${x + 17} ${y - h}V${y}Z`, '#dba679', { w: 5, sw: 4 });
// ---- Krajina: horní dvě pětiny jsou obloha a kopce, zbytek trávník ----
export const gardenArt = (tall) => { const [W, H] = tall ? [1000, 1400] : [1600, 1110]; const Y = H * (tall ? 0.36 : 0.4); return draw(`0 0 ${W} ${H}`, () => {
  const R = rng(tall ? 11 : 5); const tufts = Array.from({ length: tall ? 34 : 46 }, () => { const y = Y + 40 + R() * (H - Y - 60); return grass(R() * W, y, 0.6 + ((y - Y) / (H - Y)) * 0.8, '#8fbf62'); }).join('');
  const buds = Array.from({ length: 16 }, () => { const y = Y + 60 + R() * (H - Y - 90); return flower(R() * W, y, ['#fff6ea', '#f7c4d8', '#ffe07a', '#c9b8f0'][(R() * 4) | 0], 0.5 + ((y - Y) / (H - Y)) * 0.35); }).join('');
  const pickets = Array.from({ length: Math.ceil(W / 52) + 1 }, (_, i) => picket(i * 52 + 6, Y + 44, 92 + (i % 3) * 5)).join('');
  return `<rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${lin('#bfe3f2', '#fdf3dc', null, 'v')}"/>` + cloud(W * 0.18, H * 0.13, 1.1, 0) + cloud(W * 0.62, H * 0.09, 0.8, 0) + cloud(W * 0.84, H * 0.2, 0.6, 0) +
    `<path d="${hillPath(Y - 90, 110, 3, H, W)}" fill="${lin('#cfe3b0', '#b6d694', null, 'v')}" stroke="#7fa564" stroke-width="4"/>` + [0.08, 0.3, 0.47, 0.71, 0.93].map((k, i) => at(W * k, Y - 20 - (i % 2) * 14, 0.52 + (i % 3) * 0.1, tree(['#a9cf7a', '#94c274', '#bcd884'][i % 3], i + 2))).join('') +
    line(`M-20 ${Y - 18}H${W + 20}M-20 ${Y + 18}H${W + 20}`, PLUM, 19) + line(`M-20 ${Y - 18}H${W + 20}M-20 ${Y + 18}H${W + 20}`, '#c98f62', 12) + pickets +
    `<path d="M-20 ${Y + 34}Q${W * 0.3} ${Y + 14} ${W * 0.55} ${Y + 32}T${W + 20} ${Y + 26}V${H + 20}H-20Z" fill="${lin('#cbe39a', '#9fca70', null, 'v')}"/>` +
    `<path d="M${W * 0.2} ${Y + 60}Q${W * 0.34} ${Y + (H - Y) * 0.4} ${W * 0.27} ${H * 0.82}T${W * 0.4} ${H + 20}H${W * 0.66}Q${W * 0.5} ${H * 0.86} ${W * 0.4} ${H * 0.76}T${W * 0.26} ${Y + 60}Z" fill="#f0dcb0" opacity=".75"/>` + tufts + buds; }); };

// ---- Kůlna Zahradní akademie 600 × 720, cedule je na 13–87 % šířky a 41–52 % výšky (css .gal-academy b) ----
export const shedArt = () => draw('0 0 600 720', () => shadow(300, 690, 270, 24) + vol('M70 320L300 110L530 320V680H70Z', '#f2d3a0', { w: 16, tex: line([130, 190, 250, 310, 370, 430, 490].map((x) => `M${x} 300V680`).join(''), '#c79a62', 4, 0.6) }) +
  vol('M22 310L300 70L578 310L548 340L300 128L52 340Z', '#7fb069', { w: 14, tex: line('M110 250l40 40M190 180l46 46M410 180l-46 46M490 250l-40 40', '#4f8a47', 5, 0.6) }) + vol(el(300, 218, 40), '#cfeaf5', { w: 8 }) + line('M300 178V258M260 218H340', PLUM, 6) +
  vol(box(72, 286, 456, 98, 16), '#fdf1d6', { w: 8 }) + vol('M222 680V480Q222 430 300 430Q378 430 378 480V680Z', '#b9764a', { w: 11, tex: line('M262 440V680M300 430V680M338 440V680', '#7f4a2c', 4, 0.6) }) + vol(el(358, 570, 9), '#ffd84d', { w: 3, sw: 4 }) +
  vol(box(100, 450, 90, 90, 8), '#cfeaf5', { w: 8 }) + line('M145 450V540M100 495H190', PLUM, 6) + vol('M88 540H202L192 582H98Z', '#c98f62', { w: 6 }) + [[118, '#ff8fb8'], [146, '#ffd45e'], [172, '#c39af0']].map(([x, c]) => flower(x, 520, c, 1)).join('') +
  line('M440 470V660M470 470V660', PLUM, 13) + line('M440 470V660M470 470V660', WOOD, 6) + vol('M426 640H454V690Q440 704 426 690Z', '#9aa7b8', { w: 5 }) + [0, 1, 2].map((i) => line(`M${460 + i * 10} 650V690`, PLUM, 5)).join('') +
  [[40, 700], [560, 700], [214, 704]].map(([x, y]) => grass(x, y, 1.6, '#6cae4e')).join(''));

// ---- Skleník 620 × 520, police pro tři květináče je ve výšce 430 ----
export const glassArt = () => draw('0 0 620 520', () => shadow(310, 500, 290, 18) + vol('M40 200H580V490H40Z', '#dff2ee', { w: 12, hi: 0.7 }) + vol('M16 206L310 30L604 206Z', '#cdeae8', { w: 12, hi: 0.8 }) +
  line('M310 32V204M164 118V204M456 118V204', PLUM, 12) + line('M310 32V204M164 118V204M456 118V204', '#fff6e2', 5) + line('M220 206V430M400 206V430M40 206H580', PLUM, 14) + line('M220 206V430M400 206V430M40 206H580', '#fff6e2', 7) +
  `<path d="M70 240L150 240L90 400H60ZM430 60L470 84L380 180H330Z" fill="#fff" opacity=".55"/>` + vol(box(28, 428, 564, 26, 8), WOOD, { w: 6 }) + vol(box(40, 454, 540, 44, 6), '#dba679', { w: 7, tex: line('M150 454V498M260 454V498M370 454V498M480 454V498', '#a86f49', 4, 0.6) }));

// ---- Vyvýšený záhon 1000 × 210: rostliny vyrůstají z výšky 62 ----
export const bedArt = () => draw('0 0 1000 210', () => shadow(500, 194, 480, 16) + vol('M50 24H950L984 92H16Z', SOIL, { w: 10, tex: Array.from({ length: 40 }, (_, i) => `<circle cx="${40 + ((i * 97) % 920)}" cy="${36 + ((i * 31) % 50)}" r="${3 + (i % 3)}" fill="${i % 2 ? '#6d4430' : '#a87450'}"/>`).join('') }) +
  vol(box(10, 90, 980, 100, 10), WOOD, { w: 10, tex: line('M10 140H990M250 90V140M600 90V140M420 140V190M790 140V190', '#8e5b38', 5, 0.6) }) + vol(box(2, 78, 34, 120, 8), '#b57d52', { w: 6 }) + vol(box(964, 78, 34, 120, 8), '#b57d52', { w: 6 }));

// ---- Velký strom s tichým místem 520 × 640 ----
export const oakArt = () => draw('0 0 520 640', () => shadow(260, 616, 190, 20) + at(260, 600, 2.55, tree('#8fc26a', 4)) + vol('M150 600Q180 560 260 566Q344 560 372 600Q330 626 260 624Q190 626 150 600Z', '#d8a4d6', { w: 9, tex: line('M176 598Q260 580 348 598', '#fff', 5, 0.6) }) + vol(el(208, 580, 34, 19), '#ffe9b0', { w: 6 }) );

// ---- Houpačka: rám 380 × 420, sedátko zvlášť, houpe se kolem horního trámu ----
export const swingArt = () => draw('0 0 380 420', () => shadow(190, 402, 170, 14) + ['M66 400L108 30', 'M150 400L108 30', 'M314 400L272 30', 'M230 400L272 30'].map((d) => line(d, PLUM, 24) + line(d, WOOD, 15)).join('') + vol(box(70, 18, 240, 26, 10), '#dba679', { w: 6 }));
export const seatArt = () => draw('0 0 160 320', () => line('M36 6V290M124 6V290', PLUM, 9) + line('M36 6V290M124 6V290', '#f0d9a8', 4) + vol(box(18, 284, 124, 24, 9), '#e8705a', { w: 6 }));

// ---- Hmyzí domeček 260 × 460 ----
export const bugArt = () => draw('0 0 260 460', () => shadow(130, 444, 70, 12) + vol(box(116, 270, 28, 172, 6), '#b57d52', { w: 6 }) + vol(box(36, 100, 188, 190, 8), '#e6bf88', { w: 10 }) + vol('M14 110L130 18L246 110L226 128L130 54L34 128Z', '#d96a55', { w: 9 }) + line('M130 108V286M42 192H218', PLUM, 8) +
  [[60, 130], [88, 128], [110, 140], [70, 158], [98, 166], [60, 178]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#7a4d33" stroke="${PLUM}" stroke-width="4"/>`).join('') + line([140, 154, 168, 182, 196, 208].map((x, i) => `M${x} 120l${i % 2 ? 6 : -2} 64`).join(''), '#a8763f', 7) +
  [[58, 214], [84, 208], [108, 220], [66, 240], [96, 246], [60, 268], [84, 270], [110, 268]].map(([x, y]) => vol(el(x, y, 13, 10), '#c98f62', { w: 3, sw: 3.5 })).join('') + [[152, 212], [178, 208], [204, 216], [160, 240], [190, 244], [152, 268], [178, 272], [206, 266]].map(([x, y], i) => vol(el(x, y, 12), ['#d8a86a', '#c9824e'][i % 2], { w: 3, sw: 3.5 }) + line(`M${x - 5} ${y}a5 5 0 0 1 9 2`, '#7a4d33', 3)).join(''));

export const canArt = () => draw('0 0 300 260', () => line('M210 90Q292 60 280 150Q270 210 216 204', PLUM, 26) + line('M210 90Q292 60 280 150Q270 210 216 204', '#6fa8d8', 15) + vol('M98 160L34 92L54 78L122 128Z', '#7fb6e2', { w: 8 }) + vol('M16 92L58 52L72 70L32 110Z', '#9ccbee', { w: 5 }) + vol('M90 90H226L238 226Q160 246 80 226Z', '#7fb6e2', { w: 14, tex: line('M84 188Q160 204 234 188', '#fff', 6, 0.6) }) + vol(el(158, 90, 69, 17), '#a9d4f0', { w: 5 }) + vol(el(160, 146, 20), '#ffe07a', { w: 5, sw: 4 }));
