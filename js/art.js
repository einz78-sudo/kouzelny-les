// Kreslicí nástroje. Malovaný styl s objemem: stejné tvary a obrysy jako dosud, navíc světlo zleva shora, stín, textura a vrstvy.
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
