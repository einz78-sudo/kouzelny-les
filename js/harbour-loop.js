// Koloběh obchůdku: co Bibi prodá, padá do prasátka, odtud do tří sklenic a z nich na suroviny, na další podnik nebo na dárek pro přístav.
// Prodává se jen to, co Bibi nakoupila nebo upekla. Když nemá zboží ani mince, Claudie jí dá pár věcí, takže se hra nemůže zaseknout. Mince platí jen v přístavu a za úkoly se nedostávají.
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
import { panel, shopPanel, MENU } from './harbour-play.js';
import { bankPanel, saved } from './harbour-bank.js';

export const RECIPES = [['🍞', ['🌾', '💧']], ['🍰', ['🥚', '🥛', '🍓']], ['🍕', ['🌾', '🧀', '🍅']]];
const COST = { '🌾': 1, '💧': 1, '🥚': 1, '🥛': 2, '🍓': 1, '🧀': 2, '🍅': 1 }; const NAME = { '🌾': 'mouka', '🍅': 'rajče' }; const PIECES = 3; // z jednoho pečení
export const SHOPS = [{ id: 'kvetiny', name: 'Květinářství', price: 200, goods: ['🌷', '🌻', '🌹', '🌸'] }, { id: 'zmrzlina', name: 'Zmrzlinárna', price: 300, goods: ['🍦', '🍫', '🍓', '🍬'] }, { id: 'hracky', name: 'Hračkářství', price: 500, goods: ['🧸', '⚽', '🪀', '🥁', '🎈'] }];
export const GIFTS = ['🌳', '🐦', '🌺', '🦋', '🐈', '🦆']; const GIFT = 5; // dárek pro přístav stojí pět korun
// Větší dary: přístav je hezčí a zákazníci si pak berou víc věcí najednou (js/harbour-play.js). Potom následují drobné dárky.
export const WORKS = [{ id: 'lavicka', name: 'Lavička', price: 20, thanks: 'V přístavu stojí lavička! Lidé se tu zdrží a koupí si víc věcí.' }, { id: 'lucerna', name: 'Lucerna', price: 30, thanks: 'Lucerna svítí! Zákazníci přijdou rádi i večer a koupí si víc.' }, { id: 'hriste', name: 'Skluzavka', price: 50, thanks: 'Děti mají skluzavku! Přijdou celé rodiny a nakoupí toho víc.' }];
const PART = 100; // podnik se staví po dílech za sto korun
const RENT = 5; const RENT_EVERY = 10; // nájem stánku po deseti zákaznících, platí se s nejbližším nákupem zboží
export const rentDue = () => { const me = harbour(); return (me.sales || 0) - (me.rent || 0) >= RENT_EVERY; };
const MAX = 20; const JAR = 150; const SPLIT = { 20: [10, 10], 10: [5, 5], 5: [2, 2, 1], 2: [1, 1] };
const name = (g) => NAME[g] || GOODS[g][0];
export const baked = (g) => RECIPES.some((r) => r[0] === g);
// Doplní, co starší postup nemá: do začátku je v peci od každé suroviny jedna
export function stores() {
  const me = harbour(); if (!me.baked || Array.isArray(me.baked)) me.baked = Object.fromEntries((me.baked || []).map((g) => [g, PIECES]));
  me.pantry ||= Object.fromEntries(Object.keys(COST).map((g) => [g, 1])); me.jars ||= [[], [], []]; me.purse ||= []; me.owned ||= {}; me.built ||= {}; me.works ||= 0; me.gifts ||= 0; me.rent ??= me.sales || 0;
  if (!me.stock) { const old = [...new Set(Object.values(me.shelf))]; me.shelf = Object.fromEntries(old.map((g, i) => [i, g])); me.stock = {}; for (const g of old.length ? old : START) if (!me.baked[g]) me.stock[g] = 2; }
  return me;
}
// Zásoby: kolik kusů které věci Bibi má. Nakoupené a upečené se počítá dohromady, prodává se napřed upečené.
const START = ['🍎', '🥕', '🍪', '🎈', '🌻'];
export const count = (g) => { const me = harbour(); return (me.stock?.[g] || 0) + (me.baked?.[g] || 0); };
export const owns = () => { const me = stores(); return [...new Set([...Object.keys(me.baked), ...Object.keys(me.stock)])].filter(count); };
export function sell(list) { const me = stores(); for (const g of list) { const from = me.baked[g] ? me.baked : me.stock; from[g] = Math.max(0, (from[g] || 0) - 1); if (!count(g)) for (const k in me.shelf) if (me.shelf[k] === g) delete me.shelf[k]; } save(); }
const cash = (me) => [me.pig, me.out || [], me.purse, ...me.jars].reduce((a, l) => a + total(l), saved(me));
// Bez zboží i bez mincí: tři věci do začátku
export function rescue(trading) { const me = stores(); if (owns().length > 1 || (trading && cash(me) > 3)) return false; for (const g of STOCK.filter((q) => !count(q) && !baked(q)).sort(() => Math.random() - 0.5).slice(0, 3)) me.stock[g] = 1; save(); return true; }
export const costOf = (g) => COST[g] && !PRICE[g] ? COST[g] : Math.max(1, Math.ceil((PRICE[g] || 3) / 2)); // nákup vyjde asi na polovinu obvyklé ceny
// Plná sklenice: mince se srovnají do co nejméně kusů, hodnota zůstává
const pack = (n) => { const small = fewest(n); return small.length > 11 ? [...Array(Math.floor(n / 20)).fill(20), ...fewest(n % 20)] : small; };
const pay = (i, n) => { const me = stores(); me.jars[i] = pack(total(me.jars[i]) - n); save(); clink(3); };

// ---- Tři sklenice: rozcestník. Každá sklenice vede tam, kde se její mince použijí ----
const ADVICE = ['Nejdřív si řekni, na co chceš šetřit. Kolik to stojí a kolik už máš?', 'Ze sklenice Utratit se platí zboží, suroviny i nájem stánku. Nech si na to pár korun.', 'Za mince ze sklenice Darovat se přístav zvelebí. Pak sem lidé chodí raději a koupí si víc.', 'Někdo dá do každé sklenice stejně, jiný šetří nejvíc. Obojí je v pořádku, rozhoduješ ty.'];
export function jarsPanel(screen, go) {
  const P = panel(screen, 'Tři sklenice'); if (!P) return; const me = stores(); let tip = 0; P.el.closed = go.back;
  const leave = (next) => () => { sfx.tap(); P.el.remove(); next(); };
  const market = btn('Nakoupit', leave(() => marketPanel(screen, go))); const shops = btn('Podniky', leave(() => shopsPanel(screen, go)));
  const wish = () => WORKS[me.works] || { price: GIFT }; // co se teď dá darovat
  const gift = btn('', () => {
    const w = wish(); const have = total(me.jars[2]); if (have < w.price) { sfx.pop(); return P.write(`${w.name || 'Dárek'} stojí ${kc(w.price)}. Ve sklenici Darovat ${have ? `je ${kc(have)}` : 'zatím nic není'}.`); }
    pay(2, w.price); const g = w.name ? h('img', { src: harbourPic(w.id), alt: '' }) : GIFTS[me.gifts % GIFTS.length]; entry(-w.price, [w.name ? '🎁' : g], w.name || 'Dárek'); if (w.name) me.works++; else me.gifts++; save(); sfx.ok(); draw(); go.gift?.(); P.el.append(h('div.hb-gift.emoji', { onanimationend: (e) => e.currentTarget.remove() }, g)); P.tell(w.thanks || 'Děkujeme! Dárek najdeš na molu, udělá radost všem.');
  });
  const els = [0, 1, 2].map(jar); const sums = els.map((e) => { const b = h('b.hb-sum'); e.append(b); return b; }); const cols = els.map((e, i) => h('div.hb-jarcol', e, [market, shops, gift][i]));
  const purse = h('div.hb-purse.hb-share', { 'data-spot': 'purse' }); const make = (v, at) => { const c = carry.add(coin(v)); if (at != null) c.dataset.at = at; return c; };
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
  function draw() { purse.replaceChildren(...me.purse.map((v) => make(v))); purse.classList.toggle('empty', !me.purse.length); els.forEach((e, i) => { e.querySelector('.hb-in').replaceChildren(...me.jars[i].map((v) => make(v, i))); sums[i].textContent = kc(total(me.jars[i])); }); split.hidden = !me.purse.some((v) => v > 1); pig.hidden = !!me.purse.length || !total(me.pig); gift.textContent = `${wish().name || 'Dárek'} za ${kc(wish().price)}`; gift.classList.toggle('ready', total(me.jars[2]) >= wish().price); shops.classList.toggle('ready', total(me.jars[1]) >= PART && SHOPS.some((q) => !me.owned[q.id])); }
  P.el.append(h('div.hb-jars', ...cols), P.line, purse, h('div.hb-btns', advise, split, go.bank ? btn('Banka', leave(() => bankPanel(screen, go))) : null, pig)); draw();
  P.tell(me.purse.length ? 'Rozděl mince do sklenic. Když si nejsi jistá, ťukni na Poradit.' : total(me.pig) ? 'V prasátku čekají mince. Vysyp ho a pak je tu rozdělíš.' : me.jars.flat().length ? 'Pod každou sklenicí je tlačítko, na co její mince použít.' : 'Sklenice čekají na mince. Něco prodej a pak se vrať.');
}

// ---- Nákup: zboží k prodeji a suroviny do pece. Platí se ze sklenice Utratit, dokud nejsou sklenice, tak z prasátka ----
// only = nabídka jednoho podniku, raw = suroviny
export function marketPanel(screen, go, { raw = false, only = null } = {}) {
  const P = panel(screen, raw ? 'Nákup surovin' : 'Nákup zboží'); if (!P) return; const me = stores(); const money = () => (go.jars ? me.jars[0] : me.pig); const have = Math.min(MAX, total(money())); const from = go.jars ? 'Ve sklenici Utratit' : 'V prasátku'; let cart = []; let page = 0; P.el.closed = go.back;
  const price = raw ? (g) => COST[g] : costOf; const list = raw ? Object.keys(COST) : only || go.goods(); const PAGE = 10; const rent = !raw && go.jars && rentDue() && have >= RENT + 2 ? RENT : 0; const goodsCost = () => cart.reduce((a, g) => a + price(g), 0); const cost = () => goodsCost() + rent; const swap = (next) => () => { sfx.tap(); P.el.remove(); next(); };
  const line = track(have); const sum = h('b.hb-cash'); const basket = h('div.hb-mix.hb-cart');
  const ok = btn('Zaplatit', () => {
    const c = cost(); if (go.jars) pay(0, c); else { me.pig = fewest(total(me.pig) - c); clink(3); } const to = raw ? me.pantry : me.stock; for (const g of cart) to[g] = (to[g] || 0) + 1; if (rent) { me.rent = me.sales || 0; entry(-rent, ['🏠'], 'Nájem'); } if (cart.length) entry(-goodsCost(), [...cart], raw ? 'Suroviny' : 'Zboží'); save(); sfx.ok(); P.el.remove(); if (raw) ovenPanel(screen, go, 'Nakoupeno! Teď můžeš péct.'); else go.back(true);
  }, '.green');
  const shelf = h('div.hb-items.small'); const tile = (g) => h('button.hb-item.emoji', { 'data-g': g, 'aria-label': `${name(g)}, ${price(g)} Kč`, onclick: () => { if (cost() + price(g) > have) { sfx.pop(); return P.tell(have ? 'Na to už mince nestačí. Něco vrať, nebo napřed víc prodej.' : `${from} nic není. Napřed potřebuješ mince.`); } if (cart.length >= 9) return void sfx.pop(); sfx.pop(); cart.push(g); draw(); } }, g, h('b.hb-tagged', kc(price(g))));
  const lay = () => shelf.replaceChildren(...list.slice(page * PAGE, page * PAGE + PAGE).map(tile));
  function draw() { const c = cost(); line.set(have - c, 0); basket.replaceChildren(...(cart.length ? cart.map((g, i) => h('button.hb-item.emoji', { 'aria-label': `Vrátit: ${name(g)}`, onclick: () => { sfx.pop(); cart.splice(i, 1); draw(); } }, g)) : [h('span', 'Nákupní košík')])); sum.textContent = rent ? `Nájem ${kc(rent)} a zboží ${kc(goodsCost())}, zbude ti ${kc(have - c)}` : `Nákup ${kc(c)}, zbude ti ${kc(have - c)}`; ok.disabled = !c; }
  P.el.append(...[raw ? recipes() : null, basket, line, sum, P.line, shelf, h('div.hb-btns', go.jars ? btn('Do sklenic', swap(() => jarsPanel(screen, go))) : null, list.length > PAGE ? btn('Další zboží', () => { sfx.tap(); page = (page + 1) % Math.ceil(list.length / PAGE); lay(); }) : null, go.oven && go.jars ? raw ? btn('Zboží k prodeji', swap(() => marketPanel(screen, go))) : btn('Suroviny do pece', swap(() => marketPanel(screen, go, { raw: true }))) : null, ok)].filter(Boolean)); lay(); draw();
  P.tell(!have ? `${from} nic není. Napřed potřebuješ mince.` : rent ? 'Je čas zaplatit nájem stánku. Pět korun se připočítá k nákupu.' : raw ? 'Co budeš péct? Podívej se na recepty a nakup, co chybí.' : 'Co by si zákazníci chtěli koupit? Vyber a zaplať.');
}
const recipes = () => h('div.hb-recipes', ...RECIPES.map(([g, l]) => h('div.hb-recipe', ...l.flatMap((q, i) => [i ? h('span', '+') : null, h('span.emoji', q)]).filter(Boolean), h('span', '➜'), h('span.emoji', g))));

// ---- Pec: ze surovin tři kusy, které se dají prodat ----
export function ovenPanel(screen, go, hello) {
  const P = panel(screen, 'Pec'); if (!P) return; const me = stores(); let mix = []; const bowl = h('div.hb-mix'); const oven = h('img.hb-oven', { src: harbourPic('odkud'), alt: '', draggable: 'false' }); const left = (g) => (me.pantry[g] || 0) - (mix.includes(g) ? 1 : 0);
  const tiles = Object.keys(COST).map((g) => h('button.hb-item.emoji', { 'data-g': g, 'aria-label': name(g), onclick: () => { if (P.locked || mix.includes(g) || mix.length > 2) return; sfx.pop(); if (!left(g)) return P.tell('Tahle surovina došla. Kup ji v nákupu.'); mix.push(g); draw(); } }, g, h('b.hb-tagged')));
  const draw = () => { bowl.replaceChildren(...mix.map((g, i) => h('button.hb-item.emoji', { onclick: () => { if (P.locked) return; sfx.pop(); mix.splice(i, 1); draw(); } }, g))); tiles.forEach((t) => { const n = left(t.dataset.g); t.lastChild.textContent = `${n}×`; t.classList.toggle('taken', !n); }); }; const same = (r) => r[1].length === mix.length && r[1].every((g) => mix.includes(g));
  const bake = async () => {
    if (P.locked) return; const r = RECIPES.find(same); if (!r) { sfx.pop(); return P.write(mix.length ? 'Podle žádného receptu to není. Porovnej misku s recepty.' : 'Miska je prázdná.'); }
    P.locked = true; sfx.tap(); for (const g of mix) me.pantry[g]--; me.baked[r[0]] = (me.baked[r[0]] || 0) + PIECES; save(); mix = []; draw(); oven.classList.add('hot'); await wait(1700); if (!P.el.isConnected) return; oven.classList.remove('hot'); sfx.ok(); P.locked = false; bowl.replaceChildren(...Array.from({ length: PIECES }, () => h('div.hb-item.emoji.won', r[0]))); P.tell('Z pece jsou tři kusy. Najdeš je v bedně u obchůdku a můžeš je prodat.');
  };
  P.el.closed = go.back; P.el.append(recipes(), h('div.hb-ovenbox', bowl, oven), P.line, h('div.hb-items.small', ...tiles), h('div.hb-btns', go.jars ? btn('Nakoupit', () => { if (P.locked) return; sfx.tap(); P.el.remove(); marketPanel(screen, go, { raw: true }); }) : null, btn('Upéct', bake, '.green'))); draw(); P.tell(hello || 'Vyber recept a upeč ho. Hotové jídlo pak můžeš prodávat v obchůdku.');
}

// ---- Podniky: kavárna z lekce a další, na které si Bibi našetří ----
export function shopsPanel(screen, go) {
  const P = panel(screen, 'Moje podniky'); if (!P) return; const me = stores(); P.el.closed = go.back; const row = h('div.hb-shops'); const left = (goods) => goods.filter(count);
  // Podnik prodává jen to ze své nabídky, co má Bibi v zásobě
  const open = (goods, cafe, title) => () => { sfx.tap(); P.el.remove(); if (!left(goods).length) return marketPanel(screen, go, { only: goods.filter((g) => !(go.oven && baked(g))) }); shopPanel(screen, left(goods), cafe, { ...(cafe ? {} : { ...go.level(), swap: false }), title, sold: (l) => { sell(l); return left(goods); } }); screen.querySelector('.hb-bank').closed = go.back; };
  const card = (id, title, goods, ...rest) => h('div.hb-biz', { 'data-id': id }, h('b', title), h('div.hb-site.done', { html: shopArt(id, 1) }), h('div.hb-bizgoods', ...goods.slice(0, 5).map((g) => h(`span.emoji${count(g) ? '' : '.out'}`, g))), ...rest);
  function draw() {
    const saved = total(me.jars[1]); row.replaceChildren(card('kavarna', 'Kavárna', MENU, go.cafe ? btn(left(MENU).length ? 'Otevřít' : 'Nakoupit zboží', open(MENU, true, 'Kavárna'), '.green') : h('p', 'Otevře ji lekce Můj obchůdek')), ...SHOPS.map((q) => {
      if (me.owned[q.id]) return card(q.id, q.name, q.goods, btn(left(q.goods).length ? 'Otevřít' : 'Nakoupit zboží', open(q.goods, false, q.name), left(q.goods).length ? '.green' : '')); const parts = q.price / PART; const n = me.built[q.id] || 0; const enough = saved >= PART; const line = h('div.hb-tens', { 'aria-label': `Našetřeno ${Math.min(saved, PART)} ze 100 Kč` }, ...Array.from({ length: PART / 10 }, (_, k) => h('i', { style: `--f:${Math.max(0, Math.min(10, saved - k * 10)) * 10}%` }, '10'))); const lack = h('span.hb-lack', enough ? 'Na další díl máš!' : `Na další díl chybí ${kc(PART - saved)}`);
      const site = h('div.hb-site', h('div', { html: shopArt(q.id, n / parts) }), h('b', `Celkem ${kc(q.price)}`), h('span', { 'aria-label': `Hotové díly: ${n} z ${parts}` }, ...Array.from({ length: parts }, (_, k) => h(`i${k < n ? '.on' : ''}`))));
      const buy = btn(`Postavit díl za ${kc(PART)}`, () => { if (!enough) { sfx.pop(); return P.write(`Na další díl ještě chybí ${korun(PART - saved)}. Šetří se do sklenice Ušetřit.`); } pay(1, PART); entry(-PART, [q.goods[0]], q.name); me.built[q.id] = n + 1; const ready = n + 1 >= parts; if (ready) me.owned[q.id] = 1; save(); sfx.ok(); draw(); P.tell(ready ? 'Podnik je hotový! Nakup do něj zboží a obsluž první zákazníky.' : 'Další díl stojí! Až našetříš na příští, budeme stavět dál.'); }, enough ? '.green' : ''); buy.classList.toggle('far', !enough); return h('div.hb-biz', { 'data-id': q.id }, h('b', q.name), site, line, lack, buy);
    }));
  }
  P.el.append(row, P.line, h('div.hb-btns', go.jars ? btn('Do sklenic', () => { sfx.tap(); P.el.remove(); jarsPanel(screen, go); }) : null)); draw(); P.tell('Podniky se staví po dílech. Na každý si našetříš sto korun ve sklenici Ušetřit.');
}

// ---- Co by se teď dalo udělat: Claudie jen nabídne, nic není povinné ----
export function nextStep(has) {
  const me = stores(); const t = me.jars.map(total); const shelf = Object.values(me.shelf); const goal = SHOPS.find((q) => !me.owned[q.id]); if (!has('sklenice')) return null;
  if (me.purse.length) return ['V peněžence máš mince. Rozděl je do sklenic.', 'sklenice'];
  if (goal && t[1] >= PART) return ['Máš sto korun na další díl podniku! Podívej se do Podniků.', 'podniky'];
  if (me.bank && goal && t[1] + saved(me) >= PART) return ['S mincemi z banky máš dost na další díl podniku. Vyber je u sklenic.', 'sklenice'];
  if (owns().some((g) => !shelf.includes(g)) && shelf.length < 8) return ['V bedně je zboží. Dej ho na polici a prodej.', 'stanek'];
  if (total(me.pig) + total(me.out || []) >= 15) return ['V prasátku to pěkně cinká. Vysyp ho a spočítej, kolik v něm je.', 'prasatko'];
  if (shelf.length < 3 && t[0] >= 2) return ['Zboží ubývá. Za mince ze sklenice Utratit nakoupíš nové.', 'sklenice'];
  if (has('dilna') && !Object.values(me.baked).some(Boolean) && RECIPES.some((q) => q[1].every((g) => me.pantry[g]))) return ['Suroviny máš. Co kdybys něco upekla?', 'dilna'];
  return null;
}
