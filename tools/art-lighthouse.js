// Předloha majáku: papoušek v pěti pózách, ochoz s výhledem na moře a místnost pro lekce. Vykreslí tools/bake.js (node tools/bake.js majak/).
import { draw, vol, box, line, at, shadow, lin, rad, el } from '../js/art.js';
import { roomArt } from './art-gallery.js';

const PLUM = '#2a2233'; const RED = '#e8574a'; const turn = (x, y, r, body) => `<g transform="translate(${x} ${y}) rotate(${r})">${body}</g>`;

// ---------- Papoušek ----------
// Peří ve třech pruzích: červená, žlutá, modrá
const feathers = (n, y, w, len, c) => Array.from({ length: n }, (_, i) => { const x = -w / 2 + (w / (n - 1)) * i; return vol(`M${x - 17} ${y}Q${x - 21} ${y + len * 0.7} ${x} ${y + len}Q${x + 21} ${y + len * 0.7} ${x + 17} ${y}Z`, c, { w: 6, sw: 4 }); }).join('');
const wing = (x, y, r, flip = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${flip} 1)">${feathers(4, 108, 74, 108, '#3f7fd0')}${feathers(4, 66, 84, 82, '#f4c63f')}${vol('M-58 26Q-64-26 0-30Q64-26 58 26Q58 84 34 104Q0 122-34 104Q-58 84-58 26Z', RED, { w: 14, tex: line('M-34 40q12 14 24 0M6 40q12 14 24 0M-14 68q12 14 24 0', '#a83238', 4, 0.5) })}</g>`;
const eye = (x, y, r = 1, look = 0) => `<ellipse cx="${x}" cy="${y}" rx="${29 * r}" ry="${32 * r}" fill="#fffdf8" stroke="${PLUM}" stroke-width="5"/><circle cx="${x + look}" cy="${y + 2}" r="${20 * r}" fill="#7a4a2c"/><circle cx="${x + look}" cy="${y + 2}" r="${13 * r}" fill="#2a1a1e"/><circle cx="${x + look + 7 * r}" cy="${y - 7 * r}" r="${7 * r}" fill="#fff"/><circle cx="${x + look - 6 * r}" cy="${y + 9 * r}" r="${3.4 * r}" fill="#fff" opacity=".8"/>`;
const shut = (x, y) => line(`M${x - 25} ${y}Q${x} ${y + 20} ${x + 25} ${y}`, PLUM, 8);
const cap = (x, y, r) => turn(x, y, r, vol('M-88 6Q-112-64-52-78Q0-96 54-78Q112-64 88 6Q0 26-88 6Z', '#fdfaf2', { w: 14 }) + vol('M-92 2Q0 24 92 2L88 36Q0 58-88 36Z', '#3b62ad', { w: 7 }) + `<g transform="translate(0 -28) scale(.8)" fill="none" stroke="#3b62ad" stroke-width="9" stroke-linecap="round"><circle cy="-24" r="8"/><path d="M0-16V24M-15-4H15M-24 6Q-20 26 0 26Q20 26 24 6"/></g>` + line('M84 32Q120 44 112 78M88 28Q132 26 142 56', '#3b62ad', 12));
function head(x, y, r, { eyes = 'open', beak = 0, look = 0 } = {}) {
  const lower = beak ? vol(`M-26 44Q-24 ${70 + beak} 0 ${74 + beak}Q24 ${70 + beak} 26 44Z`, '#4a4256', { w: 6 }) + `<ellipse cx="0" cy="${56 + beak * 0.5}" rx="13" ry="${9 + beak * 0.25}" fill="#e88a94"/>` : vol('M-22 56Q-14 84 0 86Q14 84 22 56Z', '#4a4256', { w: 5 });
  return turn(x, y, r, vol('M-136 6Q-140-118 0-122Q140-118 136 6Q132 112 0 118Q-132 112-136 6Z', RED, { w: 26, tex: line('M-20-104q8 14 0 26M14-108q10 12 4 28M-4-96q4 10 0 22', '#a83238', 4, 0.5) }) +
    vol('M-14 34Q-112 84-116 6Q-114-56-58-54Q-14-52 0-14Q14-52 58-54Q114-56 116 6Q112 84 14 34Z', '#fff2dc', { w: 9, sw: 3.5 }) + `<ellipse cx="-88" cy="44" rx="21" ry="14" fill="${rad('#f0857c', 0.75, 0.5)}"/><ellipse cx="88" cy="44" rx="21" ry="14" fill="${rad('#f0857c', 0.75, 0.5)}"/>` +
    (eyes === 'open' ? eye(-58, 0, 1, look) + eye(58, 0, 1, look) : shut(-58, 2) + shut(58, 2)) + lower +
    vol('M-38 24Q-34-16 0-18Q34-16 38 24Q38 58 8 82Q0 90-6 80Q-10 62-20 56Q-36 46-38 24Z', '#f3b13c', { w: 12, tex: line('M-16-2Q0-10 14-2', '#fff3c8', 5, 0.8) }) + `<ellipse cx="-13" cy="12" rx="4.5" ry="3.4" fill="#8a5a24"/><ellipse cx="13" cy="12" rx="4.5" ry="3.4" fill="#8a5a24"/>` + cap(4, -96, 5));
}
const foot = (x, y) => line(`M${x} ${y - 34}V${y}`, PLUM, 22) + line(`M${x} ${y - 34}V${y}`, '#e8a04a', 13) + [-22, 0, 22].map((d) => line(`M${x} ${y}L${x + d} ${y + 14}`, PLUM, 21) + line(`M${x} ${y}L${x + d} ${y + 14}`, '#e8a04a', 12)).join('');
const tail = (r) => turn(300, 560, r, [[-26, '#3f7fd0', 13], [26, '#3f7fd0', -13], [0, '#f4c63f', 0]].map(([x, c, a]) => `<g transform="translate(${x} 0) rotate(${a})">${vol('M-22-60Q-28 76 0 104Q28 76 22-60Z', c, { w: 8 })}</g>`).join(''));
const body = () => vol('M300 300Q420 306 424 448Q420 616 300 622Q180 616 176 448Q180 306 300 300Z', RED, { w: 24 }) + vol('M300 372Q372 378 376 470Q372 594 300 598Q228 594 224 470Q228 378 300 372Z', '#f8d774', { w: 14, sw: 3.5, tex: line([[264, 440], [306, 432], [340, 450], [280, 486], [324, 492], [262, 526], [304, 536], [338, 528]].map(([x, y]) => `M${x - 11} ${y}q11 13 22 0`).join(''), '#c9962e', 4, 0.55) });
const bird = (wings, h, { feet = true, t = 0, back = () => '' } = {}) => draw('-70 0 740 700', () => (feet ? shadow(300, 676, 150, 16) : '') + tail(t) + back() + (feet ? foot(256, 652) + foot(344, 652) : '') + body() + wings() + h());
export const parrotArt = {
  stoji: () => bird(() => wing(172, 392, 16) + wing(428, 392, -16, -1), () => head(300, 222, 0)),
  mluvi: () => bird(() => wing(178, 404, 26), () => head(296, 224, -5, { beak: 24 }), { back: () => wing(440, 384, -128, -1) }),
  raduje: () => bird(() => '', () => head(300, 222, 3, { beak: 20 }), { back: () => wing(168, 380, 126) + wing(432, 380, -126, -1), t: 6 }),
  premysli: () => bird(() => wing(172, 396, 14) + wing(420, 430, 118, -1), () => head(304, 226, 9, { look: 8 })),
  spi: () => bird(() => wing(178, 402, 8) + wing(422, 402, -8, -1), () => head(296, 246, -9, { eyes: 'shut' })),
};

// ---------- Ochoz: moře až k obzoru, v popředí zábradlí. Obzor ve 46 % výšky, horní hrana madla na 74 % (stejně v css/majak.css) ----------
export function deckArt(tall) {
  const [W, H] = tall ? [1000, 1500] : [1600, 1112]; const sea = H * 0.46; const rail = H * 0.74;
  const isle = (x, s) => at(x, sea + 6, s, vol('M-130 0Q-96-40-46-44Q-10-86 40-52Q92-52 130 0Z', '#9cc387', { w: 12, sw: 4 }) + `<ellipse cy="3" rx="150" ry="9" fill="#f6e3b4"/>`);
  const cl = (x, y, s) => at(x, y, s, `<path d="M-90 20Q-104-18-56-24Q-34-62 12-42Q62-60 74-18Q112-8 92 20Z" fill="#fff" opacity=".85"/>`);
  return draw(`0 0 ${W} ${H}`, () => `<rect width="${W}" height="${sea + 4}" fill="${lin('#bfe0f2', '#fdf3df', null, 'v')}"/>` + cl(W * 0.22, H * 0.13, 1.3) + cl(W * 0.7, H * 0.09, 1) + cl(W * 0.88, H * 0.25, 0.8) + cl(W * 0.47, H * 0.28, 0.7) +
    `<rect y="${sea}" width="${W}" height="${H - sea}" fill="${lin('#8fc6d6', '#4f9bb8', null, 'v')}"/>` + isle(W * 0.86, tall ? 0.8 : 1.1) + isle(W * 0.09, 0.7) +
    line(Array.from({ length: 34 }, (_, i) => { const y = sea + 16 + ((i * 37) % 100) / 100 * (rail - sea); const x = ((i * 271) % 1000) / 1000 * W; const k = 14 + (y - sea) * 0.12; return `M${x} ${y}q${k * 0.5} ${-k * 0.3} ${k} 0t${k} 0`; }).join(''), '#e6f5f6', 4, 0.75) +
    // podlaha ochozu a zábradlí
    `<path d="M0 ${H * 0.9}H${W}V${H}H0Z" fill="${lin('#d9a981', '#b98458', null, 'v')}"/>` + line(Array.from({ length: 12 }, (_, i) => `M${(W / 11) * i} ${H * 0.9}L${(W / 11) * i + (i - 5.5) * 12} ${H}`).join(''), '#8a5a3c', 4, 0.55) +
    Array.from({ length: tall ? 8 : 13 }, (_, i) => vol(box((W / (tall ? 7 : 12)) * i - 9, rail + 10, 18, H * 0.17, 5), '#c9d2de', { w: 5, sw: 4 })).join('') +
    vol(box(-20, H * 0.89, W + 40, 22, 6), '#c4473f', { w: 6, sw: 4 }) + vol(box(-20, rail - 8, W + 40, 34, 12), '#e8574a', { w: 9, sw: 5 }));
}
// Domek námořní školy: kajuta z lodi. Rozměry a cedule jsou stejné jako u obou akademií.
export const cabinArt = () => draw('0 0 600 720', () => shadow(304, 698, 280, 18) + vol(box(286, 26, 28, 230, 8), '#c98f62', { w: 7 }) + vol('M314 36Q390 24 452 58Q390 76 314 112Z', '#3f7fd0', { w: 9 }) +
  vol('M112 300Q120 210 300 204Q480 210 488 300Z', '#e8574a', { w: 14 }) + vol('M96 320H504V676H96Z', '#fdf6e6', { w: 18, tex: line('M96 420H504M96 480H504M96 540H504M96 600H504', '#cbb89a', 4, 0.6) }) + vol(box(60, 668, 480, 32, 10), '#c98f62', { w: 8 }) +
  vol('M222 672V506Q222 424 300 424Q378 424 378 506V672Z', '#3f7fd0', { w: 12, tex: line('M262 440V672M300 428V672M338 440V672', '#234f8f', 4, 0.45) }) + vol(el(300, 510, 32), '#dff2fb', { w: 6 }) + line('M300 482V538M272 510H328', PLUM, 5) + vol(el(354, 590, 8), '#ffd84d', { w: 2, sw: 3 }) +
  [156, 444].map((x) => vol(el(x, 500, 42), '#e8b84c', { w: 6 }) + vol(el(x, 500, 28), '#bfe4f4', { w: 6, sw: 4 }) + vol(el(x, 616, 34), '#fdfaf2', { w: 6 }) + [0, 90, 180, 270].map((a) => turn(x, 616, a + 45, vol(box(-9, -35, 18, 18, 3), '#e8574a', { w: 2, sw: 3 }))).join('') + `<circle cx="${x}" cy="616" r="17" fill="#fdf6e6" stroke="${PLUM}" stroke-width="4"/>`).join('') + vol(box(66, 296, 468, 82, 22), '#fdf1d6', { w: 8 }));
const anchor = (x, y, s) => at(x, y, s, `<g fill="none" stroke="#3b62ad" stroke-width="9" stroke-linecap="round" opacity=".45"><circle cy="-24" r="8"/><path d="M0-16V24M-15-4H15M-24 6Q-20 26 0 26Q20 26 24 6"/></g>`);
export const cabinRoomArt = (tall) => roomArt(tall, { wall: ['#cfe6f1', '#fbf3e0'], rug: '#7fb2dc', edge: '#fdfaf2', spill: (W, H) => anchor(W * 0.9, H * 0.92, 1.4) + anchor(W * 0.07, H * 0.94, 1.1) });
