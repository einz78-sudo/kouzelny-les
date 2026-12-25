// Ilustrované scény: kouzelný les (mapa), pozadí cvičení, palouček a pokoj v domečku.
// Krajina je nehybný obrázek (still), nad ní leží jen to, co se hýbe nebo na co se ťuká.
import { draw, still, vol, lin, rad, line, at, el, box, shadow, glow, tree, scallop, pine, grass, flower, mushroom, cloud, stone, hillPath, rng, lite, dark } from './art.js';
import { picUrl } from './pics.js';
import { iconAt } from './icons.js';

const INK = '#2a2233', f = (n) => Math.round(n * 10) / 10;
const FONT = 'font-family="ui-rounded, system-ui, sans-serif"';

// ---------- stavební kameny ----------
const mound = (x, y, rx, ry, c = '#a9dc74') => shadow(x + 8, y + ry * 0.75, rx * 1.08, ry * 0.75, 0.4) + vol(el(x, y, rx, ry), c, { w: 12, sw: 4.5, hi: 0.6 });
const door = (x, y, w, h, c = '#8a5732') => vol(`M${x - w / 2} ${y}V${y - h * 0.6}Q${x} ${y - h * 1.35} ${x + w / 2} ${y - h * 0.6}V${y}Z`, c, { w: 6, tex: line([-0.2, 0.2].map((k) => `M${x + w * k} ${y}V${y - h}`).join(''), '#54301b', 3, 0.7) }) + `<circle cx="${x + w * 0.3}" cy="${y - h * 0.4}" r="4.5" fill="#ffd84d" stroke="${INK}" stroke-width="2.5"/>`;
const win = (x, y, r) => glow(x, y, r * 2.4, '#ffe48a', 0.6) + `<circle cx="${x}" cy="${y}" r="${r}" fill="${lin('#fff8cf', '#ffcf5a')}" stroke="${INK}" stroke-width="5"/>` + line(`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`, INK, 3.5) + line(`M${x - r * 0.5} ${y - r * 0.45}l${r * 0.3} ${-r * 0.2}`, '#fff', 4);
const tufts = (n, x0, x1, y0, y1, seed, c) => { const R = rng(seed), a = Array.from({ length: n }, () => [x0 + R() * (x1 - x0), y0 + R() * (y1 - y0)]).sort((p, q) => p[1] - q[1]); return a.map(([x, y]) => grass(x, y, 0.55 + ((y - y0) / (y1 - y0 || 1)) * 0.6, c)).join(''); };

const wheel = (mx, my) => `<g class="wheel" style="transform-origin:${mx - 66}px ${my - 12}px"><circle cx="${mx - 66}" cy="${my - 12}" r="48" fill="none" stroke="${INK}" stroke-width="20"/><circle cx="${mx - 66}" cy="${my - 12}" r="48" fill="none" stroke="#a9703f" stroke-width="11"/><circle cx="${mx - 66}" cy="${my - 12}" r="51" fill="none" stroke="#e2ab74" stroke-width="3"/>${[0, 45, 90, 135].map((a) => `<g transform="rotate(${a} ${mx - 66} ${my - 12})">${line(`M${mx - 122} ${my - 12}h112`, INK, 13)}${line(`M${mx - 122} ${my - 12}h112`, '#bd8149', 6)}</g>`).join('')}${vol(el(mx - 66, my - 12, 10), '#8a5732', { w: 3, sw: 4 })}</g>`;
const feather = (x, y) => vol(`M${x} ${y}Q${x - 26} ${y - 50} ${x + 14} ${y - 112}Q${x + 40} ${y - 50} ${x} ${y}Z`, '#fdf8ff', { w: 6, sw: 4, tex: line(`M${x} ${y - 24}l-12-8M${x + 3} ${y - 44}l-14-9M${x + 6} ${y - 64}l-11-8M${x + 2} ${y - 24}l14-14M${x + 5} ${y - 46}l15-14M${x + 8} ${y - 66}l11-12`, '#b9a6dc', 2.6, 0.7) }) + line(`M${x} ${y + 8}Q${x} ${y - 50} ${x + 13} ${y - 104}`, INK, 3);
export function cottageArt(x, y) { // Domeček
  return shadow(x + 12, y + 8, 158, 24, 0.5) + vol(box(x + 62, y - 236, 34, 80, 5), '#c97b62', { w: 7, tex: line(`M${x + 62} ${y - 212}h34M${x + 62} ${y - 190}h34M${x + 78} ${y - 212}v22`, '#7d3c33', 3, 0.6) }) + '' +
    vol(`M${x - 118} ${y - 134}H${x + 118}V${y - 6}Q${x + 118} ${y + 6} ${x + 104} ${y + 6}H${x - 104}Q${x - 118} ${y + 6} ${x - 118} ${y - 6}Z`, '#fff0d8', { w: 17, tex: line(`M${x - 118} ${y - 14}h236`, '#c98a55', 16, 0.55) }) + vol(`M${x - 156} ${y - 122}Q${x - 70} ${y - 186} ${x} ${y - 258}Q${x + 70} ${y - 186} ${x + 156} ${y - 122}Q${x + 60} ${y - 134} ${x} ${y - 128}Q${x - 60} ${y - 134} ${x - 156} ${y - 122}Z`, '#ff74ac', { w: 17, tex: line([0, 1, 2, 3, 4].map((k) => Array.from({ length: 11 }, (_, i) => `M${x - 154 + i * 30 + (k % 2) * 15} ${y - 236 + k * 23}q14 14 28 0`).join('')).join(''), '#c22f74', 4, 0.55) }) +
    vol(`M${x} ${y - 170}c-28-18-24-38-10-38c6 0 9 5 10 8c2-4 5-8 11-8c14 0 17 21-11 38Z`, '#fff6e6', { w: 4, sw: 4 }) + door(x, y + 6, 54, 78, '#a86a3d') +
    [-74, 74].map((d) => glow(x + d, y - 72, 60, '#ffe48a', 0.55) + `<path d="${box(x + d - 25, y - 96, 50, 48, 8)}" fill="${lin('#fff8cf', '#ffcf5a')}" stroke="${INK}" stroke-width="5"/>` + line(`M${x + d - 25} ${y - 72}h50M${x + d} ${y - 96}v48`, INK, 4) + vol(box(x + d - 31, y - 46, 62, 14, 4), '#b87848', { w: 3, sw: 4 }) + [-18, 0, 18].map((k, i) => `<circle cx="${x + d + k}" cy="${y - 52}" r="8" fill="${['#ff7eb6', '#ffd84d', '#c7a6ff'][i]}" stroke="${INK}" stroke-width="3"/><circle cx="${x + d + k - 2}" cy="${y - 55}" r="2.2" fill="#fff"/>`).join('')).join('');
}

const smoke = (x, y) => `<g class="smoke">${[[0, 0, 13], [12, -28, 17], [-2, -62, 21]].map(([a, b, r], i) => `<circle cx="${x + 82 + a}" cy="${y - 254 + b}" r="${r}" fill="#fff" opacity="${0.75 - i * 0.2}"/>`).join('')}</g>`;
function meadowArt(x, y, c = '#b9e582') { const rail = (yy) => line(`M${x - 150} ${yy}h300`, INK, 17) + line(`M${x - 150} ${yy}h300`, '#c98a55', 8) + line(`M${x - 148} ${yy - 3}h296`, '#f2c590', 2.4); return mound(x, y, 164, 42, c) + rail(y - 12) + rail(y - 38) + Array.from({ length: 7 }, (_, i) => vol(`M${x - 158 + i * 50} ${y + 6}V${y - 52}Q${x - 150 + i * 50} ${y - 66} ${x - 142 + i * 50} ${y - 52}V${y + 6}Z`, '#d2935a', { w: 4, sw: 4 })).join(''); }

const mistRow = (y, a) => `<ellipse cx="800" cy="${y + 60}" rx="1300" ry="90" fill="${rad('#fff6dc', a, 0.6)}"/>`;
const farTrees = (y, n, c, s, seed) => { const R = rng(seed); return Array.from({ length: n }, (_, i) => { const x = -60 + (i * 1740) / (n - 1) + R() * 30, h = (90 + R() * 70) * s, w = h * 0.3; return `<path d="M${f(x)} ${f(y - h)}Q${f(x + w * 0.4)} ${f(y - h * 0.4)} ${f(x + w)} ${y + 20}H${f(x - w)}Q${f(x - w * 0.4)} ${f(y - h * 0.4)} ${f(x)} ${f(y - h)}Z" fill="${c}"/>`; }).join(''); };

const leafSpray = (n, c, R) => Array.from({ length: n }, (_, i) => { const a = i / n; return `<g transform="translate(${f(a * 250)} ${f(Math.sin(a * 2.4) * 46)}) rotate(${i % 2 ? 58 : -48})">${vol('M0 0Q16-24 58-12Q34 18 0 0Z', c, { w: 6, sw: 4, tex: line('M4 0Q28-8 50-10', dark(c, 0.4), 2.6, 0.6) })}</g>`; }).join('');
const branch = (c) => line('M-30-10Q90 60 250 34', INK, 15) + line('M-30-10Q90 60 250 34', '#7a4e2e', 7) + leafSpray(12, c);

const sun = (x, y) => Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} ${x} ${y})" d="M${x - 9} ${y - 88}Q${x} ${y - 124} ${x + 9} ${y - 88}Q${x} ${y - 78} ${x - 9} ${y - 88}Z" fill="#ffc93c" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join('') + vol(el(x, y, 66), '#ffd84d', { w: 13, hi: 0.9 }) + [-21, 21].map((d) => `<circle cx="${x + d}" cy="${y - 8}" r="7" fill="${INK}"/><circle cx="${x + d + 2}" cy="${y - 11}" r="2.4" fill="#fff"/><ellipse cx="${x + d * 1.86}" cy="${y + 10}" rx="13" ry="9" fill="${rad('#ff7f9f', 0.8, 0.6)}"/>`).join('') + line(`M${x - 19} ${y + 13}q19 20 38 0`, INK, 5);
const book = (x, y, s = 1) => at(x, y, s, vol('M-42 0Q-20-16 0 0Q20-16 42 0V28Q20 12 0 28Q-20 12-42 28Z', '#fffaf0', { w: 5, sw: 4, tex: line('M-32 6q14-8 26 0M-32 14q14-8 26 0M6 6q14-8 26 0M6 14q14-8 26 0', '#b9a6dc', 2.6, 0.8) }) + line('M0 0V28', INK, 3));
// střecha se sněhovou peřinou; hw = půlka šířky, h = výška
const roof = (x, y, hw, h, c, snow) => vol(`M${x - hw} ${y}Q${x - hw * 0.45} ${y - h * 0.45} ${x} ${y - h}Q${x + hw * 0.45} ${y - h * 0.45} ${x + hw} ${y}Q${x} ${y + 12} ${x - hw} ${y}Z`, c, { w: 14, tex: line([0, 1, 2, 3].map((k) => Array.from({ length: Math.ceil(hw / 13) }, (_, i) => `M${f(x - hw + i * 28 + (k % 2) * 14)} ${f(y - h * 0.86 + (k * h) / 4)}q13 12 26 0`).join('')).join(''), dark(c, 0.45), 3.6, 0.5) }) +
  (snow ? vol(`M${x - hw * 0.86} ${y - h * 0.16}Q${x - hw * 0.42} ${y - h * 0.5} ${x} ${y - h - 8}Q${x + hw * 0.42} ${y - h * 0.5} ${x + hw * 0.86} ${y - h * 0.16}q${-hw * 0.14} 20 ${-hw * 0.3} 0q${-hw * 0.12} 26 ${-hw * 0.28} 2q${-hw * 0.14} 24 ${-hw * 0.28} 0q${-hw * 0.16} 26 ${-hw * 0.3} -2q${-hw * 0.14} 22 ${-hw * 0.28} 2q${-hw * 0.16} 18 ${-hw * 0.28} -2Z`, '#f3f8ff', { w: 9, sw: 4.5 }) : '');
const wall = (x, y, w, h, c) => shadow(x + 12, y + 8, w * 0.62, 20, 0.45) + vol(`M${x - w / 2} ${y - h}H${x + w / 2}V${y - 6}Q${x + w / 2} ${y + 6} ${x + w / 2 - 12} ${y + 6}H${x - w / 2 + 12}Q${x - w / 2} ${y + 6} ${x - w / 2} ${y - 6}Z`, c, { w: 15 });
const post = (x, y, t) => at(x, y, 1, shadow(4, 40, 34, 9) + vol(box(-7, 0, 14, 42, 5), '#9a6440', { w: 4, sw: 4 }) + vol(box(-48, -36, 96, 46, 12), '#f3cf94', { w: 5, tex: line('M-48-18q40 8 96 0M-48 0q50-6 96 2', '#c08a4c', 2.4, 0.5) }) + `<text y="-3" text-anchor="middle" font-size="30" font-weight="900" fill="#3a2214" ${FONT}>${t}</text>`);

// ---------- místa v zimě ----------
function libraryArt(x, y) { // Kouzelná knihovna: domek z knih
  const spines = ['#ff7eb6', '#4a78e8', '#ffcf3a', '#5fae5a', '#b18cf0', '#ff9a3d'];
  return mound(x, y + 20, 200, 52, '#eaf3ff') + wall(x, y + 6, 244, 176, '#fff0d8') +
    spines.map((c, k) => { const h = 72 + (k % 3) * 11, bx = x - 108 + k * 36.5; return vol(box(bx, y - 82 - h, 32, h, 5), c, { w: 5, sw: 4 }) + line(`M${bx + 7} ${y - 72 - h}h18M${bx + 7} ${y - 98}h18`, '#fff6d8', 3, 0.8); }).join('') +
    line(`M${x - 116} ${y - 79}h232`, INK, 13) + line(`M${x - 114} ${y - 79}h228`, '#b87848', 6) + roof(x, y - 156, 160, 122, '#8a5fc9', true) + book(x, y - 192, 0.95) + door(x, y + 12, 54, 70, '#4a78e8') + win(x - 74, y - 36, 19) + win(x + 74, y - 36, 19);
}
function millArt(x, y) { // Psací mlýn s pytli mouky
  const mx = x + 60;
  const sack = (sx, sy, t) => at(sx, sy, 1, shadow(4, 0, 34, 9) + vol('M-25 0Q-32-36-14-48Q-22-58-12-60H12Q22-58 14-48Q32-36 25 0Q0 8-25 0Z', '#f3e0b8', { w: 7, sw: 4.5 }) + line('M-13-48q13 6 26 0', '#a87840', 4) + `<text y="-12" text-anchor="middle" font-size="27" font-weight="900" fill="${INK}" ${FONT}>${t}</text>`);
  return mound(mx + 6, y + 10, 176, 36, '#eaf3ff') + wall(mx, y, 156, 168, '#fff0d8') + line(`M${mx - 66} ${y - 60}h40M${mx + 26} ${y - 26}h38M${mx + 18} ${y - 38}h26`, '#cfa77a', 4, 0.6) + roof(mx, y - 154, 112, 104, '#d2605c', true) + door(mx + 8, y + 6, 46, 62) + win(mx + 6, y - 106, 18) + sack(mx + 104, y + 14, 'k') + sack(mx + 146, y + 24, 'b');
}
function tenBridgeArt(x, y) { // Most přes desítku: deset prken
  return mound(x, y + 30, 262, 50, '#eaf3ff') + `<path d="M${x - 124} ${y + 48}Q${x} ${y - 96} ${x + 124} ${y + 48}Q${x} ${y + 66} ${x - 124} ${y + 48}Z" fill="${lin('#d5f0ff', '#8cc8f0', null, 'v')}" stroke="${INK}" stroke-width="4.5"/>` + line(`M${x - 40} ${y + 34}q30-10 62 0M${x - 4} ${y + 12}q18-6 34 0`, '#fff', 5, 0.8) +
    vol(`M${x - 216} ${y + 22}Q${x - 204} ${y - 40} ${x - 190} ${y - 48}Q${x} ${y - 206} ${x + 190} ${y - 48}Q${x + 204} ${y - 40} ${x + 216} ${y + 22}Q${x + 176} ${y + 34} ${x + 136} ${y + 22}Q${x} ${y - 116} ${x - 136} ${y + 22}Q${x - 176} ${y + 34} ${x - 216} ${y + 22}Z`, '#a9b3c4', { w: 14, tex: line(`M${x - 196} ${y - 6}h40M${x - 176} ${y - 28}v22M${x + 156} ${y - 6}h40M${x + 176} ${y - 28}v22M${x - 130} ${y - 44}l18 24M${x - 66} ${y - 84}l12 26M${x} ${y - 100}v26M${x + 66} ${y - 84}l-12 26M${x + 130} ${y - 44}l-18 24`, '#66708c', 4, 0.6) }) +
    Array.from({ length: 10 }, (_, k) => { const t = (k + 0.5) / 10, px = f(x - 186 + 372 * t), py = f(y - 54 - Math.sin(Math.PI * t) * 84), r = f((t - 0.5) * 52); return `<g transform="translate(${px} ${py}) rotate(${r})">${vol(box(-17, -16, 34, 27, 5), '#e2a767', { w: 4, sw: 3.5 })}<text y="5" text-anchor="middle" font-size="18" font-weight="900" fill="${INK}" ${FONT}>${k + 1}</text></g>`; }).join('') + post(x - 214, y + 6, '10+');
}
// ---------- místa na jaře ----------
function castleArt(x, y) { // Pohádkový hrad
  const tower = (tx, c) => vol(box(tx - 36, y - 222, 72, 232, 8), '#ffe3ef', { w: 12, tex: line(`M${tx - 20} ${y - 150}h20M${tx + 2} ${y - 60}h22M${tx - 24} ${y - 30}h18`, '#dca4be', 4, 0.6) }) + line(`M${tx} ${y - 306}v-44`, INK, 5) + vol(`M${tx} ${y - 350}q18 10 38 6q-10 12 0 24q-20 4-38-4Z`, '#ffcf3a', { w: 4, sw: 4 }) + roof(tx, y - 216, 52, 92, c) + win(tx, y - 168, 14);
  return mound(x, y + 22, 214, 54) + shadow(x + 10, y + 14, 190, 20, 0.4) + vol(box(x - 114, y - 152, 228, 164, 8), '#fff2f8', { w: 14, tex: line(`M${x - 84} ${y - 112}h26M${x + 56} ${y - 90}h28M${x - 92} ${y - 36}h24M${x + 66} ${y - 24}h24`, '#dca4be', 4, 0.6) }) +
    [-92, -46, 0, 46, 92].map((d) => vol(box(x + d - 17, y - 180, 34, 36, 5), '#fff2f8', { w: 5, sw: 4.5 })).join('') + tower(x - 142, '#ff74b0') + tower(x + 142, '#a07be8') + door(x, y + 14, 82, 86) + book(x, y - 132, 0.8);
}
function towerArt(x, y) { // Poštovní věž
  const tx = x + 40;
  return mound(tx, y + 8, 156, 36) + shadow(tx + 10, y + 6, 92, 18, 0.45) + vol(`M${tx - 52} ${y - 256}H${tx + 52}L${tx + 72} ${y + 2}Q${tx} ${y + 16} ${tx - 72} ${y + 2}Z`, '#fff0c4', { w: 16, tex: line(`M${tx - 40} ${y - 90}h26M${tx + 20} ${y - 60}h30M${tx - 48} ${y - 26}h22`, '#d6b26a', 4, 0.6) }) + roof(tx, y - 246, 92, 104, '#4a78e8') +
    vol(box(tx - 32, y - 222, 64, 44, 6), '#fffaf0', { w: 5, sw: 4.5 }) + line(`M${tx - 30} ${y - 218}l30 24l30-24`, INK, 4) + `<circle cx="${tx}" cy="${y - 205}" r="0"/>` + win(tx, y - 132, 22) + door(tx, y + 8, 48, 66, '#d2605c') +
    at(tx + 116, y - 20, 1, shadow(4, 38, 40, 9) + vol(box(-7, -4, 14, 42, 4), '#9a6440', { w: 4, sw: 4 }) + vol('M-38 0V-36Q-38-58-14-58H16Q40-58 40-36V0Z', '#ffcf3a', { w: 7 }) + line('M-20-32h42', INK, 6)) + at(tx - 98, y - 196, 1, vol('M-30 6Q-22-22 4-16Q14-34 28-20L42-16L28-10Q24 18-4 16Q-20 18-30 6Z', '#fdf8ff', { w: 6, sw: 4 }) + vol('M-12-4Q-24-34-46-32Q-38-6-8 8Z', '#dfe5ff', { w: 4, sw: 4 }) + `<circle cx="24" cy="-18" r="2.8" fill="${INK}"/>`);
}
function marketArt(x, y) { // Tržiště
  const fruit = (gx, gy, c) => vol(el(gx, gy, 12), c, { w: 4, sw: 3.5 }) + `<circle cx="${gx - 4}" cy="${gy - 4}" r="2.6" fill="#fff" opacity=".8"/>`;
  const stall = (sx, c, goods) => at(sx, y, 1, shadow(8, 6, 92, 16, 0.45) + vol(box(-72, -146, 13, 150, 4), '#9a6440', { w: 4, sw: 4 }) + vol(box(59, -146, 13, 150, 4), '#9a6440', { w: 4, sw: 4 }) + goods.map((g, k) => fruit(-46 + k * 23, -64 - (k % 2) * 9, g)).join('') + vol(box(-80, -56, 160, 62, 8), '#d99a5c', { w: 9, tex: line('M-80-36h160M-80-14h160M-24-56v20M30-36v22M-40-14v20', '#8a5432', 3.5, 0.5) }) +
    vol(`M-72-168H72L92-104${[0, 1, 2, 3, 4, 5].map(() => 'q-15.3 22-30.7 0').join('')}Z`, '#fffaf0', { w: 10, tex: [0, 1, 2].map((k) => `<path d="M${-72 + k * 48}-168h24L${-61.4 + k * 61.4}-80h-30.7Z" fill="${lin(lite(c, 0.25), c, null, 'v')}"/>`).join('') }));
  return mound(x, y + 22, 244, 54) + stall(x - 112, '#ff74b0', ['#f0463c', '#ff9a3d', '#f0463c', '#ffcf3a', '#8fd062']) + stall(x + 92, '#5fae5a', ['#ffcf3a', '#e2a767', '#ffcf3a', '#e2a767', '#ff9a3d']) + at(x + 196, y + 26, 0.9, shadow(4, 28, 30, 8) + vol(el(0, 0, 28), '#ffcf3a', { w: 7 }) + `<text y="8" text-anchor="middle" font-size="24" font-weight="900" fill="${INK}" ${FONT}>Kč</text>`);
}

// Místa v lese (souřadnice ve scéně 1600 × 1000). Každá kapitola má svoje tři místa na stejných pozicích.
const SLOT = { r: { x: 330, y: 610, lx: 330, ly: 716 }, w: { x: 860, y: 520, lx: 830, ly: 568 }, m: { x: 1290, y: 620, lx: 1290, ly: 730 } };
export const PLACES = {
  reading: SLOT.r, writing: SLOT.w, math: SLOT.m,
  library: SLOT.r, mill: SLOT.w, bridge: SLOT.m,
  castle: SLOT.r, tower: SLOT.w, market: SLOT.m,
  house: { x: 800, y: 872, lx: 800, ly: 912 },
  meadow: { x: 1160, y: 878, lx: 1160, ly: 944 },
};
// Podzimní mapa je malovaný obrázek (img/les/mapa-podzim.webp) a domky na ní stojí jinde.
// x, y = střed místa u země, lx, ly = cedule, w, h = kam se dá ťuknout, me = kde stojí hráčka, who = [kdo, x, y, velikost].
const AUTUMN = {
  reading: { x: 262, y: 662, lx: 250, ly: 712, w: 400, h: 370, me: [462, 905], who: ['posypka', 440, 684, 114] },
  writing: { x: 640, y: 402, lx: 560, ly: 448, w: 470, h: 300, me: [770, 520] },
  math: { x: 1254, y: 590, lx: 1226, ly: 624, w: 520, h: 380, me: [1036, 672], who: ['kumula', 976, 566, 126] },
  house: { x: 640, y: 905, lx: 640, ly: 938, w: 390, h: 330, me: [400, 900] },
  meadow: { x: 1376, y: 925, lx: 1236, ly: 944, w: 420, h: 270, me: [1100, 960] },
};
export const placesOf = (season) => (season === 'autumn' ? AUTUMN : PLACES);
// art = nehybná kresba, live = co se na místě hýbe, who = kdo tam stojí [kdo, posun, posun, velikost]
const DRAW = {
  library: { art: libraryArt, who: ['posypka', 164, 50, 144] },
  mill: { art: millArt, live: (x, y) => wheel(x + 42, y - 44) },
  bridge: { art: tenBridgeArt, who: ['kumula', -6, 74, 150] },
  castle: { art: castleArt, who: ['posypka', 214, 54, 134] },
  tower: { art: towerArt },
  market: { art: marketArt, who: ['kumula', -10, 74, 150] },
};

// Barvy ročních období.
const SEASON = {
  autumn: { sky: ['#7cc6f7', '#c9ebff', '#fff0cf'], mount: ['#b9cdf0', '#d9e6f2'], far: ['#a9cfc6', '#86bfa4'], hill: ['#cdeb9a', '#8ecb6c', '#93d163', '#74c053'], light: '#f4ffb8', tuft: ['#5fae4a', '#3f9745', '#2f8a3f'], pine: ['#3a9b66', '#2f8a5c'], trees: ['#f7a53b', '#ec6a45', '#f2bd3a'], fruit: '#e8362f', water: ['#a5e4ff', '#4db4f0', '#2f86dc'], bank: '#e0c78e', path: ['#b98d55', '#f1d9a6', '#d6b179'], flowers: ['#ff8fc4', '#ffd84d', '#c7a6ff'], leaf: '#f2913d', fall: ['podzim', 'zvadlylist'] },
  winter: { sky: ['#7fb0ee', '#cfe3fb', '#ffeef0'], mount: ['#a9bfe8', '#dbe6f7'], far: ['#a9c4d8', '#84abc0'], hill: ['#ffffff', '#d3e2f6', '#e9f2ff', '#dce9fb'], light: '#ffffff', tuft: [], pine: ['#2f8a72', '#287a68'], trees: [], fruit: '', water: ['#e2f5ff', '#b4dcf6', '#8fc3ec'], bank: '#ffffff', path: ['#a9bedd', '#f8fbff', '#cddbef'], flowers: [], leaf: '', fall: ['zima', 'zima'] },
  spring: { sky: ['#74c8fb', '#cdeffe', '#f6ffe0'], mount: ['#b4d0f0', '#dcecf2'], far: ['#a8d9c0', '#83c79e'], hill: ['#d2f39c', '#8fd673', '#98dc6c', '#72cb58'], light: '#fbffc4', tuft: ['#58b850', '#3aa348', '#2f9442'], pine: ['#3aa36c', '#2f9462'], trees: ['#ffb2d6', '#ffd9ea', '#ff9cc8'], fruit: '', water: ['#a5e8ff', '#4dbcf4', '#2f90e0'], bank: '#e8d49c', path: ['#b99560', '#f6e2b4', '#d9ba84'], flowers: ['#ff8fc4', '#ffd84d', '#c7a6ff', '#ffffff'], leaf: '#7cc858', fall: ['jaro', 'motyl'] },
};

const RIVER = 'M1046 474Q960 494 912 540Q862 590 826 650Q770 730 700 830Q640 920 600 1040H790Q806 920 862 810Q912 710 940 640Q966 580 1010 538Q1050 502 1092 480Q1070 470 1046 474Z';
const cache = {};
// Celá krajina jednoho ročního období jako obrázek.
function landscape(season, ids) {
  const key = `${season}:${ids}`; if (cache[key]) return cache[key];
  if (season === 'autumn') return 'img/les/mapa-podzim.webp';
  const S = SEASON[season], winter = season === 'winter', P = PLACES;
  const big = (x, y, s, k) => at(x, y, s, winter ? pine(S.pine[k % 2], 1) : tree(S.trees[k % 3], k + 2, k % 3 === 0 ? S.fruit : ''));
  const grassy = (n, x0, x1, y0, y1, seed, k) => (winter ? '' : tufts(n, x0, x1, y0, y1, seed, S.tuft[k]));
  const svg = draw('0 0 1600 1000', () =>
    `<rect width="1600" height="1000" fill="${lin(...S.sky, 'v')}"/>` + glow(1405, 130, 330, '#fff0a8', 0.9) + sun(1405, 130) + (winter ? vol('M1346 92Q1405 22 1464 92Q1405 76 1346 92Z', '#f0463c', { w: 7 }) + vol('M1338 98Q1405 70 1472 98Q1476 112 1464 114Q1405 88 1346 114Q1334 112 1338 98Z', '#fdf8ff', { w: 4, sw: 4 }) + vol(el(1405, 48, 13), '#fdf8ff', { w: 4, sw: 4 }) : '') +
    cloud(180, 170, 1.1, 0) + cloud(660, 150, 0.85, 0) + cloud(1080, 190, 0.7, 0) +
    `<path d="M-60 420L160 230Q200 205 240 240L420 380L620 214Q650 190 690 224L900 390L1130 236Q1170 214 1204 246L1460 400L1700 280V520H-60Z" fill="${lin(...S.mount, null, 'v')}"/><path d="M160 230Q200 205 240 240L276 268Q230 262 210 288Q180 258 124 262ZM620 214Q650 190 690 224L728 254Q680 250 664 274Q630 244 582 246Z" fill="#fff" opacity=".85"/>` +
    farTrees(400, 34, S.far[0], 0.85, 5) + mistRow(340, 0.8) + farTrees(430, 27, S.far[1], 1, 9) + `<path d="${hillPath(410, 60, 5)}" fill="${lin(S.hill[0], S.hill[1], null, 'v')}"/>` + mistRow(385, 0.55) +
    [[70, 470, 0.85], [470, 455, 0.8], [600, 440, 0.62], [1190, 440, 0.7], [1530, 470, 0.9]].map(([x, y, s], i) => at(x, y, s, pine(S.pine[i % 2], winter ? 1 : 0))).join('') + [[190, 480, 0.72], [360, 478, 0.6], [1420, 480, 0.75]].map(([x, y, s], i) => big(x, y, s, i + 1)).join('') +
    vol(hillPath(500, 70, 12), S.hill[2], { w: 14, sw: 4, sh: 0, hi: 0.8 }) + `<ellipse cx="420" cy="620" rx="520" ry="90" fill="${rad(S.light, 0.55, 0.5)}"/>` + grassy(26, 0, 760, 530, 620, 4, 0) + grassy(20, 960, 1600, 530, 620, 6, 0) +
    vol(hillPath(690, 60, 31), S.hill[3], { w: 16, sw: 4, sh: 0, hi: 0.7 }) + `<ellipse cx="1180" cy="800" rx="560" ry="120" fill="${rad(S.light, 0.5, 0.5)}"/>` + grassy(60, 0, 1600, 730, 980, 14, 1) +
    `<path d="${RIVER}" fill="none" stroke="${S.bank}" stroke-width="26" stroke-linejoin="round"/><path d="${RIVER}" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/><path d="${RIVER}" fill="${lin(...S.water, 'v')}"/>` + line('M958 560q-34 36-50 76M842 660q-20 60-56 116M730 860q-26 50-44 110M880 610q-6 40-26 80M800 830q-26 60-40 130', '#fff', 6, 0.7) + line('M790 770q24 0 40-30M690 930q30 6 50-20', S.water[2], 5, 0.5) +
    [['M330 700Q470 700 530 770Q590 850 660 850', 46], ['M940 850Q1080 830 1130 770Q1170 720 1250 690', 44], ['M340 730Q250 850 60 980', 58]].map(([d, w]) => line(d, S.path[0], w + 9, 0.8) + line(d, S.path[1], w) + `<path d="${d}" fill="none" stroke="${S.path[2]}" stroke-width="7" stroke-dasharray="1 34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fffaf0" stroke-width="5" stroke-dasharray="1 51" stroke-linecap="round" transform="translate(9 -9)"/>`).join('') +
    ids.map((id) => DRAW[id].art(P[id].x, P[id].y)).join('') +
    big(1500, 900, 0.95, 4) + big(132, 900, 0.95, 3) + (winter ? cabinArt : vanArt)(P.house.x, P.house.y) + meadowArt(P.meadow.x, P.meadow.y, winter ? '#eaf3ff' : '#b9e582') +
    S.flowers.slice(0, 3).map((c, i) => [[250, 890], [330, 850], [410, 920], [980, 910], [1390, 930], [1390, 830], [500, 960]].filter((_, k) => k % 3 === i).map(([x, y]) => flower(x, y, c, 1.1)).join('')).join('') +
    (winter ? at(1420, 946, 1, shadow(6, 6, 62, 14) + vol(el(0, -36, 48, 44), '#f6faff', { w: 11 }) + vol(el(0, -108, 34), '#f6faff', { w: 9 }) + line('M-46-60q-26-10-36-30M46-60q26-10 36-30', '#7a4e2e', 6) + `<circle cx="-11" cy="-114" r="4.5" fill="${INK}"/><circle cx="11" cy="-114" r="4.5" fill="${INK}"/><circle cy="-46" r="4.5" fill="${INK}"/><circle cy="-26" r="4.5" fill="${INK}"/>` + vol('M0-108l30 7l-30 5Z', '#ff9a3d', { w: 2, sw: 3 }) + line('M-14-94q14 10 28 0', INK, 3.5) + vol('M-32-78Q0-62 32-78L30-66Q0-52-30-66Z', '#f0463c', { w: 3, sw: 4 }))
      : at(232, 968, 0.8, mushroom(season === 'spring' ? '#ff8bbd' : '#f0463c')) + at(1440, 968, 0.7, mushroom('#ffb52e'))) + grassy(26, 0, 1600, 985, 1010, 40, 2) +
    (S.leaf ? at(-20, 40, 1.2, branch(S.leaf)) : ''), 'width="1600" height="1000"');
  return (cache[key] = still(svg));
}

function sign(x, y, t, s) { const w = Math.max(t.length * 17, s.length * 12) + 56; return vol(box(x - w / 2, y - 32, w, s ? 72 : 52, 22), '#f3cf94', { w: 7, tex: line(`M${x - w / 2} ${y - 14}q${w / 2} 10 ${w} 0M${x - w / 2} ${y + 14}q${w / 2} -8 ${w} 2M${x - w / 2} ${y + 30}h${w}`, '#c08a4c', 2.6, 0.45) }) + `<text x="${x}" y="${y + 2}" text-anchor="middle" font-size="28" font-weight="800" fill="#3a2214">${t}</text>` + (s ? `<text x="${x}" y="${y + 28}" text-anchor="middle" font-size="19" font-weight="700" fill="#6b4422">${s}</text>` : ''); }
// Mlha nad budoucí částí lesa
const fog = (x, y, title) => `<g class="fog">${[[-170, -20, 170], [150, -40, 180], [0, -120, 190], [-60, 10, 180], [80, 20, 170], [0, -50, 210]].map(([dx, dy, r]) => glow(x + dx, y + dy - 40, r, '#f4f6ff', 0.9)).join('')}
  ${vol(el(x, y - 112, 42), '#fff6e0', { w: 7 })}${iconAt('zamek', x, y - 112, 56)}
  <text x="${x}" y="${y - 32}" text-anchor="middle" font-size="22" font-weight="800" fill="#4a4358">Otevře se po strážci</text>
  <text x="${x}" y="${y}" text-anchor="middle" font-size="26" font-weight="900" fill="#2a2233">${title}</text></g>`;
const hit = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#fff" fill-opacity="0"/>`;

// Praporek z plánu dne (js/plan-strip.js) u cedule: číslo v pořadí, hotové má fajfku, to na řadě svítí.
// Praporek na řadě je největší, poskakuje a rozbíhají se od něj kruhy; ostatní se jen vlní, aby oči táhl jediný.
const planFlag = (x, y, { n, did, now }) => at(x - (now ? 140 : 128), y - (now ? 42 : 30), now ? 1.5 : did ? 1.05 : 1.2,
  (now ? `<g class="flag-glow">${glow(30, -50, 84, '#ffe25a', 0.65)}</g>` + ['', ' late'].map((c) => `<ellipse class="flag-ring${c}" cx="0" cy="14" rx="62" ry="22" fill="none" stroke="#fff6b8" stroke-width="7"/>`).join('') : '') +
  `<g class="flag-pole${now ? ' now' : ''}">` + line('M0 14V-88', INK, 11) + line('M0 12V-86', '#c98f62', 5) +
  `<g class="flag-cloth">${vol('M2-88Q30-100 58-86Q68-82 80-86L70-60L80-34Q66-30 56-34Q30-46 2-36Z', did ? '#6bb56e' : now ? '#ffcf3a' : '#ff8bbd', { w: 6, sw: 4.5 })}` + (did ? line('M24-62l10 12l20-24', '#fff', 8) : `<text x="36" y="-46" text-anchor="middle" font-size="40" font-weight="900" fill="${INK}" ${FONT}>${n}</text>`) + '</g></g>');

// places: [{ id, title, sub, locked, lockText }]
export function forestHtml({ season = 'autumn', places, pets, friends, napping = {}, flags = {} }) {
  const P = placesOf(season), S = SEASON[season], autumn = season === 'autumn', H = P.house, M = P.meadow;
  const mine = pets.slice(-4);
  const flag = (id) => (flags[id] ? planFlag(P[id].lx, P[id].ly, flags[id]) : '');
  const live = draw('0 0 1600 1000', () =>
    `<g class="place" data-go="house">${hit(H.x, H.y + 20, H.w || 310, H.h || 290)}${season === 'spring' ? '' : autumn ? smoke(H.x, H.y - 56) : smoke(H.x, H.y)}${sign(H.lx, H.ly, { winter: 'Srub', spring: 'Karavan' }[season] || 'Domeček', '')}${flag('house')}${napping.house ? iconAt('spi', H.x + 110, H.y - 150, 84) : ''}</g>` +
    `<g class="place" data-go="meadow">${hit(M.x, M.y + 40, M.w || 330, M.h || 150)}${mine.length ? mine.map((e, k) => `<image href="${picUrl('pet', e)}" x="${M.x - 142 + k * 66}" y="${M.y - (autumn ? 196 : 104) + (k % 2) * (autumn ? 44 : -12)}" width="86" height="86" preserveAspectRatio="xMidYMax" class="critter" style="animation-delay:${k * 0.5}s"/>`).join('') : iconAt('tlapka', M.x, M.y - (autumn ? 110 : 72), 58)}${sign(M.lx, M.ly, 'Palouček', '')}${flag('meadow')}${napping.meadow ? iconAt('spi', M.x + 128, M.y - 126, 84) : ''}</g>` +
    places.map((pl) => { const { x, y, lx, ly } = P[pl.id]; return `<g class="place" ${pl.locked ? `data-locked="${pl.id}"` : `data-go="${pl.id}"`}>${hit(x, y + 60, P[pl.id].w || 400, P[pl.id].h || 300)}${DRAW[pl.id]?.live?.(x, y) || ''}${pl.locked ? fog(x, y, pl.lockText) : ''}${sign(lx, ly, pl.title, pl.sub)}${flag(pl.id)}</g>`; }).join('') +
    friends.map(([e, x, y]) => shadow(x, y + 8, 40, 10) + `<image href="${picUrl('boss', e)}" x="${x - 54}" y="${y - 98}" width="108" height="108" class="critter"/>`).join('') +
    Array.from({ length: 14 }, (_, i) => iconAt(S.fall[i % 2], (i * 211) % 1600, -44, 34 + (i % 3) * 9, `class="falling" style="animation-delay:${(i * 0.9) % 9}s;animation-duration:${9 + (i % 5)}s"`)).join('') +
    '', 'class="forest-live" preserveAspectRatio="xMidYMid slice"');
  return `<div class="forest ${season}"><img class="forest-bg" alt="" draggable="false" src="${landscape(season, places.map((p) => p.id))}">${live}<div class="forest-folk"></div></div>`;
}
// Kdo stojí na mapě: [kdo, x, y nohou, velikost]. Kreslí se nad mapou jako pohyblivé postavičky (js/screens.js).
export function forestFolk(season, places, lastArea) {
  const P = placesOf(season); const here = P[lastArea] || P.house;
  const guides = places.filter((p) => !p.locked).map(({ id }) => P[id].who || (DRAW[id]?.who && [DRAW[id].who[0], P[id].x + DRAW[id].who[1], P[id].y + DRAW[id].who[2], DRAW[id].who[3]])).filter(Boolean);
  return [...guides, ['holka', ...(here.me || (here === P.house ? [here.x - 208, here.y + 12] : [here.x - 230, here.y + 78])), season === 'autumn' ? 158 : 164]];
}

// ---------------- Pozadí cvičení: každé místo na mapě má vlastní krajinu ----------------
// Uprostřed je klid pro úkol, místo se pozná podle krajů. W × H = na šířku i na výšku, g = kde začíná zem.
const bookPile = (x, y, s) => at(x, y, s, shadow(6, 4, 92, 16, 0.45) + [['#5fae5a', 84, 0], ['#ff7eb6', 74, 6], ['#4a78e8', 80, -5], ['#ffcf3a', 62, 4], ['#b18cf0', 68, -3]].map(([c, w, dx], k) => vol(box(dx - w, -28 - k * 29, w * 2, 28, 7), c, { w: 6, sw: 4.5 }) + line(`M${dx - w + 16} ${-22 - k * 29}v17M${dx - w + 26} ${-22 - k * 29}v17`, '#fff6d8', 4, 0.8) + vol(box(dx + w - 46, -24 - k * 29, 46, 20, 4), '#fffaf0', { w: 3, sw: 3.5, tex: line(`M${dx + w - 40} ${-17 - k * 29}h40M${dx + w - 40} ${-10 - k * 29}h40`, '#cdbfa8', 2.2) })).join('') + book(0, -172, 1.15));
const flour = (x, y, s, t) => at(x, y, s, shadow(4, 0, 36, 10) + vol('M-25 0Q-32-36-14-48Q-22-58-12-60H12Q22-58 14-48Q32-36 25 0Q0 8-25 0Z', '#f3e0b8', { w: 7, sw: 4.5 }) + line('M-13-48q13 6 26 0', '#a87840', 4) + `<text y="-12" text-anchor="middle" font-size="26" font-weight="900" fill="#8a5732" ${FONT}>${t}</text>`);
const letter = (x, y, s, rot) => at(x, y, s, vol(box(-34, -23, 68, 46, 6), '#fffaf0', { w: 6, sw: 4.5 }) + line('M-32-20L0 6L32-20', INK, 4) + `<path d="M0 14c-9-6-9-14-3-14q3 0 3 3q0-3 3-3c6 0 6 8-3 14Z" fill="#ff5f8a"/>`, rot);
const flags = (x0, x1, y0, y1, dip) => { const n = Math.round((x1 - x0) / 74), Y = (t) => y0 + (y1 - y0) * t + dip * 4 * t * (1 - t); return line(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + dip * 2} ${x1} ${y1}`, INK, 5) + Array.from({ length: n }, (_, k) => { const t = (k + 0.5) / n, x = f(x0 + (x1 - x0) * t), y = f(Y(t)); return vol(`M${x - 21} ${y}H${x + 21}L${x} ${y + 44}Z`, ['#ff74b0', '#ffcf3a', '#6cc25a', '#7ab8f5', '#b18cf0'][k % 5], { w: 5, sw: 4 }); }).join(''); };
const bunting = (W) => flags(-10, W / 2 - 40, 60, -46, 26) + flags(W / 2 + 40, W + 10, -46, 60, 26); // uprostřed nahoře zůstává místo pro postup
const balloon = (x, y, c) => line(`M${x} ${y + 36}q-10 40 4 84`, INK, 3) + vol(el(x, y, 28, 35), c, { w: 8, sw: 4 });

// img = malovaný obrázek (na výšku -vyska), jinak se kreslí: back = za zemí (kopce, stavby), front = na zemi a po krajích. Stavby stojí na zadním kopci u y = g - 20.
export const VIEW = {
  reading: { img: 'img/les/reading' },
  writing: { img: 'img/les/writing' },
  math: { img: 'img/les/math' },
  library: { season: 'winter', sky: ['#6a74c8', '#b9b4ec', '#ffe2ec'], back: (W, g, k) => at(W - 200 * k, g - 26, 1.15 * k, libraryArt(0, 0)) + at(110 * k, g - 56, 0.95 * k, pine('#2f8a72', 1)),
    front: (W, H, g) => bookPile(84, g + 62, 0.95) + bookPile(W - 52, g + 104, 0.72) },
  mill: { season: 'winter', back: (W, g, k) => at(W - 240 * k, g - 14, 1.2 * k, millArt(0, 0) + wheel(42, -44)) + at(90 * k, g - 50, 1 * k, pine('#2f8a72', 1)) + at(210 * k, g - 60, 0.7 * k, pine('#287a68', 1)),
    front: (W, H, g) => flour(56, g + 62, 1.5, 'c') + flour(136, g + 74, 1.15, 's') + flour(W - 60, g + 92, 1.45, 'k') + at(W - 150, g + 78, 0.8, feather(0, 40)) },
  bridge: { season: 'winter', sky: ['#7cc0ee', '#d6f0fb', '#fff3df'], back: (W, g, k) => `<g transform="translate(${W / 2} ${g - 12}) scale(${W / 500} ${W / 720})">${tenBridgeArt(0, 0).replace(/<text[^>]*>\d+<\/text>/g, '')}</g>`, // prkna bez čísel, ať se nepletou do příkladů
    front: (W, H, g) => at(58, g + 62, 1.1, pine('#2f8a72', 1)) + at(W - 54, g + 70, 1.2, pine('#287a68', 1)) },
  castle: { season: 'spring', sky: ['#ffb7d8', '#ffdcec', '#fff3e2'], back: (W, g, k) => at(W - 225 * k, g - 22, 1.02 * k, castleArt(0, 0)) + at(130 * k, g - 54, 1 * k, tree('#ffb2d6', 4)) + at(270 * k, g - 62, 0.62 * k, tree('#ffd9ea', 6)),
    front: (W, H, g) => vol(scallop(20, g + 40, 108, 54, 11, 3), '#5fb85c', { w: 12 }) + vol(scallop(W - 10, g + 46, 100, 56, 11, 5), '#5fb85c', { w: 12 }) + [[14, 20], [62, 8], [92, 44], [30, 62]].map(([x, y], i) => flower(x, g + y, ['#ff8fc4', '#fff', '#ffd84d', '#ff8fc4'][i], 1.1) + flower(W - x, g + y + 6, ['#fff', '#ff8fc4', '#ff8fc4', '#ffd84d'][i], 1.1)).join('') },
  tower: { season: 'spring', sky: ['#58b4f7', '#a9dfff', '#eafaff'], low: true, back: (W, g, k) => cloud(W * 0.22, 200, 1.5, 0) + cloud(W * 0.56, 330, 1.1, 0) + at(W - 200 * k, g - 6, 1.3 * k, towerArt(0, 0)) + letter(170 * k, g - 330 * k, 0.95 * k, -14) + letter(300 * k, g - 250 * k, 0.6 * k, 12) + letter(92 * k, g - 190 * k, 0.7 * k, 8) + line(`M${60 * k} ${g - 290 * k}q30-24 60 0M${196 * k} ${g - 222 * k}q26-20 52 0`, '#fff', 6, 0.9),
    front: (W, H, g) => at(66, g + 40, 1.15, post(0, 0, 'A–Ž')) + flower(150, g + 60, '#ffd84d', 1.1) + flower(W - 60, g + 70, '#ff8fc4', 1.2) + flower(W - 116, g + 96, '#c7a6ff', 1) },
  market: { season: 'spring', sky: ['#ffd98a', '#fff0c4', '#fffbe8'], back: (W, g, k) => at(W - 132 * k, g + 10, 1.12 * k, marketStall(0, '#5fae5a', ['#ffcf3a', '#e2a767', '#ffcf3a', '#e2a767', '#ff9a3d'])) + at(130 * k, g + 10, 1.12 * k, marketStall(0, '#ff74b0', ['#f0463c', '#ff9a3d', '#f0463c', '#ffcf3a', '#8fd062'])),
    front: (W, H, g) => bunting(W) + balloon(W - 40, g - 230, '#ff74b0') + balloon(34, g - 215, '#7ab8f5') + at(60, g + 78, 1.15, crate(['#f0463c', '#ff9a3d', '#8fd062'])) + at(W - 62, g + 84, 1.15, crate(['#ffcf3a', '#ffcf3a', '#e2a767'])) },
};
const marketStall = (x, c, goods) => at(x, 0, 1, shadow(8, 6, 92, 16, 0.45) + vol(box(-72, -146, 13, 150, 4), '#9a6440', { w: 4, sw: 4 }) + vol(box(59, -146, 13, 150, 4), '#9a6440', { w: 4, sw: 4 }) + goods.map((q, k) => vol(el(-46 + k * 23, -64 - (k % 2) * 9, 12), q, { w: 4, sw: 3.5 })).join('') + vol(box(-82, -56, 164, 58, 8), '#d2935a', { w: 8, tex: line('M-82-36h164M-82-16h164', '#8a5530', 3, 0.5) }) +
  vol(`M-72-168H72L92-104${[0, 1, 2, 3, 4, 5].map(() => 'q-15.3 22-30.7 0').join('')}Z`, '#fffaf0', { w: 10, tex: [0, 1, 2].map((k) => `<path d="M${-72 + k * 48}-168h24L${-61.4 + k * 61.4}-80h-30.7Z" fill="${c}"/>`).join('') }));
const crate = (goods) => shadow(4, 4, 54, 11, 0.45) + goods.map((c, k) => vol(el(-24 + k * 24, -44 - (k % 2) * 8, 17), c, { w: 5, sw: 4 })).join('') + vol(box(-48, -40, 96, 42, 6), '#d2935a', { w: 6, sw: 4.5, tex: line('M-48-20h96', '#8a5530', 4, 0.6) });

export function backdrop(area, tall = false) {
  const key = `bg:${area}:${tall}`; if (cache[key]) return cache[key];
  if (VIEW[area].img) return `${VIEW[area].img}${tall ? '-vyska' : ''}.webp`;
  const V = VIEW[area], S = SEASON[V.season], winter = V.season === 'winter', [W, H, g] = tall ? [820, 1180, 560] : [1180, 820, 580];
  const sky = V.sky || S.sky, hill = V.hill || S.hill, k = tall ? 0.86 : 1, y = V.low ? g - 60 : g - 140;
  return (cache[key] = still(draw(`0 0 ${W} ${H}`, () => `<rect width="${W}" height="${H}" fill="${lin(...sky, 'v')}"/>` + glow(W / 2, 200, 520, '#fffbd0', 0.8) +
    (V.low ? '' : farTrees(g - 170, 22, S.far[0], 1.5, 3) + `<ellipse cx="${W / 2}" cy="${g - 230}" rx="900" ry="120" fill="${rad('#fffbe0', 0.8, 0.6)}"/>` + farTrees(g - 118, 15, S.far[1], 1.6, 8)) +
    (V.round ? vol(`M-40 ${H}V${g - 60}C${W * 0.2} ${g - 70} ${W * 0.28} ${g - 262} ${W / 2} ${g - 262}S${W * 0.8} ${g - 70} ${W + 40} ${g - 60}V${H}Z`, hill[0], { w: 20, sw: 4, sh: 0.12 }) + tufts(18, W * 0.36, W * 0.64, g - 190, g - 40, 7, S.tuft[0])
      : `<path d="${hillPath(y, 40, 9, H, W)}" fill="${lin(hill[0], hill[1], null, 'v')}"/>`) +
    V.back(W, g, k) + vol(hillPath(g + 10, 18, 17, H, W), hill[2], { w: 14, sw: 4, sh: 0, hi: 0.8 }) + `<ellipse cx="${W / 2}" cy="${g + 80}" rx="${W * 0.44}" ry="110" fill="${rad(S.light, 0.6, 0.5)}"/>` +
    (winter ? '' : tufts(tall ? 60 : 40, 0, W, g + 34, H - 10, 5, S.tuft[1])) + V.front(W, H, g), `width="${W}" height="${H}"`)));
}

// ---------------- Palouček: pět míst vedle sebe, posouvá se prstem ----------------
// Šířky míst ve scéně vysoké 640, obrázky img/les/paloucek-*.webp (tools/krajiny.py). Zvířátko bydlí tam, kam patří, a má kolem sebe volno (spots: x v místě, y nohou).
export const MEADOW = [
  { id: 'stran', icon: '☀️', name: 'Slunečná stráň', w: 1200, spots: { leo: [230, 560], gabinka: [470, 470], zuzka: [700, 575], paja: [950, 480] } },
  { id: 'louka', icon: '🌼', name: 'Louka', w: 1500, spots: { pepik: [170, 570], olinka: [430, 480], cipik: [630, 575], emil: [900, 440], kuba: [1110, 565], bara: [1330, 430] } },
  { id: 'rybnik', icon: '💧', name: 'Rybník', w: 1150, spots: { aja: [330, 408], risa: [610, 425], zofka: [975, 575] } },
  { id: 'lesik', icon: '🌲', name: 'Lesík', w: 1400, spots: { fanynka: [140, 560], sofie: [330, 384], verka: [620, 565], dobik: [900, 470], jenik: [1180, 560] } },
  { id: 'zima', icon: '❄️', name: 'Zimní koutek', w: 950, spots: { tonda: [370, 505], misa: [650, 575] } },
];
export const MEADOW_OVER = 130; // o kolik obrázek každého dalšího místa přesahuje doleva a prolíná se s předchozím
MEADOW.reduce((x, p) => { p.x = x; return x + p.w; }, 0);
export const MEADOW_W = MEADOW.reduce((n, p) => n + p.w, 0);

// ---------------- Pokoj v domečku ----------------
export const WALLS = {
  ruzova: { name: 'Růžová s puntíky', base: '#ffe1ee', dot: '#ffb3d1', shape: 'dot' },
  modra: { name: 'Modrá s hvězdičkami', base: '#dfeaff', dot: '#9fbcf5', shape: 'star' },
  zelena: { name: 'Zelená s lístky', base: '#e4f7dc', dot: '#9fd68f', shape: 'leaf' },
  zluta: { name: 'Žlutá s proužky', base: '#fff4cc', dot: '#ffe08a', shape: 'stripe' },
};

// Pokoj má souřadnice 1000 × 640. Podlaha je od y = 500.
// Plochy nábytku, na které se dají pokládat věci: [x od, x do, y horní hrany].
export const SURFACES = [
  [50, 200, 212], [104, 200, 307], [104, 200, 382], [104, 200, 452], // knihovna: vršek a 3 police
  [396, 606, 402],                                                   // komoda pod oknem
  [684, 830, 292],                                                   // police na zdi
  [872, 990, 200],                                                   // skříň nahoře
];
// Kde byly tytéž plochy v dřívějším kresleném pokoji: podle nich se převezme, co kam dítě postavilo.
const OLD_SURFACES = [[50, 220, 150], [50, 220, 240], [50, 220, 330], [50, 220, 420], [390, 610, 360], [665, 835, 380], [680, 820, 228], [872, 978, 130]];
export function fromOldRoom([x, y], kind) {
  if (kind === 'wall') return [x, y];
  const k = OLD_SURFACES.findIndex(([a, b, t]) => Math.abs(y - t) < 2 && x > a - 2 && x < b + 2);
  if (k < 0) return [x, Math.max(y, 530)];
  const [a, b] = OLD_SURFACES[k]; const [c, d, t] = SURFACES[k < 5 ? k : k - 1]; // stůl (k = 5) už v pokoji není, věci z něj jdou na komodu
  return [Math.round(c + ((x - a) / (b - a)) * (d - c)), t];
}
export const FLOOR = [470, 630];


export function roomSvg(wallId = 'ruzova') {
  const w = WALLS[wallId] || WALLS.ruzova;
  const shape = {
    dot: `<circle cx="20" cy="20" r="7" fill="${w.dot}"/><circle cx="18" cy="18" r="2.4" fill="#fff" opacity=".6"/>`,
    star: `<path d="M20 8 l4 9 l10 1 l-8 7 l3 10 l-9 -5 l-9 5 l3 -10 l-8 -7 l10 -1z" fill="${w.dot}"/>`,
    leaf: `<path d="M12 28 Q12 10 30 10 Q30 28 12 28Z" fill="${w.dot}"/><path d="M14 26L27 13" stroke="#fff" stroke-width="1.6" opacity=".7"/>`,
    stripe: `<rect x="0" y="0" width="14" height="40" fill="${w.dot}"/>`,
  }[w.shape];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 640" class="room-bg" preserveAspectRatio="none"><defs><pattern id="wp" width="40" height="40" patternUnits="userSpaceOnUse">${shape}</pattern><mask id="wm" style="mask-type:alpha"><image href="img/les/pokoj-domecek-steny.webp" width="1000" height="640" preserveAspectRatio="none"/></mask></defs>
  <image href="img/les/pokoj-domecek.webp" width="1000" height="640" preserveAspectRatio="none"/><g mask="url(#wm)" style="mix-blend-mode:multiply"><rect width="1000" height="640" fill="${w.base}"/><rect width="1000" height="640" fill="url(#wp)" opacity=".75"/></g></svg>`;
}

// ---------------- Srub (Zimní les) ----------------
export const CABIN_SURFACES = [
  [205, 415, 372],  // skříňka pod oknem
  [755, 940, 190],  // police na zdi nad palandou
];
export function cabinSvg() {
  const wood = '#d2935a', deep = '#a8693a';
  const plank = (x, y, wd, h, c = wood, r = 5) => vol(box(x, y, wd, h, r), c, { w: Math.min(8, h * 0.3), sw: 4, tex: line(`M${x + 8} ${y + h * 0.4}q${wd / 2} ${h * 0.12} ${wd - 16} 0`, '#7a4626', 2.6, 0.35) });
  return draw('0 0 1000 640', () => Array.from({ length: 9 }, (_, k) => vol(box(-20, k * 49 - 4, 1040, 49, 20), k % 2 ? '#c4884f' : '#b97b45', { w: 9, sw: 4, tex: line(`M${60 + k * 70} ${k * 49 + 18}q90 8 190 0M${560 - k * 30} ${k * 49 + 28}q80 7 170 0`, '#7a4626', 3, 0.45) + `<ellipse cx="${(k * 317 + 120) % 960}" cy="${k * 49 + 20}" rx="13" ry="7" fill="none" stroke="#7a4626" stroke-width="3" opacity=".5"/>` })).join('') +
    `<rect width="1000" height="444" fill="${rad('#ffe2a0', 0.4, 0.5)}"/><rect y="440" width="1000" height="204" fill="${lin('#8a5a38', '#b57d4c', null, 'v')}"/>` + line([0, 1, 2, 3].map((k) => { const y = 450 + k * k * 11 + k * 28; return `M0 ${y}H1000` + Array.from({ length: 7 }, (_, i) => `M${i * 170 + (k % 2) * 85} ${y}l${(i - 3) * 5} ${28 + k * 14}`).join(''); }).join(''), '#5e3a20', 3, 0.6) + plank(-10, 430, 1020, 16, '#8a5732') +
    shadow(566, 594, 260, 44, 0.3) + vol(scallop(560, 580, 230, 42, 24, 4), '#fbf6ee', { w: 11 }) +
    // velké okno do zimy: venku stojí sněhulák a sáňky
    at(195, 96, 1, `<path d="${box(0, 0, 230, 190, 8)}" fill="${lin('#5f78c8', '#dfeaff', null, 'v')}"/><circle cx="186" cy="42" r="19" fill="#fff8d8"/>` + `<path d="M3 140Q70 104 134 134T227 122V180Q227 187 220 187H10Q3 187 3 180Z" fill="#fff"/>` + at(36, 134, 0.42, pine('#2f8a72', 1)) + at(200, 136, 0.34, pine('#287a68', 1)) +
      at(86, 168, 0.44, vol(el(0, -34, 44, 38), '#f6faff', { w: 9 }) + vol(el(0, -98, 30), '#f6faff', { w: 8 }) + `<circle cx="-10" cy="-104" r="4.5" fill="${INK}"/><circle cx="10" cy="-104" r="4.5" fill="${INK}"/>` + vol('M0-98l26 6l-26 5Z', '#ff9a3d', { w: 2, sw: 3 }) + vol('M-28-72Q0-58 28-72L26-60Q0-46-26-60Z', '#f0463c', { w: 3, sw: 4 })) +
      line('M134 172H178Q188 170 186 160M144 172V163M168 172V163', INK, 6) + line('M134 172H178Q188 170 186 160', '#f0463c', 2.6) + line('M136 161H176', INK, 8) + line('M136 161H176', '#e2a767', 4) + [[22, 30], [64, 56], [98, 24], [144, 66], [206, 84], [30, 92], [112, 92]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/>`).join('') + line('M115 2V188M2 95H228', INK, 14) + line('M115 2V188M2 95H228', '#c98a55', 8) + `<path d="${box(0, 0, 230, 190, 8)}" fill="none" stroke="${INK}" stroke-width="18"/><path d="${box(0, 0, 230, 190, 8)}" fill="none" stroke="#c98a55" stroke-width="10"/>` + vol('M-8 192Q30 172 70 184Q116 170 160 184Q204 172 238 192V200H-8Z', '#ffffff', { w: 4, sw: 4 })) +
    // skříňka a police
    shadow(310, 482, 124, 13, 0.45) + vol(box(208, 384, 204, 92, 8), deep, { w: 10 }) + plank(220, 396, 86, 70, wood, 6) + plank(314, 396, 86, 70, wood, 6) + plank(198, 372, 224, 16, wood, 6) + vol(el(296, 432, 6), '#ffcf3a', { w: 2, sw: 3 }) + vol(el(324, 432, 6), '#ffcf3a', { w: 2, sw: 3 }) +
    line('M776 204v24l22-24M920 204v24l-22-24', INK, 5) + plank(747, 190, 202, 14, wood, 4) +
    // trámy pod stropem
    plank(-10, -8, 1020, 38, '#7a4a2a', 4) + [120, 460, 700].map((x) => plank(x, -10, 34, 64, '#8a5732', 4)).join(''), 'class="room-bg" preserveAspectRatio="none"');
}
export const VAN_SURFACES = [
  [345, 655, 392],  // výklopný stolek pod oknem
  [765, 955, 252],  // police nad sítí
];
// Krajina za oknem karavanu: dva stejné díly vedle sebe, takže při jízdě navazují (css .land).
const wave = (y, a, n, base) => `M0 ${base}V${y}` + Array.from({ length: 80 }, (_, i) => `L${(i + 1) * 25} ${f(y - a * Math.sin(((i + 1) / 80) * 6.2832 * n))}`).join('') + `V${base}Z`;
const cottage = (x, y, s, roof) => at(x, y, s, vol(box(-34, -50, 68, 52, 4), '#fff0d8', { w: 7 }) + vol('M-46-46L0-92L46-46Z', roof, { w: 7 }) + `<path d="${box(-22, -36, 16, 16, 2)}" fill="#9fdcff" stroke="${INK}" stroke-width="4"/>` + vol(box(6, -28, 17, 30, 3), '#a86a3d', { w: 3, sw: 4 }));
const lamb = (x, y, s) => at(x, y, s, line('M-14-8V6M14-8V6', INK, 7) + vol(scallop(0, -22, 26, 18, 9, 2), '#ffffff', { w: 5, sw: 4 }) + vol(el(28, -30, 11, 13), '#5a4a5e', { w: 3, sw: 4 }));
let landUrl = '';
const land = () => (landUrl ||= still(draw('0 0 2000 300', () =>
  cloud(240, 60, 0.7, 0) + cloud(820, 44, 0.6, 0) + cloud(1330, 66, 0.75, 0) + cloud(1790, 48, 0.55, 0) +
  `<path d="M860 220L1010 96L1090 160L1180 84L1330 220Z" fill="#b4d0f0"/><path d="M1010 96l-34 28l24-4l14 12l16-14l18 6ZM1180 84l-32 29l24-4l12 12l18-14l20 8Z" fill="#fff"/>` +
  `<path d="${wave(188, 16, 3, 300)}" fill="${lin('#b9e6b0', '#8fcf94', null, 'v')}"/>` + `<path d="${wave(216, 13, 2, 300)}" fill="${lin('#d2f39c', '#83cc62', null, 'v')}" stroke="${INK}" stroke-width="3.5"/>` +
  // rozkvetlý sad s jehňátky
  [[110, 0.36, '#ffb2d6'], [230, 0.42, '#ffd9ea'], [380, 0.38, '#ffb2d6']].map(([x, s, c], i) => at(x, 236, s, tree(c, i + 3))).join('') + lamb(168, 264, 0.8) + lamb(304, 270, 0.95) +
  // jezero s plachetnicí
  vol(el(690, 250, 180, 27), '#6cc7ff', { w: 9, sw: 4 }) + line('M590 244h40M740 262h52M650 268h34', '#fff', 4, 0.8) + at(690, 246, 0.9, line('M0-10V-92', INK, 6) + vol('M6-90L48-24H6Z', '#fff6e6', { w: 4, sw: 4 }) + vol('M-6-78L-36-24H-6Z', '#f0564c', { w: 4, sw: 4 }) + vol('M-44-16H46Q36 8 22 8H-22Q-38 8-44-16Z', '#a86a3d', { w: 4 })) +
  // vesnička
  cottage(1040, 246, 0.84, '#f0564c') + cottage(1130, 258, 0.95, '#a07be8') + at(1220, 248, 0.9, vol(box(-20, -96, 40, 98, 3), '#fff6e6', { w: 6 }) + vol('M-28-92L0-150L28-92Z', '#4aa3d8', { w: 6 }) + `<circle cy="-66" r="11" fill="#fff" stroke="${INK}" stroke-width="4"/>` + line('M0-66V-73M0-66H5', INK, 3)) + cottage(1306, 256, 0.88, '#ff9a3d') +
  // balón nad květinami
  at(1560, 146, 0.8, line('M-26 30L-14 74M26 30L14 74', INK, 4) + vol('M0-76Q58-74 56-20Q50 26 18 46H-18Q-50 26-56-20Q-58-74 0-76Z', '#ff7eb6', { w: 10, tex: line('M0-78V48M-28-72Q-44-10-14 48M28-72Q44-10 14 48', '#ffe066', 9) }) + vol(box(-18, 70, 36, 24, 5), '#c98a55', { w: 4, sw: 4 })) +
  [[1450, 258], [1500, 274], [1560, 256], [1620, 272], [1690, 260]].map(([x, y], i) => flower(x, y, ['#ff7eb6', '#ffd84d', '#c7a6ff'][i % 3], 1)).join('') + at(1800, 236, 0.5, pine('#3aa36c', 0)) + at(1870, 242, 0.62, pine('#2f9462', 0)) + at(1940, 238, 0.46, pine('#3aa36c', 0)), 'width="2000" height="300"')));
export function vanSvg() {
  const wood = '#e2a767', mint = '#8fd9c8', hole = (x, y, w, h, r) => `M${x + r} ${y}Q${x} ${y} ${x} ${y + r}V${y + h - r}Q${x} ${y + h} ${x + r} ${y + h}H${x + w - r}Q${x + w} ${y + h} ${x + w} ${y + h - r}V${y + r}Q${x + w} ${y} ${x + w - r} ${y}Z`;
  const rim = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="20"/><path d="${d}" fill="none" stroke="#f4f8ff" stroke-width="11"/>`;
  const wide = hole(290, 96, 420, 190, 34), front = 'M-20 130Q-20 128 30 128H86Q104 128 110 150L134 300Q136 318 118 318H-20Z', shine = (d) => `<path d="${d}" fill="#fff" opacity=".28"/>`;
  return `<div class="outside"><div class="land"><img src="${land()}" alt=""><img src="${land()}" alt=""></div></div>` + draw('0 0 1000 640', () =>
    // stěna s vyříznutými okny
    vol('M-20-20H1020V460H-20Z' + wide + 'M-20 318H118Q136 318 134 300L110 150Q104 128 86 128H-20Z', '#fff1d6', { w: 6, sw: 0 }) + vol('M-20-20H1020V60Q1010 34 960 34H40Q-10 34-20 60Z', mint, { w: 8 }) +
    vol('M-20 352H1020V452H-20Z', mint, { w: 8, tex: line(Array.from({ length: 21 }, (_, i) => `M${i * 50} 352V452`).join(''), '#4fa896', 3, 0.5) }) + vol(box(-20, 342, 1040, 14, 4), '#ffffff', { w: 3, sw: 4 }) +
    `<rect y="446" width="1000" height="200" fill="${lin('#d9a06a', '#f0c48c', null, 'v')}"/>` + line([0, 1, 2, 3].map((k) => `M0 ${450 + k * k * 11 + k * 28}H1000`).join(''), '#a86a3d', 3, 0.5) + vol(box(-20, 440, 1040, 13, 4), wood, { w: 3, sw: 4 }) +
    shine('M330 104L300 200V270L390 104ZM440 104L354 278H384L470 104Z') + rim(wide) + rim(front) +
    // záclonky a tyč
    line('M262 84H738', INK, 13) + line('M262 84H738', '#ffcf3a', 6) + [0, 1].map((k) => `<g ${k ? 'transform="translate(1000 0) scale(-1 1)"' : ''}>${vol('M268 86H344Q340 170 306 210Q312 260 302 304Q284 312 266 302Z', '#ff9ccb', { w: 7, tex: [[290, 116], [318, 134], [284, 160], [300, 190], [282, 226], [290, 268], [322, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fff" opacity=".9"/>`).join('') })}${vol(box(266, 204, 44, 13, 6), '#ffcf3a', { w: 3, sw: 4 })}</g>`).join('') +
    // palubní deska u předního okna
    vol('M-20 330H150Q176 332 176 360V452H-20Z', '#6c95d8', { w: 9 }) + vol(box(14, 356, 66, 34, 8), '#fff6e6', { w: 4, sw: 4 }) + line('M28 382A20 20 0 0 1 66 382M47 382L58 368', '#f0564c', 4) + [106, 134].map((x, i) => vol(el(x, 372, 9), ['#ffcf3a', '#7ed06a'][i], { w: 3, sw: 4 })).join('') +
    // výklopný stolek, police, kobereček
    line('M500 402V520', INK, 18) + line('M500 402V520', '#d5dcec', 9) + shadow(500, 524, 70, 9) + vol(box(458, 512, 84, 12, 6), '#b9c4da', { w: 3, sw: 4 }) + vol(box(338, 392, 324, 18, 9), wood, { w: 5 }) +
    line('M790 266v24l22-24M930 266v24l-22-24', INK, 5) + vol(box(758, 252, 204, 14, 5), wood, { w: 4, sw: 4 }) +
    shadow(500, 604, 230, 36, 0.25) + vol(el(500, 590, 210, 36), '#7cc8f0', { w: 8 }) + vol(el(500, 588, 160, 25), '#fff6e6', { w: 5, sw: 4 }) + vol(el(500, 587, 104, 15), '#ff9ccb', { w: 4, sw: 4 }), 'class="room-bg" preserveAspectRatio="none"');
}
function vanArt(x, y) { // Karavan na mapě
  return shadow(x + 6, y + 10, 172, 22, 0.5) + vol(`M${x - 150} ${y - 26}V${y - 150}Q${x - 148} ${y - 196} ${x - 98} ${y - 196}H${x + 86}Q${x + 124} ${y - 194} ${x + 138} ${y - 140}L${x + 156} ${y - 84}V${y - 26}Q${x + 154} ${y - 14} ${x + 142} ${y - 14}H${x - 138}Q${x - 150} ${y - 14} ${x - 150} ${y - 26}Z`, '#fff6e6', { w: 13, tex: `<path d="M${x - 160} ${y - 84}H${x + 170}V${y}H${x - 160}Z" fill="#7fd3c0"/>` + line(`M${x - 160} ${y - 84}H${x + 170}`, INK, 5) }) +
    vol(`M${x + 78} ${y - 166}H${x + 100}Q${x + 112} ${y - 160} ${x + 128} ${y - 98}H${x + 78}Z`, '#bfeaff', { w: 5 }) + [-118, -44].map((d) => vol(box(x + d, y - 160, 56, 48, 9), '#ffe9a0', { w: 5 }) + vol(`M${x + d} ${y - 160}h56v12q-7 9-14 0q-7 9-14 0q-7 9-14 0q-7 9-14 0Z`, '#ff8fc4', { w: 2, sw: 3.5 })).join('') + vol(box(x + 26, y - 152, 42, 134, 8), '#ff9ccb', { w: 6 }) + `<circle cx="${x + 58}" cy="${y - 82}" r="4.5" fill="${INK}"/>` +
    vol(`M${x - 80} ${y - 40}c-20-13-18-27-7-27c4 0 6 3 7 6c1-3 4-6 8-6c10 0 12 15-8 27Z`, '#ff7eb6', { w: 3, sw: 4 }) + [-96, 108].map((d) => vol(el(x + d, y - 12, 27), '#4a4060', { w: 6 }) + vol(el(x + d, y - 12, 12), '#e6ecf8', { w: 3, sw: 4 })).join('') + vol(el(x + 150, y - 44, 8), '#ffe066', { w: 2, sw: 4 });
}
function cabinArt(x, y) { // Srub na mapě: stejně velký jako domeček, stěny z klád
  return shadow(x + 12, y + 8, 158, 24, 0.5) + vol(box(x + 62, y - 236, 34, 80, 5), '#a9b0c0', { w: 7 }) + [0, 1, 2, 3, 4].map((k) => vol(box(x - 126, y - 134 + k * 28, 252, 29, 13), k % 2 ? '#c4884f' : '#a8693a', { w: 6, sw: 4.5 }) + [-112, 112].map((d) => vol(el(x + d, y - 120 + k * 28, 9), '#f0cd98', { w: 2, sw: 3 })).join('')).join('') +
    vol(`M${x - 160} ${y - 118}L${x} ${y - 258}L${x + 160} ${y - 118}Q${x} ${y - 134} ${x - 160} ${y - 118}Z`, '#8a5732', { w: 12 }) + vol(`M${x - 166} ${y - 122}Q${x - 84} ${y - 190} ${x} ${y - 272}Q${x + 84} ${y - 190} ${x + 166} ${y - 122}q-24 16-48-2q-22 20-48-2q-24 20-48-2q-22 20-46 0q-24 22-48 2q-24 20-48 2q-22 16-46 2Z`, '#f3f8ff', { w: 10 }) + door(x, y + 6, 54, 78, '#7a4a2a') +
    [-74, 74].map((d) => glow(x + d, y - 72, 66, '#ffd25a', 0.7) + `<path d="${box(x + d - 23, y - 94, 46, 46, 5)}" fill="${lin('#fff8cf', '#ffc04a')}" stroke="${INK}" stroke-width="5"/>` + line(`M${x + d - 23} ${y - 71}h46M${x + d} ${y - 94}v46`, INK, 4)).join('');
}

// ---------------- Letní tábořiště ----------------
export const CAMP_SURFACES = [[782, 910, 462]]; // pařez
export function campSvg() {
  const leafy = (x, y, k, c, n) => at(x, y, k, tree(c, n));
  return draw('0 0 1000 640', () =>
    `<rect width="1000" height="640" fill="${lin('#8fd0ff', '#ffe9c0', null, 'v')}"/>` + glow(720, 170, 150, '#fff0a0', 0.9) + vol(el(720, 170, 38), '#ffe066', { w: 9, sw: 4 }) +
    cloud(120, 110, 0.75, 0) + cloud(400, 70, 0.55, 0) + cloud(850, 100, 0.6, 0) +
    `<path d="M-10 330V250Q120 170 250 240Q380 160 520 236Q660 180 780 240Q900 190 1010 246V330Z" fill="${lin('#a6dca6', '#7cc58c', null, 'v')}"/>` +
    [[60, 288, 0.5], [130, 296, 0.42], [330, 290, 0.44], [610, 292, 0.42], [900, 292, 0.5], [960, 298, 0.42]].map(([x, y, k], i) => at(x, y, k, pine(i % 2 ? '#3aa36c' : '#2f9462', 0))).join('') +
    // jezero s odleskem slunce
    `<rect y="308" width="1000" height="150" fill="${lin('#9fdcff', '#4fa9ea', null, 'v')}"/>` + line('M-10 308H1010', INK, 4) +
    line('M690 326h60M676 344h88M700 362h44M666 384h104', '#fff3b0', 6, 0.85) + line('M90 340h70M250 366h84M420 334h56M120 398h60M560 352h50M860 346h70M350 410h70M620 416h64', '#ffffff', 4.5, 0.6) +
    // břeh a palouk
    vol('M-20 660V436Q120 414 270 434Q430 456 560 440Q740 416 1020 444V660Z', '#8fd46a', { w: 14 }) +
    `<path d="M-20 446Q120 424 270 444Q430 466 560 450Q740 426 1020 454" fill="none" stroke="#f4dfa8" stroke-width="11"/>` +
    leafy(24, 452, 1.35, '#6cc25a', 3) + leafy(978, 456, 1.35, '#7ecb5a', 6) +
    shadow(520, 582, 250, 40, 0.16) + [[90, 610], [250, 570], [420, 500], [640, 520], [730, 624], [950, 560], [420, 626]].map(([x, y], i) => grass(x, y, 0.8 + (i % 3) * 0.15)).join('') +
    [[60, 570, '#fff'], [606, 604, '#ff8fc4'], [962, 610, '#ffe066']].map(([x, y, c]) => flower(x, y, c, 0.7)).join('') +
    // pařez jako stolek
    shadow(846, 512, 76, 12) + vol('M790 464H902L912 510Q846 526 780 510Z', '#a86a3d', { w: 9, tex: line('M808 474V508M834 476V514M862 476V514M886 474V508', '#6b3f22', 4, 0.6) }) + vol(el(846, 462, 58, 14), '#f0c48c', { w: 4 }) + line('M812 462a34 7 0 1 0 34-7M830 462a16 3 0 1 0 16-3', '#a86a3d', 3),
  'class="room-bg" preserveAspectRatio="none"');
}
