// Akademie objevů ve hvězdárně: průvodkyně sova, uložený postup a společný základ lekcí. Obrazovka cesty (js/academy.js) a základ lekcí (js/parts.js) jsou stejné jako v ostatních akademiích.
import { h } from './ui.js';
import { S, save } from './state.js';
import { speak, sfx } from './speech.js';
import { nav } from './nav.js';
import { STEPS } from './data/sky.js';
import { skyPic } from './sky-art.js';
import { rounds, pic } from './musickit.js';
import { cardDone } from './plan-note.js';
import { GUIDES } from './guides.js';

export const POSE = GUIDES.observatory.pose;
export function sky() { const s = S(); return (s.sky ||= { seen: {}, prog: {}, done: {}, facts: {}, own: [] }); }
function finished(id) { const m = sky(); m.done[id] = 1; m.prog[id] = 1; save(); homeTip(id); }
// Pokus na displeji skutečný nenahradí, proto po každé dokončené lekci zůstane na ploše nápad na doma.
function homeTip(id) {
  const room = document.querySelector('.hv-hall .wc-main'); if (!room || room.querySelector('.hv-home')) return; const { home } = STEPS.find((t) => t.id === id);
  room.prepend(h('div.hv-home', h('span', '🏡'), h('div', h('b', 'Zkus to doma'), h('p', home)), h('button.say', { 'aria-label': 'Přečíst nápad na doma', onclick: () => { sfx.tap(); speak(home, GUIDES.observatory.who); } }, '🔊')));
}
export const SKY = {
  passed: cardDone('observatory'),
  steps: STEPS, me: sky, finished, name: GUIDES.observatory.name, who: GUIDES.observatory.who, pose: (p) => POSE[p] || p, icon: skyPic, open: (paper) => nav.skyAcademy(paper), lesson: (id) => nav.skyLesson(id),
  title: '🎓 Akademie objevů', back: ['Zpět do hvězdárny', () => nav.sky()], pause: true, cls: '.mu-hall.hv-hall',
  hello: 'Vítej v Akademii objevů! Vědci nejdřív hádají, potom zkouší a nakonec se dívají, co se stalo. Začneme vodou.', soon: 'Tuhle lekci teprve chystám.',
  diploma: { id: 'hvezdarna', title: 'Diplom z Akademie objevů', text: 'umí hádat, zkoušet a pozorovat, pozná planety a najde Velký vůz.', sign: GUIDES.observatory.name, pose: 'napad', img: 'img/veci/dalekohled.webp', say: 'Prošla jsi celou Akademii objevů. Tenhle diplom je tvůj. Celá hvězdárna na tebe čeká.' },
};
export const lesson = (o) => ({ school: SKY, exits: [[() => nav.sky(), 'img/veci/dalekohled.webp', 'Do hvězdárny']], ...o });

export const face = (t) => (t.startsWith('img/') || t.startsWith('data:') ? pic(t) : h('span.emoji', t)); // obrázek ze souboru, nebo kresba ke slovu
export const percent = (n) => `${n}%`;
// Tah prstem po ploše: at(x, y, konec) dostává podíly šířky a výšky plochy
export function glide(el, area, at, allowed = () => true) {
  let id = null; const send = (e, end) => { const r = area.getBoundingClientRect(); at((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, end); };
  el.addEventListener('pointerdown', (e) => { if (!allowed() || id !== null) return; e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch (err) { /* už je pryč */ } send(e, false); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === id) send(e, false); });
  for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, (e) => { if (e.pointerId === id) { id = null; send(e, true); } });
  return () => { id = null; }; // pustí, co prst zrovna drží (třeba když začne další úloha)
}
// Pokusy „hádám, zkusím, podívám se“: list = věci, says = [popisek ano, popisek ne], truth(věc) = jak to dopadne, stage.ready(věc) ji připraví, stage.test(věc) počká, až ji Bibi vyzkouší.
// Špatný odhad není chyba, jen se do sešitu zapíše, co se doopravdy stalo.
export function trials(L, { part, key, list, says, truth, stage, say, start, right, wonder, sum }) {
  const r = rounds(L, part, key, list.length); const cols = says.map((t) => h('div.hv-col', h('b', t), h('div.hv-list'))); const note = (t) => cols[truth(t) ? 0 : 1].lastChild.append(h('span.hv-mini', { 'aria-label': t.name }, face(t.pic)));
  const guess = says.map((t, i) => h('button.btn.hv-guess', { onclick: () => pick(!i) }, t)); const ask = h('div.hv-ask', ...guess); let tip = null; list.slice(0, r.k).forEach(note);
  const on = (v) => guess.forEach((b, i) => { b.classList.toggle('on', tip !== null && tip === !i); b.disabled = !v; });
  async function pick(v) {
    if (L.locked || tip !== null) return; tip = v; sfx.tap(); on(false); const t = list[r.k]; const run = ++L.run; say(start, 'postoj'); L.tips([start]);
    await stage.test(t); if (!L.alive(run)) return; L.locked = true; L.helping(null); note(t); const hit = truth(t) === v; const more = r.won(); await say(hit ? right : wonder, hit ? 'napad' : 'premysli'); await new Promise((ok) => setTimeout(ok, 500)); if (!L.alive(run)) return;
    L.locked = false; if (more) return next(); L.locked = true; L.offer('Další část ➜'); say(sum, 'postoj');
  }
  function next() { tip = null; on(true); const t = list[r.k]; stage.ready(t); L.tips(['Hádej, jak to dopadne. Potom to vyzkoušíme.']); say(t.ask, 'premysli'); }
  return { book: h('div.hv-book', ...cols), ask, count: r.count, next, off: () => on(false), note };
}

