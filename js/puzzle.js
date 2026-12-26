// Skládačka světa: sedm světadílů se přenáší prstem na mapu. Používá ji lekce Světadíly i ochoz majáku.
import { h, shuffle } from './ui.js';
import { sfx } from './speech.js';
import { PARTS, WORLD, worldSvg, partSvg } from './maps.js';
import { carrier } from './musickit.js';

// L = lekce, nebo aspoň { screen, room, locked }; placed(k) = díl sedl, missed(k) = díl leží jinde
export function puzzle(L, { ready = [], placed, missed = () => {}, tap = () => {} }) {
  const [W, H] = WORLD.size; const map = h('div.mj-world', { html: worldSvg({ blank: true }) }); const bank = h('div.mj-pieces'); const inn = new Set();
  const pct = (k) => { const [x, y, w, ht] = WORLD.parts[k].box; return `left:${((x - 4) / W) * 100}%;top:${((y - 4) / H) * 100}%;width:${((w + 8) / W) * 100}%;height:${((ht + 8) / H) * 100}%`; };
  // Místo dílu je větší než díl sám, aby se trefil i malý prst; překrývají se málo.
  const spots = Object.keys(WORLD.parts).map((k) => { const s = h('div.mj-gap', { 'data-spot': k, style: pct(k) }); map.append(s); return s; }); const spot = (k) => spots.find((s) => s.dataset.spot === k);
  const piece = (k) => h('button.mj-piece', { 'data-k': k, 'aria-label': PARTS[k].name, style: `--w:${(WORLD.parts[k].box[2] + 8) / W};--ar:${(WORLD.parts[k].box[2] + 8) / (WORLD.parts[k].box[3] + 8)}`, html: partSvg(k) });
  function put(k) { inn.add(k); const s = spot(k); s.classList.add('full'); s.innerHTML = partSvg(k); s.removeAttribute('data-spot'); bank.querySelector(`[data-k=${k}]`)?.remove(); }
  const carry = carrier(L, { keep: true, tap: (el) => { sfx.pop(); tap(el.dataset.k); }, drop(el, s) { const k = el.dataset.k; if (s.dataset.spot !== k) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); return missed(k, s.dataset.spot); } carry.clear(); put(k); sfx.ok(); placed(k, inn.size === spots.length); } });
  // Ťuknutí na mapu mimo přesné místo: vybere se nejbližší prázdné místo
  function fill(list = Object.keys(WORLD.parts)) { bank.replaceChildren(...shuffle(list.filter((k) => !inn.has(k))).map((k) => carry.add(piece(k)))); }
  ready.forEach(put); return { map, bank, put, fill, piece, spot, inn };
}
