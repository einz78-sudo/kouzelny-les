// Výřez fotky + vybraná věc → čáry omalovánky. level: 0 málo čar (obrys a hlavní tahy), 1 středně, 2 hodně (skica).
// Čím méně čar, tím menší a vyhlazenější výřez síť dostane: drobnosti v něm zmizí a zůstanou hlavní tvary.
// Okolí věci se síti nechává, bez něj kreslí tvář hůř; čáry mimo věc se zahodí až nakonec.
import { loadNet } from './net.js';
import { boxBlur, calm, cleanMask, gaps, inkOf, outlineOf, simple, smooth } from './lines.js';

export const SIDE = [184, 264, 400]; // delší strana výřezu pro jednotlivé stupně
const CALM = [1, 1, 0];
export async function convert({ rgba, mask, w, h, k, level, loose, zones }) {
  const run = await loadNet(); const n = w * h; const rgb = new Float32Array(3 * n); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) rgb[c * n + i] = rgba[i * 4 + c] / 255;
  const m = cleanMask(mask, w, h); const paper = await run(calm(rgb, w, h, CALM[level]), w, h);
  if (!level) return simple(paper, mask, w, h, k, { loose, zones });
  const wide = loose ? boxBlur(m, w, h, Math.round(Math.max(w, h) * 0.03)) : m; // obtažení bývá nepřesné, proto smí čáry kousek přes
  const ink = inkOf(paper, wide, w, h, k, { loose, min: [0, 0.045, 0.035][level], shade: [0, 1.35, 1][level] });
  const edge = outlineOf(m, w, h).map((q) => ({ closed: true, pts: smooth(q.pts, loose ? 30 : 8, true).map(([x, y]) => [(x + 0.5) * k, (y + 0.5) * k]) }));
  return { ink, edge: loose ? gaps(edge, ink) : edge };
}
