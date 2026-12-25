// Předloha mapy světa. Z ní tools/bake.js vykreslí obrázky img/svet-sirka.webp a img/svet-vyska.webp.
import { cottageArt } from '../js/scenes.js';
import { draw, vol, el, box, line, at, shadow, glow, lin, tree, pine, flower, mushroom, cloud, grass } from '../js/art.js';
import { ISLES } from '../js/world.js';

const INK = '#2a2233';

// ostrov: mělčina, písek, tráva
const isle = (x, y, rx, ry, c = '#a9dc74') => `<ellipse cx="${x}" cy="${y + ry * 0.42}" rx="${rx * 1.2}" ry="${ry * 1.22}" fill="#bff0f7" opacity=".55"/><ellipse cx="${x}" cy="${y + ry * 0.3}" rx="${rx * 1.1}" ry="${ry * 1.12}" fill="#e6fbff" opacity=".6"/>` +
  vol(el(x, y + ry * 0.2, rx, ry), '#f5dca0', { w: 16 }) + vol(el(x, y, rx * 0.93, ry * 0.88), c, { w: 16, sw: 4, hi: 0.6 });

const pencilPost = (x, y, c, s = 1) => at(x, y, s, shadow(3, 2, 20, 6) + vol('M-11 0V-66L0-92L11-66V0Q0 5-11 0Z', c, { w: 5, sw: 4 }) + vol('M-11-66L0-92L11-66Q0-60-11-66Z', '#f6d7a8', { w: 3, sw: 4 }) + `<path d="M-4-82L0-92L4-82Z" fill="${INK}"/>`);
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

const who = (n, x, y, h, r) => `<image href="/img/${n}.webp" x="${x - (h * r) / 2}" y="${y - h}" width="${h * r}" height="${h}"/>`;
const forestIsle = (x, y) => isle(x, y, 330, 178) +
  at(x - 236, y - 56, 0.86, tree('#f0995a', 3)) + at(x - 128, y - 100, 0.92, pine('#4f9e72')) + at(x + 122, y - 96, 0.98, pine('#468f68')) + at(x + 232, y - 52, 0.9, tree('#f0c25a', 6)) +
  at(x, y + 18, 0.86, cottageArt(0, 0)) + at(x - 214, y + 58, 0.8, mushroom('#e8584a')) + at(x - 262, y + 34, 0.5, mushroom('#f0b04e')) +
  flower(x + 216, y + 30, '#f7a3cb') + flower(x + 256, y + 8, '#f7d86a', 0.8) + grass(x - 60, y + 116) + grass(x + 40, y + 122) +
  shadow(x - 120, y + 110, 58, 12) + who('postavy/posypka', x - 118, y + 114, 132, 0.86) + shadow(x + 124, y + 110, 62, 12) + who('postavy/kumula', x + 124, y + 116, 142, 0.82);
const galleryIsle = (x, y) => isle(x, y, 330, 178, '#c9df8c') +
  at(x - 250, y - 30, 0.82, tree('#f6bcd6', 4)) + at(x + 256, y - 34, 0.8, tree('#cbb2f2', 8)) + at(x, y + 14, 0.92, galleryArt(0, 0)) +
  pencilPost(x - 226, y + 66, '#e8584a') + pencilPost(x - 190, y + 88, '#f2c84e', 0.9) + pencilPost(x + 206, y + 88, '#6bb56e', 0.9) + pencilPost(x + 242, y + 66, '#64aee6') +
  shadow(x + 104, y + 118, 60, 12) + who('muchomurka/postoj', x + 104, y + 124, 178, 0.795);
const foggyIsle = (x, y, body) => isle(x, y, 178, 92, '#b9d8a0') + body(x, y) + [[-120, -10, 120], [110, -20, 125], [0, -70, 130], [-40, 20, 120], [60, 24, 118]].map(([a, b, r]) => glow(x + a, y + b - 14, r, '#f4f6ff', 0.95)).join('');
const ART = { map: forestIsle, gallery: galleryIsle, fog1: (x, y) => foggyIsle(x, y, (a, b) => at(a - 50, b, 0.6, tree('#8fd062', 5)) + at(a + 70, b, 0.6, pine())), fog2: (x, y) => foggyIsle(x, y, (a, b) => at(a, b + 10, 0.5, cottageArt(0, 0))) };

export function worldArt(tall, [X, Y, W, H]) {
  const waves = []; for (let y = Y, r = 0; y < Y + H; y += 74, r++) for (let x = X + (r % 2) * 110; x < X + W; x += 220) waves.push(`M${x} ${y}q18-13 36 0t36 0`);
  return draw(`${X} ${Y} ${W} ${H}`, () => `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#7fcfdd"/>${glow(X + W / 2, Y + H * 0.45, H * 0.8, '#d9f7f6', 0.8)}${line(waves.join(''), '#e9fdff', 4, 0.6)}` +
    line(tall ? 'M620 930Q700 975 620 1020' : 'M786 668Q800 676 814 668', '#fff6d8', 12, 0.95) +
    ISLES.map((s) => ART[s.id](...s[tall ? 'tall' : 'wide'])).join('') +
    cloud(tall ? 30 : 1290, tall ? 420 : 170, 0.9, 0) + cloud(tall ? 800 : 10, tall ? 480 : 440, 0.7, 0));
}
