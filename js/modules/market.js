// Hodinářství – 3. kapitola počítání (průvodce Kumula). Dřív tu bylo tržiště; peníze teď učí přístav, klíče úkolů zůstaly.
// Montessori: hodiny, kterými se dá točit (čas patří k praktickému životu), slovní úlohy s obrázky
// a geometrické tvary (geometrická skříňka). Kontrola chyby: dítě samo vidí, kam ručička ukazuje.
import { h, shuffle, rand, wiggle, wait, pick, pickNew, chance } from '../ui.js';
import { runExercise } from '../engine.js';
import { speak, sfx } from '../speech.js';
import { covered } from '../progress.js';
import { NUM, numberChoices, numberButtons, form } from './math.js';
import { clock, setclock, later, clockRound, setClockRound, laterRound } from './clock.js';
import { recordBox, ANSWER } from '../readaloud.js';

const sayK = (t) => speak(t, 'kumula');
const korun = (n) => `${NUM[n]} ${form(n, 'koruna', 'koruny', 'korun')}`;

// --- Slovní úlohy ---
const was = (n) => (n >= 2 && n <= 4 ? 'byla' : 'bylo');
const fell = (n) => (n >= 2 && n <= 4 ? 'spadla' : 'spadlo');
const jablek = (n) => `${n === 1 ? 'jedno' : n === 2 ? 'dvě' : NUM[n]} ${form(n, 'jablko', 'jablka', 'jablek')}`;
const pusinek = (n) => `${n === 1 ? 'jednu' : n === 2 ? 'dvě' : NUM[n]} ${form(n, 'pusinku', 'pusinky', 'pusinek')}`;
const orisku = (n) => `${n === 1 ? 'jeden' : n === 2 ? 'dva' : NUM[n]} ${form(n, 'oříšek', 'oříšky', 'oříšků')}`;
const hub = (n) => `${n === 1 ? 'jedna' : n === 2 ? 'dvě' : NUM[n]} ${form(n, 'houba', 'houby', 'hub')}`;
// Čísla do úloh: do desítky, nebo tak, aby větší z čísel bylo přes deset.
// Přes desítku se počítá, jen když už dítě zkusilo přechod přes desítku na mostě. Jinak desítka zůstane celá: 12 + 5, 17 − 4.
const over = (type) => covered('bridge', (n) => n.type === type);
const plus = (max) => { const whole = max > 10 && !over('cross'); const sum = max > 10 ? rand(whole ? 12 : 11, whole ? 19 : max) : rand(4, max); const a = whole ? rand(10, sum - 2) : rand(2, sum - 2); return whole && chance(0.5) ? [sum - a, a] : [a, sum - a]; };
const minus = (max, low = 4) => { const whole = max > 10 && !over('crosssub'); const a = max > 10 ? rand(whole ? 12 : 11, whole ? 19 : max) : rand(low, max); return [a, rand(2, whole ? a - 10 : a - 1)]; };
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
// Celá odpověď ke každé úloze, ve stejném pořadí. Ukáže se, až dítě řekne a nahraje svoji.
const lone = (n, one, few) => (n === 1 || n > 4 ? one : few); // zbyla 1 houba, zbyly 2 houby, zbylo 5 hub
const ANSWERS = [
  (n) => `Věrka má ${n} ${form(n, 'oříšek', 'oříšky', 'oříšků')}.`,
  (n) => `Na stromě ${lone(n, 'zůstalo', 'zůstala')} ${n} ${form(n, 'jablko', 'jablka', 'jablek')}.`,
  (n) => `Dohromady mají ${n} ${form(n, 'pusinku', 'pusinky', 'pusinek')}.`,
  (n) => `Kumulovi ${form(n, 'zbyla', 'zbyly', 'zbylo')} ${n} ${form(n, 'houba', 'houby', 'hub')}.`,
  (n) => `Dál ${lone(n, 'pojede', 'pojedou')} ${n} ${form(n, 'člověk', 'lidé', 'lidí')}.`,
  (n) => `V pokladničce ${lone(n, 'bude', 'budou')} ${n} ${form(n, 'koruna', 'koruny', 'korun')}.`,
  (n) => `Líza má o ${n} ${form(n, 'houbu', 'houby', 'hub')} víc.`,
  (n) => `Ještě chybí ${n} ${form(n, 'dítě', 'děti', 'dětí')}.`,
  (n) => `Posypka udělala ${n} ${form(n, 'skok', 'skoky', 'skoků')}.`,
  (n) => `U řeky ${lone(n, 'roste', 'rostou')} ${n} ${form(n, 'květina', 'květiny', 'květin')}.`,
];
const EASY = 6; // kolik úloh ze začátku seznamu patří do první úrovně
// aloud = po spočítání řekne dítě celou odpověď a nahraje ji (u strážce ne, tam se jen počítá)
export function wordprobRound(stage, api, level = 1, aloud = false) {
  const chosen = pickNew(level === 1 ? TEMPLATES.slice(0, EASY) : TEMPLATES, (x) => `u:${TEMPLATES.indexOf(x)}`); const t = chosen(level === 1 ? 10 : 20);
  sayK(t.parts);
  api.guide.say(t.text, { silent: true });
  stage.append(h('div.pic', t.pic), h('div.card.readcard', { style: 'font-size:40px' }, h('span.letter', t.text), h('button.icon-btn.mini', { onclick: () => sayK(t.parts) }, '🔊')));
  numberButtons(stage, api, t.ans, numberChoices(t.ans, 0, 20), 'k:uloha', () => t.hint || 'Představ si to na korálcích. Přibývá, nebo ubývá?', undefined, aloud ? () => answerAloud(stage, api, ANSWERS[TEMPLATES.indexOf(chosen)](t.ans)) : null);
}
// Kontrola chyby: dítě porovná svoji nahranou odpověď s Kumulovou.
async function answerAloud(stage, api, sentence) {
  sfx.ok(); stage.querySelector('.numrow').classList.add('answered');
  const model = h('div.answer-model', { style: 'visibility:hidden' }, h('span', 'Třeba takhle: '), h('b.letter', sentence));
  const show = () => { model.style.visibility = 'visible'; model.classList.add('pop'); };
  const box = recordBox({ label: `Odpověď: ${sentence}`, texts: ANSWER, onRecorded: show, say: (t, o) => api.guide.say(t, o) });
  stage.append(model, box.el); api.guide.say('Ano, to je ono! Teď odpověz celou větou a nahraj ji.');
  await box.done; show(); await wait(box.el.querySelector('.rec-btn').hidden ? 1600 : 0);
}
export function wordprob(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Hop hop! Slovní úlohy. Poslechni si příběh a spočítej ho.', round: (s, i, api) => wordprobRound(s, api, node.level, true) });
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
  runExercise({ area: node.area, node, rounds: 5, intro: node.level === 1 ? 'Vrrr! Z tvarů se dají vyrobit hodiny. Kruh, čtverec, trojúhelník a obdélník.' : 'Hop hop! Tvary jsou všude kolem nás. Najdeme je!', round: (s, i, api) => shapesRound(s, api, node.level) });
}

const KINDS = {
  clock: (s, a) => clockRound(s, a), setclock: (s, a) => setClockRound(s, a), later: (s, a) => laterRound(s, a),
  wordprob: (s, a) => wordprobRound(s, a, pick([1, 2])), shapes: (s, a) => shapesRound(s, a, pick([1, 2])),
};
export const marketBossRound = (stage, api, node) => KINDS[pick(node.kinds || Object.keys(KINDS))](stage, api);
export const MARKET = { clock, setclock, later, wordprob, shapes };
