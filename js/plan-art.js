// Obrázky na kartičkách plánu a přesýpací hodiny. Styl malovaných předloh: švestková linka místo černé.
import { draw, still, vol, el, box, line, at, shadow, glow, tree, flower, mushroom, grass } from './art.js';
import { cottageArt } from './scenes.js';

const PLUM = '#5b3a52';
const soft = (svg) => svg.replace(/(stroke="#2a2233"[^>]*?stroke-width=")([\d.]+)/g, (_, a, w) => a + (w * 0.8).toFixed(1)).replaceAll('#2a2233', PLUM);
const bead = (x, y, c) => vol(el(x, y, 15), c, { w: 5, sw: 4 });

const ART = {
  reading: () => shadow(100, 136, 78, 10) + vol('M100 46Q60 22 18 38V126Q60 112 100 134Q140 112 182 126V38Q140 22 100 46Z', '#fffaf0', { w: 8 }) + vol('M12 44V134Q58 120 100 142Q142 120 188 134V44L182 38V126Q140 112 100 134Q60 112 18 126V38Z', '#e8584a', { w: 3, sw: 4 }) +
    line('M100 48V132', PLUM, 4) + `<text x="58" y="98" text-anchor="middle" font-size="52" font-weight="900" fill="#d9607f" font-family="ui-rounded, 'SF Pro Rounded', system-ui, sans-serif">a</text>` + line('M118 66q22-10 48-6M118 84q22-10 48-6M118 102q22-10 40-7', '#b9a3b5', 5),
  writing: () => vol(box(20, 34, 130, 104, 8), '#fffaf0', { w: 7 }) + line('M32 64H138M32 112H138', '#b9d3f2', 3) + line('M34 112q22-8 26-34q2-18-6-18q-10 0-8 26q2 28 16 26q12-4 18-24q-6 24 6 24q12-2 18-24q-6 24 8 24q8 0 14-8', '#5c8fe6', 6) +
    `<g transform="translate(130 106) rotate(34)">${vol('M-12-22V-92Q0-102 12-92V-22L0 6Z', '#f2c84e', { w: 5, sw: 4 })}${vol('M-12-22L0 6L12-22Q0-14-12-22Z', '#f6d7a8', { w: 3, sw: 4 })}${vol(box(-12, -104, 24, 18, 6), '#f29bb8', { w: 3, sw: 4 })}<path d="M-5-7L0 6L5-7Z" fill="${PLUM}"/></g>`,
  math: () => shadow(100, 140, 70, 9) + [['#e8584a', 1], ['#6bb56e', 2], ['#f29bb8', 3], ['#f2c84e', 4]].map(([c, n], r) => line(`M${100 - n * 17 - 10} ${36 + r * 31}H${100 + n * 17 + 10}`, '#c98f62', 5) + Array.from({ length: n }, (_, k) => bead(100 + (k - (n - 1) / 2) * 34, 36 + r * 31, c)).join('')).join(''),
  // Opakování: konvička zalévá poupě, aby rozkvetlo
  practice: () => shadow(100, 140, 78, 9) + line('M56 136Q52 112 56 92', '#5a9e52', 7) + vol('M56 122Q34 120 28 104Q48 100 56 116Z', '#8fce62', { w: 3, sw: 4 }) + vol('M56 116Q76 114 82 100Q64 96 56 110Z', '#8fce62', { w: 3, sw: 4 }) + vol('M56 96Q34 88 40 60Q48 66 56 54Q64 66 72 60Q78 88 56 96Z', '#f29bb8', { w: 6, sw: 4 }) +
    [[84, 74], [76, 88], [92, 90]].map(([x, y]) => vol(`M${x} ${y - 9}Q${x + 8} ${y + 2} ${x} ${y + 6}Q${x - 8} ${y + 2} ${x} ${y - 9}Z`, '#7cc8f5', { w: 2, sw: 3 })).join('') +
    line('M162 62Q200 64 186 104Q178 118 164 114', PLUM, 13) + line('M162 62Q200 64 186 104Q178 118 164 114', '#5c8fe6', 6) + vol('M122 92L92 62L84 68L118 118Z', '#5c8fe6', { w: 4, sw: 4 }) + vol('M116 60H168L174 132Q144 142 112 132Z', '#7fb0f2', { w: 8, sw: 4 }) + vol(el(142, 60, 27, 8), '#5c8fe6', { w: 3, sw: 4 }),
  harbour: () => vol('M8 116Q30 104 52 116T96 116T140 116T192 116V148H8Z', '#74c0d6', { w: 6, sw: 4 }) + line('M100 20V96', '#a9744f', 7) + vol('M94 26Q50 50 44 90H94Z', '#fff6e2', { w: 7, sw: 4 }) + vol('M106 30Q146 54 150 90H106Z', '#f0958a', { w: 7, sw: 4 }) + vol('M34 98H168Q160 134 132 136H70Q42 134 34 98Z', '#c9804f', { w: 8, sw: 4 }) + bead(76, 116, '#f2c84e') + bead(124, 116, '#f2c84e'),
  // Hvězdárna: kopule s dalekohledem a hvězdami
  observatory: () => vol(box(10, 8, 180, 136, 22), '#4d5b9c', { w: 6, sw: 4 }) + [[40, 38, 7], [84, 24, 5], [32, 78, 5], [168, 92, 5]].map(([x, y, r]) => vol(`M${x} ${y - r * 1.6}L${x + r * 0.5} ${y - r * 0.5}L${x + r * 1.6} ${y}L${x + r * 0.5} ${y + r * 0.5}L${x} ${y + r * 1.6}L${x - r * 0.5} ${y + r * 0.5}L${x - r * 1.6} ${y}L${x - r * 0.5} ${y - r * 0.5}Z`, '#ffe08a', { w: 1, sw: 2 })).join('') +
    `<g transform="rotate(38 112 76)">${vol(box(100, 14, 24, 62, 7), '#f2c84e', { w: 5, sw: 4 })}${vol(box(95, 8, 34, 15, 6), '#c98f62', { w: 3, sw: 4 })}</g>` + vol('M46 104Q48 54 100 54Q152 54 154 104Z', '#fff6e2', { w: 8, sw: 4 }) + vol('M98 55Q124 56 134 72L112 98Q100 82 98 55Z', '#8a93c9', { w: 3, sw: 4 }) + vol(box(40, 102, 120, 40, 6), '#e9b98a', { w: 7, sw: 4 }) + vol('M88 142V122Q100 110 112 122V142Z', '#a9744f', { w: 4, sw: 4 }),
  // Maják: pruhovaná věž se světlem nad vlnami
  lighthouse: () => glow(100, 34, 70, '#fff0a0', 0.8) + vol('M84 30L14 14V50Z', '#ffeeb0', { w: 2, sw: 0 }) + vol('M116 30L186 14V50Z', '#ffeeb0', { w: 2, sw: 0 }) + vol('M80 50H120L134 134H66Z', '#fff6e2', { w: 8, sw: 4 }) + vol('M77 68H123L127 90H73Z', '#e8584a', { w: 5, sw: 4 }) + vol('M70 110H130L134 134H66Z', '#e8584a', { w: 5, sw: 4 }) +
    vol(box(84, 20, 32, 28, 4), '#ffd95c', { w: 4, sw: 4 }) + vol('M78 22Q100-6 122 22Z', '#e8584a', { w: 5, sw: 4 }) + vol(box(72, 44, 56, 10, 4), '#c98f62', { w: 3, sw: 4 }) + vol('M8 126Q30 114 52 126T96 126T140 126T192 126V148H8Z', '#74c0d6', { w: 6, sw: 4 }),
  // Zahrada: vyvýšený záhon se slunečnicí, sazenicí a květinou
  garden: () => glow(100, 50, 84, '#fff6c8', 0.7) + line('M100 100V52', '#5a9e52', 8) + vol('M100 88Q74 88 68 70Q92 66 100 80Z', '#8fce62', { w: 3, sw: 4 }) + vol('M100 82Q126 82 132 64Q108 60 100 74Z', '#8fce62', { w: 3, sw: 4 }) + Array.from({ length: 10 }, (_, k) => `<g transform="rotate(${k * 36} 100 36)">${vol(el(100, 14, 8, 13), '#f7c93e', { w: 2, sw: 3 })}</g>`).join('') + vol(el(100, 36, 15), '#8a5a3c', { w: 4, sw: 4 }) +
    line('M44 100V82', '#5a9e52', 7) + vol('M44 86Q24 86 20 70Q40 68 44 82Z', '#8fce62', { w: 3, sw: 4 }) + vol('M44 86Q64 86 68 72Q48 68 44 82Z', '#a9dc74', { w: 3, sw: 4 }) + flower(158, 82, '#f7a3cb', 1.1) + vol('M22 94H178L186 112H14Z', '#7d5236', { w: 5, sw: 4 }) + vol(box(12, 108, 176, 38, 8), '#d08a55', { w: 7, sw: 4 }) + line('M70 110V144M130 110V144', PLUM, 3),
  house: () => glow(100, 70, 90, '#fff6c8', 0.7) + at(34, 130, 0.42, tree('#f0995a', 3)) + at(168, 132, 0.4, tree('#f0c25a', 6)) + at(100, 134, 0.5, cottageArt(0, 0)),
  meadow: () => glow(100, 60, 80, '#fff6c8', 0.7) + vol('M6 144Q14 84 100 80Q186 84 194 144Q100 156 6 144Z', '#a9dc74', { w: 9 }) + at(52, 118, 0.62, mushroom('#e8584a')) + flower(152, 98, '#f7a3cb', 0.95) + flower(174, 114, '#f7d86a', 0.7) + grass(24, 128, 0.8) + grass(186, 138, 0.7) +
    `<g fill="${PLUM}" opacity=".82"><ellipse cx="102" cy="122" rx="14" ry="11"/><circle cx="84" cy="108" r="6"/><circle cx="96" cy="100" r="6.4"/><circle cx="109" cy="100" r="6.4"/><circle cx="120" cy="108" r="6"/></g>`,
};
// Místa na ostrově, která kartičku dřív neměla
Object.assign(ART, {
  map: () => glow(100, 70, 90, '#fff6c8', 0.7) + at(38, 134, 0.62, tree('#f0995a', 3)) + at(164, 136, 0.6, tree('#f0c25a', 6)) + at(100, 146, 0.78, tree('#8fce62', 4)),
  gallery: () => glow(100, 60, 84, '#fff6c8', 0.7) + vol('M62 74Q58 120 50 146H132Q124 120 122 74Z', '#fff1dc', { w: 8, sw: 4 }) + vol('M78 146V118Q92 100 106 118V146Z', '#a9744f', { w: 4, sw: 4 }) + vol('M12 84Q18 12 92 10Q166 12 172 84Q92 100 12 84Z', '#e8584a', { w: 9, sw: 4 }) +
    [[52, 48, 11], [94, 30, 12], [134, 50, 11], [84, 68, 8]].map(([x, y, r]) => vol(el(x, y, r), '#fffaf0', { w: 2, sw: 3 })).join('') + line('M150 146L166 92L184 146', '#a9744f', 6) + vol(box(146, 92, 42, 34, 4), '#fffaf0', { w: 3, sw: 4 }) + vol(el(160, 106, 7), '#5c8fe6', { w: 1, sw: 0 }) + vol(el(174, 114, 6), '#f2c84e', { w: 1, sw: 0 }),
  gazebo: () => glow(100, 60, 84, '#fff6c8', 0.7) + [38, 80, 120, 162].map((x) => vol(box(x - 5, 64, 10, 64, 3), '#d9a06c', { w: 3, sw: 3 })).join('') + vol(box(30, 104, 140, 12, 4), '#c98f62', { w: 3, sw: 3 }) + vol(box(18, 126, 164, 18, 6), '#a9744f', { w: 5, sw: 4 }) + vol('M12 70Q58 56 90 16H110Q142 56 188 70Q100 82 12 70Z', '#c9804f', { w: 8, sw: 4 }) + bead(100, 12, '#f2c84e') + line('M92 118V88L116 82V112', PLUM, 5) + vol(el(86, 118, 8, 6), '#e8584a', { w: 1, sw: 3 }) + vol(el(110, 112, 8, 6), '#e8584a', { w: 1, sw: 3 }),
});
const cache = {};
export const cardUrl = (k) => (cache[k] ||= still(soft(draw('0 0 200 156', ART[k], 'width="400" height="312"'))));

// Přesýpací hodiny: part = kolik písku je ještě nahoře (1 až 0). Bez čísel, čas je vidět.
export function glassSvg(part) {
  const p = Math.max(0, Math.min(1, part)); const top = 50 - 34 * p; const low = 92 - 30 * (1 - p); const w = (y) => 4 + (50 - y) * 0.62;
  return `<svg viewBox="0 0 64 104" aria-hidden="true"><path d="M10 12Q10 40 28 52Q10 64 10 92H54Q54 64 36 52Q54 40 54 12Z" fill="#eefafc"/>` +
    (p ? `<path d="M${32 - w(top)} ${top}H${32 + w(top)}Q46 44 33 51H31Q18 44 ${32 - w(top)} ${top}Z" fill="#f2c84e"/>` : '') + (p > 0 && p < 1 ? '<path d="M32 50V90" stroke="#f2c84e" stroke-width="3"/>' : '') +
    (p < 1 ? `<path d="M12 92Q18 ${low + 6} 32 ${low}Q46 ${low + 6} 52 92Z" fill="#f2c84e"/>` : '') +
    `<path d="M10 12Q10 40 28 52Q10 64 10 92M54 12Q54 40 36 52Q54 64 54 92" fill="none" stroke="${PLUM}" stroke-width="4"/><rect x="4" y="4" width="56" height="10" rx="5" fill="#c98f62" stroke="${PLUM}" stroke-width="4"/><rect x="4" y="90" width="56" height="10" rx="5" fill="#c98f62" stroke="${PLUM}" stroke-width="4"/></svg>`;
}

// Tabule na náměstíčku: malý obrázek dnešní výpravy (střed x, y), n = kolik má mít zastávek.
export function planBoard(x, y, todo, size) {
  const n = Math.min(4, Math.max(size, todo.length)); const cards = todo.slice(-n); const W = n * 88 + 36;
  const cell = (k) => { const cx = x - ((n - 1) * 88) / 2 + k * 88; const c = cards[k];
    return `<rect x="${cx - 38}" y="${y - 32}" width="76" height="66" rx="12" fill="${c ? '#fffdf8' : '#f3e3c2'}" stroke="${PLUM}" stroke-width="3" ${c ? '' : 'stroke-dasharray="7 7"'}/>` + (c ? `<image href="${cardUrl(c.k)}" x="${cx - 35}" y="${y - 27}" width="70" height="55" opacity="${c.did ? 0.5 : 1}"/>` : '') + (c?.did ? `<circle cx="${cx + 26}" cy="${y + 24}" r="14" fill="#6bb56e" stroke="${PLUM}" stroke-width="3"/><path d="M${cx + 19} ${y + 24}l5 6l9-11" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''); };
  return `<g class="wm-place" data-go="plan" role="button" aria-label="Dnešní výprava"><g class="wm-sign"><rect x="${x - W / 2}" y="${y - 50}" width="${W}" height="102" rx="20" fill="#c98f62" stroke="${PLUM}" stroke-width="4"/><rect x="${x - W / 2 + 9}" y="${y - 41}" width="${W - 18}" height="84" rx="13" fill="#fdf1d6"/>${Array.from({ length: n }, (_, k) => cell(k)).join('')}</g><rect x="${x - W / 2 - 14}" y="${y - 60}" width="${W + 28}" height="124" fill-opacity="0"/></g>`;
}
