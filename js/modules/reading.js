// Světlinka písmen – čtení (průvodkyně Posypka).
// Montessori: třístupňová lekce, hlásky, pohyblivá abeceda, sebekontrola s nápovědou.
import { h, shuffle, pickNew, pick, chance, wait, wiggle, cheer } from '../ui.js';
import { LETTER_INFO, UPPER, wordsFor, othersFor, withLetters, actionsFor, DOES, tokenize, base, ALL_LETTERS } from '../data/letters.js';
import { runExercise } from '../engine.js';
import { speak, sfx } from '../speech.js';
import { shine } from '../calm.js';
import { fireflyRound, hideRound } from './play.js';
import { plates } from '../tiles.js';

const L = (t) => h('span.letter', t); // slovo
const P = (t) => h('span.letter', ...plates(t)); // jedno písmeno na destičce
const say = (api, t) => speak(t, 'posypka');
const soundOf = (l) => LETTER_INFO[l]?.sound || l;

function choices(correct, pool, n = 3) {
  const others = shuffle(pool.filter((x) => x !== correct)).slice(0, n - 1);
  return shuffle([correct, ...others]);
}

// --- Třístupňová lekce ---
export function intro(node) {
  const letters = node.letters;
  runExercise({
    area: 'reading', node, rounds: letters.length * 2,
    intro: 'Mňau! Ahoj {jmeno}! Ukážu ti nová malá písmenka.',
    round: (stage, i, api) => {
      const l = letters[Math.floor(i / 2)];
      const info = LETTER_INFO[l];
      if (i % 2 === 0) {
        // 1. stupeň: „Tohle je…“
        return new Promise((resolve) => {
          const big = h('div.card', { style: 'height:auto;padding:10px 40px' }, h('div.huge.letter', ...plates(l)));
          const pic = h('div.pic', info.pic);
          const go = h('button.btn.big.pink', 'Dál ➜');
          stage.append(h('div.row', { style: 'align-items:center' }, big, pic), h('div', { style: 'font-size:30px;font-weight:800' }, `Velké ${UPPER(l)} už znáš, tohle je malé ${l}.`), go);
          const tell = () => api.say(['Tohle je', `${soundOf(l)}.`, 'Jako', `${info.word}.`]);
          big.addEventListener('click', () => { sfx.tap(); cheer(big); tell(); });
          tell();
          go.addEventListener('click', () => {
            sfx.tap();
            // 2. stupeň: „Ukaž mi…“
            stage.replaceChildren();
            const opts = choices(l, letters, Math.min(3, letters.length));
            api.say(['Ukaž mi', `${soundOf(l)}.`]);
            stage.append(h('div.row', ...opts.map((o) => {
              const c = h('button.card', P(o));
              c.addEventListener('click', () => {
                if (o === l) { c.classList.add('ok'); api.ok(`r:${l}`, null, l); resolve(); } else { wiggle(c); api.miss(`r:${l}`, ['Tohle je', `${soundOf(o)}.`, 'Najdi', `${soundOf(l)}.`]); }
              });
              return c;
            })));
          });
        });
      }
      // 3. stupeň: „Co je tohle?“ – vyber obrázek, ve kterém je tahle hláska. V jiném slově z nabídky být nesmí (autobus má taky o).
      const opts = choices(l, letters.filter((x) => x === l || !tokenize(LETTER_INFO[x].try[0]).map(base).includes(l)), 3);
      // Obrázky jsou jiné než ty, které předtím ukázala Posypka, takže si dítě hlásku musí najít samo.
      const [word] = info.try;
      api.say('Co je tohle? Ukaž obrázek, který k tomu písmenku patří.');
      stage.append(h('div.card', { style: 'height:auto;padding:10px 40px' }, h('div.huge.letter', ...plates(l))));
      stage.append(h('div.row', ...opts.map((o) => {
        const c = h('button.card.emoji', LETTER_INFO[o].try[1]);
        c.addEventListener('click', () => {
          if (o === l) { c.classList.add('ok'); api.ok(`r:${l}`, ['Ano!', `${soundOf(l)}.`, 'Jako', `${word}.`], l); } else { wiggle(c); api.miss(`r:${l}`, ['To je', `${LETTER_INFO[o].try[0]}.`, 'Zkus jiný obrázek.']); }
        });
        return c;
      })));
    },
  });
}

// --- Velké a malé ---
export function pairsRound(stage, api, letters, known) {
  const l = pickNew(letters, (x) => `r:${x}`);
  const upToLow = chance(0.6);
  const pool = [...new Set([...letters, ...known])];
  const opts = choices(l, pool, 4);
  const shown = upToLow ? UPPER(l) : l;
  api.say(upToLow ? 'Najdi malé písmenko k velkému.' : 'Najdi velké písmenko k malému.');
  stage.append(h('div.card', { style: 'height:auto;padding:10px 40px;background:#fff3a8' }, h('div.huge.letter', ...plates(shown))));
  stage.append(h('div.row', ...opts.map((o) => {
    const c = h('button.card', P(upToLow ? o : UPPER(o)));
    c.addEventListener('click', () => {
      if (o === l) { c.classList.add('ok'); say(api, `${soundOf(l)}.`); api.ok(`r:${l}`, null, `${UPPER(l)} ${l}`); } else { wiggle(c); api.miss(`r:${l}`, ['Tohle je', `${soundOf(o)}.`, 'Hledáme', `${soundOf(l)}.`]); }
    });
    return c;
  })));
}

export function pairs(node) {
  runExercise({
    area: 'reading', node, rounds: 6,
    intro: 'Mrrr. Velká písmenka znáš. Najdeme k nim kamarády, malá písmenka!',
    round: (stage, i, api) => (i % 2 ? pairsRound : fireflyRound)(stage, api, node.letters, node.known),
  });
}

// Slova pro jedno kolo: každé druhé (první, třetí…) má v sobě některé z nových písmen.
function asked(node, i, fits = () => true) {
  const all = wordsFor(node.known).filter(([w]) => fits(w)); const fresh = withLetters(all, node.letters || []);
  return i % 2 === 0 && fresh.length >= 2 ? fresh : all;
}
const short = (w) => tokenize(w).length <= 5; // na skládání z písmenek

// --- Přečti a ukaž ---
export function readRound(stage, api, known, ask = wordsFor(known)) {
  const words = wordsFor(known);
  const [w, pic] = pickNew(ask, ([x]) => `wd:${x}`);
  const others = shuffle(othersFor(words, w)).slice(0, 2);
  const opts = shuffle([[w, pic], ...others]);
  api.say('Přečti slovo a ukaž správný obrázek.');
  stage.append(h('div.card', { style: 'height:auto;padding:16px 44px;font-size:110px' }, L(w)));
  stage.append(h('div.row', ...opts.map(([ow, op]) => {
    const c = h('button.card.emoji', op);
    c.addEventListener('click', () => {
      if (ow === w) { c.classList.add('ok'); api.ok(`wd:${w}`, ['Ano!', `${w}.`]); } else { wiggle(c); api.miss(null, ['Tohle je', `${ow}.`, 'Přečti to ještě jednou, pomalu, písmenko po písmenku.'], { help: ['Poslouchej:', `${w}.`], slow: `${w}.` }); }
    });
    return c;
  })));
}

export function read(node) {
  runExercise({
    area: 'reading', node, rounds: 5,
    intro: 'Prrr. Teď budeš číst ty, {jmeno}! Já jen poslouchám a předu.',
    round: (stage, i, api) => (i % 2 ? readRound : hideRound)(stage, api, node.known, asked(node, i)),
  });
}

// --- Pohyblivá abeceda: slyšíš slovo a skládáš ho z písmenek ---
export function buildRound(stage, api, known, ask = wordsFor(known).filter(([w]) => short(w))) {
  return new Promise((resolve) => {
    const [w, pic] = pickNew(ask, ([x]) => `wb:${x}`);
    const toks = tokenize(w);
    const distract = shuffle(known.filter((k) => !toks.map(base).includes(k))).slice(0, 2);
    const tiles = shuffle([...toks, ...distract]);
    let pos = 0;
    const slots = toks.map(() => h('div.slot'));
    const hear = () => say(api, `${w}.`);
    const restart = () => { pos = 0; slots.forEach((s) => { s.textContent = ''; s.classList.remove('filled', 'pop'); }); buttons.forEach((b) => b.classList.remove('gone', 'shining')); };
    const buttons = tiles.map((t) => {
      const c = h('button.card', P(t));
      c.addEventListener('click', async () => {
        if (c.classList.contains('gone') || pos === toks.length) return;
        if (t === toks[pos]) {
          sfx.pop(); slots[pos].replaceChildren(...plates(t)); slots[pos].classList.add('filled', 'pop'); c.classList.add('gone');
          speak(`${soundOf(base(t))}.`, 'posypka');
          pos++;
          if (pos === toks.length) { await wait(400); await api.ok(`wb:${w}`, ['Ano!', `${w}.`]); resolve(); }
        } else {
          wiggle(c);
          const l = base(toks[pos]);
          api.miss(`r:${l}`, ['Poslouchej:', `${w}.`, 'Jaké písmenko tam slyšíš teď?'], {
            restart, again: ['Nevadí. Zkus to znovu:', `${w}.`], slow: `${w}.`, hide: `${w}.`,
            hint: () => shine(buttons.find((b, k) => tiles[k] === toks[pos] && !b.classList.contains('gone'))), help: ['Poslouchej:', `${w}.`, 'Hledáme', `${soundOf(l)}.`],
          });
        }
      });
      return c;
    });
    stage.append(
      h('div.row', { style: 'align-items:center' }, h('button.pic', { onclick: hear }, pic), h('button.icon-btn', { onclick: hear }, '🔊')),
      h('div.slots', ...slots),
      h('div.row.tiles', ...buttons),
    );
    api.guide.say('Poslechni si slovo a slož ho z písmenek.', { silent: true });
    say(api, ['Slož slovo', `${w}.`]);
  });
}

export function build(node) {
  runExercise({
    area: 'reading', node, rounds: 4,
    intro: 'Mňau! Tady je pohyblivá abeceda. Poslechni si slovo a poskládej ho.',
    round: (stage, i, api) => buildRound(stage, api, node.known, asked(node, i, short)),
  });
}

// --- Přečti a udělej: dvě slova na kartičce, dítě najde zvířátko a dá mu, co má dělat (montessori příkazové kartičky) ---
export function actRound(stage, api, node, i = 1) {
  return new Promise((resolve) => {
    const all = actionsFor(node.known); const fresh = withLetters(all, node.letters || []);
    const [text, pic, does] = pickNew(i % 2 === 0 && fresh.length >= 4 ? fresh : all, ([t]) => `do:${t}`);
    const animals = [...new Set(all.map((x) => x[1]))]; const verbs = [...new Set(all.map((x) => x[2]))];
    let busy = false; const found = new Set();
    const row = (cls, right, pool, face) => h(`div.row.${cls}`, ...choices(right, pool).map((o) => {
      const c = h('button.card.emoji', face(o));
      c.addEventListener('click', async () => {
        if (busy || found.has(cls)) return;
        if (o !== right) { wiggle(c); api.miss(null, 'Přečti to ještě jednou, pomalu, písmenko po písmenku.', { help: ['Poslouchej:', `${text}.`], slow: `${text}.` }); return; }
        found.add(cls); c.classList.add('ok'); sfx.pop();
        if (found.size < 2) return;
        busy = true; await wait(350);
        rows.forEach((r) => r.remove()); // zvířátko to opravdu udělá
        stage.append(h('div.doit', { 'data-does': does }, h('span.emoji.do-pic', pic), h('span.emoji.do-act', DOES[does])));
        await wait(1300); await api.ok(`do:${text}`, null, text); resolve();
      });
      return c;
    }));
    const rows = [row('do-who', pic, animals, (o) => o), row('do-what', does, verbs, (o) => DOES[o])];
    stage.append(h('div.card', { style: 'height:auto;padding:12px 44px;font-size:92px' }, L(text)), ...rows);
    api.say('Přečti kartičku. Najdi zvířátko a dej mu, co má dělat.');
  });
}
export function act(node) {
  runExercise({
    area: 'reading', node, rounds: 5,
    intro: 'Mňau! Přečti, kdo a co dělá. Pak to zvířátko opravdu udělá!',
    round: (stage, i, api) => actRound(stage, api, node, i),
  });
}

// Strážce a záchrana: písmenka, čtení a skládání. Které je na řadě, řekne node.kinds (js/modules/boss.js).
export const READING_KINDS = (node) => (node.type === 'rescue' && node.known.length < 8 ? ['pairs'] : ['pairs', 'read', 'build', ...(node.type === 'boss' ? ['act'] : [])]);
export const readingBossRound = (stage, api, node) => {
  const kind = pick(node.kinds || READING_KINDS(node)); const i = chance(0.5) ? 0 : 1;
  if (kind === 'pairs') return (chance(0.5) ? pairsRound : fireflyRound)(stage, api, node.letters || node.known, node.known);
  if (kind === 'act') return actRound(stage, api, node, i);
  if (kind === 'read') return (chance(0.5) ? readRound : hideRound)(stage, api, node.known, asked(node, i));
  return buildRound(stage, api, node.known, asked(node, i, short));
};
