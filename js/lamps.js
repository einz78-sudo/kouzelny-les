// Signální lampy majáku: řada lamp, které Bibi rozsvěcí a pak vyšle jako světelný signál. Používá je lekce Barvy a čísla i ochoz.
import { h } from './ui.js';
import { sfx } from './speech.js';
import { LIGHT_COLORS } from './lighthouse-art.js';

export const EN = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const lampFace = (c) => h('i.mj-lamp.lit', { style: `--c:${LIGHT_COLORS[c]}` });
// Malovaný maják s paprskem, beam(barva) = rozsvítí, null = zhasne
export function tower() {
  const el = h('div.mj-tower', { html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 300" width="100%" height="100%"><g class="mj-beam"><path d="M300 74L-20 4V170Z"/><path d="M340 74L660 4V170Z"/></g><g stroke="#5b3a52" stroke-width="6" stroke-linejoin="round"><path d="M250 300L278 116H362L390 300Z" fill="#fffaf0"/><path d="M271 162H369L377 212H263Z" fill="#e0574f"/><path d="M257 254H383L390 300H250Z" fill="#e0574f"/><path d="M262 98H378V118H262Z" fill="#e0574f"/><rect class="mj-glass" x="284" y="46" width="72" height="54" rx="8"/><path d="M274 48Q282 10 320 8Q358 10 366 48Z" fill="#e0574f"/><path d="M302 300V262Q302 244 320 244Q338 244 338 262V300Z" fill="#c98f62"/></g></svg>` });
  el.beam = (c) => { el.classList.toggle('on', !!c); if (c) el.style.setProperty('--c', LIGHT_COLORS[c]); }; return el;
}
// Řada lamp. color() = barva, kterou se právě svítí
export function lampRow(n, { color, changed = () => {}, locked = () => false }) {
  const list = Array(n).fill(null); const el = h('div.mj-lamps', { style: `--n:${n}` }); const paint = () => bs.forEach((b, i) => { b.classList.toggle('lit', !!list[i]); if (list[i]) b.style.setProperty('--c', LIGHT_COLORS[list[i]]); });
  const bs = list.map((_, i) => h('button.mj-lamp', { 'aria-label': `Lampa ${i + 1}`, onclick: () => { if (locked()) return; const c = color(); list[i] = list[i] === c ? null : c; sfx.pop(); paint(); changed(); } })); el.append(...bs);
  return { el, list, lamps: bs, clear() { list.fill(null); paint(); }, set(l) { l.forEach((c, i) => { list[i] = c; }); paint(); }, lit: () => list.map((c, i) => [c, i]).filter(([c]) => c) };
}
