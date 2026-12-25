// Ilustrované scény: kouzelný les (mapa), pozadí cvičení, palouček a pokoj v domečku.
// Krajina je nehybný obrázek (still), nad ní leží jen to, co se hýbe nebo na co se ťuká.
import { draw, still, vol, lin, rad, line, at, el, box, shadow, glow, tree, scallop, pine, grass, flower, mushroom, cloud, stone, hillPath, rng, lite, dark, CHAR } from './art.js';
import { picUrl } from './pics.js';

const INK = '#2a2233', f = (n) => Math.round(n * 10) / 10;
const FONT = 'font-family="ui-rounded, system-ui, sans-serif"';
export const charAt = (who, x, y, size) => `<svg x="${x - size / 2}" y="${y - size * 0.965}" width="${size}" height="${size}" viewBox="0 0 400 400" overflow="visible">${CHAR[who].replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</svg>`;

// ---------- stavební kameny ----------
const mound = (x, y, rx, ry, c = '#a9dc74') => shadow(x + 8, y + ry * 0.75, rx * 1.08, ry * 0.75, 0.4) + vol(el(x, y, rx, ry), c, { w: 12, sw: 4.5, hi: 0.6 });
const door = (x, y, w, h, c = '#8a5732') => vol(`M${x - w / 2} ${y}V${y - h * 0.6}Q${x} ${y - h * 1.35} ${x + w / 2} ${y - h * 0.6}V${y}Z`, c, { w: 6, tex: line([-0.2, 0.2].map((k) => `M${x + w * k} ${y}V${y - h}`).join(''), '#54301b', 3, 0.7) }) + `<circle cx="${x + w * 0.3}" cy="${y - h * 0.4}" r="4.5" fill="#ffd84d" stroke="${INK}" stroke-width="2.5"/>`;
const win = (x, y, r) => glow(x, y, r * 2.4, '#ffe48a', 0.6) + `<circle cx="${x}" cy="${y}" r="${r}" fill="${lin('#fff8cf', '#ffcf5a')}" stroke="${INK}" stroke-width="5"/>` + line(`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`, INK, 3.5) + line(`M${x - r * 0.5} ${y - r * 0.45}l${r * 0.3} ${-r * 0.2}`, '#fff', 4);
const tufts = (n, x0, x1, y0, y1, seed, c) => { const R = rng(seed), a = Array.from({ length: n }, () => [x0 + R() * (x1 - x0), y0 + R() * (y1 - y0)]).sort((p, q) => p[1] - q[1]); return a.map(([x, y]) => grass(x, y, 0.55 + ((y - y0) / (y1 - y0 || 1)) * 0.6, c)).join(''); };
function shroomHouse(cap) { // houbový domeček
  const spots = [[-58, -132, 16], [4, -178, 19], [64, -128, 14], [-18, -112, 9], [92, -98, 7]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.84}" fill="#fffdf5"/>` + line(`M${x - r * 0.75} ${y + r * 0.45}q${r * 0.75} ${r * 0.6} ${r * 1.5} 0`, '#6d1440', 3, 0.25)).join('');
  return shadow(10, 4, 84, 18, 0.5) + vol('M-52 0Q-62-60-42-104H42Q62-60 52 0Q0 14-52 0Z', '#fff0d6', { w: 12, tex: line('M-34-20v-30M36-14v-40M20-70v-16', '#d2ab7e', 3, 0.5) }) + `<ellipse cx="0" cy="-94" rx="92" ry="17" fill="${lin('#d8b089', '#9b6d52')}" stroke="${INK}" stroke-width="5"/>` + line('M-64-92l16 6M-34-88l8 7M0-86v8M34-88l-8 7M64-92l-16 6', '#6e4836', 3, 0.7) +
    vol('M-114-92Q-104-214 0-218Q104-214 114-92Q60-78 0-88Q-60-78-114-92Z', cap, { w: 20, tex: spots }) + `<ellipse cx="-48" cy="-182" rx="22" ry="8" fill="#fff" opacity=".5" transform="rotate(-32 -48 -182)"/>` + door(6, 4, 36, 50) + win(-30, -52, 12);
}
function gladeArt(x, y) { // pařezový domeček s květinovou bránou
  return mound(x, y + 18, 194, 54) + line(`M${x - 146} ${y + 18}Q${x - 160} ${y - 180} ${x - 66} ${y - 176}`, INK, 21) + line(`M${x - 146} ${y + 18}Q${x - 160} ${y - 180} ${x - 66} ${y - 176}`, '#9a6440', 12) + line(`M${x - 149} ${y + 6}Q${x - 160} ${y - 176} ${x - 76} ${y - 178}`, '#d9a26c', 3.5) +
    [[-150, -30], [-154, -70], [-144, -112], [-124, -146], [-94, -168]].map(([a, b], i) => vol(`M${x + a} ${y + b + 10}q-24-2-26-20q24-4 26 20Z`, '#6cc25a', { w: 4, sw: 3 }) + at(x + a, y + b, 0.95, [0, 72, 144, 216, 288].map((r) => `<g transform="rotate(${r})">${vol(el(0, -10, 7, 10.5), ['#ff8fc4', '#ffd84d', '#c7a6ff'][i % 3], { w: 3, sw: 2.6 })}</g>`).join('') + vol(el(0, 0, 5.5), '#fff0a0', { w: 2, sw: 2.6 }))).join('') +
    shadow(x + 24, y + 12, 112, 20, 0.5) + vol(`M${x - 68} ${y - 140}Q${x - 60} ${y - 40} ${x - 84} ${y + 14}Q${x - 40} ${y + 4} ${x - 20} ${y + 16}Q${x + 20} ${y + 6} ${x + 54} ${y + 16}Q${x + 80} ${y + 4} ${x + 118} ${y + 12}Q${x + 90} ${y - 40} ${x + 98} ${y - 140}Z`, '#b87848', { w: 18, tex: line([-50, -28, 58, 80].map((d, i) => `M${x + d} ${y - 130}q${i % 2 ? 8 : -6} 60 ${i % 2 ? -4 : 4} 136`).join(''), '#6e4026', 4, 0.55) + line([-40, -16, 68].map((d) => `M${x + d} ${y - 120}q4 50 0 110`).join(''), '#eab987', 3, 0.5) }) +
    vol(`M${x - 118} ${y - 138}Q${x - 74} ${y - 246} ${x + 16} ${y - 262}Q${x + 108} ${y - 246} ${x + 150} ${y - 138}Q${x + 84} ${y - 118} ${x + 16} ${y - 130}Q${x - 52} ${y - 118} ${x - 118} ${y - 138}Z`, '#ff74b0', { w: 20, tex: [[-44, -176, 13], [28, -216, 15], [92, -170, 12], [-4, -156, 8], [58, -150, 7]].map(([a, b, r]) => `<ellipse cx="${x + a}" cy="${y + b}" rx="${r}" ry="${r * 0.82}" fill="#fff"/>`).join('') }) + `<ellipse cx="${x - 34}" cy="${y - 226}" rx="24" ry="8" fill="#fff" opacity=".55" transform="rotate(-28 ${x - 34} ${y - 226})"/>` +
    door(x + 8, y + 12, 50, 66) + win(x + 66, y - 72, 19) + [['A', 250, 30, '#ffc4de'], ['b', 236, -22, '#c9dcff'], ['m', -120, 44, '#ffe98a']].map(([t, a, b, c]) => at(x + a, y + b, 0.62, stone(c, false)) + `<text x="${x + a - 2}" y="${y + b + 11}" text-anchor="middle" font-size="34" font-weight="900" fill="${INK}">${t}</text>`).join('');
}
function streamArt(x, y) { // lávka a mlýn
  const mx = x + 196, my = y - 34;
  return shadow(x, y + 16, 160, 16, 0.4) + line(`M${x - 136} ${y - 4}V${y - 72}M${x + 136} ${y - 4}V${y - 72}`, INK, 21) + vol(`M${x - 152} ${y - 8}Q${x} ${y - 66} ${x + 152} ${y - 8}L${x + 156} ${y + 16}Q${x} ${y - 32} ${x - 156} ${y + 16}Z`, '#d2935a', { w: 8, tex: line(Array.from({ length: 13 }, (_, i) => { const d = -132 + i * 22; return `M${x + d} ${y - 50 + (d * d) / 420}v34`; }).join(''), '#6e4026', 4, 0.8) }) +
    line(`M${x - 136} ${y - 4}V${y - 72}M${x + 136} ${y - 4}V${y - 72}`, '#a9703f', 11) + line(`M${x - 136} ${y - 62}Q${x} ${y - 118} ${x + 136} ${y - 62}`, INK, 17) + line(`M${x - 136} ${y - 62}Q${x} ${y - 118} ${x + 136} ${y - 62}`, '#c98a55', 8) + line(`M${x - 130} ${y - 67}Q${x} ${y - 120} ${x + 130} ${y - 67}`, '#f2c590', 2.5) +
    shadow(mx + 8, my + 24, 84, 16, 0.5) + vol(`M${mx - 54} ${my - 84}H${mx + 54}L${mx + 60} ${my + 22}Q${mx} ${my + 32} ${mx - 60} ${my + 22}Z`, '#fff2da', { w: 13, tex: line(`M${mx + 20} ${my - 60}h22M${mx + 26} ${my - 10}h24M${mx + 12} ${my + 4}h16`, '#cfa77a', 4, 0.6) }) + vol(`M${mx - 78} ${my - 78}Q${mx - 30} ${my - 114} ${mx} ${my - 158}Q${mx + 30} ${my - 114} ${mx + 78} ${my - 78}Q${mx} ${my - 64} ${mx - 78} ${my - 78}Z`, '#4a78e8', { w: 13, tex: line([0, 1, 2].map((k) => Array.from({ length: 7 }, (_, i) => `M${mx - 70 + i * 22 + (k % 2) * 11} ${my - 134 + k * 22}q10 10 20 0`).join('')).join(''), '#254aa8', 3.4, 0.6) }) + door(mx + 10, my + 24, 36, 50) + win(mx + 12, my - 52, 12);
}
const wheel = (mx, my) => `<g class="wheel" style="transform-origin:${mx - 66}px ${my - 12}px"><circle cx="${mx - 66}" cy="${my - 12}" r="48" fill="none" stroke="${INK}" stroke-width="20"/><circle cx="${mx - 66}" cy="${my - 12}" r="48" fill="none" stroke="#a9703f" stroke-width="11"/><circle cx="${mx - 66}" cy="${my - 12}" r="51" fill="none" stroke="#e2ab74" stroke-width="3"/>${[0, 45, 90, 135].map((a) => `<g transform="rotate(${a} ${mx - 66} ${my - 12})">${line(`M${mx - 122} ${my - 12}h112`, INK, 13)}${line(`M${mx - 122} ${my - 12}h112`, '#bd8149', 6)}</g>`).join('')}${vol(el(mx - 66, my - 12, 10), '#8a5732', { w: 3, sw: 4 })}</g>`;
const frog = (x, y, s) => at(x, y, s, shadow(2, 34, 44, 11, 0.45) + vol(el(0, 32, 38, 12), '#4fae5a', { w: 4, sw: 4 }) + vol('M-27 30Q-34-6-14-12Q-14-28-1-14Q0-13 1-14Q14-28 14-12Q34-6 27 30Q0 38-27 30Z', '#7ad067', { w: 7, sw: 4 }) + `<ellipse cx="0" cy="24" rx="14" ry="10" fill="#e2f9b8" opacity=".8"/>` + [-11, 11].map((d) => `<circle cx="${d}" cy="-14" r="9.5" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="${d + 1}" cy="-13" r="5" fill="${INK}"/><circle cx="${d + 3}" cy="-15.5" r="1.8" fill="#fff"/>`).join('') + line('M-11 5q11 9 22 0', INK, 3));
const feather = (x, y) => vol(`M${x} ${y}Q${x - 26} ${y - 50} ${x + 14} ${y - 112}Q${x + 40} ${y - 50} ${x} ${y}Z`, '#fdf8ff', { w: 6, sw: 4, tex: line(`M${x} ${y - 24}l-12-8M${x + 3} ${y - 44}l-14-9M${x + 6} ${y - 64}l-11-8M${x + 2} ${y - 24}l14-14M${x + 5} ${y - 46}l15-14M${x + 8} ${y - 66}l11-12`, '#b9a6dc', 2.6, 0.7) }) + line(`M${x} ${y + 8}Q${x} ${y - 50} ${x + 13} ${y - 104}`, INK, 3);
export function cottageArt(x, y) { // Domeček
  return shadow(x + 12, y + 8, 158, 24, 0.5) + vol(box(x + 62, y - 236, 34, 80, 5), '#c97b62', { w: 7, tex: line(`M${x + 62} ${y - 212}h34M${x + 62} ${y - 190}h34M${x + 78} ${y - 212}v22`, '#7d3c33', 3, 0.6) }) + '' +
    vol(`M${x - 118} ${y - 134}H${x + 118}V${y - 6}Q${x + 118} ${y + 6} ${x + 104} ${y + 6}H${x - 104}Q${x - 118} ${y + 6} ${x - 118} ${y - 6}Z`, '#fff0d8', { w: 17, tex: line(`M${x - 118} ${y - 14}h236`, '#c98a55', 16, 0.55) }) + vol(`M${x - 156} ${y - 122}Q${x - 70} ${y - 186} ${x} ${y - 258}Q${x + 70} ${y - 186} ${x + 156} ${y - 122}Q${x + 60} ${y - 134} ${x} ${y - 128}Q${x - 60} ${y - 134} ${x - 156} ${y - 122}Z`, '#ff74ac', { w: 17, tex: line([0, 1, 2, 3, 4].map((k) => Array.from({ length: 11 }, (_, i) => `M${x - 154 + i * 30 + (k % 2) * 15} ${y - 236 + k * 23}q14 14 28 0`).join('')).join(''), '#c22f74', 4, 0.55) }) +
    vol(`M${x} ${y - 170}c-28-18-24-38-10-38c6 0 9 5 10 8c2-4 5-8 11-8c14 0 17 21-11 38Z`, '#fff6e6', { w: 4, sw: 4 }) + door(x, y + 6, 54, 78, '#a86a3d') +
    [-74, 74].map((d) => glow(x + d, y - 72, 60, '#ffe48a', 0.55) + `<path d="${box(x + d - 25, y - 96, 50, 48, 8)}" fill="${lin('#fff8cf', '#ffcf5a')}" stroke="${INK}" stroke-width="5"/>` + line(`M${x + d - 25} ${y - 72}h50M${x + d} ${y - 96}v48`, INK, 4) + vol(box(x + d - 31, y - 46, 62, 14, 4), '#b87848', { w: 3, sw: 4 }) + [-18, 0, 18].map((k, i) => `<circle cx="${x + d + k}" cy="${y - 52}" r="8" fill="${['#ff7eb6', '#ffd84d', '#c7a6ff'][i]}" stroke="${INK}" stroke-width="3"/><circle cx="${x + d + k - 2}" cy="${y - 55}" r="2.2" fill="#fff"/>`).join('')).join('');
}
function hillArt(x, y) { return mound(x, y + 26, 232, 58) + at(x + 118, y - 14, 0.72, shroomHouse('#ffa23e')) + at(x - 126, y - 4, 0.62, shroomHouse('#a07be8')) + at(x - 4, y + 22, 1.05, shroomHouse('#f0463c')) + at(x + 188, y + 44, 0.62, mushroom('#ffb52e', true)) + at(x - 196, y + 42, 0.55, mushroom('#f0463c', true)); }
const smoke = (x, y) => `<g class="smoke">${[[0, 0, 13], [12, -28, 17], [-2, -62, 21]].map(([a, b, r], i) => `<circle cx="${x + 82 + a}" cy="${y - 254 + b}" r="${r}" fill="#fff" opacity="${0.75 - i * 0.2}"/>`).join('')}</g>`;
function meadowArt(x, y, c = '#b9e582') { const rail = (yy) => line(`M${x - 150} ${yy}h300`, INK, 17) + line(`M${x - 150} ${yy}h300`, '#c98a55', 8) + line(`M${x - 148} ${yy - 3}h296`, '#f2c590', 2.4); return mound(x, y, 164, 42, c) + rail(y - 12) + rail(y - 38) + Array.from({ length: 7 }, (_, i) => vol(`M${x - 158 + i * 50} ${y + 6}V${y - 52}Q${x - 150 + i * 50} ${y - 66} ${x - 142 + i * 50} ${y - 52}V${y + 6}Z`, '#d2935a', { w: 4, sw: 4 })).join(''); }

const mistRow = (y, a) => `<ellipse cx="800" cy="${y + 60}" rx="1300" ry="90" fill="${rad('#fff6dc', a, 0.6)}"/>`;
const farTrees = (y, n, c, s, seed) => { const R = rng(seed); return Array.from({ length: n }, (_, i) => { const x = -60 + (i * 1740) / (n - 1) + R() * 30, h = (90 + R() * 70) * s, w = h * 0.3; return `<path d="M${f(x)} ${f(y - h)}Q${f(x + w * 0.4)} ${f(y - h * 0.4)} ${f(x + w)} ${y + 20}H${f(x - w)}Q${f(x - w * 0.4)} ${f(y - h * 0.4)} ${f(x)} ${f(y - h)}Z" fill="${c}"/>`; }).join(''); };

const leafSpray = (n, c, R) => Array.from({ length: n }, (_, i) => { const a = i / n; return `<g transform="translate(${f(a * 250)} ${f(Math.sin(a * 2.4) * 46)}) rotate(${i % 2 ? 58 : -48})">${vol('M0 0Q16-24 58-12Q34 18 0 0Z', c, { w: 6, sw: 4, tex: line('M4 0Q28-8 50-10', dark(c, 0.4), 2.6, 0.6) })}</g>`; }).join('');
const branch = (c) => line('M-30-10Q90 60 250 34', INK, 15) + line('M-30-10Q90 60 250 34', '#7a4e2e', 7) + leafSpray(12, c);
const flies = (W, H, n, seed) => { const R = rng(seed); return Array.from({ length: n }, () => { const x = f(R() * W), y = f(H * 0.35 + R() * H * 0.55); return `<g class="fly" style="animation-delay:-${f(R() * 5)}s">${glow(x, y, 17, '#fff2a0', 1)}<circle cx="${x}" cy="${y}" r="3.4" fill="#fffde8"/></g>`; }).join(''); };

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
// art = nehybná kresba, live = co se na místě hýbe
const DRAW = {
  reading: { art: gladeArt, live: (x, y) => charAt('posypka', x + 148, y + 54, 144) },
  writing: { art: (x, y) => feather(x + 202, y - 180) + streamArt(x, y) + frog(x - 90, y - 112, 0.86), live: (x, y) => wheel(x + 196, y - 34) },
  math: { art: hillArt, live: (x, y) => charAt('kumula', x - 178, y + 70, 168) },
  library: { art: libraryArt, live: (x, y) => charAt('posypka', x + 164, y + 50, 144) },
  mill: { art: millArt, live: (x, y) => wheel(x + 42, y - 44) },
  bridge: { art: tenBridgeArt, live: (x, y) => charAt('kumula', x - 6, y + 74, 150) },
  castle: { art: castleArt, live: (x, y) => charAt('posypka', x + 214, y + 54, 134) },
  tower: { art: towerArt, live: () => '' },
  market: { art: marketArt, live: (x, y) => charAt('kumula', x - 10, y + 74, 150) },
};

// Barvy ročních období.
const SEASON = {
  autumn: { sky: ['#7cc6f7', '#c9ebff', '#fff0cf'], mount: ['#b9cdf0', '#d9e6f2'], far: ['#a9cfc6', '#86bfa4'], hill: ['#cdeb9a', '#8ecb6c', '#93d163', '#74c053'], light: '#f4ffb8', tuft: ['#5fae4a', '#3f9745', '#2f8a3f'], pine: ['#3a9b66', '#2f8a5c'], trees: ['#f7a53b', '#ec6a45', '#f2bd3a'], fruit: '#e8362f', water: ['#a5e4ff', '#4db4f0', '#2f86dc'], bank: '#e0c78e', path: ['#b98d55', '#f1d9a6', '#d6b179'], flowers: ['#ff8fc4', '#ffd84d', '#c7a6ff'], leaf: '#f2913d', fall: ['🍂', '🍁'] },
  winter: { sky: ['#7fb0ee', '#cfe3fb', '#ffeef0'], mount: ['#a9bfe8', '#dbe6f7'], far: ['#a9c4d8', '#84abc0'], hill: ['#ffffff', '#d3e2f6', '#e9f2ff', '#dce9fb'], light: '#ffffff', tuft: [], pine: ['#2f8a72', '#287a68'], trees: [], fruit: '', water: ['#e2f5ff', '#b4dcf6', '#8fc3ec'], bank: '#ffffff', path: ['#a9bedd', '#f8fbff', '#cddbef'], flowers: [], leaf: '', fall: ['❄️', '❅'] },
  spring: { sky: ['#74c8fb', '#cdeffe', '#f6ffe0'], mount: ['#b4d0f0', '#dcecf2'], far: ['#a8d9c0', '#83c79e'], hill: ['#d2f39c', '#8fd673', '#98dc6c', '#72cb58'], light: '#fbffc4', tuft: ['#58b850', '#3aa348', '#2f9442'], pine: ['#3aa36c', '#2f9462'], trees: ['#ffb2d6', '#ffd9ea', '#ff9cc8'], fruit: '', water: ['#a5e8ff', '#4dbcf4', '#2f90e0'], bank: '#e8d49c', path: ['#b99560', '#f6e2b4', '#d9ba84'], flowers: ['#ff8fc4', '#ffd84d', '#c7a6ff', '#ffffff'], leaf: '#7cc858', fall: ['🌸', '🦋'] },
};

const RIVER = 'M1046 474Q960 494 912 540Q862 590 826 650Q770 730 700 830Q640 920 600 1040H790Q806 920 862 810Q912 710 940 640Q966 580 1010 538Q1050 502 1092 480Q1070 470 1046 474Z';
const cache = {};
// Celá krajina jednoho ročního období jako obrázek.
function landscape(season, ids) {
  const key = `${season}:${ids}`; if (cache[key]) return cache[key];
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
    big(1500, 900, 0.95, 4) + big(132, 900, 0.95, 3) + ({ winter: cabinArt, spring: vanArt }[season] || cottageArt)(P.house.x, P.house.y) + meadowArt(P.meadow.x, P.meadow.y, winter ? '#eaf3ff' : '#b9e582') +
    S.flowers.slice(0, 3).map((c, i) => [[250, 890], [330, 850], [410, 920], [980, 910], [1390, 930], [1390, 830], [500, 960]].filter((_, k) => k % 3 === i).map(([x, y]) => flower(x, y, c, 1.1)).join('')).join('') +
    (winter ? at(1420, 946, 1, shadow(6, 6, 62, 14) + vol(el(0, -36, 48, 44), '#f6faff', { w: 11 }) + vol(el(0, -108, 34), '#f6faff', { w: 9 }) + line('M-46-60q-26-10-36-30M46-60q26-10 36-30', '#7a4e2e', 6) + `<circle cx="-11" cy="-114" r="4.5" fill="${INK}"/><circle cx="11" cy="-114" r="4.5" fill="${INK}"/><circle cy="-46" r="4.5" fill="${INK}"/><circle cy="-26" r="4.5" fill="${INK}"/>` + vol('M0-108l30 7l-30 5Z', '#ff9a3d', { w: 2, sw: 3 }) + line('M-14-94q14 10 28 0', INK, 3.5) + vol('M-32-78Q0-62 32-78L30-66Q0-52-30-66Z', '#f0463c', { w: 3, sw: 4 }))
      : at(232, 968, 0.8, mushroom(season === 'spring' ? '#ff8bbd' : '#f0463c')) + at(1440, 968, 0.7, mushroom('#ffb52e'))) + grassy(26, 0, 1600, 985, 1010, 40, 2) +
    (S.leaf ? at(-20, 40, 1.2, branch(S.leaf)) : ''), 'width="1600" height="1000"');
  return (cache[key] = still(svg));
}

function sign(x, y, t, s) { const w = Math.max(t.length * 17, s.length * 12) + 56; return vol(box(x - w / 2, y - 32, w, s ? 72 : 52, 22), '#f3cf94', { w: 7, tex: line(`M${x - w / 2} ${y - 14}q${w / 2} 10 ${w} 0M${x - w / 2} ${y + 14}q${w / 2} -8 ${w} 2M${x - w / 2} ${y + 30}h${w}`, '#c08a4c', 2.6, 0.45) }) + `<text x="${x}" y="${y + 2}" text-anchor="middle" font-size="28" font-weight="800" fill="#3a2214">${t}</text>` + (s ? `<text x="${x}" y="${y + 28}" text-anchor="middle" font-size="19" font-weight="700" fill="#6b4422">${s}</text>` : ''); }
// Mlha nad budoucí částí lesa
const fog = (x, y, title) => `<g class="fog">${[[-170, -20, 170], [150, -40, 180], [0, -120, 190], [-60, 10, 180], [80, 20, 170], [0, -50, 210]].map(([dx, dy, r]) => glow(x + dx, y + dy - 40, r, '#f4f6ff', 0.9)).join('')}
  ${vol(el(x, y - 112, 42), '#fff6e0', { w: 7 })}<text x="${x}" y="${y - 96}" text-anchor="middle" font-size="44">🔒</text>
  <text x="${x}" y="${y - 32}" text-anchor="middle" font-size="22" font-weight="800" fill="#4a4358">Otevře se po strážci</text>
  <text x="${x}" y="${y}" text-anchor="middle" font-size="26" font-weight="900" fill="#2a2233">${title}</text></g>`;
const hit = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#fff" fill-opacity="0"/>`;

// Praporek z plánu dne (js/plan-strip.js) u cedule: číslo v pořadí, hotové má fajfku, to na řadě svítí.
// Praporek na řadě je největší, poskakuje a rozbíhají se od něj kruhy; ostatní se jen vlní, aby oči táhl jediný.
const FLAG = 'M2-88Q30-100 58-86Q68-82 80-86L70-60L80-34Q66-30 56-34Q30-46 2-36Z';
const planFlag = (x, y, { n, did, now }) => at(x - (now ? 140 : 128), y - (now ? 42 : 30), now ? 1.5 : did ? 1.05 : 1.2,
  (now ? `<g class="flag-glow">${glow(30, -50, 84, '#ffe25a', 0.65)}</g>` + ['', ' late'].map((c) => `<ellipse class="flag-ring${c}" cx="0" cy="14" rx="62" ry="22" fill="none" stroke="#fff6b8" stroke-width="7"/>`).join('') : '') +
  `<g class="flag-pole${now ? ' now' : ''}">` + line('M0 14V-88', '#fff', 19) + `<path d="${FLAG}" fill="#fff" stroke="#fff" stroke-width="15" stroke-linejoin="round"/>` + line('M0 14V-88', INK, 11) + line('M0 12V-86', '#c98f62', 5) +
  `<g class="flag-cloth">${vol(FLAG, did ? '#6bb56e' : now ? '#ffcf3a' : '#ff8bbd', { w: 6, sw: 4.5 })}` + (did ? line('M24-62l10 12l20-24', '#fff', 8) : `<text x="36" y="-46" text-anchor="middle" font-size="40" font-weight="900" fill="${INK}" ${FONT}>${n}</text>`) + '</g></g>');

// places: [{ id, title, sub, locked, lockText }]
export function forestHtml({ season = 'autumn', places, pets, friends, holkaAt, napping = {}, flags = {} }) {
  const P = PLACES, S = SEASON[season], H = P.house, M = P.meadow;
  const mine = pets.slice(-4);
  const flag = (id) => (flags[id] ? planFlag(P[id].lx, P[id].ly, flags[id]) : '');
  const live = draw('0 0 1600 1000', () =>
    `<g class="place" data-go="house">${hit(H.x, H.y + 20, 310, 290)}${season === 'spring' ? '' : smoke(H.x, H.y)}${sign(H.lx, H.ly, { winter: 'Srub', spring: 'Karavan' }[season] || 'Domeček', '')}${flag('house')}${napping.house ? `<text x="${H.x + 78}" y="${H.y - 128}" font-size="64">💤</text>` : ''}</g>` +
    `<g class="place" data-go="meadow">${hit(M.x, M.y + 40, 330, 150)}${mine.length ? mine.map((e, k) => `<image href="${picUrl('pet', e)}" x="${M.x - 142 + k * 66}" y="${M.y - 104 - (k % 2) * 12}" width="86" height="86" class="critter" style="animation-delay:${k * 0.5}s"/>`).join('') : `<text x="${M.x}" y="${M.y - 56}" font-size="48" text-anchor="middle">🐾</text>`}${sign(M.lx, M.ly, 'Palouček', '')}${flag('meadow')}${napping.meadow ? `<text x="${M.x + 96}" y="${M.y - 104}" font-size="64">💤</text>` : ''}</g>` +
    places.map((pl) => { const { x, y, lx, ly } = P[pl.id]; return `<g class="place" ${pl.locked ? `data-locked="${pl.id}"` : `data-go="${pl.id}"`}>${hit(x + (pl.id === 'writing' ? 50 : 0), y + 60, 400, 300)}${DRAW[pl.id].live(x, y)}${pl.locked ? fog(x, y, pl.lockText) : ''}${sign(lx, ly, pl.title, pl.sub)}${flag(pl.id)}</g>`; }).join('') +
    friends.map(([e, x, y]) => shadow(x, y + 8, 40, 10) + `<image href="${picUrl('boss', e)}" x="${x - 54}" y="${y - 98}" width="108" height="108" class="critter"/>`).join('') +
    Array.from({ length: 14 }, (_, i) => `<text x="${(i * 211) % 1600}" y="-30" font-size="${26 + (i % 3) * 8}" class="falling" style="animation-delay:${(i * 0.9) % 9}s;animation-duration:${9 + (i % 5)}s">${S.fall[i % 2]}</text>`).join('') +
    `<g class="walker">${charAt('holka', holkaAt[0], holkaAt[1], 164)}</g>`, 'class="forest-live"');
  return `<div class="forest ${season}"><img class="forest-bg" alt="" draggable="false" src="${landscape(season, places.map((p) => p.id))}">${live}</div>`;
}

// ---------------- Pozadí cvičení: každé místo na mapě má vlastní krajinu ----------------
// Uprostřed je klid pro úkol, místo se pozná podle krajů. W × H = na šířku i na výšku, g = kde začíná zem.
const trunk = (x, w, c, g) => { const k = g / 610; return vol(`M${x - w * 0.42} -30Q${x - w * 0.3} ${330 * k} ${x - w * 0.86} ${640 * k}Q${x - w * 0.3} ${610 * k} ${x} ${636 * k}Q${x + w * 0.4} ${610 * k} ${x + w * 0.9} ${640 * k}Q${x + w * 0.34} ${330 * k} ${x + w * 0.46} -30Z`, c, { w: 22, tex: line([-0.22, 0, 0.2].map((q) => `M${x + w * q} 0q${w * 0.1} ${170 * k} ${-w * 0.05} ${330 * k}t${w * 0.03} ${260 * k}`).join(''), dark(c, 0.5), 6, 0.45) + line([-0.12, 0.1].map((q) => `M${x + w * q} 30q${w * 0.08} ${150 * k} 0 ${300 * k}t0 ${240 * k}`).join(''), lite(c, 0.5), 4, 0.4) }); };
const bigStone = (t, c, x, y, s = 1) => at(x, y, s, stone(c, false) + `<text x="-3" y="14" text-anchor="middle" font-size="40" font-weight="900" fill="${INK}" ${FONT}>${t}</text>`);
const bookPile = (x, y, s) => at(x, y, s, shadow(6, 4, 92, 16, 0.45) + [['#5fae5a', 84, 0], ['#ff7eb6', 74, 6], ['#4a78e8', 80, -5], ['#ffcf3a', 62, 4], ['#b18cf0', 68, -3]].map(([c, w, dx], k) => vol(box(dx - w, -28 - k * 29, w * 2, 28, 7), c, { w: 6, sw: 4.5 }) + line(`M${dx - w + 16} ${-22 - k * 29}v17M${dx - w + 26} ${-22 - k * 29}v17`, '#fff6d8', 4, 0.8) + vol(box(dx + w - 46, -24 - k * 29, 46, 20, 4), '#fffaf0', { w: 3, sw: 3.5, tex: line(`M${dx + w - 40} ${-17 - k * 29}h40M${dx + w - 40} ${-10 - k * 29}h40`, '#cdbfa8', 2.2) })).join('') + book(0, -172, 1.15));
const flour = (x, y, s, t) => at(x, y, s, shadow(4, 0, 36, 10) + vol('M-25 0Q-32-36-14-48Q-22-58-12-60H12Q22-58 14-48Q32-36 25 0Q0 8-25 0Z', '#f3e0b8', { w: 7, sw: 4.5 }) + line('M-13-48q13 6 26 0', '#a87840', 4) + `<text y="-12" text-anchor="middle" font-size="26" font-weight="900" fill="#8a5732" ${FONT}>${t}</text>`);
const letter = (x, y, s, rot) => at(x, y, s, vol(box(-34, -23, 68, 46, 6), '#fffaf0', { w: 6, sw: 4.5 }) + line('M-32-20L0 6L32-20', INK, 4) + `<path d="M0 14c-9-6-9-14-3-14q3 0 3 3q0-3 3-3c6 0 6 8-3 14Z" fill="#ff5f8a"/>`, rot);
const flags = (x0, x1, y0, y1, dip) => { const n = Math.round((x1 - x0) / 74), Y = (t) => y0 + (y1 - y0) * t + dip * 4 * t * (1 - t); return line(`M${x0} ${y0}Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + dip * 2} ${x1} ${y1}`, INK, 5) + Array.from({ length: n }, (_, k) => { const t = (k + 0.5) / n, x = f(x0 + (x1 - x0) * t), y = f(Y(t)); return vol(`M${x - 21} ${y}H${x + 21}L${x} ${y + 44}Z`, ['#ff74b0', '#ffcf3a', '#6cc25a', '#7ab8f5', '#b18cf0'][k % 5], { w: 5, sw: 4 }); }).join(''); };
const bunting = (W) => flags(-10, W / 2 - 40, 60, -46, 26) + flags(W / 2 + 40, W + 10, -46, 60, 26); // uprostřed nahoře zůstává místo pro postup
const wideWater = (W, y, h, c) => `<path d="M-20 ${y}Q${W * 0.25} ${y - 26} ${W * 0.5} ${y}T${W + 20} ${y - 6}V${y + h}Q${W * 0.75} ${y + h + 24} ${W * 0.5} ${y + h}T-20 ${y + h}Z" fill="${lin(...c, null, 'v')}" stroke="${INK}" stroke-width="4.5"/>` + line([0.1, 0.34, 0.62, 0.86].map((t, k) => `M${f(W * t)} ${y + 24 + (k % 2) * h * 0.4}q26-10 52 0`).join(''), '#fff', 5, 0.75);
const balloon = (x, y, c) => line(`M${x} ${y + 36}q-10 40 4 84`, INK, 3) + vol(el(x, y, 28, 35), c, { w: 8, sw: 4 });

// back = za zemí (kopce, stavby), front = na zemi a po krajích. Stavby stojí na zadním kopci u y = g - 20.
export const VIEW = {
  reading: { season: 'autumn', back: (W, g, k) => at(W - 215 * k, g - 14, 1.02 * k, gladeArt(0, 0)) + at(150 * k, g - 60, 0.95 * k, tree('#f2bd3a', 4)),
    front: (W, H, g) => trunk(8, 104, '#a0683f', g + 20) + bigStone('a', '#ffc4de', 74, g + 74, 0.9) + bigStone('m', '#ffe98a', 176, g + 48, 0.62) + bigStone('l', '#c9dcff', W - 70, g + 96, 0.85) },
  writing: { season: 'autumn', hills: 40, back: (W, g, k) => at(W - 322 * k, g - 12, 1.1 * k, streamArt(0, 0) + wheel(196, -34)) + at(120 * k, g - 50, 0.9 * k, tree('#f08a3a', 6)) + at(240 * k, g - 46, 0.55 * k, tree('#f2bd3a', 3)),
    front: (W, H, g) => wideWater(W, g + 44, H - g > 300 ? 150 : 92, ['#a5e2ff', '#4fa8ee']) + REED(38, g + 96, 1.5) + REED(W - 40, g + 90, 1.6) + LILY(150, g + 104, '#ffb2d6') + LILY(W - 170, g + 120, '#fff') + frog(W - 118, g + 78, 1) + at(60, g + 20, 0.8, stone('#a9b3c4')) },
  math: { season: 'autumn', sky: ['#ffc98a', '#ffe9c0', '#fff6dc'], hill: ['#d9ea8c', '#a5cb5c', '#b6d667', '#8fbf50'], round: true, back: (W, g, k) => at(168 * k, g - 66, 1.2 * k, shroomHouse('#f0463c')) + at(W - 170 * k, g - 70, 1.35 * k, shroomHouse('#a07be8')) + at(W / 2 + 60 * k, g - 236, 0.6 * k, shroomHouse('#ffa23e')) + at(W / 2 - 110 * k, g - 238, 0.62 * k, mushroom('#ffb52e')),
    front: (W, H, g) => at(26, g + 78, 2.1, mushroom('#ffa23e')) + at(128, g + 74, 1.05, mushroom('#f0463c')) + at(W - 34, g + 90, 2.3, mushroom('#f0463c')) + at(W - 150, g + 76, 1, mushroom('#a07be8')) },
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
// Šířky míst ve scéně vysoké 640. Zvířátko bydlí tam, kam patří, a má kolem sebe volno (spots: x v místě, y nohou).
const ACACIA = (x, y, s) => at(x, y, s, shadow(6, 2, 70, 13) + vol('M-9 0Q-4-60-34-108L-24-114Q-4-90 2-70Q10-94 32-116L42-108Q14-70 12 0Q2 8-9 0Z', '#9a6440', { w: 5 }) + vol(scallop(-34, -124, 56, 22, 9, 2), '#9cc04a', { w: 9 }) + vol(scallop(36, -140, 62, 24, 10, 4), '#aed058', { w: 9 }));
const BAMBOO = (x, y, s) => at(x, y, s, shadow(0, 4, 66, 12) + [[-40, 176, -4], [-14, 214, 2], [14, 190, -2], [40, 224, 4]].map(([a, h, r]) => `<g transform="translate(${a} 0) rotate(${r})">${vol(box(-8, -h, 16, h, 6), '#7cc65a', { w: 4, sw: 4, tex: line([0.25, 0.5, 0.75].map((k) => `M-8 ${-h * k}h16`).join(''), '#2f7a3a', 4) })}${[0.55, 0.85].map((k, i) => vol(`M${i ? 6 : -6} ${-h * k}q${i ? 30 : -30}-26 ${i ? 52 : -52}-10q${i ? -18 : 18} 22 ${i ? -52 : 52} 10Z`, '#8fd66a', { w: 3, sw: 3.5 })).join('')}</g>`).join(''));
const REED = (x, y, s) => at(x, y, s, line('M-14 0Q-16-40-26-74M0 0V-96M14 0Q16-36 28-62', '#3f9745', 6) + [[-26, -84], [0, -108], [28, -72]].map(([a, b]) => vol(box(a - 6, b - 14, 12, 32, 6), '#9a6440', { w: 3, sw: 3.5 })).join(''));
const LILY = (x, y, c) => vol(el(x, y, 30, 10), '#5fb85c', { w: 4, sw: 3.5 }) + (c ? at(x, y - 6, 0.7, [-50, -25, 0, 25, 50].map((r) => `<g transform="rotate(${r})">${vol(el(0, -13, 7, 14), c, { w: 3, sw: 3 })}</g>`).join('')) : '');
const STUMP = (x, y) => shadow(x + 6, y + 60, 84, 15, 0.45) + vol(`M${x - 56} ${y}Q${x - 52} ${y + 40} ${x - 74} ${y + 62}Q${x} ${y + 76} ${x + 74} ${y + 62}Q${x + 52} ${y + 40} ${x + 56} ${y}Z`, '#b07448', { w: 9, tex: line(`M${x - 30} ${y + 14}v44M${x} ${y + 18}v46M${x + 28} ${y + 14}v44`, '#6e4026', 4, 0.5) }) + vol(el(x, y, 57, 15), '#ecc18c', { w: 4 }) + `<ellipse cx="${x}" cy="${y}" rx="32" ry="8" fill="none" stroke="#b07448" stroke-width="3"/>`;
const IGLOO = (x, y) => shadow(x + 10, y + 6, 120, 18, 0.35) + vol(`M${x - 104} ${y}Q${x - 100} ${y - 108} ${x} ${y - 110}Q${x + 100} ${y - 108} ${x + 104} ${y}Q${x} ${y + 14} ${x - 104} ${y}Z`, '#e6f1ff', { w: 12, tex: line(`M${x - 96} ${y - 38}Q${x} ${y - 50} ${x + 96} ${y - 38}M${x - 74} ${y - 74}Q${x} ${y - 86} ${x + 74} ${y - 74}M${x - 40} ${y - 104}v26M${x + 22} ${y - 108}v26M${x - 66} ${y - 72}v28M${x + 60} ${y - 74}v28M${x + 82} ${y - 40}v36M${x - 84} ${y - 38}v34`, '#9dbce4', 3.5) }) + vol(`M${x - 38} ${y + 6}V${y - 26}Q${x} ${y - 74} ${x + 38} ${y - 26}V${y + 6}Q${x} ${y + 12} ${x - 38} ${y + 6}Z`, '#cfe2fb', { w: 6 }) + `<path d="M${x - 22} ${y + 6}V${y - 20}Q${x} ${y - 50} ${x + 22} ${y - 20}V${y + 6}Z" fill="#33406e"/>`;
const many = (list, fn) => list.map((a) => fn(...a)).join('');
const blossom = (list) => many(list, (x, y, c) => flower(x, y, ['#ff8fc4', '#ffd84d', '#c7a6ff', '#ffffff'][c], 0.8));
export const MEADOW = [
  { id: 'stran', icon: '☀️', name: 'Slunečná stráň', w: 1200, ground: ['#f3e08e', '#dcc85e'], far: '#d6cf96', tuft: '#a8a83c',
    spots: { leo: [230, 560], gabinka: [470, 440], zuzka: [700, 565], paja: [960, 460] },
    art: () => ACACIA(120, 350, 1) + ACACIA(700, 344, 0.85) + BAMBOO(1075, 420, 1) + at(330, 370, 0.7, stone('#d8b88a', false)) + at(850, 372, 0.55, stone('#c9a878', false)) + blossom([[90, 500, 1], [580, 610, 1], [840, 600, 0], [1110, 580, 1]]) },
  { id: 'louka', icon: '🌼', name: 'Louka', w: 1500, ground: ['#a4e077', '#7bcf5c'], far: '#a8d9c0', tuft: '#3aa348',
    spots: { pepik: [170, 565], olinka: [400, 455], cipik: [630, 570], emil: [900, 440], kuba: [1110, 565], bara: [1330, 430] },
    art: () => { const rail = (y) => line(`M70 ${y}h410`, INK, 15) + line(`M70 ${y}h410`, '#c98a55', 7) + line(`M72 ${y - 2}h406`, '#f2c590', 2); return at(560, 330, 0.8, tree('#ffb2d6', 3)) + at(1200, 326, 0.85, tree('#ffd9ea', 5)) + rail(326) + rail(348) + Array.from({ length: 9 }, (_, k) => vol(`M${66 + k * 50} 366V312Q${73 + k * 50} 300 ${80 + k * 50} 312V366Z`, '#d2935a', { w: 4, sw: 3.5 })).join('') + shadow(746, 372, 120, 17, 0.5) + vol(box(662, 288, 160, 84, 9), '#fff0d8', { w: 10 }) + roof(742, 304, 114, 84, '#ff74ac') + door(742, 374, 48, 54) + blossom([[70, 480, 0], [290, 585, 1], [500, 600, 2], [540, 440, 0], [770, 600, 2], [980, 590, 0], [1230, 590, 1], [1010, 420, 3], [1430, 560, 2], [1240, 470, 0], [1430, 420, 1]]); } },
  { id: 'rybnik', icon: '💧', name: 'Rybník', w: 1150, ground: ['#a9e07c', '#76cb62'], far: '#a8d9c0', tuft: '#2f9a55',
    spots: { aja: [350, 480], risa: [650, 530], zofka: [975, 575] },
    art: () => at(90, 330, 0.8, tree('#8fd062', 4)) + at(1040, 330, 0.8, tree('#7cc858', 7)) + shadow(530, 486, 450, 110, 0.25) + `<ellipse cx="520" cy="474" rx="400" ry="98" fill="#e8d49c" stroke="${INK}" stroke-width="4.5"/><ellipse cx="520" cy="478" rx="378" ry="84" fill="${lin('#a5e8ff', '#4dbcf4', '#2f90e0', 'v')}" stroke="${INK}" stroke-width="4"/>` + line('M250 446q40-14 84-6M560 430q50-8 96 2M400 536q44 8 88-2M730 500q30-8 60-2', '#fff', 6, 0.75) + REED(168, 452, 1) + REED(870, 440, 0.95) + LILY(500, 452, '#ffb2d6') + LILY(790, 470, '') + LILY(470, 520, '') + frog(790, 446, 0.75) + at(960, 420, 0.6, stone()) + at(120, 590, 0.55, stone()) + blossom([[60, 480, 2], [240, 602, 0], [1080, 470, 1], [820, 606, 2]]) },
  { id: 'lesik', icon: '🌲', name: 'Lesík', w: 1400, ground: ['#8fce6c', '#5fb353'], far: '#7dbb95', tuft: '#2f8f44',
    spots: { fanynka: [200, 565], sofie: [430, 408], verka: [690, 565], dobik: [930, 450], jenik: [1180, 560] },
    art: () => many([[70, 330, 0.95, 0], [230, 322, 1.05, 1], [600, 326, 1, 0], [800, 318, 1.1, 1], [1090, 324, 1, 0], [1290, 332, 1.05, 1]], (x, y, s, k) => at(x, y, s, pine(['#2f8a5c', '#3a9b66'][k]))) + at(350, 340, 0.8, tree('#f2bd3a', 4)) + at(960, 336, 0.8, tree('#f7a53b', 6, '#e8362f')) + STUMP(430, 404) + many([[90, 470, 0.7, '#f0463c'], [560, 590, 0.7, '#ffb52e'], [830, 600, 0.6, '#f0463c'], [1060, 440, 0.6, '#ffb52e'], [1340, 540, 0.8, '#f0463c']], (x, y, s, c) => at(x, y, s, mushroom(c))) + at(760, 404, 0.55, stone()) + blossom([[330, 600, 2], [1040, 596, 3]]) },
  { id: 'zima', icon: '❄️', name: 'Zimní koutek', w: 950, ground: ['#f4f8ff', '#d3e2f6'], far: '#a3c0d6', tuft: '',
    spots: { tonda: [330, 470], misa: [620, 565] },
    art: () => many([[110, 340, 0.95, 0], [520, 322, 0.9, 1], [860, 338, 1.05, 0]], (x, y, s, k) => at(x, y, s, pine(['#2f8a72', '#287a68'][k], 1))) + IGLOO(700, 410) + `<ellipse cx="330" cy="478" rx="150" ry="34" fill="${lin('#e2f5ff', '#9fd0f0', null, 'v')}" stroke="${INK}" stroke-width="4"/>` + line('M236 474q30-8 60-4M370 494q30 4 56-4', '#fff', 5) + many([[150, 590, 60], [860, 560, 70]], (x, y, r) => vol(`M${x - r} ${y}Q${x - r * 0.6} ${y - r * 0.6} ${x} ${y - r * 0.5}Q${x + r * 0.7} ${y - r * 0.6} ${x + r} ${y}Q${x} ${y + 14} ${x - r} ${y}Z`, '#ffffff', { w: 7, sw: 4 })) },
];
MEADOW.reduce((x, p) => { p.x = x; return x + p.w; }, 0);
export const MEADOW_W = MEADOW.reduce((n, p) => n + p.w, 0);
// Souvislá krajina: každé místo kreslí stejné kopce, jen svůj výřez. Barvy se na hranicích prolnou.
export function meadowPicture(place) {
  const key = `meadow:${place.id}`; if (cache[key]) return cache[key];
  const wave = (y, a, k) => { let d = `M-40 700V${y}`; for (let x = -40; x <= MEADOW_W + 40; x += 40) d += `L${x} ${f(y + Math.sin(x / 190 + k) * a + Math.sin(x / 83 + k * 2) * a * 0.35)}`; return d + 'V700Z'; };
  const grad = (id, pickColor) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${MEADOW_W}" y2="0">${MEADOW.map((p) => [p.x + (p.x ? 110 : 0), p.x + p.w - 110].map((x) => `<stop offset="${(x / MEADOW_W).toFixed(4)}" stop-color="${pickColor(p)}"/>`).join('')).join('')}</linearGradient>`;
  const R = rng(17 + place.x); const { x: X, w: W } = place;
  const crowns = (y, step, s, o) => { const T = rng(step); let out = ''; for (let x = -60; x < MEADOW_W + 60; x += step) { const q = x + T() * 24, k = (80 + T() * 60) * s; if (q > X - 80 && q < X + W + 80) out += `M${f(q)} ${f(y - k)}Q${f(q + k * 0.12)} ${f(y - k * 0.4)} ${f(q + k * 0.32)} ${y + 40}H${f(q - k * 0.32)}Q${f(q - k * 0.12)} ${f(y - k * 0.4)} ${f(q)} ${f(y - k)}Z`; } return `<path d="${out}" fill="url(#gf)" opacity="${o}"/>`; };
  const spots = Object.values(place.spots);
  return (cache[key] = still(draw(`${X} 0 ${W} 640`, () => `<defs>${grad('g1', (p) => p.ground[0])}${grad('g2', (p) => p.ground[1])}${grad('gf', (p) => p.far)}</defs>` +
    `<rect x="${X}" width="${W}" height="640" fill="${lin('#74c8fb', '#cdeffe', '#f6ffe0', 'v')}"/>` + (place.id === 'stran' ? sun(170, 110) : cloud(X + W * 0.22, 110, 0.75, 0)) + cloud(X + W * 0.62, 84, 0.6, 0) +
    crowns(262, 62, 1, 0.55) + crowns(284, 88, 1.1, 0.9) + `<path d="${wave(268, 12, 1)}" fill="url(#g1)"/><path d="${wave(306, 9, 3)}" fill="url(#g2)" stroke="${INK}" stroke-width="4"/><path d="${wave(314, 9, 3)}" fill="none" stroke="#fff" stroke-width="6" opacity=".35"/>` +
    `<ellipse cx="${X + W / 2}" cy="480" rx="${W * 0.46}" ry="110" fill="${rad('#fdffd0', 0.45, 0.5)}"/>` +
    (place.tuft ? Array.from({ length: Math.round(W / 34) }, () => [X + 30 + R() * (W - 60), 345 + R() * 280]).sort((a, b) => a[1] - b[1]).map(([x, y]) => grass(x, y, 0.55 + (y - 345) / 560, place.tuft)).join('') : '') +
    `<g transform="translate(${X} 0)">${place.art()}${place.id === 'rybnik' ? '' : spots.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="86" ry="22" fill="${rad('#fff', 0.35, 0.6)}"/>`).join('')}</g>`, `width="${W}" height="640" preserveAspectRatio="none"`)));
}

// ---------------- Pokoj v domečku ----------------
export const WALLS = {
  ruzova: { name: 'Růžová s puntíky', base: '#ffe1ee', dot: '#ffb3d1', shape: 'dot' },
  modra: { name: 'Modrá s hvězdičkami', base: '#dfeaff', dot: '#9fbcf5', shape: 'star' },
  zelena: { name: 'Zelená s lístky', base: '#e4f7dc', dot: '#9fd68f', shape: 'leaf' },
  zluta: { name: 'Žlutá s proužky', base: '#fff4cc', dot: '#ffe08a', shape: 'stripe' },
};

// Pokoj má souřadnice 1000 × 640. Podlaha začíná na y = 444.
// Plochy nábytku, na které se dají pokládat věci: [x od, x do, y horní hrany].
export const SURFACES = [
  [50, 220, 150], [50, 220, 240], [50, 220, 330], [50, 220, 420], // knihovna: vršek a 3 police
  [390, 610, 360],                                                   // komoda pod oknem
  [665, 835, 380],                                                   // stůl
  [680, 820, 228],                                                   // police na zdi
  [872, 978, 130],                                                   // skříň nahoře
];
export const FLOOR = [470, 630];


export function roomSvg(wallId = 'ruzova') {
  const w = WALLS[wallId] || WALLS.ruzova;
  const shape = {
    dot: `<circle cx="20" cy="20" r="7" fill="${w.dot}"/><circle cx="18" cy="18" r="2.4" fill="#fff" opacity=".6"/>`,
    star: `<path d="M20 8 l4 9 l10 1 l-8 7 l3 10 l-9 -5 l-9 5 l3 -10 l-8 -7 l10 -1z" fill="${w.dot}"/>`,
    leaf: `<path d="M12 28 Q12 10 30 10 Q30 28 12 28Z" fill="${w.dot}"/><path d="M14 26L27 13" stroke="#fff" stroke-width="1.6" opacity=".7"/>`,
    stripe: `<rect x="0" y="0" width="14" height="40" fill="${w.dot}"/>`,
  }[w.shape];
  const wood = '#d2935a', deep = '#a8693a';
  const grain = (x, y, wd, h) => line([0.3, 0.7].map((k) => `M${f(x + 6)} ${f(y + h * k)}q${f(wd / 2)} ${f(h * 0.12)} ${f(wd - 12)} 0`).join(''), '#7a4626', 2.6, 0.35);
  const plank = (x, y, wd, h, c = wood, r = 5) => vol(box(x, y, wd, h, r), c, { w: Math.min(8, h * 0.3), sw: 4, tex: grain(x, y, wd, h) });
  const board = (x1, x2, y) => plank(x1 - 8, y, x2 - x1 + 16, 14, wood, 4);
  const knob = (x, y) => vol(el(x, y, 7), '#ffcf3a', { w: 2.5, sw: 3 });
  const curtain = (d) => vol(d, '#ff74b0', { w: 9, sw: 4.5 });
  return draw('0 0 1000 640', () => `<defs><pattern id="wp" width="40" height="40" patternUnits="userSpaceOnUse">${shape}</pattern></defs>
  <rect width="1000" height="444" fill="${w.base}"/><rect width="1000" height="444" fill="url(#wp)"/><rect width="1000" height="444" fill="${rad('#fff6c8', 0.7, 0.45)}"/><rect width="150" height="444" fill="${lin('#6b4a8a', w.base, null, 'h')}" opacity=".16"/>` +
    `<rect y="444" width="1000" height="200" fill="${lin('#c98850', '#e8b27a', null, 'v')}"/>` + line([0, 1, 2, 3].map((k) => { const y = 452 + k * k * 11 + k * 28; return `M0 ${y}H1000` + Array.from({ length: 7 }, (_, i) => `M${i * 170 + (k % 2) * 85} ${y}l${(i - 3) * 5} ${28 + k * 14}`).join(''); }).join(''), '#8f5a30', 3, 0.55) + line('M60 468h50M300 500h70M700 480h60M860 540h70M120 560h80M620 610h90', '#ffdcae', 3, 0.6) +
    vol('M-10 428H1010V448H-10Z', '#fffaf0', { w: 4, sw: 4 }) + `<path d="M590 444L820 640H380L410 444Z" fill="${lin('#fff3b0', '#fff3b0')}" opacity=".22"/>` +
    shadow(506, 590, 300, 50, 0.3) + vol(el(500, 575, 280, 48), '#ff8fc4', { w: 9 }) + `<ellipse cx="500" cy="573" rx="228" ry="34" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="14 12" opacity=".9"/><ellipse cx="500" cy="573" rx="150" ry="20" fill="${rad('#fff', 0.45, 0.6)}"/>` +
    // okno
    at(410, 70, 1, `<path d="${box(0, 0, 180, 170, 14)}" fill="${lin('#7cc6f7', '#e8f8ff', null, 'v')}"/><circle cx="136" cy="40" r="44" fill="${rad('#fff2a0', 0.9)}"/><circle cx="136" cy="40" r="17" fill="#ffe066"/><path d="M3 134Q45 95 90 125T177 118V160Q177 167 168 167H12Q3 167 3 158Z" fill="${lin('#b8e986', '#6fbf55', null, 'v')}"/>` + at(44, 118, 0.3, pine('#2f8a5c')) + at(142, 122, 0.34, tree('#f7a53b', 3)) + line('M90 2V168M2 85H178', INK, 13) + line('M90 2V168M2 85H178', '#fffaf0', 7) + `<path d="${box(0, 0, 180, 170, 14)}" fill="none" stroke="${INK}" stroke-width="14"/><path d="${box(0, 0, 180, 170, 14)}" fill="none" stroke="#fffaf0" stroke-width="6"/>` + line('M20 66l30-34M32 72l22-24', '#fff', 5, 0.6) +
      curtain('M-26-12Q-8 85-34 196Q-20 204-6 194Q10 204 24 194Q42 85 18-12Z') + curtain('M206-12Q188 85 214 196Q200 204 186 194Q170 204 156 194Q138 85 162-12Z') + line('M-12 4Q2 90-14 180M6 4Q20 90 8 180M192 4Q178 90 194 180M174 4Q160 90 172 180', '#b8327a', 3.5, 0.45) + plank(-46, -25, 272, 16, '#9a6440', 8)) +
    // knihovna
    shadow(140, 486, 110, 14, 0.45) + vol(box(42, 150, 186, 336, 8), deep, { w: 11 }) + `<path d="${box(56, 164, 158, 304, 4)}" fill="${lin('#5e3822', '#8c552c', null, 'v')}"/>` + board(50, 220, 150) + board(50, 220, 240) + board(50, 220, 330) + board(50, 220, 420) +
    // komoda
    shadow(506, 482, 130, 13, 0.45) + plank(402, 468, 18, 16, '#7a4a2a', 3) + plank(580, 468, 18, 16, '#7a4a2a', 3) + vol(box(390, 360, 220, 112, 10), wood, { w: 10 }) + plank(404, 378, 192, 36, deep, 6) + plank(404, 422, 192, 36, deep, 6) + knob(500, 396) + knob(500, 440) +
    // stůl
    shadow(752, 490, 100, 12, 0.4) + plank(680, 392, 15, 98, deep, 4) + plank(806, 392, 15, 98, deep, 4) + plank(657, 380, 186, 20, wood, 7) +
    // police na zdi a skříň
    line('M700 242v24l22-24M800 242v24l-22-24', INK, 5) + board(680, 820, 228) +
    shadow(928, 474, 70, 12, 0.45) + vol(box(872, 130, 106, 344, 10), wood, { w: 11 }) + plank(884, 144, 82, 150, deep, 6) + plank(884, 306, 82, 150, deep, 6) + knob(952, 300) +
    // lampa
    line('M300 0V34', INK, 4) + glow(300, 70, 110, '#fff0a0', 0.75) + vol('M264 64Q270 30 300 28Q330 30 336 64Q300 74 264 64Z', '#ffd84d', { w: 6, sw: 4 }) + vol(el(300, 70, 9, 6), '#fffbe0', { w: 2, sw: 3 }), 'class="room-bg" preserveAspectRatio="none"');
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
