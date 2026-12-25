// Dočasný podklad Kouzelného ostrova (img/ostrov.webp), dokud nepřijde obrázek z Gemini, a kresby galerie a mráčku.
// Spuštění: node tools/bake.js ostrov
import { cottageArt } from '../js/scenes.js';
import { draw, vol, el, box, line, at, shadow, glow, lin, tree, pine, flower, mushroom, cloud, grass } from '../js/art.js';
import { MAP } from '../js/island.js';

const INK = '#2a2233';

const pencilPost = (x, y, c, s = 1) => at(x, y, s, shadow(3, 2, 20, 6) + vol('M-11 0V-66L0-92L11-66V0Q0 5-11 0Z', c, { w: 5, sw: 4 }) + vol('M-11-66L0-92L11-66Q0-60-11-66Z', '#f6d7a8', { w: 3, sw: 4 }) + `<path d="M-4-82L0-92L4-82Z" fill="${INK}"/>`);
const picture = (x, y, c, rot, inside) => `<g transform="translate(${x} ${y}) rotate(${rot})">${vol(box(-32, -26, 64, 52, 5), c, { w: 5, sw: 4 })}<rect x="-23" y="-17" width="46" height="34" fill="#fffdf6" stroke="${INK}" stroke-width="3"/>${inside}</g>`;

// Kouzelná galerie: domek pod kloboukem muchomůrky
export function galleryArt(x, y) {
  const spots = [[-128, -208, 25], [-58, -258, 29], [34, -276, 25], [112, -232, 28], [-8, -204, 19], [168, -180, 18], [-186, -174, 15], [62, -192, 15]];
  return shadow(x + 10, y + 8, 200, 26, 0.5) +
    vol(`M${x - 128} ${y - 150}H${x + 128}Q${x + 134} ${y - 60} ${x + 146} ${y + 2}Q${x} ${y + 16} ${x - 146} ${y + 2}Q${x - 134} ${y - 60} ${x - 128} ${y - 150}Z`, '#fff3da', { w: 18, tex: line(`M${x - 100} ${y - 20}h26M${x + 78} ${y - 14}h30M${x - 112} ${y - 118}h20`, '#d9b98a', 4, 0.7) }) +
    `<ellipse cx="${x}" cy="${y - 148}" rx="176" ry="24" fill="${lin('#f0d3a4', '#c99a6c')}" stroke="${INK}" stroke-width="5"/>` + line([-140, -100, -60, -20, 20, 60, 100, 140].map((d) => `M${x + d} ${y - 146}l${-d * 0.1} 17`).join(''), '#8f6540', 4, 0.6) +
    vol(`M${x - 226} ${y - 152}Q${x - 200} ${y - 318} ${x} ${y - 326}Q${x + 200} ${y - 318} ${x + 226} ${y - 152}Q${x + 110} ${y - 126} ${x} ${y - 146}Q${x - 110} ${y - 126} ${x - 226} ${y - 152}Z`, '#e8483a', { w: 24, tex: spots.map(([a, b, r]) => `<ellipse cx="${x + a}" cy="${y + b}" rx="${r}" ry="${r * 0.8}" fill="#fff"/>`).join('') }) +
    `<ellipse cx="${x - 104}" cy="${y - 282}" rx="30" ry="9" fill="#fff" opacity=".5" transform="rotate(-30 ${x - 104} ${y - 282})"/>` +
    vol(`M${x - 32} ${y + 7}V${y - 62}Q${x} ${y - 112} ${x + 32} ${y - 62}V${y + 7}Z`, '#8d63c9', { w: 8, tex: line(`M${x} ${y - 90}V${y + 6}`, '#5a3a90', 3.5, 0.6) }) + vol(el(x + 19, y - 36, 5), '#ffd84d', { w: 2, sw: 3 }) +
    picture(x - 82, y - 66, '#ffcf3a', -5, `<path d="M-23 17L-6-6L5 8L12 0L23 17Z" fill="#6cc25a"/><circle cx="12" cy="-8" r="5" fill="#ffb52e"/>`) +
    picture(x + 82, y - 66, '#7ab8f5', 5, '<path d="M0 12C-15 2-15-10-7-10Q-1-10 0-4Q1-10 7-10C15-10 15 2 0 12Z" fill="#ff5f8f"/>') +
    // paleta nad vchodem
    at(x, y - 336, 1, line('M34 4L62-46', INK, 11) + line('M34 4L62-46', '#c98a55', 5) + vol('M58-40Q52-62 72-72Q76-52 66-37Z', '#4aa3f0', { w: 4, sw: 4 }) + vol('M-58 4Q-60-34-8-36Q48-36 52-4Q52 14 34 12Q18 10 18 22Q14 34-8 32Q-54 32-58 4Z', '#e9bd84', { w: 9 }) + [['#f0463c', -36, -8], ['#ffcf3a', -14, -21], ['#4aa3f0', 12, -20], ['#58b85c', 32, -7], ['#a070e0', -34, 13]].map(([c, a, b]) => vol(el(a, b, 9, 7.5), c, { w: 3, sw: 3 })).join(''));
}

// Mráčky plují zvlášť, proto nejsou v krajině. Postavičky, kouř a vlnky přidává js/world.js, aby se mohly hýbat.
export const cloudArt = () => draw('-40 -110 250 130', () => cloud(0, 0, 1, 0));
// Oblý tvar kolem středu: rs = vzdálenosti okraje po obvodu, k = zvětšení.
const blob = (cx, cy, rs, k = 1) => { const p = rs.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]); const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map(Math.round); return `M${mid(p.at(-1), p[0])}` + p.map((q, i) => `Q${q.map(Math.round)} ${mid(q, p[(i + 1) % p.length])}`).join('') + 'Z'; };
const COAST = [[330, 190], [560, 110], [760, 70], [960, 150], [1130, 90], [1340, 50], [1530, 190], [1500, 420], [1590, 640], [1560, 880], [1370, 1010], [1130, 1010], [1000, 1130], [800, 1150], [600, 1130], [470, 1010], [240, 1000], [50, 860], [20, 620], [110, 380]];
const path = (d) => line(d, '#d2a868', 50, 0.8) + line(d, '#f6e2b4', 40) + line(d, '#fff3d2', 12, 0.55);
const stones = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 6.283; return `<ellipse cx="${(cx + Math.cos(a) * r).toFixed(1)}" cy="${(cy + Math.sin(a) * r * 0.55).toFixed(1)}" rx="${(r * 2.5 / n).toFixed(1)}" ry="${(r * 1.5 / n).toFixed(1)}" fill="${['#e9d9bd', '#dcc8a8', '#f3e7cf'][i % 3]}" stroke="#a88a6c" stroke-width="3"/>`; }).join('');
const bush = (x, y, s, c) => at(x, y, s, shadow(4, 6, 60, 14) + vol('M-56 4Q-74-26-44-38Q-34-66-4-56Q26-72 40-42Q72-34 56 4Q0 16-56 4Z', c, { w: 9 }));
const lamp = (x, y) => shadow(x + 2, y + 62, 18, 6) + vol(box(x - 4, y + 4, 8, 58, 3), '#7a5a68', { w: 2, sw: 3 }) + vol(box(x - 12, y - 18, 24, 26, 7), '#ffeaa8', { w: 4, sw: 4 }) + vol(`M${x - 16} ${y - 17}L${x} ${y - 32}L${x + 16} ${y - 17}Z`, '#7a5a68', { w: 2, sw: 3 });
const stall = (x, y, c) => shadow(x, y + 4, 66, 12) + vol(box(x - 50, y - 34, 100, 36, 5), '#d2a06a', { w: 5, sw: 4 }) + line(`M${x - 46} ${y - 34}V${y - 84}M${x + 46} ${y - 34}V${y - 84}`, INK, 7) + vol(`M${x - 62} ${y - 78}L${x - 46} ${y - 116}H${x + 46}L${x + 62} ${y - 78}Z`, c, { w: 6, sw: 4, tex: [-34, 0, 34].map((d) => `<path d="M${x + d - 8} ${y - 118}h16l4 42h-24Z" fill="#fffaf0"/>`).join('') });
const observatory = (x, y) => shadow(x, y + 4, 96, 18) + vol(box(x - 66, y - 82, 132, 86, 8), '#f1e2ff', { w: 9 }) + vol(`M${x - 78} ${y - 80}Q${x - 74} ${y - 156} ${x} ${y - 158}Q${x + 74} ${y - 156} ${x + 78} ${y - 80}Z`, '#8f7fd6', { w: 11 }) + `<g transform="rotate(38 ${x + 10} ${y - 130})">${vol(box(x - 8, y - 204, 36, 84, 6), '#f2c84e', { w: 5, sw: 4 })}</g>` + vol(`M${x - 18} ${y + 4}V${y - 34}Q${x} ${y - 58} ${x + 18} ${y - 34}V${y + 4}Z`, '#a86a3d', { w: 4, sw: 4 });
const lighthouse = (x, y) => vol(`M${x - 96} ${y + 12}Q${x - 84} ${y - 42} ${x - 34} ${y - 40}Q${x + 60} ${y - 50} ${x + 96} ${y + 14}Q${x} ${y + 40} ${x - 96} ${y + 12}Z`, '#b9b0c4', { w: 11 }) + vol(`M${x - 40} ${y - 26}L${x - 26} ${y - 182}H${x + 26}L${x + 40} ${y - 26}Q${x} ${y - 14} ${x - 40} ${y - 26}Z`, '#fffaf0', { w: 9, tex: [-70, -146].map((d) => `<path d="M${x - 60} ${y + d}h120v36h-120Z" fill="#e8584a"/>`).join('') }) + vol(box(x - 22, y - 222, 44, 40, 5), '#ffe58a', { w: 5 }) + vol(`M${x - 32} ${y - 220}L${x} ${y - 254}L${x + 32} ${y - 220}Z`, '#e8584a', { w: 5 });

export { cottageArt };
export function worldArt() {
  const [W, H] = MAP.size; const land = (k, dy) => blob(800, 620 + dy, COAST.map(([x, y]) => [x, y + dy]), k);
  return draw(`0 0 ${W} ${H}`, () => `<rect width="${W}" height="${H}" fill="${MAP.sea}"/><path d="${land(1.03, 14)}" fill="#c6f1f4" opacity=".75"/>` +
    vol(land(0.965, 6), '#f7dfa6', { w: 14 }) + vol(land(0.905, -8), '#a8d873', { w: 18, sw: 4, hi: 0.6 }) +
    [[330, 560, 270, 200, '#8cc968'], [1250, 700, 270, 190, '#c4e07a'], [716, 300, 220, 110, '#93cf74']].map(([x, y, a, b, c]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" opacity=".6"/>`).join('') +
    path('M700 640Q560 700 420 740Q360 760 340 720') + path('M900 640Q1040 740 1130 800Q1220 840 1250 800') + path('M800 700Q770 800 800 1000') + path('M780 560Q700 480 716 360') + path('M880 580Q1010 520 1090 430Q1180 380 1262 350') +
    // hvězdárna na kopci a maják na skalce
    vol('M516 370Q560 232 716 226Q872 232 916 370Q716 410 516 370Z', '#8ecb6c', { w: 15 }) + line('M700 384Q740 340 712 292', '#f6e2b4', 20) + observatory(716, 262) + lighthouse(1268, 352) +
    // les
    [[176, 470, 0.9, '#7cc46a', 3], [500, 452, 0.84, '#f0c25a', 6], [118, 560, 0.86, '#f0995a', 2]].map(([x, y, s, c, n]) => at(x, y, s, tree(c, n))).join('') + [[260, 440, 0.96, '#4f9e72'], [420, 430, 0.92, '#468f68'], [338, 412, 0.84, '#5aa87a'], [560, 540, 0.8, '#4f9e72'], [176, 610, 0.8, '#468f68']].map(([x, y, s, c]) => at(x, y, s, pine(c))).join('') +
    at(340, 720, 0.86, cottageArt(0, 0)) + at(136, 730, 0.8, mushroom('#e8584a')) + at(182, 752, 0.5, mushroom('#f0b04e')) + at(566, 636, 0.6, mushroom('#e8584a')) + bush(580, 700, 0.6, '#6bb563') +
    // galerie na rozkvetlé louce
    at(1448, 640, 0.8, tree('#cbb2f2', 8)) + at(1040, 640, 0.74, tree('#f6bcd6', 4)) + at(1250, 806, 0.88, galleryArt(0, 0)) + pencilPost(1052, 800, '#e8584a') + pencilPost(1084, 824, '#f2c84e', 0.9) + pencilPost(1462, 772, '#64aee6') +
    [[1040, 880, '#f7a3cb'], [1096, 902, '#f7d86a'], [1400, 868, '#cbb2f2'], [1440, 820, '#f7a3cb'], [1150, 936, '#f7a3cb'], [1010, 760, '#cbb2f2'], [1010, 660, '#f7d86a']].map(([x, y, c]) => flower(x, y, c, 0.95)).join('') +
    // přístav
    vol('M770 1010L748 1160H852L830 1010Z', '#d2a06a', { w: 6, tex: line('M740 1040H860M740 1070H860M740 1100H860M740 1130H860', '#8a5f3a', 4, 0.7) }) + stall(660, 1010, '#64aee6') + stall(940, 1010, '#e8584a') +
    // náměstíčko
    shadow(800, 654, 170, 78, 0.25) + vol(el(800, 640, 150, 84), '#e6d3b2', { w: 10 }) + stones(800, 640, 128, 22) + stones(800, 640, 88, 15) + stones(800, 640, 46, 8) +
    lamp(640, 604) + lamp(960, 604) + shadow(800, 640, 120, 14) + vol(box(690, 566, 14, 78, 4), '#a8713f', { w: 3, sw: 4 }) + vol(box(896, 566, 14, 78, 4), '#a8713f', { w: 3, sw: 4 }) + vol(box(674, 512, 252, 96, 12), '#c98f62', { w: 7 }) + `<rect x="688" y="525" width="224" height="70" rx="8" fill="#fdf1d6"/>` +
    [[610, 800, 0.9], [990, 960, 1], [610, 470, 0.9], [980, 400, 0.9], [560, 880, 1], [250, 900, 1], [420, 930, 0.9]].map(([x, y, s]) => grass(x, y, s)).join('') + bush(560, 960, 0.7, '#7fc46c') + bush(1080, 440, 0.6, '#7fc46c') + flower(640, 850, '#f7a3cb', 0.8) + flower(960, 760, '#f7d86a', 0.8));
}
