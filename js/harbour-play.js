// Volné hraní na molu, které přibývá po lekcích: cenovky, zákazníci s lístky, tři sklenice, pec a kavárna.
// Nic se nepočítá do plánu ani do bodů, zákazník počká, jak dlouho je potřeba, a vydělané mince platí jen tady.
import { h, wait, cheer, shuffle } from './ui.js';
import { save } from './state.js';
import { sfx, stop, speak } from './speech.js';
import { puppet } from './puppet.js';
import { harbour, clink, fewest } from './harbour.js';
import { harbourPic } from './harbour-art.js';
import { carrier } from './musickit.js';
import { GOODS, PRICE, STOCK } from './data/harbour.js';
import { VALUES, coin, bar, korun, total } from './coins.js';
import { ware, track, tray, btn, kc, big } from './harbour-kit.js';
import { jar, JARS } from './modules/jarslesson.js';

export const priceOf = (g) => harbour().prices?.[g]?.n || PRICE[g] || 3;
// Okno přes celé molo; tell(text) píše radu dole a jednou ji řekne
function panel(screen, title, cls = '') {
  if (screen.querySelector('.hb-bank')) return null; stop(); sfx.tap(); const line = h('p'); const heard = new Set();
  const el = h(`div.hb-bank${cls}`, h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { stop(); sfx.tap(); el.remove(); el.closed?.(); } }, '⬅️'), h('h2', title))); screen.append(el);
  return { el, line, room: el, screen: el, locked: false, tell(t) { line.textContent = t; if (!heard.has(t)) { heard.add(t); speak(t, 'claudie'); } }, write(t) { line.textContent = t; }, hideNext() {}, run: 0, alive: () => el.isConnected };
}

// ---- Cenovka psaná tužkou ----
const ink = (list) => `<svg viewBox="0 0 160 100">${(list || []).map((l) => `<polyline points="${l.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#5b3a52" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>`;
export const priceTag = (g, on) => { const p = harbour().prices?.[g]; return h('button.hb-price', p?.ink?.length ? { 'aria-label': `Cenovka, ${priceOf(g)} Kč`, html: ink(p.ink), onclick: on } : { 'aria-label': `Cenovka, ${priceOf(g)} Kč`, onclick: on }, p?.ink?.length ? null : String(priceOf(g))); };
export function pricePanel(screen, g, done) {
  const P = panel(screen, `Cenovka: ${GOODS[g][0]}`); if (!P) return; const me = harbour(); let n = priceOf(g); let list = (me.prices?.[g]?.ink || []).map((l) => [...l]); let now = null;
  const draw = h('div'); const ghost = h('b', String(n)); const pad = h('div.hb-pad', ghost, draw); const paint = () => { draw.innerHTML = ink(list); }; const at = (e) => { const r = pad.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * 160), Math.round(((e.clientY - r.top) / r.height) * 100)]; };
  pad.addEventListener('pointerdown', (e) => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } now = [at(e), at(e)]; now.id = e.pointerId; list.push(now); paint(); });
  pad.addEventListener('pointermove', (e) => { if (!now || e.pointerId !== now.id) return; const p = at(e); const q = now.at(-1); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.5) { now.push(p); paint(); } }); for (const k of ['pointerup', 'pointercancel']) pad.addEventListener(k, () => { now = null; });
  const item = h('div'); const set = (d) => { const was = n; n = Math.max(1, Math.min(10, n + d)); if (n !== was) list = []; ghost.textContent = n; const w = ware(g, n); w.beads(true); item.replaceChildren(w); paint(); }; set(0);
  const step = (d) => h('button.icon-btn', { 'aria-label': d > 0 ? 'Dražší' : 'Levnější', onclick: () => { sfx.tap(); set(d); } }, h('span', d > 0 ? '+' : '−'));
  P.el.append(h('div.hb-write', h('div', item, h('div.hb-pick', step(-1), step(1))), pad), P.line, h('div.hb-btns', btn('Smazat', () => { sfx.pop(); list = []; paint(); }), btn('Hotovo', () => { (me.prices ||= {})[g] = { n, ink: list.map((l) => [...l]) }; save(); sfx.ok(); stop(); P.el.remove(); done(); }, '.green'))); P.tell('Kolik to bude stát? Vyber číslo a napiš ho na cenovku.');
}

// ---- Zákazníci: přečíst lístek, podat zboží, vrátit peníze ----
const GUESTS = [['posypka', 'Posypka'], ['kumula', 'Kumula'], ['postoj', 'Muchomůrka'], ['hranik', 'Hraník'], ['leo', 'Leo'], ['verka', 'Věrka'], ['tonda', 'Tonda'], ['misa', 'Míša'], ['sofie', 'Sofie'], ['pepik', 'Pepík']];
const pick = (l) => l[Math.floor(Math.random() * l.length)]; let lastGuest = '';
export const MENU = ['🍰', '🥛', '🍪', '🍫', '🍦', '🍓'];
// how: swap = platí se výměnou, exact = zákazník dává přesnou částku a Bibi ji přepočítá, one = na lístku je jedna věc
export function shopPanel(screen, goods, cafe, how = {}) {
  const P = panel(screen, cafe ? 'Kavárna' : 'Můj obchůdek', cafe ? '.hb-cafe' : how.swap ? '.hb-swap' : ''); if (!P) return; const box = h('div.hb-serve'); P.el.append(box, P.line);
  function come() {
    if (!P.el.isConnected) return; const [who, name] = pick(GUESTS.filter((q) => q[1] !== lastGuest)); lastGuest = name; const doll = puppet(who, name); P.locked = false;
    let want = []; for (const g of [...goods].sort(() => Math.random() - 0.5)) if (want.length < Math.min(how.one ? 1 : cafe ? 3 : 2, goods.length) && total([...want, g].map(priceOf)) <= 18) want.push(g); if (!cafe && Math.random() < 0.4) want = want.slice(0, 1); const price = total(want.map(priceOf));
    const slip = h('div.hb-slip', ...want.map((g) => h('div', { 'data-g': g }, h('i'), GOODS[g][0]))); const got = new Set(); const counter = h('div.hb-counter');
    const shelf = h('div.hb-wares.small', ...goods.map((g) => ware(g, priceOf(g), (el) => { if (P.locked || got.has(g)) return; sfx.pop(); if (!want.includes(g)) return P.write(`Na lístku není ${GOODS[g][0]}. Přečti si ho ještě jednou.`); got.add(g); el.classList.add('taken'); slip.querySelector(`[data-g="${g}"]`).classList.add('on'); if (got.size === want.length) pay(); }))); counter.append(shelf);
    box.replaceChildren(h('div.hb-client', doll.el, slip), counter); P.tell(cafe ? 'Máš hosta. Přečti lístek a připrav, co si dá.' : 'Přišel zákazník. Přečti lístek a podej mu zboží.');
    const bye = () => { P.locked = true; doll.react(); sfx.ok(); clink(2); if (!how.swap) earn(price); P.tell('Děkuju, to se povedlo!'); counter.replaceChildren(btn(cafe ? 'Další host ➜' : 'Další zákazník ➜', () => { sfx.tap(); come(); }, '.green')); };
    // Výměna: zákazník nabídne dvě věci, Bibi si jednu vybere a ta zůstane na polici
    function swap() {
      const two = STOCK.filter((g) => !goods.includes(g)).sort(() => Math.random() - 0.5).slice(0, 2);
      counter.replaceChildren(h('div.hb-offer', ...two.map((g) => h('button.hb-item.emoji', { 'data-g': g, 'aria-label': GOODS[g][0], onclick: () => { if (P.locked) return; goods = how.swapped(want[0], g); bye(); } }, g)))); P.tell('Co si za to vezmeš? Vyměněná věc bude na polici.');
    }
    // Přesné placení: Bibi mince přepočítá, někdy jedna chybí
    function check(paid) {
      const short = paid.length > 1 && Math.random() < 0.45; const line = track(price); line.style.visibility = 'hidden'; const mince = h('span.hb-paid'); const now = short ? paid.slice(0, -1) : paid; const put = (l) => { mince.replaceChildren(...l.map((v) => coin(v))); line.set(0, total(l)); }; put(now); clink();
      const answer = (ok) => { if (P.locked) return; sfx.tap(); if (ok === short) { line.style.visibility = ''; return P.write(short ? 'V řadě korálků je ještě místo. Něco chybí.' : 'Řada korálků je plná. Nic nechybí.'); } if (!short) return bye(); P.locked = true; put(paid); line.style.visibility = ''; clink(3); P.tell('Máš pravdu, jedna mince chyběla.'); counter.replaceChildren(gave, line, btn('Děkuju!', bye, '.green')); };
      const gave = h('div.hb-gave', h('span', `Stojí ${kc(price)}, platí`), mince); counter.replaceChildren(gave, line, h('div.hb-line', btn('Něco chybí', () => answer(false)), btn('Sedí to', () => answer(true), '.green'))); P.tell('Přepočítej mince. Je to přesně?');
    }
    async function pay() {
      doll.react(); await wait(500); if (!P.el.isConnected) return; if (how.swap) return swap(); const paid = how.exact ? fewest(price) : price <= 5 ? [5] : price <= 10 ? [10] : price <= 15 ? [10, 5] : [10, 10]; const back = total(paid) - price; const gave = h('div.hb-gave', h('span', `${want.length > 1 ? 'Dohromady' : 'Stojí'} ${kc(price)}, platí`), ...paid.map((v) => coin(v))); clink();
      if (how.exact) return check(paid);
      if (!back) { counter.replaceChildren(gave, btn('Děkuju!', bye, '.green')); return P.tell('Zaplaceno přesně. Není co vracet.'); }
      const line = track(total(paid)); line.set(price); line.hidden = true; const t = tray(P, (_l, s) => { line.set(price, s); });
      counter.replaceChildren(gave, line, t.el, t.bank, h('div.hb-line', btn('Korálky', () => { sfx.tap(); line.hidden = !line.hidden; }), btn('Vrátit', () => { if (P.locked) return; sfx.tap(); if (t.sum() === back) return bye(); line.hidden = false; P.write(t.sum() > back ? 'Korálky přečnívají. To je moc, něco uber.' : 'Do konce řady ještě něco chybí.'); }, '.green'))); t.set([1, 2, 5]); P.tell('Kolik vrátíš?');
    }
  }
  come();
}

// ---- Tři sklenice ----
export function jarsPanel(screen) {
  const P = panel(screen, 'Tři sklenice'); if (!P) return; const me = harbour(); const jars = (me.jars ||= [[], [], []]); const els = [0, 1, 2].map(jar); const sums = els.map((e) => { const b = h('b.hb-sum'); e.append(b); return b; });
  const carry = carrier(P, { tap: () => clink(), drop(el, s) {
    const v = +el.dataset.v; const from = el.dataset.at; if (s.dataset.spot === from) return; if (s.dataset.spot !== 'purse' && from == null && total(jars.flat()) + v > 20) { sfx.pop(); return P.write('Do sklenic se vejde dvacet korun. Jednu minci vrať.'); }
    if (from != null) jars[from].splice(jars[from].indexOf(v), 1); if (s.dataset.spot !== 'purse') jars[s.dataset.spot].push(v); save(); clink(); draw();
  } });
  const purse = h('div.hb-purse', { 'data-spot': 'purse' }); const make = (v, at) => { const c = carry.add(coin(v)); if (at != null) c.dataset.at = at; return c; };
  function draw() { purse.replaceChildren(...VALUES.map((v) => make(v))); els.forEach((e, i) => { e.querySelector('.hb-in').replaceChildren(...jars[i].map((v) => make(v, i))); sums[i].textContent = kc(total(jars[i])); }); }
  P.el.append(h('div.hb-jars', ...els), P.line, purse); draw(); P.tell('Přetáhni mince do sklenic. Kolik utratíš, kolik ušetříš a kolik daruješ?');
}

// ---- Pec ----
const RECIPES = [['🍞', ['🌾', '💧']], ['🍰', ['🥚', '🥛', '🍓']], ['🍕', ['🌾', '🧀', '🍅']]];
export function ovenPanel(screen, done) {
  const P = panel(screen, 'Pec'); if (!P) return; const me = harbour(); let mix = []; const bowl = h('div.hb-mix'); const oven = h('img.hb-oven', { src: harbourPic('odkud'), alt: '', draggable: 'false' });
  const draw = () => bowl.replaceChildren(...mix.map((g, i) => h('button.hb-item.emoji', { onclick: () => { if (P.locked) return; sfx.pop(); mix.splice(i, 1); draw(); } }, g))); const same = (r) => r[1].length === mix.length && r[1].every((g) => mix.includes(g));
  const bake = async () => { if (P.locked) return; const r = RECIPES.find(same); if (!r) { sfx.pop(); return P.write(mix.length ? 'Podle žádného receptu to není. Porovnej misku s recepty.' : 'Miska je prázdná.'); } P.locked = true; sfx.tap(); mix = []; draw(); oven.classList.add('hot'); await wait(1700); if (!P.el.isConnected) return; oven.classList.remove('hot'); sfx.ok(); P.locked = false; bowl.replaceChildren(h('div.hb-item.emoji.won', r[0])); me.baked ||= []; if (!me.baked.includes(r[0])) me.baked.push(r[0]); save(); P.tell(`${big(GOODS[r[0]][0])} je z pece. Najdeš to v bedně u stánku.`); };
  P.el.closed = done; P.el.append(h('div.hb-recipes', ...RECIPES.map(([g, l]) => h('div.hb-recipe', ...l.flatMap((q, i) => [i ? h('span', '+') : null, h('span.emoji', q)]).filter(Boolean), h('span', '➜'), h('span.emoji', g)))), h('div.hb-ovenbox', bowl, oven), P.line,
    h('div.hb-items.small', ...[...new Set(RECIPES.flatMap((r) => r[1]))].map((g) => h('button.hb-item.emoji', { onclick: () => { if (P.locked || mix.includes(g) || mix.length > 2) return; sfx.pop(); mix.push(g); draw(); } }, g))), h('div.hb-btns', btn('Upéct', bake, '.green'))); draw(); P.tell('Vyber recept a upeč ho. Hotové jídlo pak můžeš prodávat v obchůdku.');
}

// ---- Prasátko: střádání. Mince se do něj hází a padá do něj i to, co zaplatí zákazníci; po vysypání se počítají ----
const MAX = 20; // počítáme jen do dvaceti
function earn(n) { const me = harbour(); if (total(me.pig) + n > MAX) return; me.pig.push(...fewest(n)); me.earned = 1; save(); }
export function pigPanel(screen, values) {
  const P = panel(screen, 'Prasátko'); if (!P) return; const me = harbour(); me.out ||= []; let done = false;
  const pig = h('button.hb-pig', { 'aria-label': 'Vysypat prasátko', onclick: () => pour() }, h('img', { src: 'img/pristav/prasatko.webp', alt: '', draggable: 'false' }));
  const dish = h('div.hb-dish'); const beads = h('div.hb-beads'); const nums = h('div.hb-nums'); const btns = h('div.hb-btns'); const purse = h('div.hb-purse', ...values.map((v) => coin(v, () => put(v))));
  function put(v) {
    if (P.locked) return; if (total(me.pig) + v > MAX) { sfx.pop(); return P.tell('Prasátko je plné. Vysyp ho a spočítej, kolik v něm je.'); }
    me.pig.push(v); save(); clink(me.pig.length); cheer(pig, false); const c = coin(v, null, '.fall'); pig.append(c); setTimeout(() => c.remove(), 520); draw();
  }
  async function pour() {
    if (P.locked || me.out.length) return; if (!me.pig.length) { sfx.pop(); return P.tell('Prasátko je prázdné. Ťukni dole na minci a hoď ji dovnitř.'); }
    P.locked = true; pig.classList.add('tip'); await wait(450); if (!P.el.isConnected) return; me.out = [...me.pig].sort((a, b) => b - a); me.pig = []; done = false; save(); clink(2); draw(true); await wait(700); pig.classList.remove('tip'); P.locked = false; P.tell('Kolik korun z prasátka vypadlo? Spočítej je.');
  }
  const back = (keep) => { if (P.locked) return; clink(); if (keep) me.pig = me.out; me.out = []; delete me.earned; done = false; save(); draw(); P.write(keep ? 'Mince jsou zase v prasátku. Můžeš střádat dál.' : 'Prasátko je prázdné a můžeš střádat znovu.'); };
  function draw(fresh) {
    const n = total(me.out); const poured = n > 0; purse.hidden = poured; nums.hidden = !poured || done; dish.replaceChildren(...me.out.map((v, i) => { const c = coin(v); c.tabIndex = -1; if (fresh) { c.classList.add('spill'); c.style.animationDelay = `${i * 60}ms`; } return c; })); if (!poured || fresh) beads.replaceChildren(); if (done) beads.replaceChildren(...me.out.map((v) => bar(v)));
    if (poured && !done && (fresh || !nums.children.length)) { const near = shuffle([-3, -2, -1, 1, 2, 3].map((d) => n + d).filter((q) => q > 0 && q <= 20)).slice(0, 3); nums.replaceChildren(...[n, ...near].sort((a, b) => a - b).map((q) => h('button.hb-num', { 'data-n': q, onclick: () => { if (P.locked) return; sfx.tap(); if (q !== n) { beads.replaceChildren(...me.out.map((v) => bar(v))); return P.write('Pomůžou ti korálky. Začni nejdelší řadou.'); } done = true; sfx.ok(); draw(); P.tell(`Ano, je to ${korun(n)}.`); } }, String(q)))); }
    btns.replaceChildren(...(done ? [btn('Zpátky do prasátka', () => back(true), '.green'), btn('Uklidit mince', () => back(false))] : poured ? [] : [btn('Vysypat prasátko', pour, '.green')])); if (!poured && !me.pig.length) btns.firstChild.disabled = true;
  }
  P.el.append(h('div.hb-table', pig, h('div.hb-bowl', dish, beads)), P.line, nums, btns, purse); draw();
  if (me.out.length) P.tell('Kolik korun z prasátka vypadlo? Spočítej je.'); else P.tell(me.earned && me.pig.length ? 'V prasátku jsou mince od zákazníků. Vysyp ho a spočítej, kolik máš.' : 'Do prasátka si střádáš. Házej do něj mince, potom ho vysyp a spočítej, kolik máš.');
}

// ---- Miska: velká mince se rozmění na menší a zase spojí, hodnota zůstává ----
const SPLIT = { 20: [10, 10], 10: [5, 5], 5: [2, 2, 1], 2: [1, 1] };
export function bowlPanel(screen, values) {
  const P = panel(screen, 'Rozměnit mince'); if (!P) return; const me = harbour(); const dish = h('div.hb-dish'); const beads = h('div.hb-beads');
  const said = P.write; const save2 = (n) => { save(); clink(n); draw(); };
  const join = btn('Spojit', () => { me.bowl = fewest(total(me.bowl)); save2(5); said(`Je to pořád ${korun(total(me.bowl))}, jen v co nejmíň mincích.`); }); const clear = btn('Vyprázdnit misku', () => { me.bowl = []; sfx.pop(); save(); draw(); said('Vyber si dole minci, kterou chceš rozměnit.'); });
  function draw() {
    me.bowl.sort((a, b) => b - a); dish.replaceChildren(...me.bowl.map((v, i) => coin(v, () => { if (!SPLIT[v]) { sfx.pop(); return said('Koruna je nejmenší, rozměnit nejde.'); } me.bowl.splice(i, 1, ...SPLIT[v]); save2(3); said(`Mincí je víc, ale pořád je to ${korun(total(me.bowl))}.`); })));
    const n = total(me.bowl); beads.replaceChildren(...(n > 10 ? [bar(10), bar(n - 10, '#74b8e4')] : n ? [bar(n, '#74b8e4')] : [])); clear.disabled = !n; join.disabled = me.bowl.length <= fewest(n).length;
  }
  const purse = h('div.hb-purse', ...values.filter((v) => v > 1).map((v) => coin(v, () => { if (total(me.bowl) + v > MAX) { sfx.pop(); return said('Do misky se vejde dvacet korun. Nejdřív ji vyprázdni.'); } me.bowl.push(v); save2(me.bowl.length); P.tell('Teď na minci v misce ťukni a rozmění se.'); })));
  P.el.append(h('div.hb-table', h('div.hb-bowl.wide', dish, beads)), P.line, h('div.hb-btns', join, clear), purse); draw(); P.tell(me.bowl.length ? 'Teď na minci v misce ťukni a rozmění se.' : 'Potřebuješ drobné? Vyber dole velkou minci a rozměň ji na menší.');
}
