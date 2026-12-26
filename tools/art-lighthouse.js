// Předloha majáku: ochoz s výhledem na moře a místnost pro lekce. Vykreslí tools/bake.js (node tools/bake.js majak/).
import { draw, vol, box, line, at, shadow, lin, rad, el } from '../js/art.js';
import { roomArt } from './art-gallery.js';

const PLUM = '#2a2233'; const RED = '#e8574a'; const turn = (x, y, r, body) => `<g transform="translate(${x} ${y}) rotate(${r})">${body}</g>`;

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
