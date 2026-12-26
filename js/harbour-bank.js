// Námořní spořitelna a Sešit půjček na molu. Čas tu běží podle obsloužených zákazníků, ne podle skutečných dnů, aby hra nikoho nenutila vracet se.
import { h } from './ui.js';
import { save } from './state.js';
import { sfx } from './speech.js';
import { puppet } from './puppet.js';
import { clink, fewest } from './harbour.js';
import { harbourPic } from './harbour-art.js';
import { GOODS } from './data/harbour.js';
import { total } from './coins.js';
import { entry } from './harbour-book.js';
import { track, btn } from './harbour-kit.js';
import { tally } from './musickit.js';
import { panel, GUESTS } from './harbour-play.js';
import { stores, jarsPanel } from './harbour-loop.js';
import { row } from './modules/loanlesson.js';

const TEN = 10; const MOST = 50; const EVERY = 5; // ukládá se po deseti, nejvýš padesát; po pěti zákaznících přibude za každou desítku koruna
// bank = { put: uloženo, got: už připsaný úrok, at: od kterého zákazníka se počítá dál }
const fix = (b) => { b.put ??= TEN; b.got ??= 0; return b; };
const turns = (me) => Math.floor(((me.sales || 0) - me.bank.at) / EVERY);
const gain = (me) => { const b = fix(me.bank); return Math.min(b.put, b.got + turns(me) * (b.put / TEN)); }; // úrok nejvýš tolik, kolik je uloženo
export const saved = (me) => (me.bank ? fix(me.bank).put + gain(me) : 0); // kolik by banka teď vydala

export function bankPanel(screen, go) {
  const P = panel(screen, 'Námořní spořitelna'); if (!P) return; const me = stores(); P.el.closed = go.back; const inside = h('div.hb-vault'); const btns = h('div.hb-btns'); const toJars = () => { P.el.remove(); jarsPanel(screen, go); };
  function draw() {
    const n = saved(me); const jar = total(me.jars[1]); const put = me.bank?.put || 0; const plus = n - put; const full = n && plus >= put; const dots = tally(EVERY); if (n) dots.set(full ? EVERY : ((me.sales || 0) - me.bank.at) % EVERY); const more = track(plus); more.set(0, plus);
    const tens = h('div.hb-tens', { 'aria-label': `Uloženo ${put} Kč` }, ...Array.from({ length: MOST / TEN }, (_, i) => h('i', { style: `--f:${i < put / TEN ? 100 : 0}%` }, '10')));
    inside.replaceChildren(h('img.hb-house', { src: harbourPic('banka'), alt: '', draggable: 'false' }), h('div.hb-vaultin', ...[h('b.hb-cash', n ? `V bance ${n} Kč` : 'V bance zatím nic není'), tens, plus ? h('div.hb-until', h('span', `Úrok ${plus} Kč`), more) : null, n && !full ? h('div.hb-until', h('span', put === TEN ? 'Do další koruny' : `Do dalších ${put / TEN} Kč`), dots) : null, h('span', `Ve sklenici Ušetřit máš ${jar} Kč`)].filter(Boolean)));
    const add = btn('Uložit 10 Kč', () => {
      if (jar < TEN) { sfx.pop(); return P.tell('Do banky se ukládá po deseti korunách. Ve sklenici Ušetřit jich zatím tolik není.'); }
      if (me.bank) { me.bank.got = gain(me); me.bank.at += turns(me) * EVERY; me.bank.put += TEN; } else me.bank = { put: TEN, got: 0, at: me.sales || 0 }; me.jars[1] = fewest(jar - TEN); save(); clink(3); draw(); P.tell('Uloženo! Za každých deset korun přidá banka korunu, vždycky po pěti zákaznících.');
    }, jar < TEN ? '.far' : '.green'); add.hidden = put >= MOST;
    const take = btn(`Vybrat ${n} Kč`, () => { me.purse.push(...fewest(n)); if (plus) entry(plus, ['🪙'], 'Úrok z banky'); me.bank = null; save(); clink(4); toJars(); }); btns.replaceChildren(...[btn('Do sklenic', () => { sfx.tap(); toJars(); }), n ? take : null, add].filter(Boolean));
  }
  P.el.append(inside, P.line, btns); draw(); const plus = me.bank ? gain(me) : 0;
  P.tell(!me.bank ? 'Co si uložíš, to ti banka pohlídá a po čase přidá něco navíc.' : plus >= me.bank.put ? 'Banka už víc nepřidá. Mince si můžeš vybrat a uložit znovu.' : plus ? 'Banka už něco přidala. Můžeš vybírat, nebo ještě počkat.' : 'Mince jsou v bezpečí. Obsluž pár zákazníků a uvidíš, co přibude.');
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
