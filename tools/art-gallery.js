// Předloha Kouzelné galerie: stěna s podlahou (na šířku a na výšku) a stojan. Vykreslí tools/bake.js.
// Rozhraní stěny a podlahy je v FLOOR_AT výšky; stejné číslo drží css/style.css (background-position .gal).
import { draw, vol, box, line, at, shadow, glow, lin } from '../js/art.js';

const PLUM = '#2a2233';
export const FLOOR_AT = 0.62;
const plant = (x, y, s, c) => at(x, y, s, shadow(4, 4, 62, 12) + line('M0-60Q-10-130-52-168M0-60Q4-140 0-200M0-60Q14-126 58-158', '#4f8f52', 7) +
  [[-52, -170, -38], [-30, -128, -60], [0, -204, 0], [6, -150, 30], [58, -160, 42], [34, -116, 62]].map(([a, b, r]) => `<g transform="translate(${a} ${b}) rotate(${r})">${vol('M0 16Q-26-12 0-52Q26-12 0 16Z', '#79bd72', { w: 6, sw: 4, tex: line('M0 14V-40', '#4f8f52', 3, 0.6) })}</g>`).join('') +
  vol('M-46-64H46L34 0Q0 8-34 0Z', c, { w: 10 }) + vol(box(-52, -78, 104, 22, 8), c, { w: 6 }));
const windowArt = (x, y, s) => at(x, y, s, glow(0, 0, 210, '#fff6c8', 0.8) + vol('M-92 120V-30Q-92-124 0-124T92-30V120Z', '#c98f62', { w: 9 }) + `<path d="M-74 104V-28Q-74-106 0-106T74-28V104Z" fill="${lin('#bfe6f7', '#f2fbff', null, 'v')}" stroke="${PLUM}" stroke-width="4"/>` +
  `<path d="M-74 104V62Q-30 34 10 58T74 50V104Z" fill="#a9d38c"/><circle cx="34" cy="-48" r="17" fill="#ffe58a"/>` + line('M0-106V104M-74 0H74', PLUM, 11) + line('M0-106V104M-74 0H74', '#dba679', 6) + vol(box(-106, 112, 212, 20, 7), '#dba679', { w: 5 }));
const jar = (x, y, s) => at(x, y, s, shadow(4, 2, 46, 9) + [['#e8584a', -20, -9], ['#64aee6', 0, 2], ['#f2c84e', 20, 11]].map(([c, a, r]) => `<g transform="translate(${a} -40) rotate(${r})">${vol(box(-5, -84, 10, 90, 3), '#c98f62', { w: 3, sw: 3.5 })}${vol('M-8-80Q-14-104 0-124Q14-104 8-80Z', c, { w: 4, sw: 3.5 })}</g>`).join('') + vol('M-38-62H38L34 0Q0 7-34 0Z', '#cfe6f2', { w: 8, tex: `<path d="M-40-30H40V10H-40Z" fill="#a7c4ee"/>` }));
const splat = (x, y, s, c) => at(x, y, s, `<path d="M-40 0Q-46-24-18-20Q-4-44 16-20Q48-26 40 2Q52 20 18 16Q-4 32-20 14Q-46 18-40 0Z" fill="${c}" opacity=".6"/>`);
const garland = (W, y) => { const d = `M-20 ${y - 30}Q${W / 4} ${y + 44} ${W / 2} ${y - 8}T${W + 20} ${y - 30}`; const n = Math.round(W / 74);
  const Y = (t) => (t < 0.5 ? ((1 - 2 * t) ** 2) * (y - 30) + 2 * (1 - 2 * t) * 2 * t * (y + 44) + (4 * t * t) * (y - 8) : ((2 - 2 * t) ** 2) * (y - 8) + 2 * (2 - 2 * t) * (2 * t - 1) * (y - 60) + ((2 * t - 1) ** 2) * (y - 30));
  return line(d, PLUM, 4) + Array.from({ length: n }, (_, k) => { const t = (k + 0.5) / n; const x = -20 + t * (W + 40); return at(x, Y(t), 1, vol('M-17 0H17L0 36Z', ['#f29bb8', '#f7d27a', '#9fd3a0', '#9cc7ee', '#c3a8ea'][k % 5], { w: 4, sw: 3.5 })); }).join(''); };

export function roomArt(tall) {
  const [W, H] = tall ? [1000, 1500] : [1600, 1112]; const g = H * FLOOR_AT;
  return draw(`0 0 ${W} ${H}`, () => `<rect width="${W}" height="${H}" fill="${lin('#f8dfe6', '#fbeedd', null, 'v')}"/>` +
    Array.from({ length: Math.ceil(W / 160) }, (_, k) => `<rect x="${k * 160}" width="80" height="${g}" fill="#fff" opacity=".22"/>`).join('') +
    `<path d="M0 ${g}H${W}V${H}H0Z" fill="${lin('#e3b487', '#c98f62', null, 'v')}"/>` + line([0.12, 0.3, 0.54, 0.82].map((t) => `M0 ${g + (H - g) * t}H${W}`).join('') + [0.1, 0.36, 0.7, 0.9, 0.22, 0.56].map((t, k) => { const rows = [0, 0.12, 0.3, 0.54, 0.82, 1]; const r = k % 5; return `M${W * t} ${g + (H - g) * rows[r]}V${g + (H - g) * rows[r + 1]}`; }).join(''), '#a86f49', 3.5, 0.6) +
    vol(box(-20, g - 26, W + 40, 30, 4), '#fff4e2', { w: 7, sw: 4 }) +
    `<ellipse cx="${W * 0.46}" cy="${g + (H - g) * 0.62}" rx="${W * 0.36}" ry="${(H - g) * 0.27}" fill="#c9b2e6" stroke="${PLUM}" stroke-width="4"/><ellipse cx="${W * 0.46}" cy="${g + (H - g) * 0.62}" rx="${W * 0.32}" ry="${(H - g) * 0.22}" fill="none" stroke="#f7eefc" stroke-width="7" stroke-dasharray="26 18" stroke-linecap="round"/>` +
    garland(W, tall ? 108 : 98) +
    plant(tall ? 70 : 78, g + 66, 1.15, '#e58f7a') + plant(W - (tall ? 60 : 70), g + 54, 0.95, '#8fb6e6') + jar(W - (tall ? 150 : 178), g + 72, 0.95) +
    splat(W * 0.86, H * 0.9, 0.9, '#f29bb8') + splat(W * 0.93, H * 0.84, 0.6, '#9cc7ee') + splat(W * 0.1, H * 0.92, 0.7, '#f7d27a'));
}
// Stojan s čistým papírem. Papír leží na 9–91 % šířky a 9–66 % výšky (stejně v css .gal-sheet).
export const easelArt = () => draw('0 0 420 500', () => shadow(210, 486, 170, 12) +
  vol('M196 14H224V340H196Z', '#c98f62', { w: 6 }) + vol('M88 326L118 326L74 486L46 486Z', '#c98f62', { w: 6 }) + vol('M302 326L332 326L374 486L346 486Z', '#c98f62', { w: 6 }) + vol('M198 330H222V452H198Z', '#b57d52', { w: 5 }) +
  vol(box(34, 44, 352, 290, 8), '#fffaf0', { w: 9, hi: 0.2, sh: 0.12 }) + vol(box(24, 330, 372, 26, 8), '#dba679', { w: 6 }) + vol(box(174, 26, 72, 30, 8), '#dba679', { w: 5 }) +
  [['#e8584a', 78], ['#f2c84e', 108], ['#64aee6', 138]].map(([c, x]) => vol(box(x, 318, 24, 13, 5), c, { w: 3, sw: 3 })).join(''));
