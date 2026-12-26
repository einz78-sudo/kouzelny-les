// Přístav s tržištěm: molo s mořem, Claudiina loď (škola), stánek, prasátko a miska. Peče je tools/bake.js do img/pristav/.
import { draw, vol, el, box, line, at, cloud, lin, rng, shadow } from '../js/art.js';

const INK = '#2a2233'; const RAIN = ['#f0958a', '#f2c46a', '#f3e08a', '#a8d6a0', '#9accea', '#b9a6e0', '#f0a8c8']; // pruhy jako na Claudii
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const gull = (x, y, s) => line(`M${x - 26 * s} ${y - 8 * s}Q${x - 12 * s} ${y - 16 * s} ${x} ${y}Q${x + 12 * s} ${y - 16 * s} ${x + 26 * s} ${y - 8 * s}`, '#6d7690', 5 * s);
const bollard = (x, y, s = 1) => at(x, y, s, shadow(0, 4, 46, 12) + vol(box(-24, -84, 48, 88, 14), '#a9744f', { w: 8 }) + vol(box(-32, -100, 64, 24, 11), '#8a5a3c', { w: 5 }) + vol(box(-30, -50, 60, 13, 6), '#f3e2b8', { w: 3, sw: 4 }) + vol(box(-30, -36, 60, 13, 6), '#f3e2b8', { w: 3, sw: 4 }));

export function harbourArt(tall) {
  const [W, H] = tall ? [1000, 1400] : [1600, 1112]; const sea = tall ? 430 : 360; const pier = tall ? 800 : 640; const R = rng(41);
  const waves = Array.from({ length: tall ? 16 : 24 }, () => { const y = sea + 26 + R() * (pier - sea - 40); const x = R() * W; const k = 0.5 + (y - sea) / 300; return line(`M${x} ${y}q${22 * k} ${-12 * k} ${44 * k} 0q${22 * k} ${12 * k} ${44 * k} 0`, '#ffffff', 4 * k, 0.55); }).join('');
  const rows = []; let y = pier; let hh = 40; while (y < H + 20) { rows.push([y, hh]); y += hh; hh *= 1.16; }
  const planks = rows.map(([py, ph], i) => rect(-20, py, W + 40, ph, ['#d9ab7c', '#d2a273', '#deb285'][i % 3]) + line(`M-20 ${py}H${W + 20}`, '#8a5a3c', 4, 0.75) + [0, 1, 2].map((k) => { const x = ((k + (i % 2 ? 0.25 : 0.6)) * W) / 3; return line(`M${x} ${py}V${py + ph}`, '#8a5a3c', 3.5, 0.55) + `<circle cx="${x - 12}" cy="${py + ph / 2}" r="3.5" fill="#7a5038" opacity=".6"/><circle cx="${x + 12}" cy="${py + ph / 2}" r="3.5" fill="#7a5038" opacity=".6"/>`; }).join('')).join('');
  const house = () => at(tall ? 860 : 1440, sea + 6, 0.8, `<path d="M-120 8Q-70-34 0-32Q90-34 130 8Z" fill="#9cc79a"/>` + vol('M-20-20L-14-150H14L20-20Z', '#f7efe2', { w: 6, sw: 4 }) + vol('M-18-60L-16-96H16L18-60Z', '#e2675c', { w: 5, sw: 3 }) + vol(box(-17, -176, 34, 28, 5), '#ffe9a0', { w: 4, sw: 4 }) + vol('M-24-174Q0-206 24-174Z', '#e2675c', { w: 4, sw: 4 }));
  return draw(`0 0 ${W} ${H}`, () => rect(0, 0, W, sea + 4, lin('#bfe3f5', '#fdf3e0', null, 'v')) + (tall ? [[80, 210, 1.2], [620, 130, 0.9]] : [[170, 170, 1.1], [820, 120, 0.9], [1230, 220, 0.8]]).map((c) => cloud(...c, 60)).join('') +
    gull(W * 0.42, sea * 0.42, 1) + gull(W * 0.48, sea * 0.54, 0.7) + house() + rect(0, sea, W, pier - sea + 10, lin('#a5d8e0', '#5eacbe', null, 'v')) + waves + planks +
    line(`M-20 ${pier}H${W + 20}`, INK, 9) + (tall ? [90, 910] : [70, 1530]).map((x) => bollard(x, pier + 40, 1.15)).join(''));
}

// Loď, ve které se učí. Nápis patří na plachtu.
export const shipArt = () => draw('0 0 620 720', () => shadow(310, 690, 270, 26, 0.35) + line('M310 60V560', INK, 26) + line('M310 60V560', '#a9744f', 15) +
  vol('M330 96Q520 180 556 420H330Z', '#fff6e2', { w: 16, tex: RAIN.map((c, i) => `<path d="M330 ${110 + i * 45}H600V${132 + i * 45}H330Z" fill="${c}" opacity=".0"/>`).join('') }) +
  vol('M292 120Q100 200 62 420H292Z', '#fff6e2', { w: 16 }) + RAIN.map((c, i) => vol(`M${312 + i * 0} ${44}L${394} ${66}L312 88Z`, i ? c : '#f0958a', { w: 4 })).slice(0, 1).join('') +
  vol(box(214, 446, 200, 120, 14), '#f7dfb8', { w: 10 }) + vol(box(202, 428, 224, 30, 12), '#e2675c', { w: 5 }) + vol('M284 566V500Q284 474 314 474Q344 474 344 500V566Z', '#7a9ed8', { w: 7 }) + vol(el(244, 506, 17), '#cfeaf7', { w: 4 }) + vol(el(384, 506, 17), '#cfeaf7', { w: 4 }) +
  vol('M26 540Q160 574 310 572Q470 574 596 532Q580 640 500 690H122Q50 640 26 540Z', '#c9804f', { w: 18, tex: RAIN.map((c, i) => `<path d="M0 ${580 + i * 6}" fill="${c}"/>`).join('') + line('M20 598Q310 640 610 590', '#fff0d0', 15) + line('M40 648Q310 680 580 642', '#8a5230', 5, 0.6) }) +
  [170, 310, 450].map((x) => vol(el(x, 652, 15), '#fff0c8', { w: 4, sw: 4 })).join(''));

// Stánek: střecha s Claudiinými pruhy, police a pult. Místa na zboží určuje css/harbour.css.
export const stallArt = () => draw('0 0 900 640', () => shadow(450, 616, 410, 24, 0.4) + vol(box(96, 130, 708, 360, 8), '#f3dfc0', { w: 14, sh: 0.2, tex: [200, 310, 420, 530, 640, 750].map((x) => line(`M${x} 130V500`, '#c9a57c', 3.5, 0.55)).join('') }) +
  vol(box(110, 318, 680, 24, 8), '#b98052', { w: 5 }) + [[70], [796]].map(([x]) => vol(box(x, 120, 36, 500, 10), '#a9744f', { w: 7 })).join('') +
  vol(box(40, 470, 820, 40, 12), '#d9a066', { w: 8 }) + vol(box(62, 506, 776, 110, 8), '#c9804f', { w: 12, tex: [170, 290, 410, 530, 650, 770].map((x) => line(`M${x} 506V620`, '#8a5230', 4, 0.5)).join('') }) +
  Array.from({ length: 9 }, (_, i) => { const a = 70 + i * 84.5; const b = 18 + i * 96; return vol(`M${a} 26H${a + 84.5}L${b + 96} 118Q${b + 96} 162 ${b + 48} 162Q${b} 162 ${b} 118Z`, i % 2 ? '#fff6e2' : [RAIN[0], RAIN[1], RAIN[3], RAIN[4], RAIN[5]][(i / 2) % 5 | 0], { w: 8 }); }).join('') + vol(box(58, 12, 784, 26, 12), '#a9744f', { w: 5 }));

export const pigArt = () => draw('0 0 360 300', () => shadow(180, 278, 130, 16, 0.45) + [96, 224].map((x) => vol(box(x, 214, 46, 62, 14), '#ec9a9f', { w: 6 })).join('') + vol('M66 108Q60 56 104 60Q124 66 126 92Z', '#ec9a9f', { w: 6 }) +
  vol('M40 160Q40 76 170 70Q318 70 318 164Q318 250 180 250Q40 250 40 160Z', '#f7b4b4', { w: 18 }) + line('M316 150q26-8 18-28q-12-10-18 4', INK, 6) + vol(el(64, 168, 34, 28), '#f39aa4', { w: 7 }) + `<ellipse cx="54" cy="168" rx="5" ry="9" fill="${INK}"/><ellipse cx="74" cy="168" rx="5" ry="9" fill="${INK}"/><circle cx="116" cy="138" r="10" fill="${INK}"/><circle cx="119" cy="134" r="3.4" fill="#fff"/><ellipse cx="132" cy="172" rx="16" ry="10" fill="#f0808c" opacity=".55"/>` + line('M92 200Q108 212 122 200', INK, 5) + line('M176 88H238', INK, 13) +
  vol(el(222, 168, 20), '#f3e08a', { w: 5, sw: 3 }));
export const bowlArt = () => draw('0 0 360 220', () => shadow(180, 202, 130, 15, 0.45) + vol('M26 66Q40 200 130 200H230Q320 200 334 66Z', '#8fb8dc', { w: 16, tex: line('M36 116Q180 150 326 116', '#fff6e2', 14) }) + vol(el(180, 66, 154, 32), '#dcecf7', { w: 7 }));
