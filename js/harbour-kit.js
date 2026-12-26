// Pomůcky lekcí přístavu od Cenovek dál: zboží s cenovkou, řada korálků na dopočítávání, miska na mince a konec úlohy.
import { h, wait } from './ui.js';
import { sfx } from './speech.js';
import { clink } from './harbour.js';
import { GOODS } from './data/harbour.js';
import { coin, bar, total } from './coins.js';

export const big = (t) => t.replace(/^./, (c) => c.toUpperCase());
export const kc = (n) => `${n} Kč`;
export const beadsOf = (n) => (n > 10 ? [bar(10), bar(n - 10, '#74b8e4')] : n ? [bar(n, '#74b8e4')] : []); // desítka je vždy celá tyčinka
// Zboží s cenovkou; .beads(true) pod něj položí korálky podle ceny
export function ware(g, n, on) {
  const under = h('div.hb-beads'); const el = h('button.hb-ware', { 'data-g': g, 'data-n': n, 'aria-label': `${GOODS[g][0]}, ${n} Kč`, onclick: () => on?.(el, g) }, h('div.emoji', g), h('b', kc(n)), under);
  el.beads = (on2) => under.replaceChildren(...(on2 ? beadsOf(n) : [])); return el;
}
// Řada n míst na korálky: a = už je (žluté), b = přidané (modré), co přesahuje, je vedle
export function track(n) {
  const el = h('div.hb-count'); el.n = n;
  el.set = (a, b = 0) => el.replaceChildren(...Array.from({ length: Math.max(el.n, a + b) }, (_, i) => h(`i${i < a ? '.has' : i < a + b ? '.add' : ''}${i >= el.n ? '.over' : ''}`))); return el;
}
// Miska na mince: ťuknutí dole přidá, ťuknutí v misce vrátí. changed(mince, součet)
export function tray(L, changed, max = 20) {
  const el = h('div.hb-tray'); const bank = h('div.hb-purse'); let list = [];
  const draw = () => el.replaceChildren(...list.map((v, i) => coin(v, () => { if (L.locked) return; sfx.pop(); list.splice(i, 1); draw(); changed(list, total(list)); })));
  const add = (v) => { if (total(list) + v > max) { sfx.pop(); return void L.write('Víc už se do misky nevejde. Ťukni v ní na minci a vrátí se.', 'postoj'); } list.push(v); clink(list.length % 4); draw(); changed(list, total(list)); };
  return { el, bank, add, get list() { return list; }, sum: () => total(list), set(values) { list = []; draw(); bank.replaceChildren(...values.map((v) => coin(v, () => { if (!L.locked) add(v); }))); }, next(goal, values) { const d = goal - total(list); const v = [...values].reverse().find((q) => q <= d); return d > 0 ? bank.querySelector(`[data-v="${v}"]`) : el.lastChild; } };
}
// Počká, jestli Bibi ještě nepřidává, a teprve potom úlohu zkontroluje
export const auto = (L, go) => { let timer = 0; return (...a) => { clearTimeout(timer); L.hideNext(); const run = L.run; timer = setTimeout(() => { if (L.alive(run) && !L.locked) go(...a); }, 650); }; };
// Hotová úloha: pochvala faktem, potom další úloha, nebo tlačítko dál
export async function solved(L, say, r, deal, text, label, end) {
  const run = ++L.run; L.locked = true; sfx.ok(); const more = r.won(); await say(text, 'napad'); if (!L.alive(run)) return; await wait(350); if (!L.alive(run)) return;
  if (more) { L.locked = false; return deal(); } L.offer(label); say(end, 'postoj');
}
export const btn = (label, on, cls = '') => h(`button.btn${cls}`, { onclick: on }, label);
export const mixed = (list, shuffle) => { let o = shuffle(list); if (o.join() === list.join()) o = o.reverse(); return o; };
