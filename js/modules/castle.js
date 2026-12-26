// Pohádkový hrad – 3. kapitola čtení (průvodkyně Posypka).
// Montessori: čtení s porozuměním přes příkazové kartičky („přečti a udělej“), skládání vět
// a krátké pohádky. Dítě čte samo, hlas pomůže jen na požádání (🔊).
import { h, shuffle, pick, pickNew, wait, wiggle } from '../ui.js';
import { SENTENCES, BOARD, COMMANDS, STORIES } from '../data/stories.js';
import { runExercise } from '../engine.js';
import { stat } from '../state.js';
import { speak, tell, sfx } from '../speech.js';
import { recordBox, TALE } from '../readaloud.js';
import { shine } from '../calm.js';
import { tale } from './tale.js';

const say = (t) => speak(t, 'posypka');
const readCard = (text, big = 58, audio = true) => h('div.card.readcard', { style: `font-size:${big}px` }, h('span.letter', text), audio ? h('button.icon-btn.mini', { onclick: (e) => { e.stopPropagation(); say(text); } }, '🔊') : null);

// Větu si dítě nejdřív zkusí přečíst samo: reproduktor se u ní objeví až po první chybě.
const laterAudio = (card, text) => () => { if (!card.querySelector('.mini')) card.append(h('button.icon-btn.mini.pop', { onclick: (e) => { e.stopPropagation(); say(text); } }, '🔊')); };

// --- Přečti větu a ukaž obrázek ---
export function sentenceRound(stage, api, level = 1) {
  const [text, pic, others] = pickNew(SENTENCES[level], ([t]) => `se:${t}`);
  api.say('Přečti větu a ukaž obrázek, který k ní patří.');
  const card = readCard(text, level === 1 ? 64 : 52, false); const help = laterAudio(card, text);
  stage.append(card);
  stage.append(h('div.row', ...shuffle([pic, ...others]).map((o) => {
    const c = h('button.card.emoji.scenecard', o);
    c.addEventListener('click', () => {
      if (o === pic) { c.classList.add('ok'); api.ok(`se:${text}`, ['Ano!', text], text); } else { wiggle(c); help(); api.miss(null, 'Přečti větu ještě jednou, slovo po slovu.', { help: ['Poslouchej:', text], slow: text }); }
    });
    return c;
  })));
}
export function sentence(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: node.level === 1 ? 'Mňau! Vítej v pohádkovém hradě! Tady se čtou celé věty.' : 'Prrr. Teď delší věty. Čti pomalu, nikam nespěcháme.', round: (s, i, api) => sentenceRound(s, api, node.level) });
}

// --- Příkazové kartičky: přečti a udělej ---
export function commandRound(stage, api, level = 1) {
  return new Promise((resolve) => {
    const [text, targets, anyOrder] = pickNew(COMMANDS[level], ([t]) => `cm:${t}`);
    let left = [...targets];
    api.say('Přečti kartičku a udělej, co se v ní píše.');
    stage.append(readCard(text, level === 1 ? 56 : 44, false));
    const items = shuffle(BOARD); const buttons = items.map((o) => {
      const c = h('button.card.emoji', o);
      c.addEventListener('click', async () => {
        if (c.classList.contains('ok')) return;
        if (anyOrder ? left.includes(o) : o === left[0]) {
          c.classList.add('ok'); sfx.pop(); left = left.filter((x) => x !== o);
          if (!left.length) { await api.ok(`cm:${text}`, null, text); resolve(); }
        } else { wiggle(c); api.miss(null, 'Mňau, přečti kartičku ještě jednou.', {
          restart: () => { left = [...targets]; buttons.forEach((b) => b.classList.remove('ok', 'shining')); }, hint: () => shine(buttons[items.indexOf(left[0])]),
        }); }
      });
      return c;
    });
    stage.append(h('div.board', ...buttons));
  });
}
export function command(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Mňau! Kouzelné příkazy. Přečti kartičku a udělej, co říká. Nahlas ti ji neřeknu, to je kouzlo!', round: (s, i, api) => commandRound(s, api, node.level) });
}

// --- Slož větu ze slov ---
export function orderRound(stage, api) {
  return new Promise((resolve) => {
    const [text, pic] = pickNew(SENTENCES[1].filter(([t]) => t.split(' ').length >= 3), ([t]) => `so:${t}`);
    const words = text.replace('.', '').split(' ');
    // Čeština dovolí i sloveso na konci („Sova na stromě sedí“).
    const orders = [words, [words[0], ...words.slice(2), words[1]]]; const laid = [];
    let pos = 0;
    const slots = words.map(() => h('div.slot.word'));
    const tiles = shuffle(words); const buttons = tiles.map((w) => {
      const c = h('button.card.wordcard', h('span.letter', w));
      c.addEventListener('click', async () => {
        if (c.classList.contains('gone')) return;
        if (orders.some((o) => o[pos] === w && laid.every((x, k) => x === o[k]))) {
          laid.push(w);
          sfx.pop(); slots[pos].textContent = w + (pos === words.length - 1 ? '.' : ''); slots[pos].classList.add('filled', 'pop'); c.classList.add('gone'); pos++;
          if (pos === words.length) { await wait(300); await api.ok(`so:${text}`, laid.every((x, k) => x === words[k]) ? ['Ano!', text] : null, `${laid.join(' ')}.`); resolve(); }
        } else { wiggle(c); api.miss(null, pos === 0 ? 'Věta začíná velkým písmenem.' : 'Podívej se na obrázek. Co se děje dál?', {
          restart: () => { pos = 0; laid.length = 0; slots.forEach((s) => { s.textContent = ''; s.classList.remove('filled', 'pop'); }); buttons.forEach((b) => b.classList.remove('gone', 'shining')); },
          again: 'Věta začíná velkým písmenem.',
          hint: () => shine(buttons.find((b, k) => !b.classList.contains('gone') && orders.some((o) => o[pos] === tiles[k] && laid.every((x, n) => x === o[n])))),
        }); }
      });
      return c;
    });
    stage.append(h('div.pic', pic), h('div.slots', ...slots), h('div.row.tiles', ...buttons));
    api.say('Trpaslík rozházel slova. Slož z nich větu k obrázku.');
  });
}
export function order(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Prrr. Věta začíná velkým písmenem a končí tečkou. Poskládáme ji!', round: (s, i, api) => orderRound(s, api) });
}

// --- Pohádka a otázky ---
function questionRound(stage, api, st, qi, showText = false) {
  const [q, answers] = st.q[qi];
  if (showText) stage.append(h('div.storytext.small', ...st.text.map((t) => h('span', t + ' '))));
  const card = readCard(q, 48, false); const help = laterAudio(card, q);
  stage.append(card);
  const options = shuffle(answers); const buttons = options.map((a) => {
    const c = h('button.card.wordcard', h('span.letter', a));
    c.addEventListener('click', () => {
      if (a === answers[0]) { c.classList.add('ok'); api.ok(null); } else { wiggle(c); help(); api.miss(null, 'Najdi to v pohádce. Je to tam napsané.', { hint: () => shine(buttons[options.indexOf(answers[0])]) }); }
    });
    return c;
  });
  stage.append(h('div.row', ...buttons));
  api.say('Přečti otázku a vyber odpověď.');
}
export function story(node) {
  const st = STORIES[node.story];
  runExercise({
    area: node.area, node, rounds: 1 + st.q.length,
    intro: ['Mňau! Pohádka', `${st.title}.`, 'Přečti si ji sama. Když budeš chtít, ťukni na reproduktor.'],
    round: (stage, i, api) => {
      if (i === 0) {
        return new Promise((resolve) => {
          let alone = true; // bez reproduktoru; vidí to rodič v koutku
          const done = h('button.btn.big.pink', '📖 Přečetla jsem');
          const lines = st.text.map((t) => h('span', t + ' '));
          const follow = (k) => lines.forEach((l, n) => l.classList.toggle('reading-now', n === k)); // věta, která se právě čte
          const row = h('div.storyrow', h('button.icon-btn', { 'aria-label': 'Přečíst nahlas', onclick: () => { alone = false; tell(st.text, 'posypka', follow); } }, '🔊'), done);
          stage.append(h('div.pic.storypic', st.pic), h('div.storytext', ...lines), row);
          // Nejdřív si ji přečte potichu, potom ji celou nahraje.
          done.addEventListener('click', async () => {
            sfx.tap(); follow(-1); stat(`st:${st.title}`, alone);
            const box = recordBox({ label: `Pohádka: ${st.title}`, shortest: 4000, texts: TALE, say: (t, o) => api.say(t, o) });
            row.replaceChildren(box.el); api.say('A teď mi ji přečti nahlas a nahraj ji. Ťukni na mikrofon.');
            await box.done; await api.ok(null, 'Prrr, krásně! Teď ti položím otázky.'); resolve();
          });
        });
      }
      return questionRound(stage, api, st, i - 1, true);
    },
  });
}

const KINDS = {
  sentence: (s, a) => sentenceRound(s, a, pick([1, 2])),
  command: (s, a) => commandRound(s, a, pick([1, 2])),
  order: (s, a) => orderRound(s, a),
  storyq: (s, a) => { const st = pick(STORIES); return questionRound(s, a, st, pick(st.q.map((_, k) => k)), true); },
};
export const castleBossRound = (stage, api, node) => KINDS[pick(node.kinds || Object.keys(KINDS))](stage, api);
export const CASTLE = { sentence, command, order, story, tale };
