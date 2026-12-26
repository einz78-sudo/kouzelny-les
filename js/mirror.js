// Kouzelné zrcadlo: každý tah se hned zopakuje na druhé straně. Používá ho editor, lekce Souměrnost a skicák.
import { h } from './ui.js';
import { draw, line, vol } from './art.js';

// n = kolik stejných dílů má obrázek (2, 4 nebo 6), [cx, cy] = kde se zrcadla protínají. Vrátí n funkcí, první nechává bod na místě. n = POND je vodní hladina: dva díly nad sebou.
export const POND = -2;
export function copies(n, cx, cy) {
  if (n === POND) return [(x, y) => [x, y], (x, y) => [x, 2 * cy - y]];
  const out = [];
  for (let i = 0; i < n / 2; i++) { const a = (4 * Math.PI * i) / n; const c = Math.cos(a); const s = Math.sin(a); for (const f of [1, -1]) out.push((x, y) => { const u = (x - cx) * f; const v = y - cy; return [cx + u * c - v * s, cy + u * s + v * c]; }); }
  return out;
}
// Víc tahů najednou, zvenku se chovají jako jeden. make() vyrobí jeden tah (Stroke v js/modules/paint.js).
export function together(make, maps) {
  const list = maps.map(make); const { tool } = list[0];
  return { list, tool, add(x, y, t, flat) { maps.forEach((m, i) => list[i].add(...m(x, y), t, flat)); }, end() { for (const s of list) s.end(); } };
}
// Čáry, ve kterých zrcadla stojí
export function axes(n, w, ht, wide = 5) {
  const r = Math.hypot(w, ht) / 2; const cx = w / 2; const cy = ht / 2; let d = '';
  if (n === POND) d = `M0 ${cy}H${w}`; for (let i = 0; i < n / 2; i++) { const a = Math.PI / 2 + (2 * Math.PI * i) / n; const x = Math.cos(a) * r; const y = Math.sin(a) * r; d += `M${cx - x} ${cy - y}L${cx + x} ${cy + y}`; }
  return `<svg viewBox="0 0 ${w} ${ht}" width="100%" height="100%"><path d="${d}" fill="none" stroke="#7fa9d6" stroke-opacity=".7" stroke-width="${wide}" stroke-linecap="round" stroke-dasharray="${wide * 0.2} ${wide * 3}"/></svg>`;
}
export const axesEl = (n, w, ht, wide) => h('div.mr-axes', { 'aria-hidden': 'true', html: n > 1 ? axes(n, w, ht, wide) : '' });

const INK = '#5b3a52';
// Tlačítko: ruční zrcátko, puntíky kolem ukazují počet dílů
export const mirrorIcon = (n) => draw('0 0 100 100', () => {
  const dots = n === POND ? [22, 54].map((y) => `<circle cx="50" cy="${y}" r="5.5" fill="#e8584a"/>`).join('') + line('M32 38H68', '#7fa9d6', 5) : n > 1 ? Array.from({ length: n }, (_, i) => { const a = (2 * Math.PI * (i + 0.5)) / n - Math.PI / 2; return `<circle cx="${50 + Math.cos(a) * 15}" cy="${38 + Math.sin(a) * 15}" r="5.5" fill="#e8584a"/>`; }).join('') : line('M36 42L52 24M48 50L62 34', '#fff', 6, 0.9);
  return vol('M43 66H57L60 98H40Z', '#e8a13a', { w: 4, ink: INK }) + vol('M50 2a36 36 0 1 1 0 72a36 36 0 1 1 0 -72Z', '#e8a13a', { w: 5, ink: INK }) + `<circle cx="50" cy="38" r="25" fill="#d5eefb" stroke="${INK}" stroke-width="4"/>${dots}`;
});
