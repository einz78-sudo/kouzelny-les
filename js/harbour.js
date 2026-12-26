// Přístav s tržištěm: molo, Claudiina loď (Lodní škola) a stánek, kde si Bibi hraje bez bodů a bez limitu.
// Mince jsou jen v přístavu: nedostávají se za úkoly a jinde na ostrově se za ně nic nekupuje. U stánku přibývá podle lekcí (opens v js/data/harbour.js).
import { h, show, wait } from './ui.js';
import { S, save, personalize } from './state.js';
import { speak, sfx, stop, note } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { academyScreen } from './academy.js';
import { carrier } from './musickit.js';
import { STEPS, GOODS, STOCK, MORE } from './data/harbour.js';
import { priceTag, pricePanel, shopPanel, pigPanel, bowlPanel, GUESTS, shut } from './harbour-play.js';
import { jarsPanel, makerPanel, PEC, shopsPanel, marketPanel, nextStep, stores, baked, count, owns, sell, rescue, GIFTS, giftPic, morning } from './harbour-loop.js';
import { loansPanel } from './harbour-bank.js';
import { bookPanel } from './harbour-book.js';
import { shopName } from './names.js';
import { harbourPic, stallArt } from './harbour-art.js';
import { workDone } from './plan.js';
import { VALUES, BIG, total } from './coins.js';

const POSE = { postoj: 'claudie', maluje: 'claudie-sedi', napad: 'claudie-skace', premysli: 'claudie-premysli', odpociva: 'claudie-spi' };
export function harbour() { const s = S(); return (s.harbour ||= { seen: {}, prog: {}, done: {}, facts: {}, shown: {}, shelf: {}, pig: [], bowl: [] }); }
// Kartičku Přístav v Mém plánu splní jedna dokončená část lekce, volné hraní ne.
function planned(id, screen) { if (!workDone('harbour', 'harbour')) return; const note = h('div.newfriend.pop.hb-planned', h('span', 'Kartička Přístav je hotová')); screen.append(note); setTimeout(() => note.remove(), 4500); }
export const HARBOUR = {
  passed: planned,
  steps: STEPS, me: harbour, finished: (id) => { const m = harbour(); m.done[id] = 1; m.prog[id] = 1; save(); }, name: 'Claudie', who: 'claudie', pose: (p) => POSE[p] || p, icon: harbourPic, open: () => nav.harbourSchool(), lesson: (id) => nav.harbourLesson(id),
  title: '🎓 Lodní škola', back: ['Zpět na molo', () => nav.harbour()], pause: true, cls: '.hb-hall',
  hello: 'Vítej v Lodní škole! Tady zjistíme, k čemu jsou peníze. Začneme úplně bez nich.', soon: 'Tuhle lekci teprve chystám.',
};
export const harbourSchool = () => academyScreen(HARBOUR);
export const lesson = (o) => ({ school: HARBOUR, exits: [[() => nav.harbour(), 'img/pristav/prasatko.webp', 'Do přístavu']], ...o });
export const clink = (n = 0) => { note(1568 + n * 60, 0, 0.12, 'triangle', 0.12); note(2349 + n * 60, 0.05, 0.22, 'sine', 0.08); };

const TALK = [
  ['maluje', 'Na lodi mám školu. Zjistíš tam, k čemu jsou peníze.'],
  ['premysli', 'Přemýšlím, co by se hodilo vedle sebe na polici. Co myslíš ty?'],
];
const SHOP = 'Tohle je tvůj obchůdek. Narovnej zboží na police a zákazníci přijdou sami.';
export const fewest = (sum) => { const out = []; for (const v of [...VALUES].reverse()) while (sum >= v) { out.push(v); sum -= v; } return out; };

export function harbourScreen() {
  stop(); const me = harbour(); const has = (what) => STEPS.some((t) => t.opens === what && me.done[t.id]); stores(); const byOpen = (what) => STEPS.find((t) => t.opens === what);
  const doll = puppet('claudie', 'Claudie'); const text = h('span'); let last = ''; let turn = 0;
  async function say(pose, t) { last = t; text.textContent = personalize(t); doll.pose(POSE[pose]); doll.react(); doll.talk(true); await speak(t, 'claudie'); if (last === t) doll.talk(false); }
  const write = (pose, t) => { stop(); last = t; text.textContent = t; doll.pose(POSE[pose]); doll.talk(false); };
  const leave = (go) => () => { stop(); sfx.tap(); go(); };
  const lockedBy = (what) => { sfx.pop(); say('premysli', `Tohle ti otevře lekce ${byOpen(what).name}.`); };

  // ---- Stánek: z beden na pultu se zboží přetahuje na police a zpátky ----
  const stall = h('div.hb-stall'); const open = has('stanek'); const trading = has('prasatko'); // trading = zná mince, může nakupovat
  // Co se dá nakoupit. V bedně je jen to, co Bibi nakoupila, vyměnila nebo upekla.
  const goods = () => [...new Set([...STOCK, ...(has('zbozi') ? MORE : [])])].filter((g) => !baked(g));
  let refill = () => {}; let level = () => ({}); let serve = null; let ready = () => false;
  // Zákazníci chodí sami: jakmile je co prodávat, jeden čeká vedle stánku a ťuknutím na něj začne obsluha. Čeká, jak dlouho je potřeba.
  let guest = null; let timer = 0; let lastWho = '';
  const closed = h('div.hb-closed', { hidden: true }, 'Dnes zavřeno. Zítra přijdou noví zákazníci.'); // cedulka po posledním zákazníkovi dne
  function callGuest() {
    clearTimeout(timer); if (guest && !ready()) { guest.remove(); guest = null; } if (guest || !serve) return; const over = !level().swap && shut(); closed.hidden = !over; if (over) return;
    timer = setTimeout(() => {
      if (!screen?.isConnected || guest || !ready()) return; if (screen.querySelector('.hb-bank, .held, .mu-ghost')) return callGuest();
      const who = GUESTS.filter((q) => q[1] !== lastWho)[Math.floor(Math.random() * (GUESTS.length - (lastWho ? 1 : 0)))]; lastWho = who[1]; const d = puppet(...who);
      guest = h('button.hb-visitor', { 'aria-label': `Obsloužit: ${who[1]}`, onclick: () => serve(who) }, h('span.hb-ask', 'Dobrý den!'), d.el); stall.append(guest);
    }, 800);
  }
  if (open) {
    const L = { screen: stall, room: stall, locked: false }; const spots = Array.from({ length: 8 }, (_, i) => h('div.hb-spot', { 'data-spot': i })); let page = 0;
    const thing = (g) => { const t = carry.add(h('button.hb-thing.emoji', { 'data-g': g, 'aria-label': `${GOODS[g][0]}, ${count(g)} ks` }, g)); if (count(g) > 1) t.dataset.left = `${count(g)}×`; return t; };
    for (const k in me.shelf) if (!count(me.shelf[k])) delete me.shelf[k];
    const carry = carrier(L, { tap: () => sfx.pop(), drop(el, s) {
      const { g, at } = el.dataset; const to = s.dataset.spot; if (at === to || (to === 'crate' && at == null)) return;
      if (to === 'crate') delete me.shelf[at]; else { const there = me.shelf[to]; if (at != null) { if (there) me.shelf[at] = there; else delete me.shelf[at]; } me.shelf[to] = g; } sfx.pop(); save(); lay(); fill();
    } });
    const hint = h('div.hb-fill', h('span')); const sorts = () => [...new Set(Object.values(me.shelf))]; const spare = () => owns().filter((g) => !sorts().includes(g));
    const lay = () => { hint.hidden = sorts().length > 0; hint.firstChild.textContent = spare().length ? 'Sem narovnej zboží z bedny' : 'Zboží došlo, nakup nové'; spots.forEach((s, i) => { s.replaceChildren(); if (me.shelf[i]) { const t = thing(me.shelf[i]); t.dataset.at = i; s.append(t); if (has('cenovky')) s.append(priceTag(me.shelf[i], () => { sfx.tap(); pricePanel(screen, me.shelf[i], lay); })); } }); callGuest(); };
    const crate = h('div.hb-crate', { 'data-spot': 'crate' }); const turn2 = h('button.hb-turn', { 'aria-label': 'Další věci v bedně', onclick: () => { sfx.tap(); carry.clear(); page++; fill(); } }, '➜'); const fill = () => { const l = spare(); if (page * 8 >= l.length) page = 0; turn2.hidden = l.length <= 8; crate.replaceChildren(...(l.length ? l.slice(page * 8, page * 8 + 8).map(thing) : [h('span', 'Bedna je prázdná')])); };
    const buy = trading ? h('button.hb-more', { onclick: () => { carry.clear(); marketPanel(screen, go2); } }, 'Nakoupit zboží') : null;
    const again = () => { page = 0; const helped = rescue(trading); fill(); lay(); if (helped) say('napad', 'Nemáš co prodávat, a tak ti dávám pár věcí ze své lodi.'); return helped; };
    stall.append(...[h('div.hb-deco', { html: stallArt() }), h('div.hb-shelves', ...spots, hint), crate, turn2, buy].filter(Boolean)); rescue(trading); lay(); fill();
    refill = (bought) => { if (!screen.isConnected) return; if (!again() && bought) say('napad', 'Nakoupeno! Zboží je v bedně. Dej ho na police.'); };
    const sold = (list) => { sell(list); page = 0; fill(); lay(); return sorts(); };
    // Zákazníci chodí od začátku. Co umí, roste s lekcemi: výměna, přesné placení, vracení, delší lístky.
    level = () => ({ swap: !has('prasatko'), exact: !has('pokladna'), one: !has('objednavky'), three: has('kavarna') });
    serve = (first) => { const shelf = sorts(); if (shelf.length < 2) { sfx.pop(); return void say('premysli', 'Narovnej na police aspoň dvě různé věci, ať mají zákazníci z čeho vybírat.'); } me.served = 1; save(); guest?.remove(); guest = null; shopPanel(screen, shelf, { ...level(), first, sold: level().swap ? null : sold, swapped(g, got) { const at = Object.keys(me.shelf).find((k) => me.shelf[k] === g); me.stock[got] = (me.stock[got] || 0) + 1; sell([g]); const free = at != null && !me.shelf[at] ? at : spots.findIndex((_, i) => !me.shelf[i]); if (+free >= 0) me.shelf[free] = got; save(); lay(); fill(); return sorts(); } }); const el = screen.querySelector('.hb-bank'); if (el) el.closed = refill; callGuest(); };
    ready = () => sorts().length > 1; callGuest();
  } else { stall.append(h('button.hb-shut', { 'aria-label': 'Stánek je zavřený', onclick: () => lockedBy('stanek') }, h('i.mu-lock', '🔒'), h('span', 'Otevře ho lekce Výměna'))); }

  if (!open) stall.prepend(h('div.hb-deco', { html: stallArt() })); stall.append(closed, h(`div.hb-sign${shopName(S().name).length > 15 ? '.long' : ''}`, shopName(S().name)));

  // ---- Pokladnička a miska ----
  const label = (name) => h('b', name);
  const tool = (what, name, pic, go) => h(`button.hb-tool.${what}${has(what) ? '' : '.later'}`, { 'aria-label': name, onclick: () => (has(what) ? go(screen, has('dvacka') ? BIG : VALUES, has('sklenice') ? () => jarsPanel(screen, go2) : null) : lockedBy(what)) }, h('img', { src: `img/pristav/${pic}.webp`, alt: '', draggable: 'false' }), label(name), has(what) ? null : h('i.mu-lock', '🔒'));
  const pig = tool('prasatko', 'Prasátko', 'prasatko', pigPanel); const bowl = tool('miska', 'Rozměnit', 'miska', bowlPanel);
  // Další pomůcky se na molu objeví, až když je otevře lekce
  const more = (what, name, pic, go, on = has(what)) => (on ? h(`button.hb-tool.${what}`, { 'aria-label': name, onclick: go }, h('img', { src: harbourPic(pic), alt: '', draggable: 'false' }), label(name)) : null);
  // Dary stojí na molu, loďka kotví na moři. Místo: střed vodorovně, spodní okraj a šířka v procentech, zvlášť na šířku a na výšku displeje
  const PLACE = { jablon: [9, 67, 11, 93, 67, 12], lavicka: [18.5, 66, 12.5, 12, 77.5, 18], lucerna: [27.5, 65, 9.5, 7.5, 60.5, 11], vozik: [24, 78, 14, 36, 78, 19], lodka: [35.5, 52.5, 12, 62, 34.5, 15] };
  const gifts = h('div.hb-gifts'); const showGifts = () => gifts.replaceChildren(...['lodka', 'jablon', 'lucerna', 'lavicka', 'vozik'].filter((id) => me.given[id]).map((id) => { const e = h('img', { src: giftPic(id), alt: GIFTS.find((g) => g.id === id).name, 'data-id': id, draggable: 'false' }); PLACE[id].forEach((v, k) => e.style.setProperty(`--${'xywuvz'[k]}`, v)); return e; })); showGifts();
  const dawn = (l) => `Je nový den! ${l.length > 1 ? 'Dary ti přinesly nové věci.' : l[0]}`;
  // Kam se dá z jednotlivých oken pokračovat
  const go2 = { back: (bought) => { refill(bought); showWaiting(); const came = has('sklenice') ? morning() : []; if (came.length) { refill(); say('napad', dawn(came)); } }, goods, oven: has('dilna'), jars: has('sklenice'), cafe: has('kavarna'), bank: has('banka'), level: () => level(), gift: () => { showGifts(); refill(); }, pig: () => pigPanel(screen, [], () => jarsPanel(screen, go2)) };
  const jars = more('sklenice', 'Sklenice', 'sklenice', () => jarsPanel(screen, go2)); const waiting = h('i.hb-waiting'); jars?.append(waiting); const showWaiting = () => { waiting.hidden = !me.purse.length; waiting.textContent = `${total(me.purse)} Kč`; }; showWaiting(); const oven = more('dilna', 'Pec', 'odkud', () => makerPanel(screen, go2, PEC)); const shops = more('podniky', 'Výrobny', 'obchudek', () => shopsPanel(screen, go2), has('sklenice')); const loans = more('sesit', 'Sešit', 'pujcka', () => loansPanel(screen, go2)); const book = trading ? h('button.hb-tool.kniha', { 'aria-label': 'Účetní kniha', onclick: () => bookPanel(screen, go2) }, h('img', { src: harbourPic('kniha'), alt: '', draggable: 'false' }), label('Kniha')) : null; const extra = [jars, oven, shops, book, loans].filter(Boolean);
  const ship = h('button.hb-ship', { 'aria-label': 'Lodní škola', onclick: leave(() => nav.harbourSchool()) }, h('img', { src: 'img/pristav/lod.webp', alt: '', draggable: 'false' }), h('b', 'Lodní škola'));
  const girl = h('button.mu-boy.hb-girl', { 'aria-label': 'Claudie', onclick: () => { sfx.tap(); if (!offer()) say(...TALK[turn++ % TALK.length]); } }, doll.el);
  const screen = h('div.screen.hb', h('div.topbar', h('button.icon-btn', { 'aria-label': 'Kouzelný ostrov', onclick: leave(() => nav.world()) }, '🏝️'), h('div.chip', 'Přístav'), h('div.spacer')),
    gifts, ship, h('div.hb-stage', stall), h('div.hb-floor', girl, h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) say('postoj', last); } }, '🔊'), text), h(`div.hb-tools${extra.length ? '.many' : ''}`, pig, bowl, ...extra)));
  show(screen); callGuest();
  // Claudie nabídne další krok koloběhu a věc, které se týká, se rozzáří
  const spot = { sklenice: () => jars, podniky: () => shops, prasatko: () => pig, stanek: () => stall, dilna: () => oven };
  function offer() { const next = nextStep(has); screen.querySelectorAll('.now').forEach((e) => e.classList.remove('now')); if (!next) return false; spot[next[1]]()?.classList.add('now'); say('napad', next[0]); return true; }
  // Co přibylo po dokončené lekci, Claudie jednou představí.
  const NEW = { kniha: ['V účetní knize uvidíš, kolik mincí přišlo a kolik odešlo.', book], stanek: [SHOP, stall], prasatko: ['Do prasátka si střádáš mince. Když ho vysypeš, spočítáš, kolik jich máš.', pig], miska: ['V téhle misce rozměníš velkou minci na menší.', bowl],
    dvacka: ['Do prasátka teď můžeš dát i dvacetikorunu.', pig], cenovky: ['Pod věcmi na polici jsou teď cenovky. Ťukni na ně a napiš vlastní.', stall], pokladna: ['Zákazníci teď někdy zaplatí víc. Vrátíš jim, co je navíc.', stall], zbozi: ['V nákupu je nové zboží. Ťukni na Nakoupit zboží.', stall], objednavky: ['Zákazníci teď nosí delší lístky a chtějí víc věcí.', stall], sklenice: ['Do sklenic si rozdělíš mince: na utrácení, na šetření a na dary.', jars], dilna: ['V peci můžeš péct podle receptů.', oven], kavarna: ['Tvoje cukrárna je otevřená! Najdeš ji ve Výrobnách.', shops], sesit: ['V sešitě půjček máš napsané, komu jsi co půjčila.', loans], banka: ['U sklenic je teď Námořní spořitelna. Můžeš do ní uložit deset korun.', jars] };
  async function present(list) { for (const w of list) { const [t, el] = NEW[w]; me.shown[w] = 1; save(); el.classList.add('new'); await say('napad', t); await wait(300); el.classList.remove('new'); if (!screen.isConnected) return; } }
  const fresh = Object.keys(NEW).filter((w) => (w === 'kniha' ? book && me.book?.length : has(w)) && !me.shown[w]);
  const news = has('sklenice') ? morning() : []; if (news.length) refill();
  if (!me.met) { me.met = 1; save(); say('postoj', 'Ahoj {jmeno}! Já jsem Claudie. Připlula jsem s lodí plnou zboží. Pojď ke mně do Lodní školy!'); } else if (fresh.length) present(fresh); else if (news.length) say('napad', dawn(news)); else if (open && !me.served) say('postoj', Object.keys(me.shelf).length ? 'Zboží máš na policích. Zákazníci už jsou na cestě!' : SHOP); else if (!offer()) say(...TALK[Math.floor(Math.random() * TALK.length)]);
}
