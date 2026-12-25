// Kresby galerie a mráčku pro tools/bake.js. Kouzelný ostrov (img/ostrov.webp) je obrázek z Gemini.
import { cottageArt } from '../js/scenes.js';
import { draw, vol, el, box, line, at, shadow, lin, cloud } from '../js/art.js';

const INK = '#2a2233';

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
export { cottageArt };
