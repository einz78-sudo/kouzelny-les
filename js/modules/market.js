// Tržiště – 3. kapitola počítání (průvodce Kumula).
// Montessori: skutečné mince (koruny), nakupování jako praktický život, slovní úlohy s obrázky
// a geometrické tvary (geometrická skříňka). Kontrola chyby: dítě samo vidí, kolik položilo.
import { h, shuffle, rand, wiggle, wait, pick, pickNew, chance } from '../ui.js';
import { runExercise } from '../engine.js';
import { speak, sfx } from '../speech.js';
import { NUM, numberChoices, numberButtons, form, range } from './math.js';

const sayK = (t) => speak(t, 'kumula');
const COINS = [1, 2, 5, 10, 20];
const korun = (n) => `${NUM[n]} ${form(n, 'koruna', 'koruny', 'korun')}`;
const korunAcc = (n) => `${n === 1 ? 'jednu' : NUM[n]} ${form(n, 'korunu', 'koruny', 'korun')}`;
const coin = (v, small = false) => h('div.coin' + (v >= 10 ? '.gold' : '') + (small ? '.small' : ''), h('b', String(v)), h('small', 'Kč'));

// --- Poznej mince / kolik je to korun ---
export function coinsRound(stage, api, level = 1) {
  if (level === 1 && chance(0.5)) {
    const v = pickNew(COINS, (x) => `kc:${x}`);
    api.say(['Ukaž minci', `${korunAcc(v)}.`]);
    stage.append(h('div.row', ...shuffle(COINS).map((o) => {
      const c = h('button.coinbtn', coin(o));
      c.addEventListener('click', () => { if (o === v) { c.classList.add('ok'); api.ok(`kc:${v}`, ['Ano!', `${korun(v)}.`]); } else { wiggle(c); api.miss(null, 'Podívej se na číslo na minci.'); } });
      return c;
    })));
    return;
  }
  let cs; let sum;
  do { cs = Array.from({ length: rand(2, 3) }, () => pick([1, 2, 5, 10].slice(0, level === 1 ? 3 : 4))); sum = cs.reduce((a, b) => a + b, 0); } while (sum > 20); // počítáme jen do dvaceti
  api.say('Kolik je to dohromady korun?');
  stage.append(h('div.row', ...cs.map((v) => coin(v))));
  numberButtons(stage, api, sum, numberChoices(sum, 1, 20), 'k:sum', () => 'Sečti čísla na mincích.', `${cs.join(' + ')} = ${sum} Kč`);
}
export function coins(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Vrrr! Vítej na tržišti! Tady se platí korunami. Podíváme se na mince.', round: (s, i, api) => coinsRound(s, api, node.level) });
}

// --- Zaplať přesně: dej do misky mince za zboží ---
const GOODS = [['🍎', 'jablíčko'], ['🥕', 'mrkev'], ['🍞', 'chleba'], ['🧀', 'sýr'], ['🍓', 'jahody'], ['🥚', 'vajíčka'], ['🍯', 'med'], ['🌻', 'slunečnice'], ['🎈', 'balónek'], ['🧸', 'medvídek']];
export function payRound(stage, api, level = 1) {
  return new Promise((resolve) => {
    const [e, name] = pick(GOODS); const price = pickNew(level === 1 ? range(2, 9) : range(10, 20), (x) => `kp:${x}`);
    const dish = h('div.dish'); let paid = 0;
    const total = h('b', '0');
    const redraw = () => { total.textContent = paid; };
    const pay = h('button.btn.big.pink', 'Zaplatit ✔');
    stage.append(
      h('div.goods', h('span.emoji', e), h('div.price-tag', `${price} Kč`)),
      h('div.row', { style: 'align-items:center;gap:24px' }, dish, h('div.paid', 'V misce: ', total, ' Kč')),
      h('div.row', ...COINS.filter((v) => level === 2 || v <= 5).map((v) => {
        const b = h('button.coinbtn', coin(v));
        b.addEventListener('click', () => {
          sfx.pop(); paid += v; redraw();
          const c = coin(v, true); c.addEventListener('click', () => { paid -= v; c.remove(); sfx.pop(); redraw(); });
          dish.append(c);
        });
        return b;
      })), pay);
    pay.addEventListener('click', async () => {
      if (paid === price) { await api.ok(`kp:${price}`, ['Přesně', `${korun(price)}.`, 'Děkuju!'], `${price} Kč`); resolve(); } else { wiggle(dish); api.miss(null, paid > price ? 'To je moc. Ťukni na minci v misce a vrátí se.' : 'Ještě málo. Přidej minci.'); }
    });
    api.say([name[0].toUpperCase() + name.slice(1), 'stojí', `${korun(price)}.`, 'Dej do misky přesně tolik.']);
  });
}
export function pay(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: node.level === 1 ? 'Hop hop! Jdeme nakupovat. Zaplať přesně, kolik věc stojí.' : 'Vrrr! Teď dražší věci. Použij i velké mince.', round: (s, i, api) => payRound(s, api, node.level) });
}

// --- Slovní úlohy ---
const was = (n) => (n >= 2 && n <= 4 ? 'byla' : 'bylo');
const fell = (n) => (n >= 2 && n <= 4 ? 'spadla' : 'spadlo');
const jablek = (n) => `${n === 1 ? 'jedno' : n === 2 ? 'dvě' : NUM[n]} ${form(n, 'jablko', 'jablka', 'jablek')}`;
const pusinek = (n) => `${n === 1 ? 'jednu' : n === 2 ? 'dvě' : NUM[n]} ${form(n, 'pusinku', 'pusinky', 'pusinek')}`;
const orisku = (n) => `${n === 1 ? 'jeden' : n === 2 ? 'dva' : NUM[n]} ${form(n, 'oříšek', 'oříšky', 'oříšků')}`;
const hub = (n) => `${n === 1 ? 'jedna' : n === 2 ? 'dvě' : NUM[n]} ${form(n, 'houba', 'houby', 'hub')}`;
// Čísla do úloh: do desítky, nebo tak, aby větší z čísel bylo přes deset.
const plus = (max) => { const sum = max > 10 ? rand(11, max) : rand(4, max); const a = rand(2, sum - 2); return [a, sum - a]; };
const minus = (max, low = 4) => { const a = max > 10 ? rand(11, max) : rand(low, max); return [a, rand(2, a - 1)]; };
const skoku = (n) => `${n === 2 ? 'dva' : NUM[n]} ${form(n, 'skok', 'skoky', 'skoků')}`;
const houbyAcc = (n) => `${n === 2 ? 'dvě' : NUM[n]} ${form(n, 'houbu', 'houby', 'hub')}`;
// První polovina: přibývá, ubývá a dohromady. Druhá: o kolik víc, kolik chybí, o tolik víc nebo míň.
const TEMPLATES = [
  (max) => { const [a, b] = plus(max); return { pic: '🐿️🌰', ans: a + b, text: `Věrka měla ${a} ${form(a, 'oříšek', 'oříšky', 'oříšků')}. Našla ještě ${b}. Kolik má oříšků teď?`, parts: ['Věrka měla', `${orisku(a)}.`, 'Našla ještě', b < 3 ? `${orisku(b)}.` : `${NUM[b]}.`, 'Kolik má oříšků teď?'] }; },
  (max) => { const [a, b] = minus(max); return { pic: '🌳🍎', ans: a - b, text: `Na stromě ${was(a)} ${a} ${form(a, 'jablko', 'jablka', 'jablek')}. ${b} ${fell(b)} na zem. Kolik jablek zůstalo na stromě?`, parts: ['Na stromě', was(a), `${jablek(a)}.`, NUM[b], `${fell(b)} na zem.`, 'Kolik jablek zůstalo na stromě?'] }; },
  (max) => { const [a, b] = plus(max); return { pic: '🐈‍⬛🍥🐰', ans: a + b, text: `Posypka má ${a} ${form(a, 'pusinku', 'pusinky', 'pusinek')} a Kumula ${b}. Kolik pusinek mají dohromady?`, parts: ['Posypka má', `${pusinek(a)}`, 'a Kumula', `${NUM[b]}.`, 'Kolik pusinek mají dohromady?'] }; },
  (max) => { const [a, b] = minus(max); return { pic: '🧺🍄', ans: a - b, text: `V košíku ${a <= 4 ? 'jsou' : 'je'} ${a} ${form(a, 'houba', 'houby', 'hub')}. Kumula ${b} snědl. Kolik hub zbylo?`, parts: ['V košíku', a <= 4 ? 'jsou' : 'je', `${hub(a)}.`, 'Kumula', NUM[b], 'snědl.', 'Kolik hub zbylo?'] }; },
  (max) => { const [a, b] = minus(max, 6); return { pic: '🚂👴', ans: a - b, text: `Ve vlaku jede ${a} lidí. Na zastávce ${b} vystoupí. Kolik lidí pojede dál?`, parts: ['Ve vlaku jede', `${NUM[a]} lidí.`, 'Na zastávce', NUM[b], 'vystoupí.', 'Kolik lidí pojede dál?'] }; },
  (max) => { const [a, b] = plus(max); return { pic: '👵🎁', ans: a + b, text: `V pokladničce ${a <= 4 ? 'jsou' : 'je'} ${a} ${form(a, 'koruna', 'koruny', 'korun')}. Babička přidá ${b} ${form(b, 'korunu', 'koruny', 'korun')}. Kolik korun tam bude?`, parts: ['V pokladničce', a <= 4 ? 'jsou' : 'je', `${korun(a)}.`, 'Babička přidá', `${korun(b)}.`, 'Kolik korun tam bude?'] }; },
  (max) => { const [a, b] = minus(max); return { pic: '🦊🍄🦁', ans: a - b, hint: 'Dej houby vedle sebe do dvojic. Kolik jich Líze zbude navíc?', text: `Líza má ${a} ${form(a, 'houbu', 'houby', 'hub')} a Leo ${b} ${form(b, 'houbu', 'houby', 'hub')}. O kolik hub má Líza víc?`, parts: ['Líza má', houbyAcc(a), 'a Leo', `${houbyAcc(b)}.`, 'O kolik hub má Líza víc?'] }; },
  (max) => { const [a, b] = minus(max, 6); return { pic: '⛺🧒', ans: a - b, hint: 'Začni u dětí, které už přišly, a počítej dál až do konce.', text: `Do tábora má přijít ${a} dětí. Už jich přišlo ${b}. Kolik dětí ještě chybí?`, parts: ['Do tábora má přijít', `${NUM[a]} dětí.`, 'Už jich přišlo', `${NUM[b]}.`, 'Kolik dětí ještě chybí?'] }; },
  (max) => { const [a, b] = plus(max); return { pic: '🐰💨🐈‍⬛', ans: a + b, hint: 'Posypka udělala stejně skoků jako Kumula a ještě něco navíc.', text: `Kumula udělal ${a} ${form(a, 'skok', 'skoky', 'skoků')}. Posypka udělala o ${b} víc. Kolik skoků udělala Posypka?`, parts: ['Kumula udělal', `${skoku(a)}.`, 'Posypka udělala o', NUM[b], 'víc.', 'Kolik skoků udělala Posypka?'] }; },
  (max) => { const [a, b] = minus(max, 6); return { pic: '🌳🌷🏞️', ans: a - b, hint: 'U řeky jich roste míň než v lese.', text: `V lese roste ${a} květin. U řeky jich roste o ${b} míň. Kolik květin roste u řeky?`, parts: ['V lese roste', `${NUM[a]} květin.`, 'U řeky jich roste o', NUM[b], 'míň.', 'Kolik květin roste u řeky?'] }; },
];
const EASY = 6; // kolik úloh ze začátku seznamu patří do první úrovně
export function wordprobRound(stage, api, level = 1) {
  const t = pickNew(level === 1 ? TEMPLATES.slice(0, EASY) : TEMPLATES, (x) => `u:${TEMPLATES.indexOf(x)}`)(level === 1 ? 10 : 20);
  sayK(t.parts);
  api.guide.say(t.text, { silent: true });
  stage.append(h('div.pic', t.pic), h('div.card.readcard', { style: 'font-size:40px' }, h('span.letter', t.text), h('button.icon-btn.mini', { onclick: () => sayK(t.parts) }, '🔊')));
  numberButtons(stage, api, t.ans, numberChoices(t.ans, 0, 20), 'k:uloha', () => t.hint || 'Představ si to na korálcích. Přibývá, nebo ubývá?');
}
export function wordprob(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Hop hop! Slovní úlohy. Poslechni si příběh a spočítej ho.', round: (s, i, api) => wordprobRound(s, api, node.level) });
}

// --- Tvary (geometrická skříňka) ---
const SHAPES = {
  kruh: '<circle cx="50" cy="50" r="40"/>',
  'čtverec': '<rect x="12" y="12" width="76" height="76" rx="4"/>',
  'trojúhelník': '<path d="M50 10 L92 88 H8Z"/>',
  'obdélník': '<rect x="4" y="26" width="92" height="50" rx="4"/>',
};
const SHAPE_ACC = { kruh: 'kruh', 'čtverec': 'čtverec', 'trojúhelník': 'trojúhelník', 'obdélník': 'obdélník' };
const OBJECTS = { kruh: ['⚽', '🍪', '🕐'], 'čtverec': ['🧇', '🔲'], 'trojúhelník': ['🍕', '⛺', '📐'], 'obdélník': ['🚪', '📱', '📕'] };
const COLORS = ['#ff5fa2', '#3f6fd8', '#5fae5a', '#ffcf3a'];
export function shapesRound(stage, api, level = 1) {
  const names = Object.keys(SHAPES); const target = pickNew(names, (x) => `sh:${x}`);
  if (level === 1) {
    api.say(['Ukaž', `${SHAPE_ACC[target]}.`]);
    stage.append(h('div.row', ...shuffle(names).map((n, k) => {
      const c = h('button.card.shape', { html: `<svg viewBox="0 0 100 100"><g fill="${COLORS[k]}" stroke="#2a2233" stroke-width="5">${SHAPES[n]}</g></svg>` });
      c.addEventListener('click', () => { if (n === target) { c.classList.add('ok'); api.ok(`sh:${target}`, ['Ano!', `${target}.`]); } else { wiggle(c); api.miss(null, ['Tohle je', `${n}.`]); } });
      return c;
    })));
    return;
  }
  const others = shuffle(names.filter((n) => n !== target)).slice(0, 2);
  const opts = shuffle([[target, pick(OBJECTS[target])], ...others.map((n) => [n, pick(OBJECTS[n])])]);
  api.say(['Co má tvar:', `${target}?`]);
  stage.append(h('div.card.shape', { html: `<svg viewBox="0 0 100 100"><g fill="#fff3a8" stroke="#2a2233" stroke-width="5">${SHAPES[target]}</g></svg>` }));
  stage.append(h('div.row', ...opts.map(([n, e]) => {
    const c = h('button.card.emoji', e);
    c.addEventListener('click', () => { if (n === target) { c.classList.add('ok'); api.ok(`sh:${target}`, null, target); } else { wiggle(c); api.miss(null, ['To má tvar:', `${n}.`]); } });
    return c;
  })));
}
export function shapes(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: node.level === 1 ? 'Vrrr! Na tržišti prodávají i tvary. Kruh, čtverec, trojúhelník a obdélník.' : 'Hop hop! Tvary jsou všude kolem nás. Najdeme je!', round: (s, i, api) => shapesRound(s, api, node.level) });
}

const KINDS = {
  coins: (s, a) => coinsRound(s, a, pick([1, 2])), pay: (s, a) => payRound(s, a, pick([1, 2])),
  wordprob: (s, a) => wordprobRound(s, a, pick([1, 2])), shapes: (s, a) => shapesRound(s, a, pick([1, 2])),
};
export const marketBossRound = (stage, api, node) => KINDS[pick(node.kinds || Object.keys(KINDS))](stage, api);
export const MARKET = { coins, pay, wordprob, shapes };
