// Kreslicí nástroje a postavičky. Malovaný styl s objemem: stejné tvary a obrysy jako dosud, navíc světlo zleva shora, stín, textura a vrstvy.
const INK = '#2a2233';
const hex = (c) => (c.length === 4 ? [1, 2, 3].map((i) => parseInt(c[i] + c[i], 16)) : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))); // i zkrácený zápis #fff
const mix = (a, b, k) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export const lite = (c, k = 0.35) => mix(c, '#fff6d8', k);
export const dark = (c, k = 0.35) => mix(c, '#2b1a5a', k);
const r1 = (n) => Math.round(n * 10) / 10;
export function rng(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

let D = null, uid = 0;
const def = (key, make) => { const id = 'z' + key.replace(/[^a-z0-9]/gi, ''); D.set(id, make(id)); return id; };
// Každá kresba si nese vlastní přechody.
export function draw(vb, fn, attrs = '') { const keep = D; D = new Map(); const body = fn(); const defs = [...D.values()].join(''); D = keep; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" ${attrs}><defs>${defs}</defs>${body}</svg>`; }
export const lin = (a, b, c = null, dir = 'd') => { const [x2, y2] = { d: [0.65, 1], v: [0, 1], h: [1, 0] }[dir]; return `url(#${def('l' + dir + a + b + (c || ''), (id) => `<linearGradient id="${id}" x1="${dir === 'd' ? 0.25 : 0}" y1="0" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/>${c ? `<stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/>` : `<stop offset="1" stop-color="${b}"/>`}</linearGradient>`)})`; };
export const rad = (c, a = 1, mid = 0.5) => `url(#${def('r' + c + a * 100 + mid * 100, (id) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="${mid}" stop-color="${c}" stop-opacity="${a * 0.5}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`)})`;
export const shadow = (x, y, rx, ry, a = 0.42) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${rad('#1b1440', a, 0.6)}"/>`;
export const glow = (x, y, r, c = '#fff3b0', a = 0.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${rad(c, a, 0.4)}"/>`;
// Hlavní trik: tvar s přechodem, srpkem stínu vpravo dole a světla vlevo nahoře, potom obrys.
export function vol(d, c, { w = 14, sw = 5, sh = 0.3, hi = 0.5, tex = '', ink = INK, ev = '' } = {}) {
  const id = 'c' + ++uid;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${lin(lite(c, 0.3), c, mix(c, "#7a3c8c", 0.14))}"/><g clip-path="url(#${id})">${tex}
  <path d="${d}" fill="none" stroke="${mix(c, "#4a1f78", 0.55)}" stroke-opacity="${sh}" stroke-width="${w * 2}" transform="translate(${-w * 0.55} ${-w * 0.6})"/>
  <path d="${d}" fill="none" stroke="${lite(c, 0.75)}" stroke-opacity="${hi}" stroke-width="${w * 0.9}" transform="translate(${w * 0.32} ${w * 0.36})"/></g>
  ${sw ? `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" ${ev}/>` : ''}`;
}
export const el = (cx, cy, rx, ry = rx) => `M${r1(cx - rx)} ${r1(cy)}a${rx} ${ry} 0 1 1 ${2 * rx} 0a${rx} ${ry} 0 1 1 ${-2 * rx} 0Z`;
export const box = (x, y, w, h, r = 10) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}Z`;
export const line = (d, c = INK, w = 4, a = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${a}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const at = (x, y, s, body, rot = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})${rot ? ` rotate(${rot})` : ''}">${body}</g>`;
const dot = (x, y, r, c, a = 1) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${c}" opacity="${a}"/>`;
// chlupatý okraj: elipsa s jemnými chomáčky
export function fluff(cx, cy, rx, ry, n, amp, seed = 7) { const R = rng(seed); let d = ''; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 - 1.57, b = ((i + 0.62) / n) * 6.283 - 1.57, c = ((i + 1) / n) * 6.283 - 1.57, k = 1 + amp * (0.6 + R() * 0.6); const p = (t, q) => `${r1(cx + Math.cos(t) * rx * q)} ${r1(cy + Math.sin(t) * ry * q)}`; d += (i ? '' : `M${p(a, 1)}`) + `Q${p((a + b) / 2, 1.02)} ${p(b, k)}Q${p((b + c) / 2, 1)} ${p(c, 1)}`; } return d + 'Z'; }
// koruna stromu: oblé laloky
export function scallop(cx, cy, rx, ry, n, seed = 1) { const R = rng(seed); let d = ''; for (let i = 0; i <= n; i++) { const a = (i / n) * 6.283 + seed, X = r1(cx + Math.cos(a) * rx), Y = r1(cy + Math.sin(a) * ry), q = r1((3.6 * rx) / n * (0.95 + (i < n ? R() * 0.25 : 0))); d += i ? `A${q} ${q} 0 0 1 ${X} ${Y}` : `M${X} ${Y}`; } return d + 'Z'; }
// chloupky uvnitř tvaru
export function hairs(cx, cy, rx, ry, n, c, seed = 3, len = 11, w = 2.4, a = 0.5) { const R = rng(seed); let d = ''; for (let i = 0; i < n; i++) { const t = R() * 6.283, k = Math.sqrt(R()) * 0.92, x = cx + Math.cos(t) * rx * k, y = cy + Math.sin(t) * ry * k, dx = (x - cx) / rx, l = len * (0.7 + R() * 0.6); d += `M${r1(x)} ${r1(y)}q${r1(dx * 3 + 1)} ${r1(l * 0.5)} ${r1(dx * l * 0.7)} ${r1(l)}`; } return line(d, c, w, a); }

function eye(x, y, r, c, blink = 0) {
  const g = `url(#${def('i' + c, (id) => `<radialGradient id="${id}" cx=".5" cy=".72" r=".75"><stop offset="0" stop-color="${lite(c, 0.7)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${dark(c, 0.55)}"/></radialGradient>`)})`;
  return `<g class="eye" style="transform-origin:${x}px ${y}px;animation-delay:${blink}s"><circle cx="${x}" cy="${y}" r="${r}" fill="${g}" stroke="${INK}" stroke-width="5.5"/><circle cx="${x + 1.5}" cy="${y + 1}" r="${r * 0.56}" fill="#14101a"/>
  <path d="M${x - r * 0.62} ${y + r * 0.5}a${r * 0.8} ${r * 0.8} 0 0 0 ${r * 1.24} 0" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="${r * 0.13}" stroke-linecap="round"/>
  <circle cx="${x + r * 0.32}" cy="${y - r * 0.3}" r="${r * 0.27}" fill="#fff"/><circle cx="${x - r * 0.36}" cy="${y + r * 0.26}" r="${r * 0.13}" fill="#fff" opacity=".9"/></g>`;
}
const blush = (x, y, rx = 17, a = 0.75) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.66}" fill="${rad('#ff7f9f', a, 0.55)}"/>`;
const SPR = ['#ff7eb6', '#ffe066', '#7ee0ff', '#b6f09c', '#fff'];
const sprinkle = (x, y, rot, i) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-6" y="-2.6" width="12" height="5.2" rx="2.6" fill="${SPR[i % 5]}"/><rect x="-4" y="-1.8" width="6" height="1.5" rx=".7" fill="#fff" opacity=".7"/></g>`;

function posypka() {
  const C = '#37304a', R = rng(11);
  const liner = 'M88 288L114 372Q200 392 286 372L312 288Z';
  const pleats = Array.from({ length: 11 }, (_, i) => { const a = 88 + i * 20.4, b = 114 + i * 15.6; return `<path d="M${r1(a)} 286L${r1(b)} 392H${r1(b + 8)}L${r1(a + 10)} 286Z" fill="${i % 2 ? '#fff' : '#8c1257'}" opacity="${i % 2 ? 0.16 : 0.2}"/>`; }).join('');
  let rim = 'M84 290'; for (let i = 0; i < 12; i++) rim += `q9.7 ${i % 2 ? 15 : 17} 19.3 0`; rim += 'L308 274Q200 256 92 274Z';
  return shadow(200, 384, 125, 17) +
    `<g class="sway">` + at(0, 0, 1, `<g transform="rotate(-18 160 85)">${vol(box(149, 34, 24, 98, 9), '#e9b36c', { w: 6 })}${line('M150 54l22 14M150 74l22 14M150 94l22 14', '#7a4526', 7)}${line('M155 42v60', '#fff3d0', 3, 0.7)}</g>`) +
    line('M243 124L254 72', INK, 9) + line('M243 124L254 72', '#fff6e6', 4) + vol('M253 80c-32-18-28-46-8-46c8 0 12 6 14 10c3-4 8-9 16-8c20 3 18 32-22 44Z', '#ff6fae', { w: 7 }) + dot(243, 46, 4, '#fff', 0.9) +
    vol('M106 172Q98 118 104 72Q146 92 178 122Z', C, { w: 9 }) + vol('M294 172Q302 118 296 72Q254 92 222 122Z', C, { w: 9 }) +
    `<path d="M121 146Q115 118 118 96Q142 108 156 124Z" fill="${lin('#ffb4d6', '#e8709f')}"/><path d="M279 146Q285 118 282 96Q258 108 244 124Z" fill="${lin('#ffb4d6', '#e8709f')}"/>` + line('M124 132l12 4M122 118l12 6M276 132l-12 4M278 118l-12 6', C, 3.5) +
    vol(fluff(200, 192, 106, 90, 34, 0.045, 5), C, { w: 17, hi: 0.3, tex: hairs(200, 170, 100, 78, 120, '#7a6d9c', 4, 12, 2.4, 0.55) + glow(160, 130, 70, '#a99ad6', 0.35) }) +
    [[150, 128, 20], [176, 134, -40], [214, 118, 60], [232, 140, 10], [262, 144, -50], [196, 112, -10], [244, 122, 35], [168, 116, 75], [128, 146, -30]].map((s, i) => sprinkle(...s, i)).join('') +
    `<ellipse cx="200" cy="224" rx="46" ry="28" fill="${rad('#7d709c', 0.6, 0.6)}"/>` +
    eye(158, 186, 28, '#2fc0f2') + eye(242, 186, 28, '#2fc0f2') + blush(122, 220) + blush(278, 220) +
    `<path d="M190 209q10-5 20 0q-1 9-10 12q-9-3-10-12Z" fill="${lin('#ff9cc0', '#d9527f')}" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M166 228Q200 240 234 228Q230 264 200 264Q170 264 166 228Z" fill="#2a0f1e" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="200" cy="254" rx="17" ry="9" fill="#35bdf2"/><ellipse cx="195" cy="250" rx="7" ry="2.6" fill="#fff" opacity=".6"/><path d="M173 231l7 12l6-9ZM227 231l-7 12l-6-9Z" fill="#fff"/>` +
    line('M136 222q-26-8-50-4M136 231q-24 2-46 12M264 222q26-8 50-4M264 231q24 2 46 12', '#e9e2f5', 2.8) + `</g>` +
    `<ellipse cx="200" cy="286" rx="114" ry="26" fill="${lin('#5a3b4c', '#2e1c2c', null, 'v')}" stroke="${INK}" stroke-width="5"/>` + [[122, 282, 10], [172, 292, -20], [206, 300, 40], [236, 292, 5], [284, 282, -30]].map((s, i) => sprinkle(...s, i)).join('') +
    vol(liner, '#ff5fa2', { w: 14, tex: pleats }) + vol(rim, '#ff8bbd', { w: 5 }) +
    [148, 252].map((x, i) => shadow(x, 304, 34, 12, 0.5) + vol(fluff(x, 284, 27, 21, 12, 0.07, 9 + i), C, { w: 8, hi: 0.35 }) + line(`M${x - 8} 292v9M${x + 7} 292v9`, INK, 4)).join('');
}

function kumula() {
  const C = '#6570a4', B = '#3f74e6', M = (k, n, seed) => fluff(200, 205, 100 * k, 98 * k, n, 0.13, seed);
  const feather = (d, c) => vol(d, c, { w: 7, sw: 4.5 });
  return shadow(200, 386, 105, 16) +
    `<g class="wing">` + feather('M264 300Q300 214 366 172Q372 206 346 226Q296 262 264 300Z', '#8e9ad0') + feather('M266 304Q312 238 374 214Q376 246 344 258Q300 276 266 304Z', '#7a87c0') + feather('M268 306Q316 268 366 258Q362 286 326 292Q296 296 268 306Z', '#6875ae') + line('M284 278Q314 232 350 196M288 288Q322 254 356 232M294 296Q322 280 346 272', '#dfe5ff', 2.6, 0.7) + `</g>` +
    `<g class="tail">` + vol('M266 346Q318 344 326 296Q346 330 318 360Q292 376 266 362Z', B, { w: 7 }) + line('M286 354Q314 346 322 320', '#b9d2ff', 3, 0.7) + `</g>` +
    vol(fluff(200, 316, 78, 58, 26, 0.045, 3), C, { w: 16, tex: hairs(200, 310, 72, 50, 70, '#a7b0dc', 8, 11, 2.3, 0.5) }) + `<ellipse cx="200" cy="334" rx="40" ry="34" fill="${rad('#e4e6fb', 0.75, 0.65)}"/>` +
    [168, 232].map((x, i) => vol(fluff(x, 368, 27, 17, 12, 0.05, 5 + i), C, { w: 7 }) + line(`M${x - 8} 372v9M${x + 7} 372v9`, INK, 4)).join('') +
    `<g class="sway"><g class="earL">` + vol('M152 142Q110 54 138 14Q188 42 188 134Z', C, { w: 10 }) + `<path d="M156 124Q132 62 146 36Q172 62 172 120Z" fill="${lin('#f0b0c8', '#b86f92')}"/></g><g class="earR">` + vol('M248 142Q290 54 262 14Q212 42 212 134Z', C, { w: 10 }) + `<path d="M244 124Q268 62 254 36Q228 62 228 120Z" fill="${lin('#f0b0c8', '#b86f92')}"/></g>` +
    vol(M(1, 17, 4), B, { w: 17, hi: 0.4, tex: Array.from({ length: 56 }, (_, i) => { const a = i * 0.1122 * 1.0, k = 66 + (i * 37) % 22, q = k + 20 + (i * 13) % 14; return line(`M${r1(200 + Math.cos(a) * k)} ${r1(207 + Math.sin(a) * k)}Q${r1(200 + Math.cos(a + 0.07) * (k + 12))} ${r1(207 + Math.sin(a + 0.07) * (k + 12))} ${r1(200 + Math.cos(a + 0.03) * q)} ${r1(207 + Math.sin(a + 0.03) * q)}`, i % 3 ? '#9cc0ff' : '#1d3f9e', 3.4, 0.6); }).join('') }) +
    vol(M(0.74, 15, 21), '#5b8df2', { w: 9, sw: 0, hi: 0.4 }) +
    vol(fluff(200, 207, 62, 56, 24, 0.035, 6), '#8089ba', { w: 11, tex: hairs(200, 188, 56, 36, 46, '#c3caee', 5, 9, 2.1, 0.55) }) +
    `<ellipse cx="200" cy="234" rx="35" ry="22" fill="${lin('#ffffff', '#d9d8ee', null, 'v')}"/>` + eye(175, 201, 20, '#74cbe8', 0.4) + eye(225, 201, 20, '#74cbe8', 0.4) + blush(150, 226, 13) + blush(250, 226, 13) +
    line('M158 172q12-10 28-3M242 172q-12-10-28-3', INK, 4.5) +
    `<path d="M191 222q9-4 18 0q-1 8-9 11q-8-3-9-11Z" fill="${lin('#ffb3c8', '#d06a8a')}" stroke="${INK}" stroke-width="3"/>` + line('M200 233v4M184 238q8 9 16 1q8 8 16-1', INK, 4) +
    vol('M166 122L158 80L181 99L200 66L219 99L242 80L234 122Q200 134 166 122Z', '#ffcb2e', { w: 8, hi: 0.8 }) + line('M170 114Q200 124 230 114', '#b3740c', 3, 0.7) + [[158, 78], [200, 64], [242, 78]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="6.5" fill="${lin('#fffbe0', '#ffc83a')}" stroke="${INK}" stroke-width="3.5"/>`).join('') +
    `<path d="M200 98l9 9l-9 10l-9-10Z" fill="${lin('#ff9db3', '#e0325f')}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + `</g>`;
}

function holka() {
  const H = '#a06a40', S = '#fbd3b6';
  const strands = (d) => line(d, '#6f4324', 3.4, 0.55), shine = (d) => line(d, '#f0c795', 5, 0.65);
  return shadow(200, 386, 78, 13) +
    vol('M120 158Q108 48 200 46Q292 48 280 158Q282 240 296 300Q274 322 246 306L236 214H164L154 306Q126 322 104 300Q118 240 120 158Z', H, { w: 14, tex: strands('M134 170Q134 240 120 300M148 220Q148 270 136 306M268 170Q268 240 282 300M254 220Q254 270 264 306') + shine('M128 190Q126 236 116 272') }) +
    [[158, 0], [206, 1]].map(([x]) => vol(box(x, 324, 36, 40, 8), '#7d8fc4', { w: 6 }) + vol(`M${x - 4} 384q-2-22 14-24h16q14 2 14 24Z`, '#8a5732', { w: 6 })).join('') +
    `<g class="armL">` + vol('M148 252Q118 280 112 326Q124 338 138 330Q146 296 164 274Z', '#fdf5ee', { w: 7 }) + vol(el(124, 334, 12.5), S, { w: 4 }) + `</g><g class="armR">` + vol('M252 252Q282 280 288 326Q276 338 262 330Q254 296 236 274Z', '#fdf5ee', { w: 7 }) + vol(el(276, 334, 12.5), S, { w: 4 }) + `</g>` +
    vol('M140 344Q134 262 166 240H234Q266 262 260 344Q200 356 140 344Z', '#fdf5ee', { w: 12, tex: line('M150 330q8-10 6-30M250 330q-8-10-6-30M176 252q24 12 48 0', '#cbb6c6', 3.5, 0.8) }) +
    vol('M200 262l9 18l20 3l-14 14l3 20l-18-9l-18 9l3-20l-14-14l20-3Z', '#ffd24d', { w: 5, sw: 4 }) +
    vol('M188 218h24v22q-12 10-24 0Z', dark(S, 0.12), { w: 4 }) +
    `<g class="sway">` + vol(el(200, 166, 62, 67), S, { w: 11, hi: 0.4 }) +
    vol('M136 176Q128 78 200 76Q272 78 264 176Q256 132 232 116Q206 134 172 128Q146 140 136 176Z', H, { w: 9, tex: strands('M206 84Q190 108 160 130M222 88Q220 108 208 124M244 104Q252 126 258 150M180 84Q156 104 146 140') + shine('M160 104Q178 90 200 90') }) +
    [[176, 174], [224, 174]].map(([x, y]) => `<g class="eye" style="transform-origin:${x}px ${y}px;animation-delay:.9s"><ellipse cx="${x}" cy="${y}" rx="11.5" ry="14" fill="${lin('#2a1710', '#8a5630', null, 'v')}" stroke="${INK}" stroke-width="3"/><circle cx="${x + 4}" cy="${y - 5}" r="4.4" fill="#fff"/><circle cx="${x - 4}" cy="${y + 5}" r="2.2" fill="#fff" opacity=".85"/></g>`).join('') +
    line('M164 166l-7-5M236 166l7-5', INK, 3.5) + line('M162 150q13-9 27-2M238 150q-13-9-27-2', '#7a4e2e', 4.5) + blush(158, 197, 15, 0.85) + blush(242, 197, 15, 0.85) + line('M197 188q4 4 8 0', '#c98468', 3.5) +
    `<path d="M183 203q17 5 34 0q-4 17-17 17q-13 0-17-17Z" fill="#a43350" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M187 205q13 4 26 0l-1 4q-12 3-24 0Z" fill="#fff"/>` +
    `<g transform="translate(252 112) rotate(18)">` + vol('M0 0Q-22-20-24-2Q-24 14 0 0Z', '#ff7eb6', { w: 4, sw: 3.5 }) + vol('M0 0Q22-20 24-2Q24 14 0 0Z', '#ff7eb6', { w: 4, sw: 3.5 }) + vol(el(0, 0, 5), '#ff5fa2', { w: 2, sw: 3 }) + `</g></g>`;
}
// Hotové postavičky (viewBox 0 0 400 400), klíč = jméno průvodce.
export const CHAR = { posypka: draw('0 0 400 400', posypka), kumula: draw('0 0 400 400', () => kumula()), holka: draw('0 0 400 400', holka) };
// Nehybná kresba jako obrázek: prohlížeč ji vykreslí jednou, takže se kvůli animacím nepřekresluje celá krajina.
export const still = (svg) => 'data:image/svg+xml,' + encodeURIComponent(svg);

// ---------- příroda ----------
export function tree(c, seed = 1, fruit = '') { // listnatý strom: vrstvy koruny s lístky
  const R = rng(seed * 97 + 5); const clump = (x, y, r) => { let l = ''; for (let i = 0; i < 16; i++) { const a = R() * 6.28, k = Math.sqrt(R()) * r * 0.85; l += `M${r1(x + Math.cos(a) * k - 6)} ${r1(y + Math.sin(a) * k)}q6 -7 12 0`; } return vol(scallop(x, y, r * 0.96, r * 0.88, 9, seed + r), c, { w: r * 0.26, tex: line(l, lite(c, 0.6), 3.4, 0.6) }); };
  return shadow(8, 2, 78, 16) + vol('M-15 2Q-6-50-16-100H16Q6-50 17 2Q24 8 30 10Q10 6 0 10Q-14 6-28 10Q-20 6-15 2Z', '#9a6440', { w: 8, tex: line('M-6-10Q-2-50-6-90M4-16Q6-50 2-80', '#5e3822', 3, 0.6) }) + line('M0-74Q-14-96-26-104M2-80Q16-98 26-106', '#5e3822', 7) +
    clump(-42, -112, 47) + clump(42, -114, 48) + clump(0, -158, 58) + clump(-4, -108, 40) + (fruit ? [[-46, -110], [30, -150], [44, -98], [-14, -178], [-4, -104]].map(([x, y]) => vol(el(x, y, 9.5), fruit, { w: 4, sw: 3.5 }) + dot(x - 3, y - 3, 2.4, '#fff', 0.85)).join('') : '');
}
export function pine(c = '#2f8f5b', snow = 0) {
  const tier = (y, w, h) => { const n = 5; let d = `M0 ${y - h}Q${w * 0.35} ${y - h * 0.4} ${w} ${y}`; for (let i = 0; i < n; i++) d += `q${r1(-w / n)} ${i % 2 ? 5 : 13} ${r1((-2 * w) / n)} ${i % 2 ? -3 : 3}`; d += `Q${-w * 0.35} ${y - h * 0.4} 0 ${y - h}Z`; return vol(d, c, { w: 13, tex: line(Array.from({ length: 7 }, (_, i) => `M${r1(-w * 0.6 + i * w * 0.2)} ${y - 8 - (i % 2) * 18}q4 9 11 10`).join(''), lite(c, 0.5), 3.4, 0.55) }) ; };
  const cap = (y, w, h) => (snow ? vol(`M0 ${y - h - 3}Q${r1(w * 0.3)} ${r1(y - h * 0.5)} ${r1(w * 0.66)} ${r1(y - h * 0.2)}q${r1(-w * 0.16)} 12 ${r1(-w * 0.32)} -2q${r1(-w * 0.17)} 15 ${r1(-w * 0.34)} 1q${r1(-w * 0.17)} 13 ${r1(-w * 0.34)} -1q${r1(-w * 0.16)} 13 ${r1(-w * 0.32)} 2Q${r1(-w * 0.3)} ${r1(y - h * 0.5)} 0 ${y - h - 3}Z`, '#f3f8ff', { w: 6, sw: 3.5 }) : '');
  return shadow(8, 38, 72, 15) + vol('M-11-14L-14 38Q0 44 14 38L11-14Z', '#8a5a32', { w: 6 }) + tier(0, 74, 116) + cap(0, 74, 116) + tier(-66, 60, 104) + cap(-66, 60, 104) + tier(-126, 44, 112) + cap(-126, 44, 112);
}
export const grass = (x, y, s = 1, c = '#3f9b45') => at(x, y, s, `<path d="M-13 2Q-12-12-20-20Q-8-14-5-2Q-5-20-2-30Q4-16 3-2Q8-14 18-20Q12-8 13 2Z" fill="${lin(lite(c, 0.4), c, null, 'v')}"/>`);
export const flower = (x, y, c = '#ff8fc4', s = 1) => at(x, y, s, line('M0 0Q3 14 0 30', '#2f8a3f', 4.5) + vol('M1 22Q14 8 20 14Q14 26 1 22Z', '#5cb85c', { w: 3, sw: 2.5 }) + [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})">${vol(el(0, -10, 7, 10.5), c, { w: 3, sw: 2.6 })}</g>`).join('') + vol(el(0, 0, 5.6), '#ffd84d', { w: 2.4, sw: 2.6 }));
export function mushroom(cap = '#f0463c', face = false) {
  const spots = [[-24, -56, 8], [2, -70, 9.5], [26, -54, 7], [-4, -46, 5.5], [40, -42, 4]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.82}" fill="#fff"/><path d="M${x - r * 0.7} ${y + r * 0.35}q${r * 0.7} ${r * 0.6} ${r * 1.4} 0" stroke="${dark(cap, 0.25)}" stroke-opacity=".35" stroke-width="2.4" fill="none"/>`).join('');
  return shadow(2, 1, 34, 8, 0.5) + vol('M-15-2Q-20-26-12-42H12Q20-26 16-2Q0 6-15-2Z', '#fff1d8', { w: 6 }) + `<ellipse cx="0" cy="-37" rx="34" ry="8" fill="${lin('#d9b48e', '#a87c5c')}" stroke="${INK}" stroke-width="4"/>` + line('M-20-35l6 3M-8-33l2 4M8-33l-2 4M20-35l-6 3', '#7c553c', 2.4, 0.7) + vol('M-48-36Q-44-90 0-92Q44-90 48-36Q24-28 0-34Q-24-28-48-36Z', cap, { w: 12, tex: spots }) + `<ellipse cx="-20" cy="-76" rx="11" ry="5" fill="#fff" opacity=".55" transform="rotate(-28 -20 -76)"/>` +
    (face ? dot(-7, -20, 2.8, INK) + dot(7, -20, 2.8, INK) + line('M-4-14q4 4 8 0', INK, 2.4) : '');
}
export const cloud = (x, y, s, dur) => `<g class="drift" style="animation-duration:${dur}s">${at(x, y, s, `<path d="M0 0Q-22-34 22-44Q34-84 78-66Q112-92 140-52Q188-50 172 0Q86 14 0 0Z" fill="${lin('#ffffff', '#dcebff', null, 'v')}"/><path d="M8-6Q50 6 92-6Q130 6 166-6" stroke="#a9c6ee" stroke-width="9" stroke-opacity=".5" fill="none" stroke-linecap="round"/><path d="M26-38Q40-70 72-58" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/>`)}</g>`;
export const stone = (c = '#a9b3c4', moss = true) => shadow(4, 26, 58, 13, 0.5) + vol('M-50 10Q-52-30-16-34Q22-42 44-18Q58 6 44 24Q0 36-40 26Q-50 20-50 10Z', c, { w: 11, tex: dot(-26, 12, 3, '#6d7690', 0.5) + dot(24, -14, 3.5, '#6d7690', 0.45) + dot(32, 6, 2.4, '#6d7690', 0.5) }) + (moss ? `<path d="M-46-10Q-34-40-2-38Q6-44 24-34Q14-24 4-28Q-4-18-14-26Q-24-10-32-20Q-38-6-46-10Z" fill="${lin('#a6e06a', '#4fa845')}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` : '');
export const hillPath = (y, amp, seed, H = 1000, W = 1600) => { const R = rng(seed); let d = `M-20 ${H + 20}V${y}`; let px = -20, py = y; for (let i = 1; i <= 4; i++) { const nx = -20 + (i * (W + 40)) / 4, ny = y + (R() - 0.5) * amp; d += `C${r1(px + W * 0.1)} ${r1(py - amp * 0.35)} ${r1(nx - W * 0.1)} ${r1(ny + amp * 0.12)} ${r1(nx)} ${r1(ny)}`; px = nx; py = ny; } return d + `V${H + 20}Z`; };
