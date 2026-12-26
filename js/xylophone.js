// Paví xylofon: osm kamenů rozložených do vějíře kolem dřevěného středu, nejdelší zní nejhlouběji. Kameny vystřihuje tools/xylofon.py.
import { h } from './ui.js';
import { NOTES, bar } from './tones.js';

export const SCALE = NOTES.map((_, i) => 1 - i * 0.05); // jak velký je který kámen
const SPREAD = 22.4; const angle = (i) => (i - 3.5) * SPREAD; // stupně od svislice
const HUB = 11; const LONG = 37; const WIDE = (LONG * 124) / 398; // v setinách šířky vějíře
const ring = (el) => { el.classList.remove('rung'); void el.offsetWidth; el.classList.add('rung'); };

// Samostatný kámen do lekcí. hidden = bez barvy a stejně dlouhý, aby ho Bibi poznala jen podle zvuku.
export function stone(i, hidden) {
  const img = h('img', { alt: '', draggable: 'false' }); const el = h('button.mu-stone', { 'data-n': i }, img);
  el.reveal = (yes) => { img.src = `img/hudba/kamen-${yes ? i + 1 : 0}.webp`; el.style.setProperty('--k', yes ? 1 - i * 0.075 : 0.85); el.setAttribute('aria-label', yes ? `Kámen ${NOTES[i].name}` : 'Kámen bez barvy'); el.classList.toggle('shown', !!yes); };
  el.ring = (at) => { bar(i, at); ring(el); }; el.reveal(!hidden); return el;
}

// Vějíř na hraní: víc prstů najednou, přejíždění i klávesy 1 až 8. onHit(kámen) se volá při každém úderu od Bibi.
// names = písmena na kamenech, sound(kámen) = čím hrát místo xylofonu
export function fan(onHit = () => {}, { names = false, sound = (i) => bar(i) } = {}) {
  const keys = NOTES.map((n, i) => h('img.mu-key', { src: `img/hudba/kamen-${i + 1}.webp`, alt: '', draggable: 'false', style: `--a:${angle(i)}deg;--w:${WIDE * SCALE[i]};--l:${LONG * SCALE[i]};--r:${HUB}` }));
  const el = h('div.mu-fan', { role: 'group', 'aria-label': 'Paví xylofon' }, ...keys, ...(names ? NOTES.map((n, i) => h('b.mu-keyname', { style: `--a:${angle(i)}deg;--l:${LONG * SCALE[i]};--r:${HUB}` }, n.name)) : []), h('img.mu-hub', { src: 'img/hudba/stred.webp', alt: '', draggable: 'false' }));
  const hit = (i, mine = true) => { if (mine) sound(i); else bar(i); ring(keys[i]); if (mine) onHit(i); };
  function find(e) { // kámen pod prstem se počítá z úhlu, otočené obrázky by se překrývaly
    const r = el.getBoundingClientRect(); const u = r.width / 100; const x = (e.clientX - r.left - r.width / 2) / u; const y = (r.bottom - e.clientY) / u - 9; const d = Math.hypot(x, y); const a = (Math.atan2(x, y) * 180) / Math.PI; const i = Math.round(a / SPREAD + 3.5);
    return i >= 0 && i < 8 && d > HUB - 1 && d < HUB + LONG * SCALE[i] + 2 && Math.abs(a - angle(i)) < SPREAD * 0.49 ? i : -1;
  }
  const down = new Map();
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } const i = find(e); down.set(e.pointerId, i); if (i >= 0) hit(i); });
  el.addEventListener('pointermove', (e) => { if (!down.has(e.pointerId)) return; const i = find(e); if (i >= 0 && i !== down.get(e.pointerId)) hit(i); down.set(e.pointerId, i); });
  for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, (e) => down.delete(e.pointerId));
  const type = (e) => { if (!el.isConnected) return removeEventListener('keydown', type); if (!e.repeat && e.key >= '1' && e.key <= '8') hit(e.key - 1); }; addEventListener('keydown', type);
  return { el, hit: (i) => hit(i, false) };
}
