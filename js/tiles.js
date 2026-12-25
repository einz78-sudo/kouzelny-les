// Smirková písmena a číslice na destičkách (Montessori): samohlásky modré, souhlásky růžové, číslice zelené.
// Tahy jsou osy písmen: linka malých písmen 34, účaří 70, horní dotažnice 10, dolní 92.
import { draw, still, vol, line, el, box } from './art.js';
const INK = '#2a2233';
const bowl = el(37, 52, 17, 18);
const MALA = {
  a: 'M23 40Q29 34 38 34Q54 34 54 48V70M54 51Q21 48 21 60Q21 71 35 71Q48 71 54 60', b: 'M20 10V70' + bowl, c: 'M51 41A17 18 0 1 0 51 63', d: 'M54 10V70' + bowl, e: 'M20 52H54A17 18 0 1 0 49 65', f: 'M43 11Q28 8 28 24V70M17 36H42',
  g: bowl + 'M54 35V76Q54 92 37 92Q26 92 21 86', h: 'M20 10V70M20 50Q22 34 36 34Q52 34 52 50V70', i: 'M30 35V70M30 18v.1', j: 'M34 35V80Q34 92 20 91M34 18v.1', k: 'M20 10V70M48 35L21 56M32 48L50 70', l: 'M28 10V70',
  m: 'M16 35V70M16 48Q18 34 30 34Q42 34 42 48V70M42 48Q44 34 56 34Q68 34 68 48V70', n: 'M20 35V70M20 50Q22 34 36 34Q52 34 52 50V70', o: el(37, 52, 18, 18), p: 'M20 35V92' + bowl, q: 'M54 35V92' + bowl, r: 'M22 35V70M22 50Q24 34 42 35',
  s: 'M51 40Q45 34 36 34Q22 34 22 43Q22 51 36 52Q52 54 52 62Q52 71 37 71Q25 71 20 64', t: 'M28 18V58Q28 71 42 69M16 35H42', u: 'M20 35V54Q20 71 36 71Q52 70 52 52M52 35V70', v: 'M18 35L36 70L54 35', w: 'M12 35L25 70L38 38L51 70L64 35', x: 'M20 35L52 70M52 35L20 70', y: 'M18 35L36 69M54 35L34 84Q31 92 20 91', z: 'M20 35H52L20 70H54',
};
const VELKA = {
  A: 'M14 70L36 10L58 70M22 50H50', B: 'M18 10V70H34Q54 70 54 54Q54 38 34 38H18M18 10H34Q50 10 50 24Q50 38 34 38', C: 'M58 20A26 30 0 1 0 58 60', D: 'M18 10V70H30Q60 70 60 40Q60 10 30 10Z', E: 'M50 10H18V70H50M18 39H46', F: 'M50 10H18V70M18 39H46', G: 'M58 20A26 30 0 1 0 60 58V43H42', H: 'M18 10V70M56 10V70M18 39H56', I: 'M30 10V70', J: 'M44 10V52Q44 71 28 70Q17 69 15 60',
  K: 'M18 10V70M52 10L19 46M30 34L54 70', L: 'M18 10V70H50', M: 'M12 70V10L36 48L60 10V70', N: 'M18 70V10L56 70V10', O: el(38, 40, 27, 30), P: 'M18 70V10H36Q54 10 54 26Q54 42 36 42H18', Q: el(38, 40, 27, 30) + 'M44 54L64 74', R: 'M18 70V10H36Q52 10 52 26Q52 42 36 42H18M36 42L54 70', S: 'M52 20Q46 10 34 10Q18 10 18 24Q18 36 35 39Q54 42 54 55Q54 70 35 70Q20 70 15 58', T: 'M12 10H60M36 10V70', U: 'M18 10V46Q18 70 37 70Q56 70 56 46V10', V: 'M14 10L36 70L58 10', W: 'M8 10L22 70L38 20L54 70L68 10', X: 'M16 10L56 70M56 10L16 70', Y: 'M14 10L36 42L58 10M36 42V70', Z: 'M16 10H56L14 70H58',
};
const CISLA = [el(36, 40, 20, 30), 'M22 24L40 10V70', 'M18 24Q20 10 36 10Q54 10 54 26Q54 38 40 50L18 70H56', 'M18 18Q24 10 35 10Q52 10 52 24Q52 38 34 38Q55 38 55 54Q55 70 35 70Q21 70 16 60', 'M46 70V10L14 52H60', 'M50 10H24L21 37Q28 31 36 31Q55 31 55 50Q55 70 35 70Q22 70 16 61', 'M46 10Q18 28 18 52' + el(36, 52, 18, 18), 'M16 10H56L30 70', el(36, 24, 15, 14) + el(36, 54, 19, 16), el(36, 28, 18, 18) + 'M54 28Q54 52 26 70'];
const STRED = { i: 30, í: 30, j: 34, l: 28, f: 30, t: 29, r: 32, ř: 32, m: 42, I: 30, Í: 30, L: 34, E: 34, É: 34, Ě: 34, F: 34, ď: 43, ť: 34, w: 38 };
const zaklad = (z) => z.normalize('NFD')[0];
function tahy(z) {
  if (z === 'ch' || z === 'Ch') return { d: (z === 'ch' ? MALA.c : VELKA.C), d2: MALA.h, x: z === 'ch' ? 38 : 46 };
  const b = zaklad(z), big = b !== b.toLowerCase(), m = z.normalize('NFD')[1]; const x = STRED[z] || 37, c = b === 'i' ? 30 : x;
  let d = (big ? VELKA : MALA)[b], h = ''; const y = big ? -8 : 13;
  if (b === 'i' && m) d = 'M30 35V70';
  if (z === 'ď') h = 'M68 10L65 23'; else if (z === 'ť') h = 'M46 9L43 21';
  else if (m === '\u030c') h = `M${c - 9} ${y}L${c} ${y + 9}L${c + 9} ${y}`; else if (m === '\u0301') h = `M${c - 3} ${y + 9}L${c + 6} ${y - 1}`; else if (m === '\u030a') h = el(c, y + 5, 6);
  return { d, h, x };
}
const SAMOHLASKY = new Set([...'aáeéěiíoóuúůyý']);
const smirek = (d, w) => line(d, INK, w + 7) + line(d, '#ffe9bd', w) + `<path d="${d}" fill="none" stroke="#c99a57" stroke-width="2.2" stroke-linecap="round" stroke-dasharray=".1 5.5"/>`;
function desticka(z) {
  const cislo = /^\d+$/.test(z); let W = 100, s;
  if (cislo) { W = 54 + z.length * 46; s = [...z].map((c, k) => `<g transform="translate(${27 + 23 + k * 46 - 36} 28)">${smirek(CISLA[c], 9)}</g>`).join(''); } else {
    const { d, d2, h, x } = tahy(z); W = d2 ? 136 : 100;
    s = d2 ? `<g transform="translate(${W / 2 - 60} 28)">${smirek(d, 9)}<g transform="translate(${z === 'ch' ? 46 : 56} 0)">${smirek(d2, 9)}</g></g>` : `<g transform="translate(${50 - x} 28)">${smirek(d, 9)}${h ? smirek(h, 7) : ''}</g>`;
  }
  const c = cislo ? '#63b56b' : SAMOHLASKY.has(z.toLowerCase()) ? '#5a9cf0' : '#ff86b4';
  return draw(`0 0 ${W} 140`, () => vol(box(4, 4, W - 8, 132, 16), c, { w: 6, sw: 5 }) + s, `width="${W * 2}" height="280"`);
}
const cache = {};
const PISMENO = /^(ch|Ch|[a-záéíóúůýěčďňřšťž])$/iu;
export const isTile = (z) => /^\d{1,3}$/.test(z) || PISMENO.test(z);
export function tile(z) { z = String(z); const i = new Image(); i.src = cache[z] ||= still(desticka(z)); i.className = 'ltile'; i.alt = z; i.draggable = false; return i; }
// Písmeno nebo slabika na destičkách; co na destičku nepatří, zůstane textem.
export const plates = (t) => { const k = String(t).match(/ch|./giu) || []; return k.every(isTile) ? k.map(tile) : [String(t)]; };
// Příklad, třeba „3 + 5 = “: čísla na destičkách, znaménka textem.
export const numbers = (t) => String(t).split(/(\d+)/).filter(Boolean).map((x) => (isTile(x) ? tile(x) : x));
