// Předloha hvězdárny: místnost, okno do noci se skříňkou na pomůcky a domek Akademie objevů. Vykreslí tools/bake.js, stejným stylem jako galerii a altán.
import { draw, vol, box, line, at, shadow, lin, el, pine } from '../js/art.js';
import { roomArt } from './art-gallery.js';
import { starPath, planetArt } from '../js/sky-art.js';

const star = (x, y, r, c = '#ffd85c', sw = 4) => vol(starPath(x, y, r), c, { w: 3, sw });
export const skyRoomArt = (tall) => roomArt(tall, { wall: ['#c9cdf0', '#f6ecf4'], rug: '#4a58a8', edge: '#ffe28a', spill: (W, H) => star(W * 0.88, H * 0.93, 26) + star(W * 0.94, H * 0.86, 18, '#b9c4ff') + star(W * 0.05, H * 0.95, 22, '#f29bb8') });

// Okno 1000 × 625: nebe je v oblouku mezi y 40 a 470, skříňka má devět přihrádek (x 22 + 106 · k, y 488 až 604; stejně v css .hv-case).
export const domeArt = () => draw('0 0 1000 625', () => {
  const sky = 'M66 474V262Q66 44 500 44Q934 44 934 262V474Z'; const stars = [[140, 250, 5], [210, 170, 8], [300, 110, 5], [390, 160, 4], [470, 84, 8], [570, 130, 5], [690, 100, 6], [780, 160, 9], [860, 240, 5], [820, 320, 6], [160, 340, 6], [260, 270, 4], [640, 230, 4], [720, 300, 7], [340, 330, 6], [560, 320, 4]];
  return shadow(500, 612, 490, 14) + vol('M24 482V262Q24 6 500 6Q976 6 976 262V482Z', '#b57d52', { w: 16, tex: line('M44 470V262Q44 26 500 26Q956 26 956 262V470', '#7e4f30', 5, 0.5) }) +
    `<path d="${sky}" fill="${lin('#1b2160', '#3d4aa6', '#7f86d2', 'v')}" stroke="#2a2233" stroke-width="7"/><clipPath id="obloha"><path d="${sky}"/></clipPath><g clip-path="url(#obloha)">` + stars.map(([x, y, r]) => `<path d="${starPath(x, y, r * 1.6)}" fill="#fff3c0"/>`).join('') + `<path d="M60 140Q420 60 960 330" stroke="#c3caff" stroke-width="74" stroke-opacity=".13" fill="none"/>` + at(800, 236, 0.44, planetArt('saturn', 100)) +
    `<path d="M40 430Q240 372 460 414T960 396V500H40Z" fill="#35467c"/><path d="M40 456Q300 420 560 448T960 436V500H40Z" fill="#26345f"/>` + at(128, 432, 0.5, pine('#2c5a5c')) + at(186, 446, 0.4, pine('#2c5a5c')) + at(880, 430, 0.52, pine('#2c5a5c')) + '</g>' +
    vol(box(6, 470, 988, 26, 8), '#dba679', { w: 6 }) + vol(box(12, 494, 976, 116, 8), '#c98f62', { w: 9 }) + Array.from({ length: 9 }, (_, i) => `<rect x="${24 + i * 106}" y="502" width="98" height="98" rx="10" fill="#7a4f36" stroke="#2a2233" stroke-width="5"/>`).join('');
});

// Akademie objevů: kulatá hvězdárna s kopulí a dalekohledem. Cedule je ve stejném místě jako u ostatních akademií.
export const observatoryArt = () => draw('0 0 600 720', () => shadow(304, 698, 280, 18) + vol('M96 320H504V676H96Z', '#fff3da', { w: 18 }) + vol(box(60, 668, 480, 32, 10), '#a9a4b8', { w: 8 }) +
  vol('M210 672V500Q210 408 300 408Q390 408 390 500V672Z', '#ffe9a8', { w: 10 }) + `<ellipse cx="300" cy="600" rx="78" ry="90" fill="#fff6d2" opacity=".9"/>` +
  vol('M210 672V500Q210 440 246 420L262 446V690Z', '#4a58a8', { w: 8 }) + vol('M390 672V500Q390 440 354 420L338 446V690Z', '#4a58a8', { w: 8 }) + star(238, 540, 11) + star(362, 540, 11) + vol(el(250, 590, 7), '#ffd84d', { w: 2, sw: 3 }) + vol(el(350, 590, 7), '#ffd84d', { w: 2, sw: 3 }) +
  [140, 460].map((x) => vol(el(x, 500, 34), '#8fc4f0', { w: 8 }) + line(`M${x} 468V532M${x - 32} 500H${x + 32}`, '#2a2233', 5)).join('') +
  vol('M52 306Q52 44 300 44Q548 44 548 306Z', '#dfe4f2', { w: 26, tex: line('M150 306Q150 100 262 48M450 306Q450 100 338 48', '#8d97b8', 5, 0.8) }) + vol('M232 306V60Q300 30 368 60V306Z', '#2b3478', { w: 10 }) + star(272, 250, 10) + star(330, 214, 12) + star(290, 270, 7) +
  `<g transform="translate(296 176) rotate(-34)">${vol(box(-40, -34, 150, 68, 12), '#5c8fe6', { w: 12 })}${vol(box(100, -46, 112, 92, 14), '#4a7ad0', { w: 14 })}${vol(box(196, -54, 26, 108, 8), '#f2c84e', { w: 6 })}${vol(box(-64, -24, 34, 48, 8), '#f2c84e', { w: 5 })}</g>` +
  vol(box(66, 296, 468, 82, 22), '#fdf1d6', { w: 8 }));
