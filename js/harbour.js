// Přístav s tržištěm: molo, Claudiina loď (Lodní škola) a stánek, kde si Bibi hraje bez bodů a bez limitu.
// Mince jsou jen v přístavu: nedostávají se za úkoly a jinde na ostrově se za ně nic nekupuje. U stánku přibývá podle lekcí (opens v js/data/harbour.js).
import { h, show, cheer, wait } from './ui.js';
import { S, save, personalize } from './state.js';
import { speak, sfx, stop, note } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { academyScreen } from './academy.js';
import { carrier } from './musickit.js';
import { STEPS, GOODS, STOCK, MORE } from './data/harbour.js';
import { priceTag, pricePanel, shopPanel, jarsPanel, ovenPanel, MENU } from './harbour-play.js';
import { harbourPic } from './harbour-art.js';
import { workDone } from './plan.js';
import { VALUES, BIG, coin, bar, korun, total } from './coins.js';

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
  ['postoj', 'Moře dnes přivezlo spoustu zboží. Co myslíš, co z něj budou lidé chtít?'],
  ['maluje', 'Na lodi mám školu. Zjistíš tam, k čemu jsou peníze.'],
  ['premysli', 'Přemýšlím, co by se hodilo vedle sebe na polici. Co myslíš ty?'],
];
const SHOP = 'Tohle je tvůj obchůdek. Narovnej zboží na police a zavolej zákazníky.';
const MAX = 20; // víc korun se do pokladničky nevejde, počítáme jen do dvaceti
const SPLIT = { 20: [10, 10], 10: [5, 5], 5: [2, 2, 1], 2: [1, 1] };
export const fewest = (sum) => { const out = []; for (const v of [...VALUES].reverse()) while (sum >= v) { out.push(v); sum -= v; } return out; };

export function harbourScreen() {
  stop(); const me = harbour(); const has = (what) => STEPS.some((t) => t.opens === what && me.done[t.id]); const byOpen = (what) => STEPS.find((t) => t.opens === what);
  const doll = puppet('claudie', 'Claudie'); const text = h('span'); let last = ''; let turn = 0;
  async function say(pose, t) { last = t; text.textContent = personalize(t); doll.pose(POSE[pose]); doll.react(); doll.talk(true); await speak(t, 'claudie'); if (last === t) doll.talk(false); }
  const write = (pose, t) => { stop(); last = t; text.textContent = t; doll.pose(POSE[pose]); doll.talk(false); };
  const leave = (go) => () => { stop(); sfx.tap(); go(); };
  const lockedBy = (what) => { sfx.pop(); say('premysli', `Tohle ti otevře lekce ${byOpen(what).name}.`); };

  // ---- Stánek: z beden na pultu se zboží přetahuje na police a zpátky ----
  const stall = h('div.hb-stall'); const open = has('stanek'); const goods = () => [...STOCK, ...(has('zbozi') ? MORE : []), ...(me.baked || []).filter((g) => !STOCK.includes(g))]; let refill = () => {}; let bell = null;
  if (open) {
    const L = { screen: stall, room: stall, locked: false }; const spots = Array.from({ length: 8 }, (_, i) => h('div.hb-spot', { 'data-spot': i })); let page = 0;
    const thing = (g) => carry.add(h('button.hb-thing.emoji', { 'data-g': g, 'aria-label': GOODS[g][0] }, g));
    const carry = carrier(L, { tap: () => sfx.pop(), drop(el, s) {
      const { g, at } = el.dataset; const to = s.dataset.spot; if (to === 'crate') { if (at != null) { delete me.shelf[at]; el.remove(); } } else {
        const there = me.shelf[to]; if (at === to) return; if (at != null) { if (there) me.shelf[at] = there; else delete me.shelf[at]; } me.shelf[to] = g; lay();
      } sfx.pop(); save();
    } });
    const hint = h('div.hb-fill', h('span', 'Sem narovnej zboží z bedny')); const sorts = () => [...new Set(Object.values(me.shelf))];
    const lay = () => { hint.hidden = sorts().length > 0; spots.forEach((s, i) => { s.replaceChildren(); if (me.shelf[i]) { const t = thing(me.shelf[i]); t.dataset.at = i; s.append(t); if (has('cenovky')) s.append(priceTag(me.shelf[i], () => { sfx.tap(); pricePanel(screen, me.shelf[i], lay); })); } }); };
    const crate = h('div.hb-crate', { 'data-spot': 'crate' }); const fill = () => crate.replaceChildren(...goods().slice(page * 8, page * 8 + 8).map(thing));
    stall.append(h('div.hb-shelves', ...spots, hint), crate, h('button.icon-btn.hb-more', { 'aria-label': 'Další zboží', onclick: () => { sfx.tap(); carry.clear(); page = (page + 1) % Math.ceil(goods().length / 8); fill(); } }, '🔁')); lay(); fill(); refill = fill;
    // Zákazníci chodí od začátku. Co umí, roste s lekcemi: výměna, přesné placení, vracení, delší lístky.
    const level = () => ({ swap: !has('prasatko'), exact: !has('pokladna'), one: !has('objednavky') });
    bell = h('button.hb-bell', { onclick: () => { const shelf = sorts(); if (shelf.length < 2) { sfx.pop(); return void say('premysli', 'Narovnej na police aspoň dvě různé věci, ať mají zákazníci z čeho vybírat.'); } me.served = 1; save(); shopPanel(screen, shelf, false, { ...level(), swapped(g, got) { const at = Object.keys(me.shelf).find((k) => me.shelf[k] === g); if (at != null) me.shelf[at] = got; save(); lay(); return sorts(); } }); } }, 'Zavolat zákazníky');
  } else { stall.append(h('button.hb-shut', { 'aria-label': 'Stánek je zavřený', onclick: () => lockedBy('stanek') }, h('i.mu-lock', '🔒'), h('span', 'Otevře ho lekce Výměna'))); }

  stall.append(h('div.hb-front', h('div.hb-sign', 'Můj obchůdek'), bell));

  // ---- Pokladnička a miska ----
  const tool = (what, name, pic) => h(`button.hb-tool.${what}${has(what) ? '' : '.later'}`, { 'aria-label': name, onclick: () => (has(what) ? bank() : lockedBy(what)) }, h('img', { src: `img/pristav/${pic}.webp`, alt: '', draggable: 'false' }), has(what) ? null : h('i.mu-lock', '🔒'));
  const pig = tool('prasatko', 'Pokladnička', 'prasatko'); const bowl = tool('miska', 'Miska na rozměňování', 'miska');
  function bank() {
    stop(); sfx.tap(); if (screen.querySelector('.hb-bank')) return; const split = has('miska'); const all = () => total([...me.pig, ...me.bowl]);
    const pigEl = h('button.hb-pig', { 'aria-label': 'Prasátko' }, h('img', { src: 'img/pristav/prasatko.webp', alt: '', draggable: 'false' })); const dish = h('div.hb-dish'); const line = h('p'); const beads = h('div.hb-beads'); let show = false;
    const tell = (t) => { line.textContent = t; };
    async function put(v) { if (all() + v > MAX) { sfx.pop(); return tell('Víc se už nevejde. Vysyp prasátko a mince mu vezmi.'); } me.pig.push(v); save(); clink(me.pig.length); cheer(pigEl, false); const c = coin(v, null, '.fall'); pigEl.append(c); setTimeout(() => c.remove(), 520); tell('Kolik korun je uvnitř? Vysyp je a spočítej.'); draw(); }
    pigEl.onclick = () => { if (!me.pig.length) { sfx.pop(); return tell('Prasátko je prázdné. Ťukni dole na minci.'); } me.bowl.push(...me.pig); me.pig = []; save(); clink(); cheer(pigEl, false); tell(split ? 'Když ťukneš na minci, rozmění se.' : 'Spočítej je. Pomůžou ti korálky.'); draw(); };
    function draw() {
      me.bowl.sort((a, b) => b - a); dish.replaceChildren(...me.bowl.map((v, i) => coin(v, () => { if (!split || !SPLIT[v]) { sfx.pop(); return tell(v === 1 ? 'Koruna je nejmenší, rozměnit nejde.' : korun(v)); } me.bowl.splice(i, 1, ...SPLIT[v]); save(); clink(3); tell('Mincí je víc, hodnota je stejná.'); draw(); })));
      beads.replaceChildren(...(show ? me.bowl.map((v) => bar(v)) : [])); btns.forEach((b) => { b.disabled = !me.bowl.length; }); if (show && me.bowl.length) tell(`V misce ${total(me.bowl) > 1 && total(me.bowl) < 5 ? 'jsou' : total(me.bowl) === 1 ? 'je' : 'je'} ${korun(total(me.bowl))}.`);
    }
    const btns = [h('button.btn', { onclick: () => { sfx.tap(); show = !show; draw(); } }, 'Korálky'), split ? h('button.btn', { onclick: () => { me.bowl = fewest(total(me.bowl)); save(); clink(5); tell('Teď je to co nejméně mincí.'); draw(); } }, 'Spojit') : null, h('button.btn', { onclick: () => { me.pig.push(...me.bowl); me.bowl = []; save(); clink(); tell('Mince jsou zase v prasátku.'); draw(); } }, 'Do prasátka'), h('button.btn', { onclick: () => { sfx.pop(); me.bowl = []; save(); tell('Miska je prázdná.'); draw(); } }, 'Uklidit')].filter(Boolean);
    const panel = h('div.hb-bank', h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); panel.remove(); } }, '⬅️'), h('h2', 'Pokladnička')), h('div.hb-table', pigEl, h('div.hb-bowl', dish, beads)), line, h('div.hb-btns', ...btns), h('div.hb-purse', ...(has('dvacka') ? BIG : VALUES).map((v) => coin(v, () => put(v)))));
    screen.append(panel); tell(me.bowl.length ? 'Tyhle mince jsou v misce od minula.' : 'Ťukni na minci a hoď ji do prasátka.'); draw();
  }

  // Další pomůcky se na molu objeví, až když je otevře lekce
  const more = (what, name, go) => (has(what) ? h(`button.hb-tool.${what}`, { 'aria-label': name, onclick: go }, h('img', { src: harbourPic({ sklenice: 'sklenice', dilna: 'odkud', kavarna: 'obchudek' }[what]), alt: '', draggable: 'false' })) : null);
  const jars = more('sklenice', 'Tři sklenice', () => jarsPanel(screen)); const oven = more('dilna', 'Pec', () => ovenPanel(screen, () => refill())); const cafe = more('kavarna', 'Kavárna', () => shopPanel(screen, MENU, true)); const extra = [jars, oven, cafe].filter(Boolean);
  const ship = h('button.hb-ship', { 'aria-label': 'Lodní škola', onclick: leave(() => nav.harbourSchool()) }, h('img', { src: 'img/pristav/lod.webp', alt: '', draggable: 'false' }), h('b', 'Lodní škola'));
  const girl = h('button.mu-boy.hb-girl', { 'aria-label': 'Claudie', onclick: () => { sfx.tap(); say(...TALK[turn++ % TALK.length]); } }, doll.el);
  const screen = h('div.screen.hb', h('div.topbar', h('button.icon-btn', { 'aria-label': 'Kouzelný ostrov', onclick: leave(() => nav.world()) }, '🏝️'), h('div.chip', 'Přístav'), h('div.spacer')),
    h('div.hb-stage', ship, stall), h('div.hb-floor', girl, h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) say('postoj', last); } }, '🔊'), text), h(`div.hb-tools${extra.length ? '.many' : ''}`, pig, bowl, ...extra)));
  show(screen);
  // Co přibylo po dokončené lekci, Claudie jednou představí.
  const NEW = { stanek: [SHOP, stall], prasatko: ['Tohle prasátko je pokladnička. Hoď do ní minci!', pig], miska: ['V misce můžeš mince rozměnit a zase spojit.', bowl],
    dvacka: ['V pokladničce máš teď i dvacetikorunu.', pig], cenovky: ['Pod věcmi na polici jsou teď cenovky. Ťukni na ně a napiš vlastní.', stall], pokladna: ['Zákazníci teď někdy zaplatí víc. Vrátíš jim, co je navíc.', stall], zbozi: ['V bedně je nové zboží. Najdeš ho tlačítkem vedle.', stall], objednavky: ['Zákazníci teď nosí delší lístky a chtějí víc věcí.', stall], sklenice: ['Tady máš tři sklenice. Můžeš si mince rozdělit.', jars], dilna: ['V peci můžeš péct podle receptů.', oven], kavarna: ['Tvoje kavárna je otevřená! Pojď obsloužit hosty.', cafe] };
  async function present(list) { for (const w of list) { const [t, el] = NEW[w]; me.shown[w] = 1; save(); el.classList.add('new'); await say('napad', t); await wait(300); el.classList.remove('new'); if (!screen.isConnected) return; } }
  const fresh = Object.keys(NEW).filter((w) => has(w) && !me.shown[w]);
  if (!me.met) { me.met = 1; save(); say('postoj', 'Ahoj {jmeno}! Já jsem Claudie. Připlula jsem s lodí plnou zboží. Pojď ke mně do Lodní školy!'); } else if (fresh.length) present(fresh); else if (open && !me.served) say('postoj', Object.keys(me.shelf).length ? 'Zboží máš na policích. Teď zavolej zákazníky!' : SHOP); else say(...TALK[Math.floor(Math.random() * TALK.length)]);
}
