// Pomůcky lekcí Zahradní akademie: úvod s průvodkyní, třídění do košíků, otázky s kartičkami, popisky a skládání na obrys.
// Chybu pozná Bibi sama: věc nesedí do obrysu nebo ji na konci průvodkyně vrátí s otázkou. Nic nebzučí.
import { h, wait } from './ui.js';
import { GARDEN } from './garden.js';
import { STEPS } from './data/garden.js';
import { nav } from './nav.js';
import { save } from './state.js';
import { sfx } from './speech.js';
import { carrier, rounds, slots, pic } from './musickit.js'; // přenášení prstem a počítání úloh je společné s hudebními lekcemi
export { sparing, rounds, tally, carrier, slots, pic, still } from './musickit.js';

export const lesson = (o) => ({ school: GARDEN, exits: [[() => nav.garden(), 'img/zahrada/konev.webp', 'Jít na zahradu']], ...o, learned: `${o.learned} A nápad na doma: ${STEPS.find((t) => t.id === o.id).home}` });
// Věc na kartičce: e = znak obrázku ke slovu, pic = adresa kresby
export const face = (q) => (q.e ? h('span.emoji', q.e) : pic(q.pic));
export const card = (q, tap) => h('button.gd-card', { 'data-k': q.id, 'aria-label': q.name, onclick: tap }, face(q), q.name ? h('b', q.name) : null);

// Průvodkyně poprvé předvede jiný příklad, potom kdykoli na ťuknutí. flag = kam se zapíše, že už to Bibi viděla.
export function intro(L, flag, again, steps, start) { if (L.st[flag] && !again) return start(); L.present(steps, () => { L.st[flag] = 1; save(); start(); }); }
// Konec jedné části: poslední věta a tlačítko dál
export function ending(L, say, part, text) { L.locked = true; L.offer(part < 2 ? 'Další část ➜' : 'Mám hotovo'); say(text, 'napad'); }

// ---- Třídění do košíků. V ruce je vždycky jen jedna věc. items: { id, name, e | pic, to, why } ----
// why řekne průvodkyně po položení (co je na věci zajímavé), po rozdání všeho se nehodící věci orámují a dají se přendat.
export function sorter(L, say, { part, key, baskets, items, ask, off, done, tips }) {
  const { room } = L; const r = rounds(L, part, key, 1); const bank = h('div.gd-hand', { 'data-spot': 'bank' }); let queue = [...items]; const by = Object.fromEntries(items.map((q) => [q.id, q]));
  const box = Object.fromEntries(baskets.map((b) => [b.id, h('div.gd-basket', { 'data-spot': b.id }, h('div.gd-title', b.e || b.pic ? face(b) : null, h('b', b.name)), h('div.gd-in'))]));
  const count = h('div.gd-left'); room.replaceChildren(h('div.gd-baskets', ...Object.values(box)), h('div.gd-table', bank, count), L.foot);
  const carry = carrier(L, { tap: () => {}, drop(el, s) {
    if (s === bank || el.closest('[data-spot]') === s) return; const fresh = el.parentNode === bank; s.querySelector('.gd-in').append(el); el.classList.remove('off'); sfx.pop(); const q = by[el.dataset.k];
    if (queue.length && fresh) hand(); if (!bank.children.length) return check(fresh && q.why); if (q.why && fresh) L.hint(q.why, 'postoj');
  } });
  const hand = () => { bank.append(carry.add(card(queue.shift()))); count.textContent = queue.length ? `Ještě ${queue.length}` : 'Poslední'; };
  async function check(why) {
    count.textContent = ''; const run = ++L.run; if (why) { await L.say(why, 'postoj'); if (!L.alive(run)) return; }
    const bad = [...room.querySelectorAll('.gd-card')].filter((el) => by[el.dataset.k].to !== el.closest('[data-spot]').dataset.spot); bad.forEach((el) => el.classList.add('off'));
    if (bad.length) return void say(off, 'premysli'); L.locked = true; r.won(); ending(L, say, part, done);
  }
  hand(); L.tips([tips[0], tips[1], () => { const el = room.querySelector('.gd-card.off') || bank.firstChild; return el ? [`${by[el.dataset.k].name} patří sem.`, el, box[by[el.dataset.k].to]] : tips[1]; }]); say(ask, 'postoj');
}

// ---- Otázky: nad kartičkami je obrázek, který se po odpovědi změní. tasks: { ask, ok: [id], right, wrong: { id: text } } ----
export function asker(L, say, { part, key, tasks, cards, view, tips, nudge, done }) {
  const r = rounds(L, part, key, tasks.length); const stage = h('div.gd-view'); const bank = h('div.gd-cards');
  function deal() {
    const t = tasks[r.k]; L.locked = false; const list = (t.cards || cards).map((q) => { const el = card(q, () => { if (!L.locked) pick(q, el); }); return el; }); bank.replaceChildren(...list); stage.replaceChildren(...[view(t, false)].flat()); const of = (id) => list.find((c) => c.dataset.k === id);
    L.tips([t.tip || tips[0], tips[1], () => [t.last || 'Zkus tohle.', ...t.ok.map(of)]]); say(t.ask, 'postoj');
  }
  async function pick(q, el) {
    const t = tasks[r.k]; sfx.pop(); if (!t.ok.includes(q.id)) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); return void say(t.wrong?.[q.id] || nudge, 'premysli'); }
    const run = ++L.run; L.locked = true; el.classList.add('on'); [...bank.children].forEach((c) => c.classList.toggle('dim', c !== el)); stage.replaceChildren(...[view(t, true, q)].flat()); const more = r.won();
    await L.say(typeof t.right === 'function' ? t.right(q) : t.right, 'napad'); await wait(700); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, part, done);
  }
  L.room.replaceChildren(stage, bank, r.count, L.foot); deal();
}

// ---- Popisky: slova na lístečkách patří na místa v obrázku. spots: { id, name, at: [x %, y %] } ----
export function labels(L, say, { part, key, scene, sets, ask, off, done, tips, cls = '' }) {
  const r = rounds(L, part, key, sets.length);
  function deal() {
    const set = sets[r.k]; const spots = set.map((q, i) => h('div.gd-spot', { 'data-spot': i, style: `left:${q.at[0]}%;top:${q.at[1]}%` }, h('i'))); const bank = h('div.gd-words', { 'data-spot': 'bank' }); L.locked = false;
    const s = slots(L, { spots, bank, tap: () => {}, settled(on, to) { bank.querySelectorAll('.off').forEach((e) => e.classList.remove('off')); if (to != null) { on[to].classList.remove('off'); sfx.pop(); } if (s.full()) check(on); } });
    [...set].sort((a, b) => a.name.localeCompare(b.name, 'cs')).forEach((q) => bank.append(s.add(h('button.gd-word', { 'data-k': q.id }, q.name))));
    async function check(on) {
      const run = ++L.run; const bad = Object.entries(on).filter(([i, el]) => set[i].id !== el.dataset.k).map(([, el]) => el); if (bad.length) { bad.forEach((el) => el.classList.add('off')); return void say(off, 'premysli'); }
      L.locked = true; const more = r.won(); await L.say('Všechna slova sedí.', 'napad'); await wait(500); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, part, done);
    }
    const next = () => set.findIndex((q, i) => s.on[i]?.dataset.k !== q.id);
    L.room.replaceChildren(h(`div.gd-pair${cls}`, h('div.gd-scene', scene(), ...spots), bank), r.count, L.foot);
    L.tips([tips[0], tips[1], () => { const i = next(); if (i < 0) return tips[1]; const el = L.room.querySelector(`.gd-word[data-k="${set[i].id}"]`); return [`Slovo ${set[i].name} patří sem.`, el, spots[i]]; }]); say(r.k ? 'A ještě tahle slova.' : ask, 'postoj');
  }
  deal();
}

// ---- Skládání na obrys: díl drží jen na svém místě. parts: { id, name, pic, at: [x %, y %, šířka, výška], also = místa, kde se díl chytí taky, say } ----
export function builder(L, say, { part, key, parts, scene, ask, done, tips, cls = '' }) {
  const r = rounds(L, part, key, 1); const have = []; const bank = h('div.gd-bank', { 'data-spot': 'bank' }); const art = h('div.gd-art'); const paint = () => { art.innerHTML = scene(have); };
  const spots = parts.map((q) => h('div.gd-hole', { 'data-spot': q.id, style: `left:${q.at[0]}%;top:${q.at[1]}%;width:${q.at[2] || 30}%;height:${q.at[3] || 24}%` }));
  const carry = carrier(L, { tap: () => {}, async drop(el, s) {
    const q = parts.find((p) => p.id === el.dataset.k); if (s === bank) return; if (s.dataset.spot !== q.id && !q.also?.includes(s.dataset.spot)) { el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); return void L.write('Tady nesedí. Podívej se na obrys.', 'premysli'); }
    have.push(q.id); el.remove(); spots[parts.indexOf(q)].remove(); sfx.pop(); paint(); L.doll.react(); L.waitMore(); if (have.length < parts.length) return void L.hint(q.say, 'postoj');
    const run = ++L.run; L.locked = true; await L.say(q.say, 'postoj'); if (!L.alive(run)) return; r.won(); ending(L, say, part, done);
  } });
  parts.slice().sort((a, b) => a.name.localeCompare(b.name, 'cs')).forEach((q) => bank.append(carry.add(card(q)))); paint(); L.room.replaceChildren(h(`div.gd-pair${cls}`, h('div.gd-scene', art, ...spots), bank), r.count, L.foot);
  L.tips([tips[0], tips[1], () => { const q = parts.find((p) => !have.includes(p.id)); return [`${q.name[0].toUpperCase()}${q.name.slice(1)} patří sem.`, bank.querySelector(`[data-k="${q.id}"]`), spots[parts.indexOf(q)]]; }]); say(ask, 'postoj');
}

// ---- Dýchací květina: držet = nádech, pustit = výdech. onBreath se volá po každém klidném výdechu. ----
const IN = 4000; const OUT = 5000;
export function breather({ onBreath = () => {}, locked = () => false }) {
  let p = 0; let held = false; let top = 0; let last = 0; let alive = false; let auto = null;
  const petals = Array.from({ length: 10 }, (_, i) => h('i', { style: `--a:${i * 36}deg` })); const word = h('b', 'Drž květinu');
  const el = h('button.gd-breath', { 'aria-label': 'Dýchací květina: drž a pouštěj' }, h('span.gd-ring'), h('span.gd-petals', ...petals), h('span.gd-heart', word));
  function tick(ms) {
    if (!el.isConnected) { alive = false; return; } const dt = Math.min(60, ms - last); last = ms; if (held) p = Math.min(1, p + dt / IN); else p = Math.max(0, p - dt / OUT); el.style.setProperty('--p', (0.5 - Math.cos(p * Math.PI) / 2).toFixed(3));
    if (held) top = Math.max(top, p); if (p >= 1 && held) word.textContent = 'Teď pusť'; if (!held && p === 0) { word.textContent = 'Drž květinu'; const good = top > 0.55; top = 0; alive = false; if (good) onBreath(); return; } requestAnimationFrame(tick);
  }
  const wake = () => { if (!alive) { alive = true; last = performance.now(); requestAnimationFrame(tick); } };
  const down = () => { held = true; word.textContent = 'Nádech'; wake(); }; const up = () => { if (!held) return; held = false; word.textContent = 'Výdech'; wake(); };
  el.addEventListener('pointerdown', (e) => { if (locked() || auto) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } down(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, up);
  el.addEventListener('contextmenu', (e) => e.preventDefault()); el.addEventListener('keydown', (e) => { if (e.key === ' ' && !e.repeat && !locked()) { e.preventDefault(); down(); } }); el.addEventListener('keyup', (e) => { if (e.key === ' ') up(); });
  // Předvedení: květina se nadechne a vydechne sama
  el.show = async (on) => { auto = true; down(); await wait(IN + 200); if (on()) { up(); await wait(OUT + 200); } auto = null; held = false; };
  return el;
}
