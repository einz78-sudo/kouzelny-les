// Předloha hudebního sálu: místnost, pódium, stojan na noty a domek Hudební akademie. Vykreslí tools/bake.js, stejným stylem jako galerii.
import { draw, vol, box, line, at, shadow, lin, el } from '../js/art.js';
import { roomArt } from './art-gallery.js';

const PLUM = '#2a2233'; const RAINBOW = ['#e8584a', '#f29a3c', '#f2c84e', '#5cb27a', '#4bb5b0', '#5c8fe6', '#8d63c9', '#e07ac0'];
const note = (x, y, s, c, r = 0) => at(x, y, s, `<path d="M-14 0Q-14-14 4-15Q14-14 13-4Q11 10-3 10Q-14 9-14 0ZM8-6V-72H15V-6ZM11-72Q34-62 32-34Q26-50 11-52Z" fill="${c}" opacity=".6"/>`, r);
export const hallArt = (tall) => roomArt(tall, { wall: ['#d8e8f6', '#fbf1de'], rug: '#9cc7ee', edge: '#f1f8ff', spill: (W, H) => note(W * 0.88, H * 0.93, 0.9, '#8d63c9', 12) + note(W * 0.94, H * 0.86, 0.7, '#e8584a', -8) + note(W * 0.05, H * 0.95, 0.8, '#f7d27a', -10) });

// Pódium 1000 × 625. Prkna mají horní hranu ve výšce 520, opona nechává volno mezi x 110 a 890 (podle toho leží nástroje v css .mu-show).
export const stageArt = () => draw('0 0 1000 625', () => {
  const folds = (xs, y0, y1) => line(xs.map((x) => `M${x} ${y0}Q${x + 6} ${(y0 + y1) / 2} ${x - 2} ${y1}`).join(''), '#5e3a94', 5, 0.45);
  const side = (flip) => `<g${flip ? ' transform="translate(1000 0) scale(-1 1)"' : ''}>${vol('M22 60H150Q152 220 96 326Q132 420 118 540Q70 552 26 540Z', '#9a6fd0', { w: 14, tex: folds([48, 74, 102, 128], 90, 330) + folds([46, 70, 94], 340, 540) })}${vol('M20 312Q64 340 104 312L108 338Q62 366 20 338Z', '#f2c84e', { w: 5, sw: 4 })}</g>`;
  let hem = 'M14 30H986V84'; for (let i = 0; i < 8; i++) hem += `Q${986 - i * 121.5 - 60.7} ${i % 2 ? 140 : 146} ${986 - (i + 1) * 121.5} 84`; hem += 'Z';
  return shadow(500, 606, 480, 18) + vol(box(40, 40, 920, 500, 10), '#d9ecfa', { w: 12, tex: `<path d="M40 430Q220 372 420 418T960 392V560H40Z" fill="#c9e3b4"/><path d="M40 474Q300 436 560 470T960 452V560H40Z" fill="#a9d08f"/>` + [[230, 200, 1], [690, 170, 1.2], [470, 270, 0.8]].map(([x, y, s]) => at(x, y, s, `<path d="M-60 14Q-70-14-36-16Q-22-42 8-28Q42-40 48-12Q76-6 62 14Z" fill="#fff" opacity=".85"/>`)).join('') }) +
    vol('M34 520H966L990 556H10Z', '#e3b487', { w: 7, tex: line('M150 520L136 556M300 520L292 556M450 520L447 556M600 520L604 556M750 520L760 556M880 520L896 556', '#a86f49', 3, 0.6) }) +
    vol(box(8, 552, 984, 54, 8), '#c98f62', { w: 9 }) + Array.from({ length: 9 }, (_, i) => vol(el(76 + i * 106, 579, 13), '#ffe07a', { w: 4, sw: 3.5 })).join('') +
    side(false) + side(true) + vol(hem, '#8d63c9', { w: 12, tex: line(Array.from({ length: 9 }, (_, i) => `M${14 + i * 121.5} 34V84`).join(''), '#5e3a94', 5, 0.4) }) +
    line(Array.from({ length: 8 }, (_, i) => `M${20 + i * 121.5} 92Q${74.7 + i * 121.5} ${i % 2 ? 130 : 136} ${129.5 + i * 121.5} 92`).join(''), '#f2c84e', 7) + vol(box(4, 14, 992, 30, 10), '#dba679', { w: 7 });
});

// Stojan na noty. List leží na 11–89 % šířky a 7–57 % výšky (stejně v css .mu-paper).
export const standArt = () => draw('0 0 420 500', () => shadow(210, 484, 150, 12) +
  vol('M202 390L218 398L112 486L92 480Z', '#c98f62', { w: 5 }) + vol('M202 398L218 390L328 480L308 486Z', '#c98f62', { w: 5 }) + vol(box(198, 300, 24, 174, 6), '#b57d52', { w: 5 }) + vol(box(188, 370, 44, 34, 8), '#f2c84e', { w: 5 }) +
  vol('M40 22Q210 6 380 22L396 316H24Z', '#b57d52', { w: 9 }) + vol('M54 40Q210 26 366 40L374 292Q210 282 46 292Z', '#fffaf0', { w: 9, hi: 0.2, sh: 0.12 }) +
  vol(box(14, 296, 392, 30, 10), '#dba679', { w: 6 }));

// Hudební akademie: střecha z pavího xylofonu, sloupy z píšťal. Rozměry a cedule jsou stejné jako u Akademie umění.
export const schoolArt = () => draw('0 0 600 720', () => {
  const flute = (x, c) => vol(`M${x - 22} 356H${x + 22}V650H${x - 22}Z`, c, { w: 9, tex: [420, 470, 520, 570].map((y) => `<ellipse cx="${x}" cy="${y}" rx="8" ry="10" fill="${PLUM}" opacity=".75"/>`).join('') }) + vol(box(x - 30, 600, 60, 18, 6), '#f2c84e', { w: 4 }) + vol(box(x - 32, 644, 64, 30, 8), '#c9d2de', { w: 6 });
  const plank = (i) => { const a = (i - 3.5) * 22; const L = 264 - Math.abs(i - 3.5) * 6; return `<g transform="translate(300 318) rotate(${a})">${vol(`M-22-50L-46 ${-L + 34}Q-44 ${-L} 0 ${-L - 4}Q44 ${-L} 46 ${-L + 34}L22-50Z`, RAINBOW[i], { w: 9, sw: 4.5 })}<ellipse cy="${-L + 52}" rx="20" ry="28" fill="#f7d27a"/><ellipse cy="${-L + 56}" rx="13" ry="19" fill="#4bb58f"/><ellipse cy="${-L + 60}" rx="7" ry="10" fill="#3b4fa8"/></g>`; };
  return shadow(304, 698, 280, 18) + vol('M96 320H504V676H96Z', '#fff3da', { w: 18 }) + vol(box(60, 668, 480, 32, 10), '#e0b88c', { w: 8 }) +
    vol('M210 672V500Q210 408 300 408Q390 408 390 500V672Z', '#ffe9a8', { w: 10 }) + `<ellipse cx="300" cy="600" rx="78" ry="90" fill="#fff6d2" opacity=".9"/>` +
    vol('M210 672V500Q210 440 246 420L262 446V690Z', '#5c8fe6', { w: 8 }) + vol('M390 672V500Q390 440 354 420L338 446V690Z', '#5c8fe6', { w: 8 }) + vol(el(250, 578, 7), '#ffd84d', { w: 2, sw: 3 }) + vol(el(350, 578, 7), '#ffd84d', { w: 2, sw: 3 }) +
    flute(140, '#dba679') + flute(460, '#dba679') + [0, 7, 1, 6, 2, 5, 3, 4].map(plank).join('') + vol('M206 318Q206 216 300 216Q394 216 394 318Z', '#c98f62', { w: 10 }) + vol(box(66, 296, 468, 82, 22), '#fdf1d6', { w: 8 });
});
