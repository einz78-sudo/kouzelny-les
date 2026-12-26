// Pomůcky hudebních lekcí: přenášení věcí prstem a chvilka ticha.
import { h, wait } from './ui.js';
import { MUSIC } from './music.js';
import { nav } from './nav.js';
import { sfx } from './speech.js';
import { CARD, cardPic } from './notes.js';

export const lesson = (o) => ({ school: MUSIC, exits: [[() => nav.music(), 'img/hudba/kamen-3.webp', 'Hrát si v altánu']], ...o });
// Hraník každou větu řekne v jedné části jen poprvé, podruhé ji jen napíše do bubliny (Zdendacz: opakované pokyny jsou otravné). Reproduktor v bublině ji přečte znovu. Předvedení mluví vždycky (L.say).
export function sparing(L) { const heard = new Set(); return async (t, pose) => { const key = String(t); if (!heard.has(key)) { heard.add(key); const ok = await L.say(t, pose); if (!ok) heard.delete(key); return ok; } L.write(t, pose); await wait(450); return true; }; }
export const pic = (src, cls = '') => h(`img${cls}`, { src, alt: '', draggable: 'false' });
export const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Tečky, kolik úloh už je hotových
export function tally(n) { const el = h('div.wc-count'); el.set = (k) => el.replaceChildren(...Array.from({ length: n }, (_, i) => h(`i${i < k ? '.on' : ''}`))); el.set(0); return el; }

// Věci, které jdou přetáhnout, nebo na ně ťuknout a pak ťuknout na místo. Místo je prvek s data-spot.
// tap(prvek) = co udělá ťuknutí (většinou zazní), drop(prvek, místo) = položení, keep = druhé ťuknutí věc nepustí z ruky
// Konec tahu se hlídá na celém okně, protože prohlížeč ho prvku někdy vůbec neohlásí. Kopie pod prstem je vždy jen jedna a při nové části zmizí.
// swap = druhé ťuknutí na obsazené místo věci prohodí; u kamenů vypnuté, aby ťuknutí vždycky jen zahrálo
export function carrier(L, { tap, drop, keep = false, swap = true }) {
  let held = null; const hold = (el) => { held?.classList.remove('held'); held = el; el?.classList.add('held'); };
  let drag = null; // { el, id, x, y, ghost, at }
  const spotAt = ([x, y]) => document.elementFromPoint(x, y)?.closest('[data-spot]');
  function move(e) {
    if (!drag || e.pointerId !== drag.id) return; if (!drag.el.isConnected) return end();
    if (e.pointerType === 'mouse' && !e.buttons) return up(e); // tlačítko už je dávno puštěné
    drag.at = [e.clientX, e.clientY];
    if (!drag.ghost && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 12) { const { el } = drag; const r = el.getBoundingClientRect(); const g = drag.ghost = el.cloneNode(true); hold(null); g.classList.remove('held'); g.classList.add('mu-ghost'); Object.assign(g.style, { width: `${r.width}px`, height: `${r.height}px`, marginLeft: `${-r.width / 2}px`, marginTop: `${-r.height / 2}px` }); L.screen.append(g); el.classList.add('gone'); tap(el, true); }
    if (drag?.ghost) { drag.ghost.style.left = `${e.clientX}px`; drag.ghost.style.top = `${e.clientY}px`; }
  }
  function end() { // uklidí tah a vrátí, co se neslo
    const d = drag; drag = null; for (const [k, f] of WATCH) removeEventListener(k, f, true); L.screen.querySelectorAll('.mu-ghost').forEach((g) => g.remove()); d?.el.classList.remove('gone'); return d;
  }
  function up(e) {
    if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return; const { el, ghost, at } = end(); if (L.locked || !el.isConnected) return;
    if (ghost) { const s = spotAt(at); if (s) drop(el, s, document.elementFromPoint(...at)?.closest('.mu-carry'), at[0]); else if (keep) hold(el); return; }
    if (swap && held && held !== el && !keep && el.closest('[data-spot]')) { const a = held; hold(null); return drop(a, el.closest('[data-spot]'), el); }
    hold(held === el && !keep ? null : el); tap(el);
  }
  const cancel = (e) => { if (drag && (e.pointerId === undefined || e.pointerId === drag.id)) end(); };
  const WATCH = [['pointermove', move], ['pointerup', up], ['mouseup', up], ['pointercancel', cancel], ['blur', cancel]];
  L.tidy?.(); L.tidy = end;
  L.room.onclick = (e) => { const s = e.target.closest('[data-spot]'); if (!s || L.locked || !held || e.target.closest('.mu-carry')) return; const el = held; hold(null); drop(el, s); };
  return {
    clear: () => hold(null), hold,
    add(el) {
      el.classList.add('mu-carry');
      el.addEventListener('pointerdown', (e) => { if (L.locked || (e.pointerType === 'mouse' && e.button)) return; if (drag && drag.id !== e.pointerId) return; e.preventDefault(); end(); drag = { el, id: e.pointerId, x: e.clientX, y: e.clientY, ghost: null, at: [e.clientX, e.clientY] }; for (const [k, f] of WATCH) addEventListener(k, f, true); try { el.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } });
      el.addEventListener('dragstart', (e) => e.preventDefault());
      el.addEventListener('click', (e) => { if (e.detail === 0 && !L.locked) { hold(el); tap(el); } }); return el; // klávesnice
    },
  };
}
export const quiet = (ms = 900) => wait(ms); // chvilka ticha před zvukem

// Úlohy jedné části: kolikátá je na řadě, tečky a uložení. won() zapíše hotovou úlohu a vrátí, jestli je ještě další.
export function rounds(L, part, key, n) {
  const old = L.st.part > part; const count = tally(n); const r = { k: old ? 0 : Math.min(n - 1, L.st[key] || 0), count, won() {
    if (r.k + 1 > (L.st[key] || 0) && !old) L.st[key] = r.k + 1; count.set(r.k + 1); if (r.k + 1 < n) L.keep(old ? 0 : (r.k + 1) / n); else L.passed(part + 1); return ++r.k < n;
  } }; count.set(r.k); return r;
}
// Věci na místa: spots = místa (data-spot 0, 1, …), bank = kde věci čekají (data-spot bank). Co na místě leželo, vymění se.
// settled(on, místo) se volá po každém položení, on = { místo: prvek }
export function slots(L, { spots, bank, settled, tap }) {
  const on = {}; const carry = carrier(L, { tap, drop(el, s) {
    const old = Object.keys(on).find((k) => on[k] === el); const to = s.dataset.spot; if (to === 'bank') { if (old != null) delete on[old]; bank.append(el); sfx.pop(); return settled(on, null); }
    const there = on[to]; if (there === el) return; if (old != null) delete on[old]; if (there) { if (old != null) { on[old] = there; spots[old].append(there); } else bank.append(there); }
    on[to] = el; spots[to].append(el); settled(on, to);
  } });
  return { on, add: carry.add, clear: carry.clear, full: () => Object.keys(on).length === spots.length };
}
// Takty jako krabičky: každá kartička zabere tolik místa, kolik dob trvá, takže se do taktu víc dob prostě nevejde.
// items = jména kartiček na stole, copies = kartičky na stole nedocházejí, lit(krabička, kartička) zvýrazní právě hranou
export function measures(L, { boxes, beats, items, copies, taste, changed }) {
  const box = Array.from({ length: boxes }, (_, i) => h('div.mn-bar', { 'data-spot': i, style: `--n:${beats}` })); const bank = h('div.mu-bank.mn-notes', { 'data-spot': 'bank' });
  const used = (b) => [...b.children].reduce((a, c) => a + CARD[c.dataset.c].d, 0);
  // Položit jde i na notu, která už v taktu je: v jednom taktu si vymění místo, nota ze stolu tu starou nahradí.
  const out = (c) => { if (copies) c.remove(); else bank.append(c); }; const size = (c) => CARD[c.dataset.c].d;
  const carry = carrier(L, { tap: (el) => taste(el.dataset.c), drop(el, s, over, x) {
    const from = el.parentNode; if (over === el || over?.parentNode !== s) over = null; if (s === bank) { if (from === bank) return; out(el); sfx.pop(); return changed(); }
    if (from === s) { // jiné pořadí v tomtéž taktu
      const all = [...s.children]; const to = over || (x != null && all.filter((c) => c !== el).find((c) => { const r = c.getBoundingClientRect(); return x < r.left + r.width / 2; })); const mark = h('i'); if (over) { over.before(mark); el.before(over); mark.replaceWith(el); } else if (to) to.before(el); else s.append(el);
      if ([...s.children].every((c, i) => c === all[i])) return; sfx.pop(); return changed();
    }
    let room = beats - used(s); const gone = []; if (room < size(el) && over) for (let c = over; c && room < size(el); c = c.nextElementSibling) { gone.push(c); room += size(c); }
    if (room < size(el) && over) for (let c = over.previousElementSibling; c && room < size(el); c = c.previousElementSibling) { gone.push(c); room += size(c); }
    if (room < size(el)) { s.classList.remove('tight'); void s.offsetWidth; s.classList.add('tight'); return void L.write('Takt je plný. Dej notu na tu, kterou chceš vyměnit.', 'premysli'); }
    const it = copies && from === bank ? make(el.dataset.c) : el; if (gone.length) gone.sort((p, q) => (p.compareDocumentPosition(q) & 4 ? -1 : 1))[0].before(it); else s.append(it); gone.forEach(out); sfx.pop(); changed();
  } });
  const make = (c) => carry.add(h('button.mn-note', { 'data-c': c, 'aria-label': CARD[c].name, style: `--d:${CARD[c].d}` }, cardPic(c)));
  const fill = (l) => bank.replaceChildren(...l.map(make)); fill(items);
  return { box, bank, make, clear: () => { carry.clear(); box.forEach((b) => b.replaceChildren()); fill(items); }, list: () => box.map((b) => [...b.children].map((c) => c.dataset.c)), full: () => box.every((b) => used(b) === beats), lit: (k) => box.flatMap((b) => [...b.children]).forEach((c, i) => c.classList.toggle('now', i === k)) };
}
