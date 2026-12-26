// Kresby do zahrady a jejích lekcí: rostliny v pěti stupních růstu, semínka, části rostliny, postava, strašák a ikony lekcí.
// Velké věci (krajina, kůlna, skleník, šnek) jsou malované obrázky v img/zahrada a img/snek, jejich předloha je tools/art-garden.js.
import { draw, vol, line, el, box, at, still, stone, shadow } from './art.js';
import { ZVIRATA } from './words/zvirata.js';
import { JIDLO, PRIRODA } from './words/priroda.js';
import { LIDE, TELO, VECI } from './words/veci.js';

export const INK = '#5b3a52'; const V = (d, c, o = {}) => vol(d, c, { w: 6, sw: 4.5, ink: INK, ...o }); const L = (d, w = 5, c = INK, a = 1) => line(d, c, w, a);
const stalk = (d, w = 8, c = '#6fb35a') => line(d, INK, w + 7) + line(d, c, w); const turn = (x, y, r, s, b) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${b}</g>`;
const WORDS = Object.fromEntries([ZVIRATA, JIDLO, PRIRODA, LIDE, TELO, VECI].flat().map(([id, , , art]) => [id, art])); const word = (id, x, y, s) => at(x, y, s, typeof WORDS[id] === 'function' ? WORDS[id]() : ''); // obrázek ke slovu jako část kresby
const leaf = (x, y, r, s = 1, c = '#7cc05e') => turn(x, y, r, s, V('M0 0Q14-34 58-30Q50 8 0 0Z', c, { w: 4, sw: 4 / s + 0.5 }) + L('M6-3Q26-10 44-22', 2.6, '#3f8a3f', 0.7));
const rays = (x, y, n, r0, r1, w, c) => Array.from({ length: n }, (_, i) => turn(x, y, (i * 360) / n, 1, V(el(0, -(r0 + r1) / 2, w, (r1 - r0) / 2), c, { w: 3, sw: 3.5 }))).join('');
const bloom = {
  sedmikraska: (x, y, s) => turn(x, y, 0, s, rays(0, 0, 11, 10, 34, 7, '#fffdf8') + V(el(0, 0, 13), '#ffd45e', { w: 4, sw: 3.5 })),
  slunecnice: (x, y, s) => turn(x, y, 0, s, rays(0, 0, 14, 18, 50, 9.5, '#ffc93c') + V(el(0, 0, 25), '#8a5530', { w: 6, tex: [[-8, -6], [6, -9], [10, 6], [-5, 9], [0, 0]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3" fill="#5e3822"/>`).join('') })),
  tulipan: (x, y, s) => turn(x, y, 0, s, V('M-26-30Q-14-22-10-36Q0-52 10-36Q14-22 26-30Q34 10 0 20Q-34 10-26-30Z', '#f0708a', { w: 7 }) + L('M-10-34Q-8-6 0 14M10-34Q8-6 0 14', 3, '#b8405e', 0.7)),
  ruze: (x, y, s) => turn(x, y, 0, s, V(el(0, 0, 30), '#ef6f7c', { w: 7 }) + L('M-14-6Q0-22 14-4Q10 12-4 8Q-12 0-2-4M-24 6Q0 32 24 4', 4, '#a83a50', 0.8)),
  zvonek: (x, y, s) => turn(x, y, 0, s, V('M-22-18Q0-38 22-18L28 20Q14 10 9 24Q0 10-9 24Q-14 10-28 20Z', '#9a8df0', { w: 6 })),
};
export const flowerArt = (k) => still(draw('0 0 120 200', () => stalk('M60 196Q56 130 60 70') + leaf(60, 160, 10, 0.7) + bloom[k](60, 56, 1.04), 'width="240" height="400"'));
const pod = (x, y, r, s = 1) => turn(x, y, r, s, V('M0 0Q18 6 20 40Q20 66 6 74Q-8 50-6 26Z', '#8fcf6a', { w: 4 }) + L('M6 20q4 6 0 12M8 42q4 6 0 12', 3, '#4f9a47')); const berry = (x, y, r, c) => V(el(x, y, r), c, { w: 5 }) + `<ellipse cx="${x - r * 0.35}" cy="${y - r * 0.4}" rx="${r * 0.25}" ry="${r * 0.18}" fill="#fff" opacity=".8"/>`;

// ---------- Rostliny v poli 200 × 300, ze země vyrůstají ve výšce 288. Stupeň 0 = hromádka hlíny, 4 = dorostlá. ----------
export const KINDS = { sedmikraska: ['Sedmikráska', 'sedmikrásku'], fazole: ['Fazole', 'fazoli'], slunecnice: ['Slunečnice', 'slunečnici'], rajce: ['Rajče', 'rajče'], jahoda: ['Jahoda', 'jahodu'], tulipan: ['Tulipán', 'tulipán'] };
export const FLOWERS = ['sedmikraska', 'slunecnice', 'tulipan'];
const mound = () => V('M58 292Q70 262 100 262Q132 262 142 292Z', '#8a5a3e', { w: 5 }); const sprout = () => stalk('M100 290Q100 268 100 250', 6) + leaf(100, 254, -4, 0.62) + turn(100, 254, 0, 1, `<g transform="scale(-1 1)">${leaf(0, 0, -4, 0.62)}</g>`);
const tall = (h, n, w = 8) => stalk(`M100 290Q94 ${290 - h / 2} 100 ${290 - h}`, w) + Array.from({ length: n }, (_, i) => { const y = 282 - ((i + 0.6) * (h * 0.8)) / n; return i % 2 ? `<g transform="translate(200 0) scale(-1 1)">${leaf(100, y, 0, 0.9)}</g>` : leaf(100, y, 0, 0.9); }).join('');
const bud = (x, y, c) => V(`M${x - 13} ${y + 10}Q${x - 14} ${y - 18} ${x} ${y - 26}Q${x + 14} ${y - 18} ${x + 13} ${y + 10}Z`, '#7cc05e', { w: 4 }) + V(`M${x - 7} ${y - 14}Q${x} ${y - 32} ${x + 7} ${y - 14}Z`, c, { w: 2, sw: 3.5 });
const GROW = {
  sedmikraska: [() => tall(56, 3, 5), () => tall(92, 3, 5) + bud(100, 194, '#fff'), () => tall(104, 3, 6) + stalk('M100 270Q70 250 62 214M100 262Q134 240 140 206', 5) + bloom.sedmikraska(100, 180, 0.95) + bloom.sedmikraska(58, 210, 0.66) + bloom.sedmikraska(144, 202, 0.7)],
  slunecnice: [() => tall(96, 3), () => tall(176, 5) + bud(100, 108, '#ffc93c'), () => tall(214, 5, 10) + bloom.slunecnice(100, 62, 1.12)],
  fazole: [() => tall(86, 3), () => tall(160, 5) + berry(74, 170, 8, '#fff') + berry(132, 142, 8, '#fff') + berry(100, 122, 8, '#fff'), () => line('M122 292V40', INK, 11) + line('M122 292V40', '#c98f62', 5) + stalk('M100 290Q76 250 120 216Q160 184 108 150Q76 118 122 84Q142 66 122 48') + leaf(92, 252, 176, 0.8) + leaf(134, 190, -10, 0.9) + leaf(94, 138, 172, 0.8) + leaf(126, 78, -20, 0.8) + pod(76, 176, 12, 0.95) + pod(142, 108, -14, 0.95) + pod(140, 214, -8, 0.85)],
  rajce: [() => tall(80, 3), () => tall(140, 4) + berry(70, 190, 8, '#ffe07a') + berry(134, 160, 8, '#ffe07a'), () => tall(196, 6, 9) + berry(62, 214, 21, '#e8483a') + berry(140, 184, 22, '#e8483a') + berry(70, 146, 17, '#f0843a') + berry(126, 112, 13, '#a9cf5a')],
  jahoda: [() => stalk('M100 290Q80 250 62 246M100 290Q118 250 140 244', 5) + leaf(66, 250, -14, 0.8) + leaf(116, 252, -4, 0.9) + leaf(90, 250, 200, 0.9), () => leaf(70, 256, 190, 1) + leaf(124, 256, -6, 1) + leaf(96, 262, -50, 1) + bloom.sedmikraska(74, 216, 0.6) + bloom.sedmikraska(134, 208, 0.6), () => leaf(70, 246, 190, 1.2) + leaf(124, 246, -6, 1.2) + leaf(94, 246, -56, 1.2) + [[58, 262], [104, 274], [150, 260]].map(([x, y]) => stalk(`M100 244Q${(x + 100) / 2} 226 ${x} ${y - 14}`, 3.5) + V(`M${x - 17} ${y - 10}Q${x} ${y - 22} ${x + 17} ${y - 10}Q${x + 14} ${y + 14} ${x} ${y + 20}Q${x - 14} ${y + 14} ${x - 17} ${y - 10}Z`, '#e8483a', { w: 4 }) + [[-6, 0], [5, -3], [0, 8]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="1.9" fill="#ffe9a0"/>`).join('')).join('')],
  tulipan: [() => stalk('M100 290V262', 6) + leaf(98, 288, -58, 1) + `<g transform="translate(200 0) scale(-1 1)">${leaf(98, 288, -58, 0.9)}</g>`, () => stalk('M100 290V200') + leaf(98, 288, -58, 1.5) + `<g transform="translate(200 0) scale(-1 1)">${leaf(98, 288, -58, 1.3)}</g>` + bud(100, 194, '#f0708a'), () => stalk('M100 290V160') + leaf(98, 288, -58, 1.8) + `<g transform="translate(200 0) scale(-1 1)">${leaf(98, 288, -58, 1.6)}</g>` + bloom.tulipan(100, 140, 1.25)],
};
const plantBody = (k, s) => (s === 0 ? '' : s === 1 ? sprout() : GROW[k][s - 2]()); const cache = {}; const kept = (key, make) => (cache[key] ||= still(make()));
export const plantPic = (k, s) => kept(`p${k}${s}`, () => draw('0 0 200 300', () => mound() + plantBody(k, s), 'width="400" height="600"'));

// ---------- Pohled pod zem: hlína od výšky 170, stupně 0 až 4 ----------
const earth = `<rect width="200" height="300" fill="#dff0f6"/><path d="M0 170Q50 162 100 170T200 168V300H0Z" fill="#a5714d" stroke="${INK}" stroke-width="4"/>` + [[24, 206], [60, 276], [160, 200], [178, 262], [30, 250], [140, 284]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="${5 + (i % 3)}" ry="4" fill="${i % 2 ? '#80553a' : '#c08a62'}"/>`).join('');
const beanSeed = (x, y, r = 0) => turn(x, y, r, 1, V('M-20-4Q-16-18 0-14Q18-16 21-2Q20 14 4 14Q-2 8-8 14Q-22 12-20-4Z', '#b0563e', { w: 4 })); const sunSeed = (x, y, r = 0) => turn(x, y, r, 1, V('M0-22Q16-2 12 14Q0 24-12 14Q-16-2 0-22Z', '#4b4350', { w: 3 }) + L('M-5-6Q-8 6-6 15M5-6Q8 6 6 15', 3, '#fff6e2'));
const root = (d) => line(d, INK, 9) + line(d, '#f3e2c0', 4.5); const SEED = { fazole: beanSeed, slunecnice: sunSeed };
const UNDER = [
  (k) => SEED[k](100, 226), (k) => root('M104 234Q112 256 104 276M108 256Q120 262 126 272') + SEED[k](100, 226), (k) => root('M102 236Q108 262 102 290M106 258Q124 264 132 280M103 268Q84 272 76 284') + stalk('M98 218Q92 190 108 184Q120 184 116 198', 5) + SEED[k](100, 228),
  (k) => root('M100 200Q104 250 100 292M102 240Q126 248 138 272M101 252Q78 256 64 280') + stalk('M100 204V136', 6) + leaf(100, 140, -4, 0.75) + `<g transform="translate(200 0) scale(-1 1)">${leaf(100, 140, -4, 0.75)}</g>`,
  (k) => root('M100 190Q104 250 100 294M102 214Q136 226 156 262M101 230Q70 236 46 270M102 256Q124 266 130 290M101 262Q82 270 78 292') + `<g transform="translate(44 9) scale(.56)">${plantBody(k, 4)}</g>`,
];
export const underPic = (k, s) => kept(`u${k}${s}`, () => draw('0 0 200 300', () => earth + UNDER[s](k), 'width="400" height="600"'));

// ---------- Jablko od květu po plod (předvádí šnek) ----------
export const applePic = (s) => kept(`a${s}`, () => draw('0 0 200 300', () => `<rect width="200" height="300" fill="#dff0f6"/>` + stalk('M-10 60Q90 70 150 30', 14, '#a9744f') + leaf(120, 48, 20, 1.1) + stalk('M90 66Q96 90 96 118', 4) + [() => rays(96, 150, 5, 8, 44, 17, '#ffd3e2') + V(el(96, 150, 12), '#ffd45e', { w: 3 }), () => berry(96, 146, 24, '#a9cf5a'), () => berry(96, 172, 54, '#e8483a')][s](), 'width="400" height="600"'));

// ---------- Semínka a z čeho co vyroste (pole 120 × 120) ----------
const sq = (key, f) => kept(key, () => draw('0 0 120 120', f, 'width="240" height="240"'));
const SEEDS = {
  fazole: () => turn(60, 60, -14, 2.2, beanSeed(0, 0)), slunecnice: () => turn(60, 60, 14, 2.1, sunSeed(0, 0)), jablko: () => [[42, 66, -18], [76, 58, 20]].map(([x, y, r]) => turn(x, y, r, 1, V('M0-32Q22 0 14 20Q0 32-14 20Q-22 0 0-32Z', '#7a4428', { w: 5 }))).join(''), dyne: () => turn(60, 60, 24, 1, V('M0-44Q32-6 24 26Q0 46-24 26Q-32-6 0-44Z', '#fbeecb', { w: 7 }) + L('M0-28Q18 0 14 20Q0 30-14 20Q-18 0 0-28', 3, '#d9bd84')),
  dub: () => V('M30 58Q32 104 60 110Q88 104 90 58Z', '#c98f4e', { w: 8 }) + V('M22 60Q24 24 60 24Q96 24 98 60Q60 72 22 60Z', '#8a5f3a', { w: 6, tex: L('M34 40l12 14M52 32l12 26M74 34l8 22', 4, '#5e3f24', 0.7) }) + L('M60 24V8', 9), kastan: () => V('M60 20Q108 26 104 70Q96 106 60 104Q22 104 16 70Q14 26 60 20Z', '#8a4a2a', { w: 10 }) + `<path d="M34 84Q60 70 88 84Q78 104 60 104Q42 104 34 84Z" fill="#e8c99a"/>`,
};
const oak = () => stalk('M60 114V66', 14, '#a9744f') + [[36, 52, 26], [84, 52, 26], [60, 32, 30]].map(([x, y, r]) => V(el(x, y, r), '#8fc26a')).join('') + [[40, 60], [82, 46], [62, 30]].map(([x, y]) => at(x - 9, y - 9, 0.16, SEEDS.dub())).join('');
const chestnutTree = () => stalk('M60 114V66', 14, '#a9744f') + V(el(60, 46, 46, 38), '#7fb05a') + [[36, 50], [62, 30], [84, 54]].map(([x, y]) => rays(x, y, 8, 4, 12, 2.5, '#a9cf5a')).join('');
export const seedPic = (k) => sq(`s${k}`, SEEDS[k]);
const BORN = { fazole: () => at(18, -4, 0.41, plantBody('fazole', 4)), slunecnice: () => at(18, -2, 0.42, plantBody('slunecnice', 4)), jablko: () => word('jablko', 10, 10, 1), dyne: () => word('dyne', 10, 10, 1), dub: oak, kastan: chestnutTree };
export const bornPic = (k) => sq(`b${k}`, BORN[k]);

// ---------- Rajčatový keř po částech, pole 400 × 520, země ve výšce 380 ----------
export const PARTS = {
  koren: { name: 'kořen', at: [200, 440], art: () => root('M200 372Q208 430 198 508M202 396Q252 406 290 456M200 410Q148 416 108 462M204 440Q240 456 250 500M200 446Q164 460 152 504') },
  stonek: { name: 'stonek', at: [200, 246], art: () => stalk('M200 384Q186 250 200 128M198 300Q242 284 272 232', 14) },
  list: { name: 'list', at: [104, 262], art: () => leaf(194, 296, 196, 1.9) + leaf(194, 226, 204, 1.5) },
  kvet: { name: 'květ', at: [200, 92], art: () => turn(200, 92, 0, 1.25, rays(0, 0, 6, 8, 40, 11, '#ffe07a') + V(el(0, 0, 13), '#f2a93c', { w: 4 })) },
  plod: { name: 'plod', at: [292, 266], art: () => berry(290, 268, 42, '#e8483a') + turn(290, 230, 0, 1, rays(0, 0, 5, 2, 20, 5, '#5fa84e')) },
};
const plantVb = (body) => draw('0 0 400 520', () => `<path d="M0 380Q100 372 200 380T400 378V520H0Z" fill="#a5714d" stroke="${INK}" stroke-width="4"/>` + body(), 'width="100%" height="100%"');
export const plantScene = (have, ghost = []) => plantVb(() => ghost.map((k) => `<g opacity=".17" style="filter:grayscale(1)">${PARTS[k].art()}</g>`).join('') + ['koren', 'stonek', 'list', 'plod', 'kvet'].filter((k) => have.includes(k)).map((k) => `<g data-p="${k}">${PARTS[k].art()}</g>`).join(''));
const VIEW = { koren: '90 360 220 160', stonek: '120 110 180 290', list: '60 150 160 180', kvet: '136 28 128 128', plod: '236 200 108 122' };
export const partPic = (k) => kept(`c${k}`, () => draw(VIEW[k], PARTS[k].art, 'width="260" height="260"'));
export const treeScene = () => plantVb(() => stalk('M200 384Q188 300 200 210', 50, '#a9744f') + V(el(130, 160, 84, 74), '#8fc26a', { w: 14 }) + V(el(274, 160, 84, 74), '#8fc26a', { w: 14 }) + V(el(200, 104, 92, 82), '#9ccf74', { w: 14 }));

// ---------- Květináč na pokus: jak rostlina vypadá po dnech se světlem a vodou ----------
export function potScene({ light = true, water = true, day = 0, big = true, roots = false, kind = 0, happy = false }) {
  return draw('0 0 220 300', () => { const h = 44 + day * (light ? 18 : 27); const c = light ? (water ? '#6fb35a' : day > 2 ? '#b9a85a' : '#8fb35a') : day > 1 ? '#e3dc94' : '#b9cf78'; const dry = !water && day > 1; const lean = dry ? 26 + day * 5 : light ? 0 : 14; const top = [110 + lean, 214 - h * (dry ? 0.72 : 1)];
    const stem = `M110 216Q${110 - (dry ? 6 : 0)} ${216 - h * 0.7} ${top[0]} ${top[1]}`; const n = light ? 2 + Math.min(4, day) : 2 + (day > 2); const s = light ? 0.9 : 0.5; let leaves = '';
    for (let i = 0; i < n; i++) { const y = 208 - ((i + 0.7) * (208 - top[1])) / n; const x = 110 + (lean * (i + 0.7)) / n / (dry ? 1.2 : 1); const r = dry ? 58 : light ? -6 : 14; leaves += i % 2 ? turn(x, y, 0, 1, `<g transform="scale(-1 1)">${leaf(0, 0, r, s, c)}</g>`) : leaf(x, y, r, s, c); }
    const done = light && water && (day >= 5 || happy) ? turn(top[0], top[1] - 12, 0, 0.9, (kind ? bloom.tulipan : bloom.sedmikraska)(0, 0, 1)) : ''; const w = big ? 62 : 38;
    return shadow(110, 290, 74, 9) + stalk(stem, light ? 8 : 5, c) + leaves + done + V(`M${110 - w} 220H${110 + w}L${110 + w * 0.76} 290H${110 - w * 0.76}Z`, '#e08a5a', { w: 9 }) + V(box(110 - w - 8, 206, 2 * w + 16, 24, 7), '#eb9c6c') + (dry ? L(`M${110 - w + 8} 212l12 8l8-7l14 8`, 3) : '') + (roots ? root(`M${110 - 20} 288q-8 8-24 6M110 290q2 8 10 8M${110 + 20} 288q8 8 26 5M${110 - w * 0.8} 262q-14 4-16 18M${110 + w * 0.8} 256q16 4 18 20`) : ''); }, 'width="100%" height="100%"');
}

// ---------- Postava, pole 300 × 460 ----------
const SKIN = '#f3c9a0';
export const BODY = {
  nohy: { name: 'nohy', at: [150, 368], art: () => V('M112 268H148L144 416H108Z', '#5a8fd0', { w: 8 }) + V('M152 268H188L192 416H156Z', '#5a8fd0', { w: 8 }) + V('M106 412H146V436H84Q84 418 106 412Z', '#e8705a') + V('M154 412H194Q216 418 216 436H154Z', '#e8705a') },
  ruce: { name: 'ruce', at: [150, 214], art: () => [1, -1].map((k) => `<g transform="translate(${k < 0 ? 300 : 0} 0) scale(${k} 1)">${V('M112 160Q84 168 66 214Q50 250 40 262L62 280Q84 262 96 232L118 200Z', '#f2c84e', { w: 7 })}${V(el(46, 276, 19), SKIN, { w: 5 })}</g>`).join('') },
  trup: { name: 'trup', at: [150, 216], art: () => V(box(134, 128, 32, 34, 6), SKIN, { w: 5 }) + V('M106 160Q150 144 194 160L192 276Q150 288 108 276Z', '#f2c84e', { w: 11 }) },
  hlava: { name: 'hlava', at: [150, 82], art: () => V('M80 92Q70 16 150 14Q230 16 220 92Q224 128 206 140H94Q76 128 80 92Z', '#a5683f', { w: 9 }) + V(el(84, 92, 13), SKIN, { w: 4 }) + V(el(216, 92, 13), SKIN, { w: 4 }) + V('M88 80Q92 40 150 40Q208 40 212 80Q214 142 150 144Q86 142 88 80Z', SKIN, { w: 11 }) + V('M88 78Q96 30 160 30Q206 34 212 78Q180 74 160 50Q138 76 88 78Z', '#a5683f', { w: 5 }) + [122, 178].map((x) => `<ellipse cx="${x}" cy="94" rx="7" ry="9" fill="${INK}"/><circle cx="${x + 2}" cy="91" r="2.6" fill="#fff"/>`).join('') + L('M150 98q5 8-2 10M130 120Q150 134 170 120', 4) + '<ellipse cx="106" cy="114" rx="10" ry="6" fill="#f08a7a" opacity=".5"/><ellipse cx="194" cy="114" rx="10" ry="6" fill="#f08a7a" opacity=".5"/>' },
};
const ORDER = ['nohy', 'trup', 'ruce', 'hlava'];
export const bodyScene = (have = ORDER, ghost = [], extra = '') => draw('0 0 300 460', () => shadow(150, 440, 90, 10) + ghost.map((k) => `<g opacity=".16" style="filter:grayscale(1)">${BODY[k].art()}</g>`).join('') + ORDER.filter((k) => have.includes(k)).map((k) => BODY[k].art()).join('') + extra, 'width="100%" height="100%"');
const BVIEW = { nohy: '76 258 148 188', ruce: '16 146 268 156', trup: '96 118 108 172', hlava: '62 4 176 150' }; export const bodyPart = (k) => kept(`t${k}`, () => draw(BVIEW[k], BODY[k].art, 'width="260" height="260"'));
// Obrys postavy, do kterého se kreslí, co je uvnitř nebo kde je pocit cítit
export const SHAPE = 'M150 16Q212 16 212 82Q210 122 176 138L178 156Q214 160 228 186L266 262Q272 288 252 290Q240 290 232 276L200 218L196 280L200 416Q214 420 212 436H156L150 300L144 436H88Q86 420 100 416L104 280L100 218L68 276Q60 290 48 290Q28 288 34 262L72 186Q86 160 122 156L124 138Q90 122 88 82Q88 16 150 16Z';
export const outline = (inside = '', c = '#fdeedd') => draw('0 0 300 460', () => `<path d="${SHAPE}" fill="${c}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${typeof inside === 'function' ? inside() : inside}`, 'width="100%" height="100%"');
export const ORGANS = {
  mozek: { name: 'mozek', at: [150, 56], w: 84, art: () => V('M20 66Q4 50 18 34Q22 12 46 16Q60 4 78 16Q100 14 102 36Q114 54 98 68Q84 82 60 76Q34 84 20 66Z', '#f4a9b8', { w: 6 }) + L('M60 16V74M34 28Q46 36 36 50M84 28Q74 40 86 52', 4, '#b8607a') },
  plice: { name: 'plíce', at: [150, 192], w: 88, art: () => V('M52 30Q20 34 12 84Q12 104 34 100Q52 96 52 74Z', '#f2a08c') + V('M68 30Q100 34 108 84Q108 104 86 100Q68 96 68 74Z', '#f2a08c') + stalk('M60 6V44M60 40L46 56M60 40L74 56', 6, '#cfe0ee') },
  srdce: { name: 'srdce', at: [162, 214], w: 46, art: () => V('M60 104Q6 66 14 34Q24 8 60 34Q96 8 106 34Q114 66 60 104Z', '#e8483a', { w: 9 }) },
  zaludek: { name: 'žaludek', at: [150, 258], w: 60, art: () => V('M34 8H54Q54 34 78 32Q110 38 104 72Q92 108 54 104Q26 100 14 112L4 96Q26 84 32 60Q36 34 34 8Z', '#f0b070', { w: 8 }) },
  kosti: { name: 'kosti', at: [172, 356], w: 60, art: () => word('kost', 10, 10, 1) },
};
export const insides = (have, ghost = []) => outline(() => [...ghost.map((k) => [k, 0.16]), ...have.map((k) => [k, 1])].sort((a, b) => ['plice', 'srdce', 'zaludek', 'mozek'].indexOf(a[0]) - ['plice', 'srdce', 'zaludek', 'mozek'].indexOf(b[0])).map(([k, a]) => { const q = ORGANS[k]; const s = q.w / 120; return `<g opacity="${a}">${at(q.at[0] - q.w / 2, q.at[1] - q.w / 2, s, q.art())}</g>`; }).join(''));
export const organPic = (k) => sq(`o${k}`, ORGANS[k].art);

// ---------- Strašák: každou část jde ťuknutím vyměnit ----------
export const SCARE = { hat: 4, face: 4, coat: 5, arms: 3 }; const COAT = ['#e8705a', '#5a8fd0', '#6fb35a', '#a07ac2', '#f2b03c'];
export const scarecrow = ({ hat = 0, face = 0, coat = 0, arms = 0 } = {}) => draw('0 0 300 460', () => {
  const straw = (x, y, r) => turn(x, y, r, 1, L('M0 0L-16 26M0 0L-5 32M0 0L7 31M0 0L18 25', 6, '#e8bf5a')); const c = COAT[coat]; const lift = [0, -30, 24][arms];
  return shadow(150, 448, 70, 9) + V(box(140, 270, 20, 180, 5), '#b57d52') + `<g data-part="arms">${line(`M34 ${206 + lift}L150 194L266 ${206 + lift}`, INK, 19)}${line(`M34 ${206 + lift}L150 194L266 ${206 + lift}`, '#b57d52', 11)}${straw(32, 206 + lift, 40)}${straw(268, 206 + lift, -40)}${V(`M150 166Q${96} 168 58 ${188 + lift}L64 ${228 + lift}Q100 218 150 220Q200 218 236 ${228 + lift}L242 ${188 + lift}Q204 168 150 166Z`, c, { w: 9 })}</g>` +
    `<g data-part="coat">${V('M104 176Q150 162 196 176L210 318Q150 336 90 318Z', c, { w: 13 })}${V(box(110, 262, 34, 32, 4), ['#f2c84e', '#f7a8c0', '#8fd0e0', '#ffe07a', '#e8705a'][coat], { w: 4 })}${L('M150 176V322', 4)}${[210, 244, 282].map((y) => `<circle cx="162" cy="${y}" r="6" fill="#fff6e2" stroke="${INK}" stroke-width="3.5"/>`).join('')}${straw(112, 318, 6)}${straw(186, 318, -6)}</g>` +
    `<g data-part="face">${V(el(150, 108, 54, 52), '#f0d9a0', { w: 11 })}${[[() => L('M118 128Q150 156 182 128', 6), 0], [() => V('M120 124H180Q176 154 150 154Q124 154 120 124Z', '#a8405a', { w: 2 }), 0], [() => L('M122 132l10 8l10-8l10 8l10-8l10 8l8-8', 5), 0], [() => V(el(150, 136, 11, 13), '#a8405a', { w: 2 }), 0]][face][0]()}${[[128, 172], [128, 172], [126, 174], [128, 172]][face].map((x) => (face === 2 ? L(`M${x - 11} 100q11-13 22 0`, 6) : V(el(x, 100, face === 3 ? 12 : 9), face === 3 ? '#fff' : '#3b2a3a', { w: 1 }) + (face === 3 ? `<circle cx="${x}" cy="102" r="4.5" fill="${INK}"/>` : ''))).join('')}${V('M150 106L176 116L150 122Z', '#f0843a', { w: 2, sw: 3.5 })}</g>` +
    `<g data-part="hat">${[() => V('M70 74Q150 52 230 74Q236 88 220 88Q150 72 80 88Q64 88 70 74Z', '#d9a55a') + V('M104 70L122 18H178L196 70Q150 58 104 70Z', '#e3b56a', { w: 8 }) + L('M108 60Q150 48 192 60', 9, '#e8483a'), () => V('M92 82Q92 24 150 24Q208 24 208 82Q150 64 92 82Z', '#5a8fd0', { w: 9 }) + V(el(150, 20, 15), '#fff6e2'), () => V('M98 78L140 4L204 78Q150 62 98 78Z', '#8d63c9', { w: 9 }) + [[132, 48], [158, 58], [146, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#ffe07a"/>`).join(''), () => leaf(120, 66, 196, 1) + leaf(176, 64, -14, 1) + bloom.sedmikraska(120, 60, 0.75) + bloom.ruze(150, 52, 0.75) + bloom.sedmikraska(180, 60, 0.75)][hat]()}</g>`; }, 'width="100%" height="100%"');

// ---------- Ostatní věci ----------
const BITS = {
  kamen: () => at(60, 66, 0.98, stone('#b3bccb', false)), konev: () => stalk('M84 36Q114 30 108 64Q104 84 88 82', 7, '#7fb6e2') + V('M42 66L14 38L24 30L52 52Z', '#7fb6e2') + V('M36 36H90L95 94Q64 104 32 94Z', '#7fb6e2', { w: 8 }) + V(el(18, 32, 11), '#a9d4f0', { w: 3 }), lopatka: () => V('M44 8H76V22H44Z', '#c98f62') + stalk('M60 22V62', 9, '#c98f62') + V('M36 60H84V84Q78 108 60 114Q42 108 36 84Z', '#9aa7b8', { w: 8 }),
  hlina: () => V('M10 104Q22 56 60 52Q100 56 110 104Z', '#8a5a3e', { w: 9 }), zizala: () => line('M14 84Q32 46 52 74T92 56Q106 44 104 30', INK, 24) + line('M14 84Q32 46 52 74T92 56Q106 44 104 30', '#e8a09a', 15) + `<circle cx="103" cy="32" r="3.2" fill="${INK}"/>` + L('M46 62l-6 9M54 71l-5 9M62 74l-1 10', 3, '#b8605e'), msice: () => [[38, 52], [76, 44], [60, 82]].map(([x, y]) => at(x, y, 1, L('M-14 10l-8 8M-2 14v10M12 10l8 8', 3.5) + V(el(0, 0, 17, 13), '#a9d85a', { w: 4 }) + `<circle cx="-9" cy="-3" r="2.8" fill="${INK}"/>` + L('M-14-8l-8-9M-8-11l-3-10', 3))).join(''),
  okno: () => V(box(14, 12, 92, 92, 8), '#bfe3f2', { w: 6 }) + V(el(80, 38, 13), '#ffd45e', { w: 3 }) + L('M60 12V104M14 58H106', 7) + V(box(6, 100, 108, 14, 5), '#dba679'), skrin: () => V(box(18, 8, 84, 104, 7), '#a9744f', { w: 9 }) + V(box(28, 18, 64, 84, 5), '#4b3a4e', { w: 6 }) + `<circle cx="84" cy="60" r="4" fill="#ffd45e"/>`, kvetinac: () => V('M26 44H94L82 108H38Z', '#e08a5a', { w: 9 }) + V(box(18, 26, 84, 24, 7), '#eb9c6c'), jazyk: () => V('M14 40Q60 18 106 40Q104 82 60 84Q16 82 14 40Z', '#a8405a') + V('M34 58Q60 44 86 58V80Q84 110 60 110Q36 110 34 80Z', '#ff8fa3', { w: 7 }) + L('M60 62V92', 4, '#c25a76'),
  slunce: () => word('slunce', 10, 10, 1), kos: () => word('kosik', 10, 10, 1),
}; export const bit = (k) => sq(`x${k}`, BITS[k]);
export const HERBS = { mata: ['Máta', 'Máta voní svěže. Přidává se do čaje.', () => tall(150, 7, 6)], levandule: ['Levandule', 'Levandule voní sladce a mají ji rády včely.', () => [70, 100, 130].map((x, i) => stalk(`M100 290Q${x} 230 ${x} ${130 - (i % 2) * 24}`, 4) + Array.from({ length: 6 }, (_, k) => V(el(x + (k % 2 ? 7 : -7), 130 - (i % 2) * 24 + k * 12, 9, 7), '#a99af0', { w: 2, sw: 3 })).join('')).join('')], pazitka: ['Pažitka', 'Pažitka chutná trochu jako cibule. Dává se na chleba s máslem.', () => [60, 76, 90, 104, 120, 138].map((x, i) => stalk(`M100 290Q${(x + 100) / 2} 220 ${x} ${150 + (i % 3) * 16}`, 5)).join('')] };
export const herbPic = (k) => kept(`h${k}`, () => draw('0 0 200 360', () => HERBS[k][2]() + V('M46 290H154L138 352H62Z', '#e08a5a', { w: 9 }) + V(box(36, 270, 128, 28, 8), '#eb9c6c'), 'width="300" height="540"'));

// ---------- Ikony lekcí, pole 300 × 300 ----------
const ICON = {
  zive: () => word('kote', 20, 26, 1.5) + at(208, 210, 1.15, stone('#b3bccb', false)), rust: () => at(-14, 90, 0.7, mound() + sprout()) + at(108, 14, 0.94, mound() + plantBody('slunecnice', 4)), casti: () => at(28, 6, 0.56, Object.values(PARTS).map((p) => p.art()).join('')) + '', potreby: () => word('slunce', 12, 10, 1.25) + at(150, 20, 1.15, BITS.konev()) + at(90, 120, 0.62, mound() + plantBody('tulipan', 4)), pomocnici: () => word('vcela', 24, 20, 1.45) + word('beruska', 150, 140, 1.35), telo: () => at(58, 8, 0.62, ORDER.map((k) => BODY[k].art()).join('')),
  smysly: () => word('oko', 20, 24, 1.2) + word('ucho', 160, 24, 1.15) + word('nos', 26, 160, 1.1) + word('ruka', 156, 152, 1.25), den: () => word('slunce', 14, 14, 1.4) + word('spanek', 158, 20, 1.1) + word('jablko', 40, 160, 1.15) + word('bezec', 160, 150, 1.3), pocity: () => word('srdce', 60, 62, 1.8), pomoc: () => bloom.sedmikraska(150, 120, 2.4) + stalk('M150 206V288', 10) + leaf(150, 270, -4, 1.4),
}; export const gardenPic = (id) => kept(`i${id}`, () => draw('0 0 300 300', ICON[id], 'width="300" height="300"'));
