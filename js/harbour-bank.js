// Námořní spořitelna a Sešit půjček na molu. Čas tu běží podle obsloužených zákazníků, ne podle skutečných dnů, aby hra nikoho nenutila vracet se.
import { h } from './ui.js';
import { save } from './state.js';
import { sfx } from './speech.js';
import { puppet } from './puppet.js';
import { clink, fewest } from './harbour.js';
import { harbourPic } from './harbour-art.js';
import { GOODS } from './data/harbour.js';
import { coin, korun, total } from './coins.js';
import { entry } from './harbour-book.js';
import { track, btn } from './harbour-kit.js';
import { tally } from './musickit.js';
import { panel, GUESTS } from './harbour-play.js';
import { stores, jarsPanel } from './harbour-loop.js';
import { row } from './modules/loanlesson.js';

const PUT = 10; const EVERY = 3; // po kolika zákaznících přibude koruna
const gone = (me) => (me.sales || 0) - me.bank.at;
export const saved = (me) => (me.bank ? PUT + Math.min(PUT, Math.floor(gone(me) / EVERY)) : 0); // kolik by banka teď vydala

export function bankPanel(screen, go) {
  const P = panel(screen, 'Námořní spořitelna'); if (!P) return; const me = stores(); P.el.closed = go.back; const inside = h('div.hb-vault'); const btns = h('div.hb-btns'); const toJars = () => { P.el.remove(); jarsPanel(screen, go); };
  function draw() {
    const n = saved(me); const jar = total(me.jars[1]); const line = track(n ? Math.min(20, n + 1) : PUT); line.set(n ? PUT : 0, n ? n - PUT : 0); const dots = tally(EVERY); if (n) dots.set(n < 20 ? gone(me) % EVERY : EVERY);
    inside.replaceChildren(h('img.hb-house', { src: harbourPic('banka'), alt: '', draggable: 'false' }), h('div.hb-vaultin', h('b.hb-cash', n ? `V bance ${n} Kč` : 'V bance zatím nic není'), line, ...(n && n < 20 ? [h('div.hb-until', h('span', 'Do další koruny'), dots)] : []), h('span', `Ve sklenici Ušetřit máš ${jar} Kč`)));
    const put = btn('Uložit 10 Kč', () => { if (jar < PUT) { sfx.pop(); return P.tell('Do banky se ukládá deset korun. Ve sklenici Ušetřit jich zatím tolik není.'); } me.jars[1] = fewest(jar - PUT); me.bank = { at: me.sales || 0 }; save(); clink(3); draw(); P.tell('Uloženo! Banka přidá korunu vždycky, když obsloužíš tři zákazníky.'); }, jar < PUT ? '.far' : '.green');
    const take = btn(`Vybrat ${n} Kč`, () => { me.purse.push(...fewest(n)); if (n > PUT) entry(n - PUT, ['🪙'], 'Úrok z banky'); me.bank = null; save(); clink(4); toJars(); }, '.green'); btns.replaceChildren(btn('Do sklenic', () => { sfx.tap(); toJars(); }), n ? take : put);
  }
  P.el.append(inside, P.line, btns); draw(); const n = saved(me);
  P.tell(!n ? 'Co si uložíš, to ti banka pohlídá a po čase přidá korunu navíc.' : n === 20 ? 'Víc už se sem nevejde. Mince si můžeš vybrat.' : n > PUT ? `Banka už přidala ${korun(n - PUT).replace('jedna koruna', 'jednu korunu')}. Můžeš vybírat, nebo ještě počkat.` : 'Mince jsou v bezpečí. Obsluž pár zákazníků a uvidíš, co přibude.');
}

// ---- Sešit půjček: komu Bibi půjčila a co se už vrátilo ----
const LEND = ['📕', '☂️', '🗺️', '⚽', '🪀', '🧢', '🥁', '🧸']; const RETURN = 2; const MANY = 4; // vrací se po dvou zákaznících, půjčené jsou nejvýš čtyři věci
export function loansPanel(screen, go) {
  const P = panel(screen, 'Sešit půjček'); if (!P) return; const me = stores(); me.loans ||= []; P.el.closed = go.back; const book = h('div.hb-book.lines'); const ask = h('div.hb-asking'); const sales = () => me.sales || 0; const nameOf = (id) => GUESTS.find((q) => q[0] === id)[1]; const isBack = (l) => sales() - l.at >= RETURN; const pick = (l) => l[Math.floor(Math.random() * l.length)];
  const list = () => book.replaceChildren(...(me.loans.length ? me.loans.map((l) => { const back = isBack(l); const el = row(nameOf(l.who), GOODS[l.g][0], () => { if (!back) { sfx.pop(); return P.tell('Tahle věc je ještě půjčená. Vrátí se, až obsloužíš pár zákazníků.'); } me.loans = me.loans.filter((q) => q !== l); save(); clink(3); el.classList.add('on'); setTimeout(() => { list(); request(); }, 700); P.write('Vráceno a odškrtnuto.'); }); el.classList.toggle('back', back); el.append(h('em', back ? 'Je zpátky, odškrtni' : 'Půjčeno')); return el; }) : [h('p', 'Teď není půjčeného nic.')]));
  function request() {
    const who = pick(GUESTS.filter((q) => !me.loans.some((l) => l.who === q[0]))); const g = pick(LEND.filter((q) => !me.loans.some((l) => l.g === q))); if (me.loans.length >= MANY) return ask.replaceChildren(); let used = false;
    ask.replaceChildren(h('div.hb-face', puppet(...who).el, h('b', who[1])), h('div.hb-wish', h('span.emoji', g), h('b', `Půjčíš mi ${GOODS[g][1]}?`)), h('div.hb-btns', btn('Půjčit', () => { if (used) return; used = true; me.loans.push({ who: who[0], g, at: sales() }); save(); clink(2); list(); ask.replaceChildren(); P.tell('Zapsáno. Až obsloužíš pár zákazníků, podívej se, co je zpátky.'); }, '.green'), btn('Teď ne', () => { if (used) return; used = true; sfx.tap(); ask.replaceChildren(); P.tell('Dobře. Je to tvoje věc, a tak rozhoduješ ty.'); })));
  }
  P.el.append(book, ask, P.line); list(); request(); P.tell(me.loans.some(isBack) ? 'Něco se vrátilo! Odškrtni to v sešitě.' : me.loans.length >= MANY ? 'Půjčené jsou už čtyři věci. Počkej, až se něco vrátí.' : 'Co půjčíš, to se samo zapíše do sešitu.');
}
