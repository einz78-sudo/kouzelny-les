// Kresby do hvězdárny a Akademie objevů. Stejný základ jako ostatní kresby (js/art.js), švestková kontura.
import { draw, vol, line, el, box, at, still, tree, pine, glow } from './art.js';

const INK = '#5b3a52'; const o = (w = 8, sw = 5) => ({ w, sw, ink: INK });
const turn = (x, y, r, s, body) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
export const starPath = (x, y, r, k = 0.45) => `M${Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5; const q = i % 2 ? r * k : r; return `${(x + Math.sin(a) * q).toFixed(1)} ${(y - Math.cos(a) * q).toFixed(1)}`; }).join('L')}Z`;
const star = (x, y, r, c = '#ffd85c') => vol(starPath(x, y, r), c, o(4, 4));
const night = () => vol(el(150, 150, 128), '#2f3a86', { ...o(14, 6), tex: [[70, 90], [100, 230], [230, 90], [210, 220], [150, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#ffe9a0"/>`).join('') });
const steam = (x, y, s = 1) => line(`M${x} ${y}q${-16 * s} ${-18 * s} 0 ${-36 * s}t0 ${-36 * s}`, '#8fb0d8', 9 * s, 0.8);

// ---- Planety: barva, poloměr v kresbě, prstenec ----
export const PLANETS = [
  { id: 'merkur', name: 'Merkur', c: '#b7a9a0', size: 0.38, line: 'Jsem nejblíž u Slunce a jsem ze všech nejmenší.' }, { id: 'venuse', name: 'Venuše', c: '#eec070', size: 0.56, line: 'Jsem ze všech planet nejžhavější.' },
  { id: 'zeme', name: 'Země', c: '#4f9ad8', size: 0.6, line: 'Mám moře i pevninu a bydlíš na mně ty.' }, { id: 'mars', name: 'Mars', c: '#d8603c', size: 0.46, line: 'Jsem červený od rezavého prachu.' },
  { id: 'jupiter', name: 'Jupiter', c: '#e0a878', size: 1, line: 'Jsem největší a mám velkou rudou skvrnu.' }, { id: 'saturn', name: 'Saturn', c: '#ecd08c', size: 0.9, line: 'Mám široké prstence z ledu a kamení.' },
  { id: 'uran', name: 'Uran', c: '#94dbe0', size: 0.74, line: 'Jsem světle modrý a kutálím se na boku.' }, { id: 'neptun', name: 'Neptun', c: '#4668d4', size: 0.72, line: 'Jsem od Slunce nejdál a fouká u mě silný vítr.' },
];
const SKIN = {
  merkur: '<circle cx="-30" cy="-26" r="16" fill="#8f8078"/><circle cx="30" cy="16" r="22" fill="#8f8078"/><circle cx="-18" cy="44" r="12" fill="#8f8078"/><circle cx="36" cy="-46" r="9" fill="#8f8078"/>',
  venuse: line('M-90-40Q-30-70 20-40T100-46M-96 6Q-40-20 10 8T98 0M-84 50Q-30 26 26 52T90 44', '#fff0c8', 15, 0.75),
  zeme: '<path d="M-70-50Q-40-86-4-66Q10-40-14-26Q-30 0-52-12Q-80-20-70-50ZM10-10Q40-34 66-12Q74 20 46 50Q26 66 16 36Q-2 14 10-10ZM-46 30Q-24 20-18 44Q-26 70-44 62Z" fill="#6cb565"/><path d="M-50-82Q0-100 50-82Q0-68-50-82Z" fill="#fff"/>',
  mars: '<path d="M-60 0Q-20-26 24-6T80-10V20Q30 34-10 18T-70 26Z" fill="#a8402a" opacity=".6"/><path d="M-36-80Q0-96 36-80Q0-66-36-80Z" fill="#fff"/><circle cx="-34" cy="-40" r="10" fill="#a8402a" opacity=".6"/>',
  jupiter: [[-62, 16, '#c67f52'], [-30, 20, '#f6dcb8'], [6, 18, '#c67f52'], [38, 22, '#f6dcb8'], [68, 14, '#b06a44']].map(([y, w, c]) => line(`M-100 ${y}Q0 ${y + 8} 100 ${y}`, c, w, 0.85)).join('') + '<ellipse cx="36" cy="26" rx="22" ry="13" fill="#c8452e" stroke="#f6dcb8" stroke-width="4"/>',
  saturn: line('M-100-34Q0-24 100-34', '#cfa65c', 16, 0.8) + line('M-100 14Q0 24 100 14', '#f8ebc4', 16, 0.8) + line('M-100 52Q0 60 100 52', '#cfa65c', 14, 0.8),
  uran: line('M-60-80Q-30 0-60 80M0-96Q26 0 0 96', '#dff8f8', 14, 0.6),
  neptun: line('M-96-30Q-30-46 30-26T98-34M-94 34Q-20 16 40 40T92 36', '#8fb0f8', 12, 0.7) + '<ellipse cx="-20" cy="6" rx="24" ry="11" fill="#2a3f98"/>',
};
export function planetArt(id, r = 100) {
  const p = PLANETS.find((q) => q.id === id); const k = r / 100; const ring = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="28"/><path d="${d}" fill="none" stroke="#d8b878" stroke-width="18"/><path d="${d}" fill="none" stroke="#fff0cc" stroke-width="5"/>`;
  const body = vol(el(0, 0, 100), p.c, { ...o(20, 7), tex: SKIN[id] }); if (id !== 'saturn') return at(0, 0, k, body);
  return at(0, 0, k * 0.78, `<g transform="rotate(-16)">${ring('M-164 0A164 44 0 0 1 164 0')}</g>${body}<g transform="rotate(-16)">${ring('M-164 0A164 44 0 0 0 164 0')}</g>`);
}

// ---- Měsíc, jak je vidět ze Země: e = 0 nov, 90 první čtvrt (svítí vpravo), 180 úplněk, 270 poslední čtvrt (svítí vlevo) ----
export function moonArt(e, r = 100) {
  e = ((e % 360) + 360) % 360; const c = Math.cos((e * Math.PI) / 180); const wax = e <= 180; const rx = Math.abs(c) * r; const side = wax ? 1 : 0; const inner = c > 0 ? 1 - side : side; // vnější oblouk svítící strany a vnitřní hranice stínu
  const lit = `M0 ${-r}A${r} ${r} 0 0 ${side} 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${inner} 0 ${-r}Z`; const id = `m${Math.round(e)}r${r}`;
  const pits = [[-30, -30, 18], [24, -44, 11], [30, 14, 21], [-26, 34, 13], [2, 62, 9], [-60, 6, 9], [62, -20, 8]].map(([x, y, q]) => `<circle cx="${(x * r) / 100}" cy="${(y * r) / 100}" r="${(q * r) / 100}" fill="#d3c394"/>`).join('');
  return `<circle r="${r}" fill="#39406e"/><clipPath id="${id}"><path d="${lit}"/></clipPath><g clip-path="url(#${id})"><circle r="${r}" fill="#fdf2c8"/>${pits}</g><circle r="${r}" fill="none" stroke="#1d2350" stroke-width="${r * 0.05}"/>`;
}

// ---- Roční období: tentýž strom čtyřikrát ----
const bare = line('M150 268V150M150 200Q120 176 104 128M150 178Q186 158 198 112M150 150Q142 110 152 76M112 150Q88 146 74 124M190 138Q214 134 230 112M104 128Q106 104 94 88M198 112Q194 92 204 76', '#5e3822', 13) + line('M150 268V150M150 200Q120 176 104 128M150 178Q186 158 198 112M150 150Q142 110 152 76', '#9a6440', 6);
const SEASON = {
  jaro: ['#cdeafc', '#a9d88a', () => at(150, 262, 1.05, tree('#f6b5cd', 3)) + [[50, 262], [86, 280], [226, 276], [256, 258]].map(([x, y]) => star(x, y, 11, '#fff')).join('')],
  leto: ['#9ad6fa', '#7cc05c', () => glow(252, 50, 60) + vol(el(252, 50, 25), '#ffd23e', o(5)) + at(150, 262, 1.05, tree('#5fae5a', 3, '#e8483a'))],
  podzim: ['#dfe3ea', '#cfae66', () => at(150, 262, 1.05, tree('#e88d34', 3)) + [[60, 272], [96, 284], [212, 270], [246, 284], [76, 206], [240, 200]].map(([x, y], k) => turn(x, y, k * 50, 1, vol('M0-13Q15 0 0 13Q-15 0 0-13Z', k % 2 ? '#d85a30' : '#f0b53a', o(3, 3)))).join('')],
  zima: ['#d3dff3', '#f6faff', () => bare + line('M100 122Q104 102 92 84M200 106Q196 90 206 72M146 74h12M76 120l12 12M116 172l10 8', '#fff', 8) + [[40, 60], [84, 40], [240, 50], [264, 130], [40, 170], [262, 210], [150, 34], [70, 230]].map(([x, y]) => line(`M${x - 8} ${y}h16M${x - 4} ${y - 7}l8 14M${x + 4} ${y - 7}l-8 14`, '#fff', 3.5)).join('')],
};
const seasonArt = (k) => { const [air, land, body] = SEASON[k]; return vol(box(10, 10, 280, 280, 26), air, { ...o(6, 7), hi: 0.2, sh: 0.1, tex: `<path d="M0 246Q150 214 300 246V300H0Z" fill="${land}"/>` }) + body(); };

// ---- Sklenice s vodou: 0 led, 1 taje, 2 voda, 3 bublá, 4 pára ----
export function jarArt(s) {
  const water = (y, c = '#8fcdf2') => `<path d="M52 ${y}Q100 ${y - 8} 150 ${y}T248 ${y}V262Q248 280 230 280H70Q52 280 52 262Z" fill="${c}" opacity=".85"/>`; const cube = (x, y, q, r) => turn(x, y, r, q, vol(box(-32, -32, 64, 64, 10), '#d8f0fd', { ...o(9, 5), tex: line('M-18 14L10-16M4 20L20 2', '#fff', 6, 0.9) }));
  const drops = (n, y0) => Array.from({ length: n }, (_, i) => `<circle cx="${74 + ((i * 53) % 156)}" cy="${y0 + ((i * 37) % 60)}" r="${5 + (i % 3) * 2}" fill="#fff" opacity=".85" stroke="#7fb0d8" stroke-width="2"/>`).join('');
  const inside = [() => cube(100, 244, 1, 4) + cube(182, 246, 1, -6) + cube(140, 180, 1, 12), () => water(228) + cube(106, 214, 0.72, 10) + cube(186, 220, 0.66, -14), () => water(180), () => water(180) + drops(14, 200) + steam(110, 160) + steam(190, 160), () => water(272, '#b5def6') + [90, 150, 210].map((x, k) => steam(x, 250 - k * 14) + steam(x + 14, 170 - k * 8)).join('') + [[72, 90], [120, 84], [176, 88], [226, 92], [66, 150], [234, 160]].map(([x, y]) => vol(`M${x} ${y}q9 13 0 18q-9-5 0-18Z`, '#8fcdf2', o(2, 3))).join('')][s]();
  return `<path d="M48 70H252V262Q252 286 228 286H72Q48 286 48 262Z" fill="#f4fbff" opacity=".9"/>${inside}<path d="M48 70H252V262Q252 286 228 286H72Q48 286 48 262Z" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + line('M66 96V220', '#fff', 10, 0.8) + vol(box(38, 44, 224, 30, 10), '#e8584a', o(6));
}
const clay = '#7cc06a';
const ART = {
  // ---- lekce ----
  plave: () => vol('M34 96H266V240Q266 268 238 268H62Q34 268 34 240Z', '#e6f6ff', { ...o(6, 7), tex: '<path d="M30 160Q80 146 150 160T270 160V280H30Z" fill="#7cc4ee"/>' }) + turn(120, 136, 0, 1, vol('M-52 0H52Q42 34 20 34H-20Q-42 34-52 0Z', '#e8584a', o(6)) + line('M0 0V-66', INK, 8) + vol('M4-66L40-14H4Z', '#fff6e2', o(4))) + vol('M194 256Q184 226 214 220Q244 222 242 246Q240 262 194 256Z', '#a9a3b4', o(6)),
  magnet: () => turn(150, 150, 24, 1, MAG()) + line('M56 236l-14 18M88 252l-6 22M226 58l16-16M246 92l22-6', '#f2a03f', 8),
  stin: () => vol(box(20, 24, 260, 200, 14), '#fff2cc', o(8, 6)) + turn(196, 214, 0, 1.5, '<path d="M-34 0V-50Q-44-72-32-84L-20-68H4L16-84Q28-72 18-50V0Z" fill="#5b4a6e" opacity=".75"/>') + turn(92, 262, 0, 0.85, vol('M-34 0V-50Q-44-72-32-84L-20-68H4L16-84Q28-72 18-50V0Z', '#f2a03f', o(7, 6))) + line('M20 262H280', INK, 6),
  voda: () => turn(84, 96, -6, 1.1, vol(box(-46, -46, 92, 92, 14), '#d8f0fd', { ...o(11, 6), tex: line('M-26 18L14-24M6 28L30 4', '#fff', 8, 0.9) })) + vol('M214 40Q262 110 214 142Q166 110 214 40Z', '#5fb2ea', o(10, 6)) + vol('M70 210H230V240Q230 274 196 274H104Q70 274 70 240Z', '#e8584a', o(8, 6)) + [110, 150, 190].map((x) => steam(x, 200, 0.62)).join(''),
  den: () => vol(el(150, 150, 118), '#5aa6e4', { ...o(12, 7), tex: '<path d="M60 90Q110 50 150 90Q150 130 110 150Q70 150 60 90ZM160 170Q220 150 240 190Q210 250 170 240Z" fill="#6cb565"/><path d="M150 20A130 130 0 0 1 150 280Z" fill="#1d2350" opacity=".62"/>' }) + star(206, 110, 14) + star(222, 180, 10) + star(184, 214, 9),
  mesic: () => night() + at(150, 150, 1, moonArt(70, 84)),
  planety: () => at(150, 150, 0.98, planetArt('saturn', 100)) + star(48, 60, 14) + star(256, 236, 17),
  souhvezdi: () => night() + line('M52 104L98 98L130 120L166 134L178 190L240 188L246 136L166 134', '#fff', 5, 0.85) + [[52, 104], [98, 98], [130, 120], [166, 134], [178, 190], [240, 188], [246, 136]].map(([x, y]) => star(x, y, 15)).join(''),
  obdobi: () => Object.keys(SEASON).map((k, i) => `<svg x="${(i % 2) * 148 + 4}" y="${((i / 2) | 0) * 148 + 4}" width="144" height="144" viewBox="0 0 300 300">${seasonArt(k)}</svg>`).join(''),
  // ---- věci na pokusy ----
  korek: () => vol('M92 78Q150 58 208 78L218 226Q150 252 82 226Z', '#d8a468', { ...o(14, 7), tex: [[120, 120, 7], [170, 150, 9], [130, 190, 8], [186, 206, 6], [150, 98, 5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="#9a6838"/>`).join('') }) + `<ellipse cx="150" cy="80" rx="58" ry="17" fill="#eac08c" stroke="${INK}" stroke-width="6"/>`,
  kamen: () => vol('M44 206Q36 130 96 92Q160 60 220 104Q272 150 256 212Q230 250 150 248Q64 250 44 206Z', '#a4a0b2', { ...o(20, 7), tex: line('M110 130Q140 116 160 132M190 176Q214 170 226 188M90 198Q110 188 128 200', '#6d6a80', 6, 0.6) }),
  klacek: () => turn(150, 150, -18, 1, vol('M-126-22H118Q132 0 118 24H-126Q-138 0-126-22Z', '#b57d52', { ...o(9, 7), tex: line('M-100-6H40M-60 10H90', '#7e4f30', 5, 0.7) }) + vol(el(118, 1, 13, 24), '#e8c090', o(4, 6)) + vol('M20-22L40-62L58-54L48-22Z', '#b57d52', o(5, 6))),
  klada: () => vol('M40 104H246Q276 150 246 198H40Q10 150 40 104Z', '#a56e44', { ...o(16, 7), tex: line('M60 126H200M90 150H226M54 176H180', '#7e4f30', 7, 0.6) }) + vol(el(246, 151, 28, 47), '#ecc898', o(6, 7)) + line('M246 128Q262 150 246 174Q232 150 246 128', '#a56e44', 5),
  hrebik: () => turn(150, 150, 38, 1, vol('M-9-92H9V84L0 118L-9 84Z', '#aab4c4', o(4, 6)) + vol(box(-32, -112, 64, 20, 8), '#c4ccd8', o(4, 6))),
  sponka: () => { const d = 'M106 104V206A34 34 0 0 0 174 206V84A46 46 0 0 0 82 84V214A58 58 0 0 0 198 214V104'; return turn(150, 150, 24, 0.92, `<g transform="translate(-140 -152)">${line(d, INK, 22)}${line(d, '#8fb0dc', 11)}</g>`); },
  guma: () => turn(150, 150, -16, 1, vol(box(-96, -46, 192, 92, 20), '#f29bb8', o(12, 7)) + vol('M-20-46H96V46H-20Z', '#5c8fe6', o(8, 6)) + line('M10-20H70M10 0H70', '#fff', 7, 0.8)),
  plechovka: () => vol('M88 62H212V244Q150 264 88 244Z', '#4bb58f', { ...o(14, 7), tex: '<path d="M80 130Q150 160 220 118V190Q150 224 80 196Z" fill="#fff" opacity=".85"/>' }) + `<ellipse cx="150" cy="62" rx="62" ry="17" fill="#e2e8f0" stroke="${INK}" stroke-width="6"/><ellipse cx="156" cy="62" rx="20" ry="6" fill="#9aa4b6" stroke="${INK}" stroke-width="3"/>`,
  drat: () => { const d = 'M50 196Q60 70 130 104Q190 140 128 190Q84 206 98 146Q124 70 200 104Q262 146 206 194Q170 214 168 168Q180 118 252 92'; return line(d, INK, 21) + line(d, '#dc8044', 11); },
  podkova: () => vol('M92 246L62 236Q34 60 150 52Q266 60 238 236L208 246Q226 104 150 98Q74 104 92 246Z', '#8d97aa', o(11, 7)) + [[70, 190], [70, 130], [104, 86], [196, 86], [230, 130], [230, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${INK}"/>`).join(''),
  mince: () => vol(el(150, 150, 98), '#cfd6e0', { ...o(12, 7), tex: `<circle cx="150" cy="150" r="78" fill="none" stroke="#98a2b4" stroke-width="6"/>` }) + `<text x="150" y="186" font-size="104" font-weight="900" text-anchor="middle" fill="#7a8498" font-family="system-ui">5</text>`,
  sklenenka: () => vol(el(150, 150, 76), '#7fd0e0', { ...o(16, 7), tex: '<path d="M110 90Q190 130 150 230Q110 180 110 90Z" fill="#e8584a" opacity=".85"/><path d="M170 80Q230 150 180 220Q160 150 170 80Z" fill="#f2c84e" opacity=".85"/>' }) + `<circle cx="122" cy="118" r="13" fill="#fff" opacity=".9"/>`,
  kaminek: () => vol('M76 178Q74 128 126 114Q190 104 222 150Q234 196 184 206Q92 214 76 178Z', '#b8a898', { ...o(12, 7), tex: line('M120 142Q146 132 166 146', '#86766a', 6, 0.6) }),
  tuzka: () => turn(150, 150, 40, 1, vol('M-20-100H20V66L0 112L-20 66Z', '#f2c84e', { ...o(7, 7), tex: line('M-6-90V60', '#d89a2c', 6, 0.7) }) + vol('M-20 66H20L0 112Z', '#f3d5ae', o(4, 5)) + `<path d="M-8 95H8L0 112Z" fill="${INK}"/>` + vol(box(-22, -122, 44, 26, 8), '#f29bb8', o(4, 6))),
  micek: () => vol(el(150, 150, 104), '#f2c84e', { ...o(20, 7), tex: '<path d="M40 60Q120 130 100 270H30ZM270 60Q180 130 200 270H280Z" fill="#e8584a"/><path d="M100 30Q150 100 200 30Z" fill="#5c8fe6"/>' }),
  kulicka: () => vol(el(150, 154, 72), clay, o(16, 7)) + line('M116 128q12-16 30-18', '#fff', 9, 0.7),
  placka: () => vol('M40 150Q44 124 150 122Q256 124 260 150Q256 180 150 182Q44 180 40 150Z', clay, o(9, 7)),
  miska: () => vol('M24 108Q150 134 276 108Q268 206 150 208Q32 206 24 108Z', clay, o(14, 7)) + `<ellipse cx="150" cy="112" rx="124" ry="19" fill="#5a9a4c" stroke="${INK}" stroke-width="6"/>`,
  rampouch: () => vol('M40 50H260Q256 92 232 94Q226 170 214 204Q200 160 194 98Q172 98 168 100Q162 220 144 266Q124 210 122 100Q104 98 98 96Q92 140 80 162Q64 130 62 92Q42 88 40 50Z', '#cdeafb', { ...o(9, 6), tex: line('M80 70V120M146 80V200M214 76V150', '#fff', 8, 0.9) }),
  hrnec: () => vol('M54 142H246V226Q246 264 208 264H92Q54 264 54 226Z', '#e8584a', o(12, 7)) + vol(box(18, 158, 38, 26, 10), '#8d97aa', o(4, 6)) + vol(box(244, 158, 38, 26, 10), '#8d97aa', o(4, 6)) + vol(box(42, 122, 216, 26, 10), '#f2837a', o(5, 6)) + [104, 150, 196].map((x) => steam(x, 108, 1)).join(''),
  hrnek: () => line('M206 150Q264 146 256 196Q246 226 200 216', INK, 25) + line('M206 150Q264 146 256 196Q246 226 200 216', '#8fc4f0', 13) + vol('M66 124H214L204 246Q140 264 76 246Z', '#8fc4f0', o(12, 7)) + `<ellipse cx="140" cy="126" rx="73" ry="17" fill="#a86a3c" stroke="${INK}" stroke-width="6"/>` + steam(116, 104, 1) + steam(166, 104, 1),
  rukavice: () => vol('M96 216Q70 130 96 76Q122 40 160 66Q190 100 186 146Q206 116 228 126Q248 146 222 178Q200 206 190 220Z', '#e8584a', { ...o(14, 7), tex: line('M92 140L112 122L132 140L152 122L172 140L188 126', '#fff', 8) }) + vol(box(82, 208, 122, 44, 14), '#fff6e2', o(7, 7)),
  drak: () => vol('M150 26L230 118L150 236L70 118Z', '#f2c84e', { ...o(10, 7), tex: '<path d="M150 26L230 118H150Z" fill="#e8584a"/><path d="M70 118H150V236Z" fill="#5c8fe6"/>' }) + `<circle cx="126" cy="108" r="7" fill="${INK}"/><circle cx="174" cy="108" r="7" fill="${INK}"/>` + line('M128 136Q150 158 172 136', INK, 6) + line('M150 236Q170 256 146 270T160 296', INK, 5),
  brouk: () => line('M150 90Q136 60 116 58M150 90Q164 60 184 58', INK, 7) + vol(el(150, 108, 42, 36), '#4a4458', o(7, 6)) + vol('M150 100Q236 104 236 180Q230 252 150 256Q70 252 64 180Q64 104 150 100Z', '#e8483a', { ...o(14, 7), tex: [[104, 156, 15], [118, 214, 13], [196, 156, 15], [182, 214, 13]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3a3348"/>`).join('') }) + line('M150 102V254', INK, 6),
  vuz: () => vol('M112 120L262 104L246 206H126Z', '#c98f62', { ...o(10, 6), tex: line('M120 146H256M124 176H250', '#8a5a34', 5, 0.7) }) + line('M116 130Q70 116 20 74', INK, 16) + line('M116 130Q70 116 20 74', '#c98f62', 7) + [[150, 226], [226, 226]].map(([x, y]) => vol(el(x, y, 34), '#e8c090', o(6, 6)) + line(`M${x - 28} ${y}h56M${x} ${y - 28}v56`, INK, 5)).join(''),
  labut: () => vol('M226 110L288 66L282 96L296 104L240 142Z', '#fdfdff', o(6, 5)) + vol('M176 134Q136 92 158 26Q172 44 180 40Q188 62 198 62Q212 96 214 122Z', '#eef2fc', { ...o(10, 6), tex: line('M170 60Q168 96 184 120M188 76Q190 100 198 116', '#c5cfe6', 6) }) + vol('M176 146Q196 206 252 226Q250 208 258 204Q250 188 252 176Q236 150 214 124Z', '#eef2fc', { ...o(10, 6), tex: line('M200 158Q212 188 234 204M218 150Q226 170 240 182', '#c5cfe6', 6) }) + line('M150 148Q88 158 30 200', INK, 27) + vol('M250 102Q222 88 176 116Q140 134 138 152Q156 168 196 156Q242 138 250 102Z', '#fdfdff', o(12, 6)) + line('M152 148Q88 158 30 200', '#fdfdff', 16) + vol(el(30, 198, 16), '#fdfdff', o(4, 5)) + vol('M20 206L0 226L32 216Z', '#f2913f', o(3, 4)) + `<circle cx="27" cy="194" r="3.500" fill="${INK}"/>`,
};
for (const k of Object.keys(SEASON)) ART[k] = () => seasonArt(k);
for (const p of PLANETS) ART[p.id] = () => at(150, 150, 1, planetArt(p.id, p.id === 'saturn' ? 104 : 118));
[0, 1, 2, 3, 4].forEach((s) => { ART[`voda${s}`] = () => jarArt(s); });
const MELT = [1, 0.74, 0.42]; // sněhulák taje
MELT.forEach((s, i) => { ART[`tani${i}`] = () => vol(el(150, 256, 60 + i * 42, 10 + i * 5), '#8fcdf2', o(4, 5)) + turn(150, 258, 0, s, vol(el(0, -56, 66, 60), '#fbfdff', o(14, 7)) + vol(el(0, -146, 44, 42), '#fbfdff', o(10, 7)) + `<circle cx="-14" cy="-154" r="5.500" fill="${INK}"/><circle cx="16" cy="-154" r="5.500" fill="${INK}"/><circle cy="-78" r="6" fill="${INK}"/><circle cy="-48" r="6" fill="${INK}"/>` + vol('M-2-146L38-136L-2-130Z', '#f2913f', o(3, 5)) + vol('M-30-182H30L24-222H-24Z', '#4f5a78', o(5, 6))); });
ART.tani3 = () => vol(el(150, 236, 132, 34), '#8fcdf2', o(8, 6)) + turn(120, 236, -14, 1, vol('M-22-6L36 4L-22 10Z', '#f2913f', o(3, 5))) + turn(196, 226, 14, 0.8, vol('M-30 0H30L24-40H-24Z', '#4f5a78', o(5, 6)));
ART.kolobeh0 = () => vol(el(238, 58, 32), '#ffd23e', o(6, 6)) + vol('M24 214Q150 178 276 214Q270 276 150 278Q30 276 24 214Z', '#6cbcec', { ...o(8, 7), tex: line('M80 236q20-10 40 0t40 0M150 258q20-10 40 0', '#fff', 6, 0.8) });
ART.kolobeh1 = () => ART.kolobeh0() + [80, 140, 200].map((x) => steam(x, 194, 1.2)).join('');
const cloudy = (c) => vol('M60 140Q20 138 28 102Q36 70 74 78Q84 34 136 40Q178 34 190 72Q246 62 264 104Q268 142 230 142Z', c, o(14, 7));
ART.kolobeh2 = () => cloudy('#f4f8ff') + vol('M24 236Q150 210 276 236Q270 280 150 280Q30 280 24 236Z', '#6cbcec', o(8, 7));
ART.kolobeh3 = () => cloudy('#a9b4cc') + [[70, 172], [116, 190], [162, 168], [208, 190], [92, 226], [180, 228]].map(([x, y]) => line(`M${x} ${y}l-8 26`, '#4f9ad8', 10)).join('') + vol(el(150, 272, 120, 16), '#6cbcec', o(4, 6));
function MAG() { return vol('M-84 96V-10Q-84-96 0-96Q84-96 84-10V96H36V-8Q36-46 0-46Q-36-46-36-8V96Z', '#e8483a', o(13, 7)) + vol('M-84 56H-36V96H-84Z', '#dfe6ee', o(6, 7)) + vol('M36 56H84V96H36Z', '#dfe6ee', o(6, 7)); }
ART.podkovovy = () => at(150, 150, 1.15, MAG());

const cache = {};
export const skyPic = (id) => (cache[id] ||= still(draw('0 0 300 300', ART[id], 'width="300" height="300"')));
export const moonPic = (e) => (cache[`mesic${e}`] ||= still(draw('-110 -110 220 220', () => moonArt(e), 'width="300" height="300"')));
export const SEASONS = [['jaro', 'Jaro'], ['leto', 'Léto'], ['podzim', 'Podzim'], ['zima', 'Zima']];
