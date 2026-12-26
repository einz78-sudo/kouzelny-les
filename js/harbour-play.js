// Volné hraní na molu, které přibývá po lekcích: cenovky, zákazníci s lístky, tři sklenice a pec.
// Nic se nepočítá do plánu ani do bodů, zákazník počká, jak dlouho je potřeba, a vydělané mince platí jen tady.
import { h, wait, cheer, shuffle } from './ui.js';
import { S, save, today, personalize } from './state.js';
import { shopName } from './names.js';
import { sfx, stop, speak } from './speech.js';
import { puppet } from './puppet.js';
import { harbour, clink, fewest } from './harbour.js';
import { GOODS, PRICE, STOCK } from './data/harbour.js';
import { VALUES, coin, bar, korun, total } from './coins.js';
import { entry } from './harbour-book.js';
import { ware, track, tray, btn, kc, big } from './harbour-kit.js';

// Víc než jedenapůlnásobek obvyklé ceny už zákazník nedá
export const dear = (g) => priceOf(g) > Math.max((PRICE[g] || 3) + 1, Math.ceil((PRICE[g] || 3) * 1.5));
export const priceOf = (g) => harbour().prices?.[g]?.n || PRICE[g] || 3;
// Okno přes celé molo; tell(text) píše radu dole a jednou ji řekne
export function panel(screen, title, cls = '') {
  if (screen.querySelector('.hb-bank')) return null; stop(); sfx.tap(); const line = h('p'); const heard = new Set();
  const el = h(`div.hb-bank${cls}`, h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { stop(); sfx.tap(); el.remove(); el.closed?.(); } }, '⬅️'), h('h2', title))); screen.append(el);
  return { el, line, room: el, screen: el, locked: false, tell(t) { line.textContent = personalize(t); if (!heard.has(t)) { heard.add(t); speak(t, 'claudie'); } }, write(t) { line.textContent = personalize(t); }, hideNext() {}, run: 0, alive: () => el.isConnected };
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
  P.el.append(h('div.hb-write', h('div', item, h('span', `Jinde stojí ${kc(PRICE[g] || 3)}`), h('div.hb-pick', step(-1), step(1))), pad), P.line, h('div.hb-btns', btn('Smazat', () => { sfx.pop(); list = []; paint(); }), btn('Hotovo', () => { (me.prices ||= {})[g] = { n, ink: list.map((l) => [...l]) }; save(); sfx.ok(); stop(); P.el.remove(); done(); }, '.green'))); P.tell('Kolik to bude stát? Vyber číslo a napiš ho na cenovku.');
}

// ---- Zákazníci: přečíst lístek, podat zboží, vrátit peníze ----
export const GUESTS = [['posypka', 'Posypka'], ['kumula', 'Kumula'], ['postoj', 'Muchomůrka'], ['hranik', 'Hraník'], ['leo', 'Leo'], ['verka', 'Věrka'], ['tonda', 'Tonda'], ['misa', 'Míša'], ['sofie', 'Sofie'], ['pepik', 'Pepík']];
// Obchod má za den deset platících zákazníků, zítra přijdou noví. Vyrábět, nakupovat a počítat se dá i po zavření.
const DAILY = 10; export const daily = () => DAILY + (harbour().given?.lucerna ? 2 : 0) + (harbour().day?.snack ? 1 : 0); // lucerna a svačina pro Claudii přivedou další
export const visits = () => { const me = harbour(); if (me.day?.d !== today()) me.day = { d: today(), n: 0 }; return me.day.n; };
export const shut = () => visits() >= daily();
const pick = (l) => l[Math.floor(Math.random() * l.length)]; let lastGuest = '';
// how: swap = platí se výměnou, exact = zákazník dává přesnou částku a Bibi ji přepočítá, one = na lístku je jedna věc, three = až tři věci, first = kdo přijde první, sold = co se prodalo, vrací zboží, které na policích zbylo
export function shopPanel(screen, goods, how = {}) {
  const P = panel(screen, shopName(S().name), how.swap ? '.hb-swap' : ''); if (!P) return; const box = h('div.hb-serve'); P.el.append(box, P.line);
  function come() {
    if (!P.el.isConnected) return; if (!how.swap && shut()) { box.replaceChildren(h('div.hb-shutday', h('b', 'Pro dnešek máme zavřeno'), h('p', `Dnes přišlo ${daily()} zákazníků.`))); return P.tell('Dnes už nikdo nepřijde, zítra přijdou noví zákazníci. Teď můžeš spočítat mince a připravit zboží.'); }
    if (!goods.length) { box.replaceChildren(); return P.tell('Všechno je prodané! Nakup nové zboží a narovnej ho na police.'); }
    const [who, name] = how.first || pick(GUESTS.filter((q) => q[1] !== lastGuest)); how.first = null; lastGuest = name; const doll = puppet(who, name); P.locked = false;
    let want = []; for (const g of [...goods].sort(() => Math.random() - 0.5)) if (want.length < Math.min(how.one ? 1 : how.three ? 3 : 2, goods.length) && total([...want, g].map(priceOf)) <= 18) want.push(g); if (Math.random() < (harbour().given?.lavicka ? 0.05 : 0.4)) want = want.slice(0, 1); let price = total(want.map(priceOf)); // kdo si odpočine na lavičce, koupí víc
    const slip = h('div.hb-slip', ...want.map((g) => h('div', { 'data-g': g }, h('i'), GOODS[g][0]))); const got = new Set(); const counter = h('div.hb-counter');
    const shelf = h('div.hb-wares.small', ...goods.map((g) => ware(g, priceOf(g), (el) => { if (P.locked || got.has(g)) return; sfx.pop(); if (!want.includes(g)) return P.write(`Na lístku není ${GOODS[g][0]}. Přečti si ho ještě jednou.`); if (!how.swap && dear(g)) return refuse(g, el); got.add(g); el.classList.add('taken'); slip.querySelector(`[data-g="${g}"]`).classList.add('on'); if (got.size === want.length) pay(); }))); counter.append(shelf);
    box.replaceChildren(h('div.hb-client', doll.el, slip, how.swap ? null : h('span.hb-nth', `Zákazník ${visits() + 1} z ${daily()}`)), counter); P.tell('Přišel zákazník. Přečti lístek a podej mu zboží.');
    // Přemrštěná cena: zákazník věc nechce a řekne proč. Prodej se nepočítá, cenovku může Bibi kdykoli přepsat.
    function refuse(g, el) {
      want = want.filter((q) => q !== g); price = total(want.map(priceOf)); el.classList.add('taken'); slip.querySelector(`[data-g="${g}"]`).classList.add('no'); P.write(`${big(GOODS[g][0])} za ${kc(priceOf(g))}? To je na mě moc drahé. Jinde stojí ${kc(PRICE[g] || 3)}.`); speak('To je na mě moc drahé.', 'claudie');
      if (!want.length) { P.locked = true; counter.replaceChildren(h('p', 'Zákazník odchází bez nákupu. Ťukni na cenovku pod zbožím a přepiš ji.'), btn('Další zákazník ➜', () => { sfx.tap(); come(); }, '.green')); } else if (got.size === want.length) pay();
    }
    const bye = () => { P.locked = true; doll.react(); sfx.ok(); clink(2); if (!how.swap) { earn(price); entry(price, [...want], name); visits(); harbour().day.n++; } const mine = harbour(); mine.sales = (mine.sales || 0) + 1; save(); if (how.sold) goods = how.sold(want); P.tell('Děkuju, to se povedlo!'); counter.replaceChildren(btn('Další zákazník ➜', () => { sfx.tap(); come(); }, '.green')); };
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

// ---- Prasátko: střádání. Padá do něj, co zaplatí zákazníci, a dokud nejsou sklenice, i mince od Bibi. Po vysypání se počítají a jdou do sklenic ----
const MAX = 20; // miska na rozměňování
const PIG = 100; // do prasátka se vejde sto korun, nad dvacet se počítá po hromádkách za deset
// Mince do hromádek po deseti a zbytek. Co by desítku nesložilo, vymění se za stejnou hodnotu ve větších mincích.
function heaps(list) {
  let left = [...list].sort((a, b) => b - a); const out = [];
  const ten = (from, sum) => { if (!sum) return []; for (let i = from; i < left.length; i++) if (left[i] <= sum && left[i] !== left[i - 1 >= from ? i - 1 : -1]) { const more = ten(i + 1, sum - left[i]); if (more) return [i, ...more]; } return null; };
  for (let q = ten(0, 10); q; q = ten(0, 10)) { out.push(q.map((i) => left[i])); left = left.filter((_, i) => !q.includes(i)); }
  if (total(left) >= 10) { for (const v of fewest(total(left))) if (v === 10) out.push([10]); left = fewest(total(left) % 10); } return left.length ? [...out, left] : out;
}
function earn(n) { const me = harbour(); me.pig.push(...fewest(n)); me.earned = 1; save(); }
export function pigPanel(screen, values, toJars) {
  const P = panel(screen, 'Prasátko'); if (!P) return; const me = harbour(); me.out ||= []; let done = false;
  const pig = h('button.hb-pig', { 'aria-label': 'Vysypat prasátko', onclick: () => pour() }, h('img', { src: 'img/pristav/prasatko.webp', alt: '', draggable: 'false' }));
  const dish = h('div.hb-dish'); const beads = h('div.hb-beads'); const nums = h('div.hb-nums'); const btns = h('div.hb-btns'); const purse = h('div.hb-purse', ...values.map((v) => coin(v, () => put(v))));
  function put(v) {
    if (P.locked) return; if (total(me.pig) + v > PIG) { sfx.pop(); return P.tell('Prasátko je plné. Vysyp ho a spočítej, kolik v něm je.'); }
    me.pig.push(v); save(); clink(me.pig.length); cheer(pig, false); const c = coin(v, null, '.fall'); pig.append(c); setTimeout(() => c.remove(), 520); draw();
  }
  async function pour() {
    if (P.locked || me.out.length) return; if (!me.pig.length) { sfx.pop(); return P.tell(toJars ? 'Prasátko je prázdné. Mince v něm přibudou, když něco prodáš.' : 'Prasátko je prázdné. Ťukni dole na minci a hoď ji dovnitř.'); }
    P.locked = true; pig.classList.add('tip'); await wait(450); if (!P.el.isConnected) return; const rest = []; for (const v of [...me.pig].sort((a, b) => b - a)) (total(me.out) + v > PIG ? rest : me.out).push(v); me.pig = rest; if (total(me.out) > MAX) me.out = heaps(me.out).flat(); done = false; save(); clink(2); draw(true); await wait(700); pig.classList.remove('tip'); P.locked = false; ask();
  }
  const ask = () => P.tell(total(me.out) > MAX ? 'To je hodně mincí! Dala jsem je na hromádky po deseti. Počítej po desítkách.' : 'Kolik korun z prasátka vypadlo? Spočítej je.');
  const back = (keep) => { if (P.locked) return; clink(); if (keep) me.pig.push(...me.out); me.out = []; delete me.earned; done = false; save(); draw(); P.write(keep ? 'Mince jsou zase v prasátku. Můžeš střádat dál.' : 'Prasátko je prázdné a můžeš střádat znovu.'); };
  function draw(fresh) {
    const n = total(me.out); const poured = n > 0; purse.hidden = poured || !!toJars; nums.hidden = !poured || done; const many = n > MAX; const face = (v, i) => { const c = coin(v); c.tabIndex = -1; if (fresh) { c.classList.add('spill'); c.style.animationDelay = `${Math.min(i * 60, 900)}ms`; } return c; }; dish.classList.toggle('many', many); let nth = 0;
    dish.replaceChildren(...(many ? heaps(me.out).map((l) => h(`div.hb-heap${total(l) === 10 ? '.ten' : ''}`, ...l.map((v) => face(v, nth++)))) : me.out.map(face)));
    const help = () => (many ? dish.querySelectorAll('.hb-heap').forEach((e, i, all) => { const t = total([...e.querySelectorAll('.hb-coin')].map((c) => +c.dataset.v)); e.dataset.sum = t === 10 ? (i + 1) * 10 : `+ ${t}`; }) : beads.replaceChildren(...me.out.map((v) => bar(v)))); if (!poured || fresh) beads.replaceChildren(); if (done) help();
    if (poured && !done && (fresh || !nums.children.length)) { const near = shuffle((many ? [-20, -10, -1, 1, 10, 20] : [-3, -2, -1, 1, 2, 3]).map((d) => n + d).filter((q) => q > 0 && q <= (many ? PIG + 10 : MAX))).slice(0, 3); nums.replaceChildren(...[n, ...near].sort((a, b) => a - b).map((q) => h('button.hb-num', { 'data-n': q, onclick: () => { if (P.locked) return; sfx.tap(); if (q !== n) { help(); return P.write(many ? 'Ukaž si na hromádky a počítej: deset, dvacet, třicet. Nakonec přidej zbytek.' : 'Pomůžou ti korálky. Začni nejdelší řadou.'); } done = true; sfx.ok(); draw(); P.tell(`Ano, je to ${korun(n)}.`); } }, String(q)))); }
    btns.replaceChildren(...(done ? toJars ? [btn('Rozdělit do sklenic ➜', () => { if (P.locked) return; me.purse = [...(me.purse || []), ...me.out]; if (me.purse.length > 12) me.purse = fewest(total(me.purse)); me.out = []; delete me.earned; save(); P.el.remove(); toJars(); }, '.green'), btn('Zpátky do prasátka', () => back(true))] : [btn('Zpátky do prasátka', () => back(true), '.green'), btn('Uklidit mince', () => back(false))] : poured ? [] : [btn('Vysypat prasátko', pour, '.green')])); if (!poured && !me.pig.length) btns.firstChild.disabled = true;
  }
  P.el.append(h('div.hb-table', pig, h('div.hb-bowl', dish, beads)), P.line, nums, btns, purse); draw();
  if (me.out.length) ask(); else P.tell(me.earned && me.pig.length ? 'V prasátku jsou mince od zákazníků. Vysyp ho a spočítej, kolik máš.' 
    : toJars ? (me.pig.length ? 'Vysyp prasátko a spočítej, kolik v něm je.' : 'Prasátko je prázdné. Mince v něm přibudou, když něco prodáš.') : 'Do prasátka si střádáš. Házej do něj mince, potom ho vysyp a spočítej, kolik máš.');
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
