// Oči, obočí a pusy: nálepky do editoru, zvířátka bez obličeje a velký pohyblivý obličej v lekci Obličeje a nálady.
import { vol, el, line, draw, lin, lite } from './art.js';

const INK = '#5b3a52'; const WHITE = '#ffffff';
// ---- Nálepky. d = [cesta, výplň, tloušťka čáry] v jednotkách, kde je díl široký 100. Stejný popis se kreslí do SVG i na papír. ----
const twice = (f) => [f(-28), f(28)].flat();
const eye = (r, t, p) => (x) => [[el(x, 0, r, t), WHITE, 4], [el(x, 2, p), INK, 0], [el(x + p * 0.35, 2 - p * 0.4, p * 0.35), WHITE, 0]];
export const PARTS = {
  'oci-kulate': { name: 'kulaté oči', h: 46, d: twice(eye(18, 21, 9)) },
  'oci-privrene': { name: 'přivřené oči', h: 34, d: twice((x) => [[`M${x - 19} 0A19 17 0 0 0 ${x + 19} 0Z`, WHITE, 4], [`M${x - 9} 1A9 10 0 0 0 ${x + 9} 1Z`, INK, 0], [`M${x - 22} 0H${x + 22}`, null, 6]]) },
  'oci-zavrene': { name: 'zavřené oči', h: 24, d: twice((x) => [[`M${x - 18} -5Q${x} 15 ${x + 18} -5`, null, 6]]) },
  'oci-jedno': { name: 'jedno oko', w: 0.6, h: 100, d: [[el(0, 0, 46, 46), WHITE, 6], [el(0, 4, 21), INK, 0], [el(8, -5, 7), WHITE, 0]] },
  'oboci-oblouk': { name: 'zvednuté obočí', h: 26, d: twice((x) => [[`M${x - 19} 7Q${x} -14 ${x + 19} 7`, null, 7]]) },
  'oboci-rovne': { name: 'rovné obočí', h: 16, d: twice((x) => [[`M${x - 19} 0H${x + 19}`, null, 7]]) },
  'oboci-ven': { name: 'obočí šikmo ven', h: 28, d: [['M-47 8L-11 -8', null, 7], ['M47 8L11 -8', null, 7]] },
  'oboci-dovnitr': { name: 'obočí šikmo dovnitř', h: 28, d: [['M-47 -8L-11 8', null, 7], ['M47 -8L11 8', null, 7]] },
  'pusa-nahoru': { name: 'pusa koutky nahoru', w: 0.8, h: 46, d: [['M-44 -13Q0 34 44 -13', null, 8]] },
  'pusa-dolu': { name: 'pusa koutky dolů', w: 0.8, h: 46, d: [['M-44 13Q0 -34 44 13', null, 8]] },
  'pusa-kulata': { name: 'kulatá pusa', w: 0.42, h: 116, d: [[el(0, 0, 42, 50), '#a8405a', 10], ['M-28 28Q0 6 28 28Q0 60 -28 28Z', '#ff8fa3', 0]] },
  'pusa-zubata': { name: 'pusa se zuby', w: 0.8, h: 58, d: [['M-45 -20H45Q38 26 0 26T-45 -20Z', '#a8405a', 6], ['M-39 -17H39L35 -4H-35Z', WHITE, 0], ['M-13 -17V-4M13 -17V-4', null, 3]] },
};
// Díl pro skládací plochu (shapeBoard): poměry k běžné velikosti
export const FACE_KINDS = Object.fromEntries(Object.entries(PARTS).map(([k, p]) => [k, { name: p.name, c: INK, w: p.w || 1, h: ((p.w || 1) * p.h) / 100, dy: { oci: -0.15, oboci: -0.5, pusa: 0.35 }[k.split('-')[0]] }]));
export const partArt = (s) => `<g transform="translate(${s.x} ${s.y}) rotate(${s.r || 0}) scale(${s.w / 100})">${PARTS[s.k].d.map(([d, fill, sw]) => `<path d="${d}" fill="${fill || 'none'}"${sw ? ` stroke="${INK}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"` : ''}/>`).join('')}</g>`;
export const partTile = (k) => draw('-50 -50 100 100', () => partArt({ k, x: 0, y: 0, w: Math.min(88, 8000 / PARTS[k].h) }));
export function stamp(ctx, s) {
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(((s.r || 0) * Math.PI) / 180); ctx.scale(s.w / 100, s.w / 100); ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = INK;
  for (const [d, fill, sw] of PARTS[s.k].d) { const p = new Path2D(d); if (fill) { ctx.fillStyle = fill; ctx.fill(p); } if (sw) { ctx.lineWidth = sw; ctx.stroke(p); } }
  ctx.restore();
}
// Obdélník papíru, který díly zakryjí
export function around(items, W, H) {
  const box = [W, H, 0, 0]; for (const s of items) { const r = Math.hypot(s.w, s.h) / 2 + s.w * 0.06; box[0] = Math.min(box[0], s.x - r); box[1] = Math.min(box[1], s.y - r); box[2] = Math.max(box[2], s.x + r); box[3] = Math.max(box[3], s.y + r); }
  const x = Math.max(0, Math.floor(box[0])); const y = Math.max(0, Math.floor(box[1])); return [x, y, Math.min(W, Math.ceil(box[2])) - x, Math.min(H, Math.ceil(box[3])) - y];
}

// ---- Hlavy bez obličeje v poli 300 × 300, uši smějí přesahovat ----
const twin = (f) => f + `<g transform="translate(300 0) scale(-1 1)">${f}</g>`;
export const HEADS = {
  kocka: { c: '#f7b565', back: () => twin(vol('M34 108L30 4L122 48Z', '#f2a24a', { w: 9, ink: INK }) + `<path d="M50 80L48 34L90 54Z" fill="#ffd9c2"/>`) },
  medved: { c: '#c99468', back: () => twin(vol(el(58, 50, 40), '#b98055', { w: 9, ink: INK }) + `<path d="${el(60, 54, 20)}" fill="#efcfae"/>`) },
  zaba: { c: '#8fce6a', back: () => twin(vol(el(84, 40, 42, 36), '#7dc057', { w: 9, ink: INK })) },
  lev: { c: '#ffd27a', back: () => Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283; return vol(el(150 + Math.cos(a) * 128, 150 + Math.sin(a) * 124, 36), '#d9823c', { w: 7, ink: INK }); }).join('') },
  mys: { c: '#c3bcd6', back: () => twin(vol(el(44, 48, 56), '#aaa2c4', { w: 10, ink: INK }) + `<path d="${el(46, 52, 33)}" fill="#f6c9d6"/>`) },
  zajic: { c: '#f3e9dc', back: () => twin(vol(el(98, -30, 28, 84), '#e6d6c4', { w: 8, ink: INK }) + `<path d="${el(98, -26, 13, 58)}" fill="#f6c9d6"/>`) },
};
const snout = (rx, ry, c) => `<ellipse cx="150" cy="188" rx="${rx}" ry="${ry}" fill="${c}" stroke="${INK}" stroke-width="4"/><ellipse cx="${150 - rx * 0.35}" cy="${188 - ry * 0.4}" rx="${rx * 0.28}" ry="${ry * 0.22}" fill="#fff" opacity=".7"/>`;
const NOSE = { kocka: snout(11, 8, '#ff8fa3'), medved: snout(19, 13, '#6b4433'), zaba: `<circle cx="142" cy="186" r="3.5" fill="${INK}"/><circle cx="158" cy="186" r="3.5" fill="${INK}"/>`, lev: snout(17, 12, '#a8603a'), mys: snout(12, 10, '#ff8fa3'), zajic: snout(11, 8, '#ff8fa3') };
export const head = (k) => { const q = HEADS[k]; return q.back() + vol(el(150, 158, 132, 124), q.c, { w: 16, sw: 6, ink: INK }) + `<ellipse cx="52" cy="206" rx="22" ry="14" fill="#f08a8a" opacity=".32"/><ellipse cx="248" cy="206" rx="22" ry="14" fill="#f08a8a" opacity=".32"/>${NOSE[k] || NOSE.kocka}`; };

// ---- Pohyblivý obličej: out a inn = vnější a vnitřní konec obočí (-1 nahoře až 1 dole), lid = víčko (0 až 1), c = koutky (-1 dole až 1 nahoře), o = otevření pusy (0 až 1) ----
export const CALM = { out: 0, inn: 0, lid: 0.08, c: 0, o: 0 };
const EY = 146; const ER = 33;
export const GRIPS = { // [x, y] úchytu podle stavu a zpátky ze svislé polohy na hodnotu
  out: { name: 'vnější konec obočí', at: (f) => [50, 92 + f.out * 24], set: (y) => (y - 92) / 24, min: -1 },
  inn: { name: 'vnitřní konec obočí', at: (f) => [126, 92 + f.inn * 24], set: (y) => (y - 92) / 24, min: -1 },
  lid: { name: 'víčko', at: (f) => [212, EY - ER + f.lid * 2 * ER], set: (y) => (y - EY + ER) / (2 * ER), min: 0 },
  c: { name: 'koutek pusy', at: (f) => [212, 224 - f.c * 24], set: (y) => (224 - y) / 24, min: -1 },
  o: { name: 'spodní ret', at: (f) => [150, 224 + f.c * 9 + f.o * 44 + (f.o < 0.1 ? 6 : 0)], set: (y, f) => (y - 224 - f.c * 9 - 6) / 44, min: 0 },
};
export function face(k, f) {
  const cy = 224 - f.c * 24; const my = 224 + f.c * 9; const top = 2 * my - cy; const low = 2 * (my + f.o * 44) - cy; const wide = 60 - f.o * 16; const skin = HEADS[k].c;
  const lidY = EY - ER + f.lid * 2 * ER; const one = (x) => { const id = `fl${x}`; return `<clipPath id="${id}"><ellipse cx="${x}" cy="${EY}" rx="30" ry="${ER}"/></clipPath><ellipse cx="${x}" cy="${EY}" rx="30" ry="${ER}" fill="#fff"/><g clip-path="url(#${id})"><circle cx="${x}" cy="${EY + 4}" r="15" fill="${INK}"/><circle cx="${x + 5}" cy="${EY - 2}" r="5" fill="#fff"/><rect x="${x - 34}" y="${EY - ER - 4}" width="68" height="${Math.max(0, lidY - EY + ER + 4)}" fill="${lin(lite(skin, 0.25), skin, null, 'v')}"/>${line(`M${x - 34} ${lidY}Q${x} ${lidY + 7} ${x + 34} ${lidY}`, INK, 5)}</g><ellipse cx="${x}" cy="${EY}" rx="30" ry="${ER}" fill="none" stroke="${INK}" stroke-width="5"/>`; };
  const brow = twin(line(`M50 ${92 + f.out * 24}Q88 ${92 + ((f.out + f.inn) / 2) * 24 - 9} 126 ${92 + f.inn * 24}`, INK, 12));
  const mouth = f.o < 0.1 ? line(`M${150 - wide} ${cy}Q150 ${top} ${150 + wide} ${cy}`, INK, 8) : `<clipPath id="flm"><path d="M${150 - wide} ${cy}Q150 ${top} ${150 + wide} ${cy}Q150 ${low} ${150 - wide} ${cy}Z"/></clipPath><path d="M${150 - wide} ${cy}Q150 ${top} ${150 + wide} ${cy}Q150 ${low} ${150 - wide} ${cy}Z" fill="#a8405a"/><ellipse clip-path="url(#flm)" cx="150" cy="${my + f.o * 44 + 4}" rx="30" ry="15" fill="#ff8fa3"/><path d="M${150 - wide} ${cy}Q150 ${top} ${150 + wide} ${cy}Q150 ${low} ${150 - wide} ${cy}Z" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  return head(k) + one(88) + one(212) + brow + mouth;
}
