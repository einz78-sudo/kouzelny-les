// Koloběh obchůdku: co Bibi prodá, padá do prasátka, odtud do tří sklenic a z nich na suroviny, na další výrobnu nebo na dary pro přístav.
// Prodává se jen to, co Bibi nakoupila nebo vyrobila. Když nemá zboží ani mince, Claudie jí dá pár věcí, takže se hra nemůže zaseknout. Mince platí jen v přístavu a za úkoly se nedostávají.
import { h, wait } from './ui.js';
import { save } from './state.js';
import { sfx } from './speech.js';
import { harbour, clink, fewest } from './harbour.js';
import { harbourPic, shopArt } from './harbour-art.js';
import { carrier } from './musickit.js';
import { GOODS, STOCK, PRICE } from './data/harbour.js';
import { coin, korun, total } from './coins.js';
import { entry } from './harbour-book.js';
import { track, btn, kc, big } from './harbour-kit.js';
import { jar } from './modules/jarslesson.js';
import { panel, visits } from './harbour-play.js';
import { bankPanel, saved } from './harbour-bank.js';

// Výrobny: každá má svoje recepty a z jedné dávky jsou tři kusy, které se prodávají v obchůdku. Pec a cukrárnu otevře lekce, na ostatní si Bibi našetří.
export const PEC = { id: 'pec', name: 'Pec', verb: 'Upéct', recipes: [['🍞', ['🌾', '💧']], ['🍰', ['🥚', '🥛', '🍓']], ['🍕', ['🌾', '🧀', '🍅']]] };
export const CANDY = { id: 'kavarna', name: 'Cukrárna', verb: 'Vyrobit', recipes: [['🍪', ['🌾', '🥚']], ['🍫', ['🥛', '🌰']], ['🧁', ['🌾', '🥛', '🍓']]] };
export const SHOPS = [
  { id: 'kvetiny', name: 'Květinářství', price: 200, verb: 'Vypěstovat', recipes: [['🌷', ['🌱', '💧']], ['🌻', ['🌱', '💧', '☀️']], ['🌹', ['🌿', '💧', '☀️']]] },
  { id: 'zmrzlina', name: 'Zmrzlinárna', price: 300, verb: 'Vyrobit', recipes: [['🍦', ['🥛', '🧊', '🍓']], ['🍬', ['🍯', '🍓']], ['🍭', ['🍯', '🍋', '💧']]] },
  { id: 'hracky', name: 'Hračkárna', price: 500, verb: 'Vyrobit', recipes: [['🧸', ['🧶', '🧵']], ['🚂', ['🪵', '🎨']], ['🥁', ['🪵', '🎨', '🧵']]] },
];
const COST = { '🌾': 1, '💧': 1, '🥚': 1, '🥛': 2, '🍓': 1, '🧀': 2, '🍅': 1, '🌰': 1, '🌱': 1, '🌿': 2, '☀️': 0, '🧊': 1, '🍯': 2, '🍋': 1, '🧶': 3, '🧵': 2, '🪵': 2, '🎨': 2 }; // sluníčko je zadarmo a nedojde
const NAME = { '🌾': 'mouka', '🍅': 'rajče', '🌱': 'semínko', '🌿': 'sazenice', '☀️': 'sluníčko', '🧊': 'led', '🧶': 'vlna', '🧵': 'nit', '🪵': 'dřevo', '🎨': 'barvy' }; const PIECES = 3; // z jedné dávky
const raws = (w) => [...new Set(w.recipes.flatMap((r) => r[1]))]; const goodsOf = (w) => w.recipes.map((r) => r[0]);
const running = () => { const me = harbour(); return [me.done?.odkud && PEC, me.done?.obchudek && CANDY, ...SHOPS.filter((q) => me.owned?.[q.id])].filter(Boolean); };
// Dary: Bibi vybere, co pro přístav pořídí. Každý někomu pomůže a obchod z něj něco má. Obrázky peče tools/bake.js (img/pristav/dar-*.webp).
export const GIFTS = [
  { id: 'lavicka', name: 'Lavička', who: 'pro zákazníky', price: 20, gain: 'Lidé si odpočinou a koupí víc věcí.', thanks: 'Lavička už stojí! Zákazníci si odpočinou a koupí víc věcí.' },
  { id: 'lucerna', name: 'Lucerna', who: 'pro námořníky', price: 30, gain: 'Denně přijdou o dva zákazníci víc.', thanks: 'Lucerna svítí! Každý den přijdou o dva zákazníci víc.' },
  { id: 'jablon', name: 'Jabloňka', who: 'pro celý přístav', price: 40, gain: 'Každý den dá tři jablka.', thanks: 'Jabloňka už roste! Každý den na ní dozrají tři jablka.' },
  { id: 'vozik', name: 'Vozík', who: 'pro Claudii', price: 50, gain: 'Claudie denně přiveze tři suroviny.', thanks: 'To je pro mě? Děkuju! Každý den ti vozíkem přivezu suroviny.' },
  { id: 'lodka', name: 'Loďka', who: 'pro rybáře', price: 60, gain: 'Rybář denně přiveze dvě ryby.', thanks: 'Rybář má novou loďku! Každý den ti přiveze dvě ryby.' },
];
const SNACK = { id: 'svacina', name: 'Svačina', who: 'pro Claudii', price: 5, gain: 'Claudie dnes pozve o zákazníka víc.', thanks: 'Mňam, to bylo dobré! Pozvu dnes o jednoho zákazníka víc.' }; // jednou za den
export const giftPic = (id) => `img/pristav/dar-${id}.webp`;
// Co přibude každý den. Vrací věty pro Claudii, prázdné pole = dnes už bylo nebo není z čeho.
const BRINGS = { jablon: () => { const me = harbour(); me.stock['🍎'] = (me.stock['🍎'] || 0) + 3; return 'Na jabloňce dozrála tři jablka.'; }, lodka: () => { const me = harbour(); me.stock['🐟'] = (me.stock['🐟'] || 0) + 2; return 'Rybář přivezl dvě ryby.'; },
  vozik: () => { const me = harbour(); const l = [...new Set(running().flatMap(raws))].filter((g) => COST[g]).sort(() => Math.random() - 0.5).slice(0, 3); if (!l.length) { me.stock['🥕'] = (me.stock['🥕'] || 0) + 3; return 'Vozíkem jsem přivezla tři mrkve.'; } for (const g of l) me.pantry[g] = (me.pantry[g] || 0) + 1; return 'Vozíkem jsem přivezla suroviny na vyrábění.'; } };
export function morning() { const me = stores(); visits(); if (me.day.got) return []; me.day.got = 1; const l = GIFTS.filter((g) => me.given[g.id] && BRINGS[g.id]).map((g) => BRINGS[g.id]()); save(); return l; }
const PART = 100; // výrobna se staví po dílech za sto korun
const RENT = 5; const RENT_EVERY = 10; // nájem stánku po deseti zákaznících, platí se s nejbližším nákupem zboží
export const rentDue = () => { const me = harbour(); return (me.sales || 0) - (me.rent || 0) >= RENT_EVERY; };
const MAX = 20; const JAR = 150; const SPLIT = { 20: [10, 10], 10: [5, 5], 5: [2, 2, 1], 2: [1, 1] };
const name = (g) => NAME[g] || GOODS[g][0];
export const baked = (g) => running().some((w) => goodsOf(w).includes(g)); // vyrábí se, takže se nekupuje
// Doplní, co starší postup nemá: do začátku je v každé výrobně od každé suroviny jedna
export function stores() {
  const me = harbour(); if (!me.baked || Array.isArray(me.baked)) me.baked = Object.fromEntries((me.baked || []).map((g) => [g, PIECES]));
  me.pantry ||= {}; me.stocked ||= {}; for (const w of running()) if (!me.stocked[w.id]) { me.stocked[w.id] = 1; for (const g of raws(w)) me.pantry[g] ??= 1; } me.jars ||= [[], [], []]; me.purse ||= []; me.owned ||= {}; me.built ||= {}; me.given ||= Object.fromEntries(['lavicka', 'lucerna', 'jablon'].slice(0, me.works || 0).map((id) => [id, 1])); me.rent ??= me.sales || 0;
  if (!me.stock) { const old = [...new Set(Object.values(me.shelf))]; me.shelf = Object.fromEntries(old.map((g, i) => [i, g])); me.stock = {}; for (const g of old.length ? old : START) if (!me.baked[g]) me.stock[g] = 2; }
  return me;
}
// Zásoby: kolik kusů které věci Bibi má. Nakoupené a vyrobené se počítá dohromady, prodává se napřed vyrobené.
const START = ['🍎', '🥕', '🍪', '🎈', '🌻'];
export const count = (g) => { const me = harbour(); return (me.stock?.[g] || 0) + (me.baked?.[g] || 0); };
export const owns = () => { const me = stores(); return [...new Set([...Object.keys(me.baked), ...Object.keys(me.stock)])].filter(count); };
export function sell(list) { const me = stores(); for (const g of list) { const from = me.baked[g] ? me.baked : me.stock; from[g] = Math.max(0, (from[g] || 0) - 1); if (!count(g)) for (const k in me.shelf) if (me.shelf[k] === g) delete me.shelf[k]; } save(); }
const cash = (me) => [me.pig, me.out || [], me.purse, ...me.jars].reduce((a, l) => a + total(l), saved(me));
// Bez zboží i bez mincí: tři věci do začátku
export function rescue(trading) { const me = stores(); if (owns().length > 1 || (trading && cash(me) > 3)) return false; for (const g of STOCK.filter((q) => !count(q) && !baked(q)).sort(() => Math.random() - 0.5).slice(0, 3)) me.stock[g] = 1; save(); return true; }
export const costOf = (g) => Math.max(1, Math.ceil((PRICE[g] || 3) / 2)); // nákup vyjde asi na polovinu obvyklé ceny
// Plná sklenice: mince se srovnají do co nejméně kusů, hodnota zůstává
const pack = (n) => { const small = fewest(n); return small.length > 11 ? [...Array(Math.floor(n / 20)).fill(20), ...fewest(n % 20)] : small; };
const pay = (i, n) => { const me = stores(); me.jars[i] = pack(total(me.jars[i]) - n); save(); clink(3); };

// ---- Tři sklenice: rozcestník. Každá sklenice vede tam, kde se její mince použijí ----
const ADVICE = ['Nejdřív si řekni, na co chceš šetřit. Kolik to stojí a kolik už máš?', 'Ze sklenice Utratit se platí zboží, suroviny i nájem stánku. Nech si na to pár korun.', 'Za mince ze sklenice Darovat pořídíš něco pro přístav. Pomůže to ostatním i tvému obchodu.', 'Někdo dá do každé sklenice stejně, jiný šetří nejvíc. Obojí je v pořádku, rozhoduješ ty.'];
export function jarsPanel(screen, go) {
  const P = panel(screen, 'Tři sklenice'); if (!P) return; const me = stores(); let tip = 0; P.el.closed = go.back;
  const leave = (next) => () => { sfx.tap(); P.el.remove(); next(); };
  const market = btn('Nakoupit', leave(() => marketPanel(screen, go))); const shops = btn('Výrobny', leave(() => shopsPanel(screen, go)));
  const gift = btn('Vybrat dar', leave(() => giftsPanel(screen, go)));
  const els = [0, 1, 2].map(jar); const sums = els.map((e) => { const b = h('b.hb-sum'); e.append(b); return b; }); const cols = els.map((e, i) => h('div.hb-jarcol', e, [market, shops, gift][i]));
  const purse = h('div.hb-purse.hb-share', { 'data-spot': 'purse' }); const counted = h('b.hb-counted', 'Spočítané mince'); const make = (v, at) => { const c = carry.add(coin(v)); if (at != null) c.dataset.at = at; return c; };
  const carry = carrier(P, { tap: () => clink(), drop(el, s) {
    const v = +el.dataset.v; const from = el.dataset.at ?? 'purse'; const to = s.dataset.spot; if (from === to) return; const list = (k) => (k === 'purse' ? me.purse : me.jars[k]);
    if (to !== 'purse' && total(me.jars[to]) + v > JAR) { sfx.pop(); return P.write('Do jedné sklenice se vejde sto padesát korun. Dej minci do jiné.'); }
    list(from).splice(list(from).indexOf(v), 1); list(to).push(v); if (to !== 'purse' && list(to).length > 11) me.jars[to] = pack(total(me.jars[to])); save(); clink(); draw(); if (!me.purse.length) P.tell('Všechny mince jsou rozdělené. Rozmyslet si to můžeš kdykoli.');
  } });
  const split = btn('Rozměnit minci', () => { const v = Math.max(...me.purse); me.purse.splice(me.purse.indexOf(v), 1, ...SPLIT[v]); save(); clink(3); draw(); });
  const pig = btn('Do prasátka ➜', leave(go.pig));
  const advise = btn('Poradit', () => {
    sfx.tap(); const t = me.jars.map(total); const all = t[0] + t[1] + t[2]; if (all > 4 && t.some((n) => n === all) && !P.one) { P.one = 1; return P.tell('Všechno máš v jedné sklenici. Co když budeš potřebovat něco z druhé?'); }
    const goal = SHOPS.find((q) => !me.owned[q.id]); if (goal && t[1] && t[1] < PART && !P.two) { P.two = 1; return P.write(`${goal.name} se staví po dílech, každý stojí ${kc(PART)}. Našetřeno máš ${kc(t[1])}.`); }
    const line = ADVICE[tip++ % ADVICE.length]; P.said = line; P.tell(line);
  });
  function draw() { purse.replaceChildren(...me.purse.map((v) => make(v))); purse.classList.toggle('empty', !me.purse.length); counted.hidden = !me.purse.length; els.forEach((e, i) => { e.querySelector('.hb-in').replaceChildren(...me.jars[i].map((v) => make(v, i))); sums[i].textContent = kc(total(me.jars[i])); }); split.hidden = !me.purse.some((v) => v > 1); pig.hidden = !!me.purse.length || !total(me.pig); gift.classList.toggle('ready', !!canGive()); shops.classList.toggle('ready', total(me.jars[1]) >= PART && SHOPS.some((q) => !me.owned[q.id])); }
  P.el.append(h('div.hb-jars', ...cols), P.line, counted, purse, h('div.hb-btns', advise, split, go.bank ? btn('Banka', leave(() => bankPanel(screen, go))) : null, pig)); draw();
  P.tell(me.purse.length ? 'Rozděl mince do sklenic. Když si nejsi jistá, ťukni na Poradit.' : total(me.pig) ? 'V prasátku čekají mince. Vysyp ho a pak je tu rozdělíš.' : me.jars.flat().length ? 'Pod každou sklenicí je tlačítko, na co její mince použít.' : 'Sklenice čekají na mince. Něco prodej a pak se vrať.');
}

// ---- Dary: pět věcí pro přístav a svačina pro Claudii. Na pořadí nezáleží, vybírá Bibi ----
const canGive = () => { const me = harbour(); return GIFTS.find((g) => !me.given[g.id] && g.price <= total(me.jars[2])); };
export function giftsPanel(screen, go) {
  const P = panel(screen, 'Dary pro přístav'); if (!P) return; const me = stores(); visits(); P.el.closed = go.back; const row = h('div.hb-shops.hb-give');
  const card = (g) => {
    const snack = g === SNACK; const have = total(me.jars[2]); const own = snack ? me.day.snack : me.given[g.id]; const enough = have >= g.price;
    const give = own ? h('span.hb-own', snack ? 'Dnes už měla' : 'Už pomáhá') : btn(`Darovat ${kc(g.price)}`, () => {
      if (!enough) { sfx.pop(); return P.write(`${g.name} stojí ${kc(g.price)}. Ve sklenici Darovat ${have ? `je ${kc(have)}` : 'zatím nic není'}.`); }
      pay(2, g.price); entry(-g.price, ['🎁'], g.name); if (snack) me.day.snack = 1; else { me.given[g.id] = 1; BRINGS[g.id]?.(); } save(); sfx.ok(); draw(); go.gift?.(); row.querySelector(`[data-id="${g.id}"]`).classList.add('fresh'); P.tell(g.thanks);
    }, enough ? '.green' : '.far');
    return h('div.hb-biz', { 'data-id': g.id }, h('b', g.name), h('span', g.who), h('img.hb-givepic', { src: giftPic(g.id), alt: '', draggable: 'false' }), h('p', g.gain), give);
  };
  const jarNow = h('b.hb-cash'); const draw = () => { row.replaceChildren(...[...GIFTS, SNACK].map(card)); jarNow.textContent = `Ve sklenici Darovat máš ${kc(total(me.jars[2]))}`; };
  P.el.querySelector('.gal-pickhead').append(jarNow); P.el.append(row, P.line); draw(); P.tell('Vyber, komu uděláš radost. Každý dar pomůže i tvému obchodu.');
}

// ---- Nákup: zboží k prodeji a suroviny do pece. Platí se ze sklenice Utratit, dokud nejsou sklenice, tak z prasátka ----
// raw = výrobna, pro kterou se kupují suroviny
export function marketPanel(screen, go, { raw = null } = {}) {
  const P = panel(screen, raw ? 'Nákup surovin' : 'Nákup zboží'); if (!P) return; const me = stores(); const money = () => (go.jars ? me.jars[0] : me.pig); const have = Math.min(MAX, total(money())); const from = go.jars ? 'Ve sklenici Utratit' : 'V prasátku'; let cart = []; let page = 0; P.el.closed = go.back;
  const price = raw ? (g) => COST[g] : costOf; const list = raw ? raws(raw).filter((g) => COST[g]) : go.goods(); const PAGE = 10; const rent = go.jars && rentDue() && have >= RENT + 2 ? RENT : 0; const goodsCost = () => cart.reduce((a, g) => a + price(g), 0); const cost = () => goodsCost() + rent; const swap = (next) => () => { sfx.tap(); P.el.remove(); next(); };
  const line = track(have); const sum = h('b.hb-cash'); const basket = h('div.hb-mix.hb-cart');
  const ok = btn('Zaplatit', () => {
    const c = cost(); if (go.jars) pay(0, c); else { me.pig = fewest(total(me.pig) - c); clink(3); } const to = raw ? me.pantry : me.stock; for (const g of cart) to[g] = (to[g] || 0) + 1; if (rent) { me.rent = me.sales || 0; entry(-rent, ['🏠'], 'Nájem'); } if (cart.length) entry(-goodsCost(), [...cart], raw ? 'Suroviny' : 'Zboží'); save(); sfx.ok(); P.el.remove(); if (raw) makerPanel(screen, go, raw, 'Nakoupeno! Teď můžeš vyrábět.'); else go.back(true);
  }, '.green');
  const shelf = h('div.hb-items.small'); const tile = (g) => h('button.hb-item.emoji', { 'data-g': g, 'aria-label': `${name(g)}, ${price(g)} Kč`, onclick: () => { if (cost() + price(g) > have) { sfx.pop(); return P.tell(have ? 'Na to už mince nestačí. Něco vrať, nebo napřed víc prodej.' : `${from} nic není. Napřed potřebuješ mince.`); } if (cart.length >= 9) return void sfx.pop(); sfx.pop(); cart.push(g); draw(); } }, g, h('b.hb-tagged', kc(price(g))));
  const lay = () => shelf.replaceChildren(...list.slice(page * PAGE, page * PAGE + PAGE).map(tile));
  function draw() { const c = cost(); line.set(have - c, 0); basket.replaceChildren(...(cart.length ? cart.map((g, i) => h('button.hb-item.emoji', { 'aria-label': `Vrátit: ${name(g)}`, onclick: () => { sfx.pop(); cart.splice(i, 1); draw(); } }, g)) : [h('span', 'Nákupní košík')])); sum.textContent = rent ? `Nájem ${kc(rent)} a zboží ${kc(goodsCost())}, zbude ti ${kc(have - c)}` : `Nákup ${kc(c)}, zbude ti ${kc(have - c)}`; ok.disabled = !c; }
  P.el.append(...[raw ? recipes(raw) : null, basket, line, sum, P.line, shelf, h('div.hb-btns', go.jars ? btn('Do sklenic', swap(() => jarsPanel(screen, go))) : null, list.length > PAGE ? btn('Další zboží', () => { sfx.tap(); page = (page + 1) % Math.ceil(list.length / PAGE); lay(); }) : null, go.oven && go.jars ? raw ? btn('Zboží k prodeji', swap(() => marketPanel(screen, go))) : btn('Suroviny do pece', swap(() => marketPanel(screen, go, { raw: PEC }))) : null, ok)].filter(Boolean)); lay(); draw();
  P.tell(!have ? `${from} nic není. Napřed potřebuješ mince.` : rent ? 'Je čas zaplatit nájem stánku. Pět korun se připočítá k nákupu.' : raw ? 'Co budeš vyrábět? Podívej se na recepty a nakup, co chybí.' : 'Co by si zákazníci chtěli koupit? Vyber a zaplať.');
}
const recipes = (w) => h('div.hb-recipes', ...w.recipes.map(([g, l]) => h('div.hb-recipe', ...l.flatMap((q, i) => [i ? h('span', '+') : null, h('span.emoji', q)]).filter(Boolean), h('span', '➜'), h('span.emoji', g))));

// ---- Pec a ostatní výrobny: ze surovin tři kusy, které se dají prodat ----
export function makerPanel(screen, go, w, hello) {
  const P = panel(screen, w.name); if (!P) return; const me = stores(); let mix = []; const bowl = h('div.hb-mix'); const oven = w === PEC ? h('img.hb-oven', { src: harbourPic('odkud'), alt: '', draggable: 'false' }) : h('div.hb-oven', { html: shopArt(w.id, 1) }); const free = (g) => !COST[g]; const left = (g) => (free(g) ? 1 : (me.pantry[g] || 0) - (mix.includes(g) ? 1 : 0));
  const tiles = raws(w).map((g) => h('button.hb-item.emoji', { 'data-g': g, 'aria-label': name(g), onclick: () => { if (P.locked || mix.includes(g) || mix.length > 2) return; sfx.pop(); if (!left(g)) return P.tell('Tahle surovina došla. Kup ji v nákupu.'); mix.push(g); draw(); } }, g, h('b.hb-tagged')));
  const draw = () => { bowl.replaceChildren(...mix.map((g, i) => h('button.hb-item.emoji', { onclick: () => { if (P.locked) return; sfx.pop(); mix.splice(i, 1); draw(); } }, g))); tiles.forEach((t) => { const n = left(t.dataset.g); t.lastChild.textContent = free(t.dataset.g) ? 'zdarma' : `${n}×`; t.classList.toggle('taken', !n); }); }; const same = (r) => r[1].length === mix.length && r[1].every((g) => mix.includes(g));
  const bake = async () => {
    if (P.locked) return; const r = w.recipes.find(same); if (!r) { sfx.pop(); return P.write(mix.length ? 'Podle žádného receptu to není. Porovnej misku s recepty.' : 'Miska je prázdná.'); }
    P.locked = true; sfx.tap(); for (const g of mix) if (!free(g)) me.pantry[g]--; me.baked[r[0]] = (me.baked[r[0]] || 0) + PIECES; save(); mix = []; draw(); oven.classList.add('hot'); await wait(1700); if (!P.el.isConnected) return; oven.classList.remove('hot'); sfx.ok(); P.locked = false; bowl.replaceChildren(...Array.from({ length: PIECES }, () => h('div.hb-item.emoji.won', r[0]))); P.tell(w === PEC ? 'Z pece jsou tři kusy. Najdeš je v bedně u obchůdku a můžeš je prodat.' : 'Hotovo, máš tři kusy! Najdeš je v bedně u obchůdku a můžeš je prodat.');
  };
  P.el.closed = go.back; P.el.append(recipes(w), h('div.hb-ovenbox', bowl, oven), P.line, h('div.hb-items.small', ...tiles), h('div.hb-btns', w === PEC ? null : btn('Výrobny', () => { if (P.locked) return; sfx.tap(); P.el.remove(); shopsPanel(screen, go); }), go.jars ? btn('Nakoupit', () => { if (P.locked) return; sfx.tap(); P.el.remove(); marketPanel(screen, go, { raw: w }); }) : null, btn(w.verb, bake, '.green'))); draw(); P.tell(hello || (w === PEC ? 'Vyber recept a upeč ho. Hotové jídlo pak můžeš prodávat v obchůdku.' : 'Vyber recept a připrav suroviny. Hotové věci pak prodáš v obchůdku.'));
}

// ---- Výrobny: cukrárna z lekce a další, na které si Bibi našetří ----
export function shopsPanel(screen, go) {
  const P = panel(screen, 'Moje výrobny'); if (!P) return; const me = stores(); P.el.closed = go.back; const row = h('div.hb-shops');
  const card = (w) => h('div.hb-biz', { 'data-id': w.id }, h('b', w.name), h('div.hb-site.done', { html: shopArt(w.id, 1) }), h('div.hb-bizgoods', ...goodsOf(w).map((g) => h('span.emoji', g, h('b', `${count(g)}×`)))), btn('Vyrábět', () => { sfx.tap(); P.el.remove(); makerPanel(screen, go, w); }, '.green'));
  function draw() {
    const saved = total(me.jars[1]); row.replaceChildren(go.cafe ? card(CANDY) : h('div.hb-biz', h('b', CANDY.name), h('p', 'Otevře ji lekce Můj obchůdek')), ...SHOPS.map((q) => {
      if (me.owned[q.id]) return card(q); const parts = q.price / PART; const n = me.built[q.id] || 0; const enough = saved >= PART; const line = h('div.hb-tens', { 'aria-label': `Našetřeno ${Math.min(saved, PART)} ze 100 Kč` }, ...Array.from({ length: PART / 10 }, (_, k) => h('i', { style: `--f:${Math.max(0, Math.min(10, saved - k * 10)) * 10}%` }, '10'))); const lack = h('span.hb-lack', enough ? 'Na další díl máš!' : `Na další díl chybí ${kc(PART - saved)}`);
      const site = h('div.hb-site', h('div', { html: shopArt(q.id, n / parts) }), h('b', `Celkem ${kc(q.price)}`), h('span', { 'aria-label': `Hotové díly: ${n} z ${parts}` }, ...Array.from({ length: parts }, (_, k) => h(`i${k < n ? '.on' : ''}`))));
      const buy = btn(`Postavit díl za ${kc(PART)}`, () => { if (!enough) { sfx.pop(); return P.write(`Na další díl ještě chybí ${korun(PART - saved)}. Šetří se do sklenice Ušetřit.`); } pay(1, PART); entry(-PART, [q.recipes[0][0]], q.name); me.built[q.id] = n + 1; const ready = n + 1 >= parts; if (ready) me.owned[q.id] = 1; stores(); save(); sfx.ok(); draw(); P.tell(ready ? 'Výrobna je hotová! Suroviny na první výrobek už v ní čekají.' : 'Další díl stojí! Až našetříš na příští, budeme stavět dál.'); }, enough ? '.green' : ''); buy.classList.toggle('far', !enough); return h('div.hb-biz', { 'data-id': q.id }, h('b', q.name), site, line, lack, buy);
    }));
  }
  P.el.append(row, P.line, h('div.hb-btns', go.jars ? btn('Do sklenic', () => { sfx.tap(); P.el.remove(); jarsPanel(screen, go); }) : null)); draw(); P.tell('Tady vyrobíš věci do obchůdku. Nový díl stavby stojí sto korun.');
}

// ---- Co by se teď dalo udělat: Claudie jen nabídne, nic není povinné ----
export function nextStep(has) {
  const me = stores(); const t = me.jars.map(total); const shelf = Object.values(me.shelf); const goal = SHOPS.find((q) => !me.owned[q.id]); if (!has('sklenice')) return null;
  if (me.purse.length) return ['Spočítané mince čekají u sklenic. Rozděl je.', 'sklenice'];
  if (goal && t[1] >= PART) return ['Máš sto korun na další díl výrobny! Podívej se do Výroben.', 'podniky'];
  if (me.bank && goal && t[1] + saved(me) >= PART) return ['S mincemi z banky máš dost na další díl výrobny. Vyber je u sklenic.', 'sklenice'];
  if (canGive()) return ['Ve sklenici Darovat máš dost na něco pro přístav.', 'sklenice'];
  if (owns().some((g) => !shelf.includes(g)) && shelf.length < 8) return ['V bedně je zboží. Dej ho na polici, ať je připravené.', 'stanek'];
  if (total(me.pig) + total(me.out || []) >= 15) return ['V prasátku to pěkně cinká. Vysyp ho a spočítej, kolik v něm je.', 'prasatko'];
  if (shelf.length < 3 && t[0] >= 2) return ['Zboží ubývá. Za mince ze sklenice Utratit nakoupíš nové.', 'sklenice'];
  const can = running().find((w) => !goodsOf(w).some((g) => me.baked[g]) && w.recipes.some((q) => q[1].every((g) => !COST[g] || me.pantry[g]))); if (can) return can === PEC ? ['Suroviny máš. Co kdybys něco upekla?', 'dilna'] : ['Ve výrobně máš suroviny. Co kdybys něco vyrobila?', 'podniky'];
  return null;
}
