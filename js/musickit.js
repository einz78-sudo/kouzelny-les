// Pomůcky hudebních lekcí: přenášení věcí prstem a chvilka ticha.
import { h, wait } from './ui.js';
import { MUSIC } from './music.js';
import { nav } from './nav.js';

export const lesson = (o) => ({ school: MUSIC, exits: [[() => nav.music(), 'img/hudba/kamen-3.webp', 'Hrát si v altánu']], ...o });
// Hraník každou větu řekne v jedné části jen poprvé, podruhé ji jen napíše do bubliny (Zdendacz: opakované pokyny jsou otravné). Reproduktor v bublině ji přečte znovu. Předvedení mluví vždycky (L.say).
export function sparing(L) { const heard = new Set(); return async (t, pose) => { if (!heard.has(t)) { heard.add(t); const ok = await L.say(t, pose); if (!ok) heard.delete(t); return ok; } L.write(t, pose); await wait(450); return true; }; }
export const pic = (src, cls = '') => h(`img${cls}`, { src, alt: '', draggable: 'false' });
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tečky, kolik úloh už je hotových
export function tally(n) { const el = h('div.wc-count'); el.set = (k) => el.replaceChildren(...Array.from({ length: n }, (_, i) => h(`i${i < k ? '.on' : ''}`))); el.set(0); return el; }

// Věci, které jdou přetáhnout, nebo na ně ťuknout a pak ťuknout na místo. Místo je prvek s data-spot.
// tap(prvek) = co udělá ťuknutí (většinou zazní), drop(prvek, místo) = položení
export function carrier(L, { tap, drop }) {
  let held = null; const hold = (el) => { held?.classList.remove('held'); held = el; el?.classList.add('held'); };
  L.room.onclick = (e) => { const s = e.target.closest('[data-spot]'); if (!s || L.locked || !held || e.target.closest('.mu-carry')) return; const el = held; hold(null); drop(el, s); };
  return {
    clear: () => hold(null),
    add(el) {
      el.classList.add('mu-carry'); let from = null; let ghost = null;
      el.addEventListener('pointerdown', (e) => { if (L.locked || from) return; e.preventDefault(); from = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { el.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } });
      el.addEventListener('pointermove', (e) => {
        if (!from || e.pointerId !== from.id) return;
        if (!ghost && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 12) { const r = el.getBoundingClientRect(); ghost = el.cloneNode(true); ghost.classList.add('mu-ghost'); Object.assign(ghost.style, { width: `${r.width}px`, height: `${r.height}px`, marginLeft: `${-r.width / 2}px`, marginTop: `${-r.height / 2}px` }); L.screen.append(ghost); el.classList.add('gone'); hold(null); tap(el, true); }
        if (ghost) { ghost.style.left = `${e.clientX}px`; ghost.style.top = `${e.clientY}px`; }
      });
      for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, (e) => {
        if (!from || e.pointerId !== from.id) return; from = null; el.classList.remove('gone');
        if (ghost) { ghost.remove(); ghost = null; const s = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-spot]'); if (k === 'pointerup' && s && !L.locked) drop(el, s); return; }
        if (k === 'pointerup' && !L.locked) { if (held && held !== el && el.closest('[data-spot]')) { const a = held; hold(null); return drop(a, el.closest('[data-spot]')); } hold(held === el ? null : el); tap(el); }
      });
      el.addEventListener('click', (e) => { if (e.detail === 0 && !L.locked) { hold(el); tap(el); } }); return el; // klávesnice
    },
  };
}
export const quiet = (ms = 900) => wait(ms); // chvilka ticha před zvukem
