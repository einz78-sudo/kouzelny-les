// Lekce Výměna: Bibi vyměňuje zboží mezi zvířátky, potom projde celý řetěz výměn a nakonec totéž zkusí s mincí.
// Kontrola je ve zvířátkách: kdo dostal, co chtěl, má u bubliny srdíčko. Nikdo neříká špatně, jen co kdo chce.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { puppet } from '../puppet.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { lesson, clink } from '../harbour.js';
import { GOODS } from '../data/harbour.js';

const NAMES = { leo: 'Leo', pepik: 'Pepík', fanynka: 'Líza', zofka: 'Žofka', verka: 'Věrka', paja: 'Pája', sofie: 'Sofie', kuba: 'Kuba', dobik: 'Jirka', tonda: 'Tonda', jenik: 'Jeník', misa: 'Míša', olinka: 'Olinka', cipik: 'Kvído' };
const acc = (g) => GOODS[g][1]; const COIN = '🪙';
// [kdo, co má, co chce]
const PAIRS = [
  [['verka', '🐟', '🌰'], ['pepik', '🌰', '🐟'], ['kuba', '🍓', '🥕'], ['leo', '🥕', '🍓']],
  [['tonda', '🍯', '🥛'], ['misa', '🧸', '🍯'], ['olinka', '🥛', '🧸'], ['jenik', '⚽', '🍎'], ['dobik', '🍎', '⚽']],
  [['fanynka', '🥚', '📕'], ['sofie', '📕', '🥚'], ['zofka', '🍄', '🍞']],
];
const CHAINS = [
  { mine: '🍄', goal: '🍎', list: [['verka', '🐟', '🍄'], ['leo', '🍎', '🐟'], ['kuba', '🥕', '🍯']] },
  { mine: '🌰', goal: '🍯', list: [['misa', '🥕', '🌰'], ['olinka', '🥚', '🥕'], ['jenik', '🍯', '🥚']] },
  { mine: '🍋', goal: '🧸', list: [['tonda', '🍓', '🍋'], ['pepik', '🥛', '🍓'], ['sofie', '🍪', '🥛'], ['zofka', '🧸', '🍪']] },
];
const MONEY = [
  { mine: '🍋', goal: '🧸', without: 4, list: [['tonda', '🍓', '🍋'], ['pepik', '🥛', '🍓'], ['sofie', '🍪', '🥛'], ['zofka', '🧸', '🍪']] },
  { mine: '🌻', goal: '🎈', list: [['leo', '🍞', '🧀'], ['cipik', '🎈', '🍓'], ['olinka', '🐟', '🌻']] },
  { mine: '🥕', goal: null, list: [['kuba', '🥛', '🥕'], ['dobik', '📕', '🍄'], ['paja', '⚽', '🍯'], ['verka', '🍪', '🌻']] },
];

function trader([who, has, wants], on) {
  const doll = puppet(who, NAMES[who]); const want = h('div.hb-want.emoji'); const hold = h('div.hb-has.emoji'); const b = h('button.hb-trader', { 'data-who': who, 'aria-label': NAMES[who], onclick: () => on(t) }, want, doll.el, hold, h('b', NAMES[who]));
  const t = { who, name: NAMES[who], el: b, doll, has, wants, happy: false,
    draw() { hold.replaceChildren(...h('div.emoji', t.has).childNodes); want.replaceChildren(...(t.happy ? h('div', '💗') : h('div.emoji', t.wants)).childNodes); b.dataset.has = t.has; b.dataset.wants = t.happy ? '' : t.wants; b.classList.toggle('happy', t.happy); } };
  t.draw(); return t;
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Věc přeletí z jednoho místa na druhé
function fly(L, what, from, to) {
  if (calm()) return Promise.resolve(); const a = from.getBoundingClientRect(); const b = to.getBoundingClientRect(); const g = h('div.hb-fly.emoji', what); g.style.left = `${a.left + a.width / 2}px`; g.style.top = `${a.top + a.height / 2}px`; L.screen.append(g);
  const dx = b.left + b.width / 2 - a.left - a.width / 2; const dy = b.top + b.height / 2 - a.top - a.height / 2; g.animate([{ transform: 'translate(-50%, -50%)' }, { transform: `translate(calc(-50% + ${dx / 2}px), calc(-50% + ${dy / 2 - 70}px)) scale(1.2)` }, { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))` }], { duration: 620, easing: 'ease-in-out' });
  return wait(600).then(() => g.remove());
}

export const swapLesson = () => partsLesson(lesson({
  id: 'vymena', names: ['Kdo s kým', 'Výměna za výměnou', 'S mincí'], state: { pairs: 0, chains: 0, money: 0 },
  learned: 'Lekce je hotová. U mola na tebe čeká vlastní obchůdek.', again: 'S mincemi se vyměňuje mnohem snáz.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Najít dva, kteří mají jeden pro druhého ----
  function pairs(again) {
    const r = rounds(L, 0, 'pairs', PAIRS.length); const row = h('div.hb-row'); room.replaceChildren(row, r.count, L.foot); let list = []; let first = null;
    const lay = (data, on) => { list = data.map((d) => trader(d, on)); row.replaceChildren(...list.map((t) => t.el)); };
    async function trade(a, b) {
      const [ea, eb] = [a.el.querySelector('.hb-has'), b.el.querySelector('.hb-has')]; const [ga, gb] = [a.has, b.has]; ea.replaceChildren(); eb.replaceChildren(); sfx.pop(); await Promise.all([fly(L, ga, ea, eb), fly(L, gb, eb, ea)]);
      [a.has, b.has] = [gb, ga]; for (const t of [a, b]) { t.happy = t.has === t.wants; t.draw(); if (t.happy) t.doll.react(); } sfx.ok();
    }
    // Vyměnit jde, jen když oba chtějí to, co má ten druhý
    const fits = (a, b) => a.has === b.wants && b.has === a.wants; const left = () => list.some((a) => list.some((b) => a !== b && !a.happy && !b.happy && fits(a, b)));
    const hold = (t) => { first?.el.classList.remove('picked'); first = t; t?.el.classList.add('picked'); };
    async function tap(t) {
      if (L.locked) return; if (t.happy) { sfx.pop(); return void L.write(`${t.name} už má, co chtěl${'aeií'.includes(t.name.at(-1)) && !['Jirka', 'Tonda', 'Kuba', 'Míša'].includes(t.name) ? 'a' : ''}.`, 'postoj'); }
      if (!first || first === t) { sfx.tap(); hold(first === t ? null : t); if (first) L.write(`${t.name} má ${acc(t.has)} a chce ${acc(t.wants)}. S kým se vymění?`, 'postoj'); return; }
      const a = first; hold(null); if (!fits(a, t)) { sfx.pop(); const [x, y] = a.wants !== t.has ? [a, t] : [t, a]; return void L.write(`${x.name} chce ${acc(x.wants)}, ale ${y.name} má ${acc(y.has)}. Tihle dva se nedomluví.`, 'premysli'); }
      const run = ++L.run; L.locked = true; await trade(a, t); if (!L.alive(run)) return; L.locked = false; if (left()) return void L.write('Povedlo se. Najdeš ještě někoho?', 'napad');
      L.locked = true; const alone = list.filter((q) => !q.happy); const more = r.won(); await wait(500); if (!L.alive(run)) return;
      if (r.k === 2 && more) await say(`${alone.map((q) => q.name).join(', ')}: tihle by se museli domluvit všichni tři najednou. To je těžké.`, 'premysli'); else if (!more) await say('Žofka chce chleba, ale nikdo ho nemá. Zůstala bez výměny.', 'premysli'); else await say('Každý má, co chtěl.', 'napad');
      if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Výměna vyjde, jen když oba chtějí věc toho druhého.', 'postoj');
    }
    const deal = () => { first = null; lay(r.k === 1 ? PAIRS[1] : shuffle(PAIRS[r.k]), tap); const good = () => { for (const a of list) for (const b of list) if (a !== b && !a.happy && fits(a, b)) return [a.el, b.el]; return []; };
      L.tips(['Nad hlavou má každý v bublině, co chce. Dole před ním leží, co má.', () => { const [a] = good(); return ['Začni u tohohle zvířátka. Kdo má to, co chce?', a]; }, () => ['Tihle dva se mohou vyměnit. Ťukni na jednoho a pak na druhého.', ...good()]]);
      say(['Teď ty. Najdi dva, kteří si mohou věci vyměnit, a ťukni na ně.', 'Dnes jich přišlo víc. Kdo se domluví?', 'A co tihle tři?'][r.k], 'postoj'); };
    if (st.met1 && !again) return deal();
    lay([['misa', '🧀', '🍓'], ['paja', '🍓', '🧀']], () => {}); const [a, b] = list;
    present([() => L.say('Představ si, že peníze ještě nikdo nevymyslel.', 'postoj'), () => { hold(a); return L.say('Míša má sýr, ale chtěl by jahodu.', 'premysli'); }, () => { hold(b); return L.say('Pája má jahodu a chtěla by sýr. To se hodí!', 'premysli'); }, () => { hold(null); return trade(a, b); }, () => L.say('Vyměnili si to a oba mají radost.', 'napad'), () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. a 3. Já mám jednu věc a chci jinou. V třetí části si za ni vezmu minci. ----
  function walk(part, key, ROUNDS, met, money) { return (again) => {
    const r = rounds(L, part, key, ROUNDS.length); const row = h('div.hb-row'); const mine = h('div.hb-mine.emoji'); const goal = h('div.hb-goal.emoji'); const steps = h('b.hb-steps'); const deck = h('div.hb-deck', h('span', 'Máš'), mine, h('i', '➜'), h('span.hb-aim', 'Chceš'), goal, steps); room.replaceChildren(row, deck, r.count, L.foot);
    let list = []; let now = null; let have = ''; let n = 0; const count = () => { steps.textContent = n ? `Výměny: ${n}` : ''; };
    const lay = (d, on, order) => { now = d; have = d.mine; n = 0; list = (order ? shuffle(d.list) : d.list).map((q) => trader(q, on)); row.replaceChildren(...list.map((t) => t.el)); mine.replaceChildren(...h('div.emoji', have).childNodes); goal.replaceChildren(...(d.goal ? h('div.emoji', d.goal) : h('div', '❓')).childNodes); deck.classList.remove('done'); count(); };
    async function trade(t, get) { const e = t.el.querySelector('.hb-has'); const give = have; mine.replaceChildren(); if (get !== COIN) e.replaceChildren(); if ([give, get].includes(COIN)) clink(); else sfx.pop(); await Promise.all([fly(L, give, mine, e), fly(L, get, e, mine)]); have = get; if (give !== COIN) { t.happy = give === t.wants; if (get !== COIN) t.has = give; else t.sold = 1; } else { t.has = COIN; t.paid = 1; } t.draw(); t.doll.react(); mine.replaceChildren(...h('div.emoji', have).childNodes); n++; count(); }
    async function tap(t) {
      if (L.locked) return; let get = null;
      if (money && have === COIN) { if (t.sold) { sfx.pop(); return void L.write(`${t.name} ti minci právě dal${['Olinka'].includes(t.name) ? 'a' : ''}. Teď si za ni něco vyber.`, 'postoj'); } if (now.goal && t.has !== now.goal) { sfx.pop(); return void L.write(`To je ${GOODS[t.has][0]}. Ty chceš ${acc(now.goal)}.`, 'premysli'); } get = t.has; }
      else if (t.wants === have && !t.happy) get = money ? COIN : t.has; else { sfx.pop(); return void L.write(t.happy ? `${t.name} už je spokojen${['Věrka', 'Olinka', 'Sofie', 'Žofka', 'Líza', 'Pája'].includes(t.name) ? 'á' : 'ý'}.` : `${t.name} ${acc(have)} nechce. Chce ${acc(t.wants)}.`, 'premysli'); }
      const run = ++L.run; L.locked = true; await trade(t, get); if (!L.alive(run)) return; const done = now.goal ? have === now.goal : money && have !== COIN && n >= 2;
      if (!done) { L.locked = false; L.write(have === COIN ? 'Máš minci. Tu si vezme každý. Za co ji vyměníš?' : `Teď máš ${acc(have)}. Kdo o ${{ '🍓': 'ni', '🐟': 'ni', '🥕': 'ni', '🍪': 'ni' }[have] || 'něj'} stojí?`, 'postoj'); return; }
      deck.classList.add('done'); sfx.ok(); const without = now.without; const more = r.won(); await wait(400); if (!L.alive(run)) return;
      if (without) await say(`Bez mince to byly ${{ 4: 'čtyři' }[without]} výměny. S mincí jen dvě!`, 'napad'); else if (!now.goal) await say('Dobře sis vybrala. Mince nechá vybrat tebe.', 'napad'); else await say(['Máš, co jsi chtěla!', 'Zase se to povedlo!'][r.k % 2], 'napad');
      if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer(money ? 'Mám hotovo' : 'Další část ➜'); say(money ? 'Proto lidé vymysleli peníze. Vezme si je každý.' : 'Kolik výměn to dalo, než jsi dostala medvídka! Šlo by to nějak snáz?', money ? 'postoj' : 'premysli');
    }
    const deal = () => { lay(ROUNDS[r.k], tap, true); const right = () => list.find((t) => (have === COIN ? (now.goal ? t.has === now.goal : !t.sold) : t.wants === have && !t.happy))?.el;
      L.tips([() => (have === COIN ? 'Minci si vezme každý. Dívej se jen na to, co kdo má.' : 'Podívej se, co máš, a hledej to v bublinách nad zvířátky.'), () => (have === COIN ? 'Najdi, kdo má to, co chceš.' : `Kdo chce ${acc(have)}?`), () => ['Ťukni na tohle zvířátko.', right()]]);
      say(money ? ['Tuhle cestu už znáš. Teď ale zvířátka platí mincí.', 'A co tentokrát? Nejdřív věc prodej.', 'Teď si můžeš vybrat sama, co chceš.'][r.k] : ['Teď ty. Máš houbu a chceš jablko. Komu houbu dáš?', 'Tahle cesta je delší.', 'A teď medvídek. Kudy k němu?'][r.k], 'postoj'); };
    if (st[met] && !again) return deal();
    if (money) { lay({ mine: '🧀', goal: '📕', list: [['misa', '🍎', '🧀'], ['fanynka', '📕', '🥚']] }, () => {}); const [a, b] = list; return present([() => L.say('Přivezla jsem mince. Podívej, co umí.', 'napad'), () => L.say('Míša chce sýr. Dám mu ho a dostanu minci.', 'postoj'), () => trade(a, COIN), () => L.say('Líza sýr nechtěla, ale minci si vezme.', 'premysli'), () => trade(b, '📕'), () => L.say('A mám knihu.', 'napad'), () => wait(300)], () => { st[met] = 1; save(); deal(); }); }
    lay({ mine: '🎈', goal: '⚽', list: [['paja', '📕', '🎈'], ['cipik', '⚽', '📕']] }, () => {}); const [a, b] = list;
    present([() => L.say('Mám balónek a chtěla bych míč. Kvído ale balónek nechce.', 'premysli'), () => L.say('Pája ho chce. Vyměním ho s ní za knihu.', 'postoj'), () => trade(a, '📕'), () => L.say('A knihu si vezme Kvído.', 'postoj'), () => trade(b, '⚽'), () => L.say('Mám míč!', 'napad'), () => wait(300)], () => { st[met] = 1; save(); deal(); });
  }; }
  return [pairs, walk(1, 'chains', CHAINS, 'met2', false), walk(2, 'money', MONEY, 'met3', true)];
});
