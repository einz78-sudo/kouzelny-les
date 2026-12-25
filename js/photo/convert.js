// Výřez fotky + vybraná věc → čáry omalovánky. level: 0 málo čar, 1 středně, 2 hodně.
// Čím méně čar, tím menší výřez síť dostane: drobnosti v něm zmizí a zůstanou hlavní tvary.
import { loadNet } from './net.js';
import { cleanMask, prepare, strength, drawLines, inkOf, outlineOf, smooth } from './lines.js';

export const AREA = [310000, 400000, 600000]; // kolik bodů má výřez pro jednotlivé stupně
let net = null;
export async function convert({ rgba, mask, w, h, k, level }) {
  const run = await (net ||= loadNet().catch((e) => { net = null; throw e; }));
  const m = cleanMask(mask, w, h); const e = strength(run(prepare(rgba, m, w, h, level ? undefined : { r: 2, eps: 0.001 })), w, h);
  return { ink: inkOf(e, drawLines(e, m, w, h, level), w, h, k), edge: outlineOf(m, w, h).map((q) => smooth(q.pts, 8, true).map(([x, y]) => [(x + 0.5) * k, (y + 0.5) * k])) };
}
