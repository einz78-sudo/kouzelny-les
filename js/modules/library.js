// Kouzelná knihovna – 2. kapitola čtení (průvodkyně Posypka).
// Montessori: spojování hlásek do slabik na pohyblivé abecedě, slova barevně po slabikách,
// kouzelná krabička (fonetická krabička: kartička ke správnému předmětu) a sebekontrola s nápovědou.
import { h, shuffle, pick, pickNew, wait, wiggle, cheer } from '../ui.js';
import { SYL_PICS, SYL_WORDS, LONG_WORDS, PHONO, PHONO_MORE, VOWELS } from '../data/syllables.js';
import { runExercise } from '../engine.js';
import { speak, sfx } from '../speech.js';
import { shine } from '../calm.js';
import { covered } from '../progress.js';
import { potion } from './potion.js';
import { plates } from '../tiles.js';

const say = (t) => speak(t, 'posypka');
const VOW = /[aeiouyáéíóúůýě]/g;
const consOf = (syl) => syl.replace(VOW, '');
const okSyl = (syl, known) => [...consOf(syl)].every((c) => known.includes(c));
const L = (t) => h('span.letter', t); // slovo
const P = (t) => h('span.letter', ...plates(t)); // písmeno nebo slabika na destičkách
// Slovo barevně po slabikách (červená, modrá…), jak se to dělá v montessori třídě.
const colored = (syls) => h('span.letter.syls', ...syls.map((s, k) => h('span', { class: k % 2 ? 'sb' : 'sa' }, s)));
const join = (syls) => syls.join('');

function sylPool(known) { return Object.keys(SYL_PICS).filter((s) => okSyl(s, known)); }
function wordPool(known) { const w = SYL_WORDS.filter(([syls]) => syls.every((s) => okSyl(s, known))); return w.length >= 4 ? w : SYL_WORDS.slice(0, 8); }

// --- Slabiky: hláska + hláska = slabika (třístupňová lekce) ---
export function syl(node) {
  // Posypka spojí jednu slabiku, dítě pak hledá jinou se stejnou souhláskou: [předvedená, hledaná].
  const syls = node.cons.flatMap((c) => { const [a, b, x, y] = shuffle(VOWELS).map((v) => c + v); return [[a, x], [b, y]]; });
  runExercise({
    area: node.area, node, rounds: syls.length,
    intro: 'Mňau! Vítej v kouzelné knihovně! Když dáš dvě písmenka k sobě, vznikne slabika.',
    round: (stage, i, api) => new Promise((resolve) => {
      const [s, ask] = syls[i]; const c = consOf(s); const v = s.slice(c.length);
      const a = h('div.card.slide-l', P(c)); const b = h('div.card.slide-r', P(v));
      const pair = h('div.row.joinrow', a, b);
      const go = h('button.btn.big.pink', 'Dál ➜');
      stage.append(pair, go);
      const tell = async () => { pair.classList.remove('joined'); await wait(150); pair.classList.add('joined'); say([`${s}.`]); };
      pair.addEventListener('click', () => { sfx.tap(); tell(); });
      api.guide.say('Poslouchej, jak se písmenka spojí. Ťukni na ně a uslyšíš to znovu.', { silent: true });
      tell();
      go.addEventListener('click', () => {
        sfx.tap(); stage.replaceChildren();
        const opts = shuffle([ask, s, ...shuffle(sylPool(node.known).filter((x) => x !== s && x !== ask && (consOf(x) === c || x.slice(-1) === ask.slice(-1)))).slice(0, 1)]);
        say(['Ukaž mi', `${ask}.`]);
        stage.append(h('div.row', ...opts.map((o) => {
          const k = h('button.card', P(o));
          k.addEventListener('click', () => {
            if (o === ask) { k.classList.add('ok'); api.ok(`s:${ask}`, ['Ano!', `${ask}.`]); resolve(); } else { wiggle(k); api.miss(`s:${ask}`, ['Tohle je', `${o}.`, 'Najdi', `${ask}.`]); }
          });
          return k;
        })), h('button.icon-btn', { onclick: () => say(`${ask}.`) }, '🔊'));
      });
    }),
  });
}

// Obrázky, které dítě může číst dvojím způsobem (muž je i táta, vajíčko je i vejce): spolu v nabídce nebudou.
const CLASH = { ta: 'mu', mu: 'ta', va: 've', ve: 'va' };
// --- Slabika a obrázek: přečti slabiku a najdi obrázek, který jí začíná ---
export function sylpicRound(stage, api, known) {
  const pool = sylPool(known);
  const s = pickNew(pool, (x) => `s:${x}`);
  const others = shuffle(pool.filter((x) => x !== s && CLASH[s] !== x && SYL_PICS[x][1] !== SYL_PICS[s][1])).slice(0, 2);
  const opts = shuffle([s, ...others]);
  api.say('Přečti slabiku a najdi obrázek, který tak začíná.');
  stage.append(h('div.card', { style: 'height:auto;padding:12px 44px' }, h('div.huge.letter', ...plates(s))));
  stage.append(h('div.row', ...opts.map((o) => {
    const c = h('button.card.emoji', SYL_PICS[o][1]);
    c.addEventListener('click', () => {
      if (o === s) { c.classList.add('ok'); api.ok(`s:${s}`, ['Ano!', `${SYL_PICS[s][0]}.`], s); } else { wiggle(c); api.miss(`s:${s}`, ['Tohle je', `${SYL_PICS[o][0]}.`, 'Zkus jiný obrázek.'], { help: ['Poslouchej:', `${SYL_PICS[s][0]}.`], slow: `${SYL_PICS[s][0]}.` }); }
    });
    return c;
  })));
}
export function sylpic(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: 'Prrr. Každý obrázek začíná nějakou slabikou. Najdeš ji?', round: (s, i, api) => sylpicRound(s, api, node.known) });
}

// --- Slož slovo ze slabik (pohyblivé slabiky) ---
export function sylbuildRound(stage, api, known, words) {
  return new Promise((resolve) => {
    const [syls, pic] = pickNew(words || wordPool(known || 'mlsptvnkdrbhzcj'.split('')), ([x]) => `wb:${join(x)}`);
    const w = join(syls);
    const extra = shuffle(Object.keys(SYL_PICS).filter((x) => !syls.includes(x))).slice(0, 2);
    const tiles = shuffle([...syls, ...extra]);
    let pos = 0;
    const slots = syls.map(() => h('div.slot.wide'));
    const hear = () => say(`${w}.`);
    const restart = () => { pos = 0; slots.forEach((s) => { s.textContent = ''; s.classList.remove('filled', 'pop', 'sa', 'sb'); }); buttons.forEach((b) => b.classList.remove('gone', 'shining')); };
    const buttons = tiles.map((t) => {
      const c = h('button.card.wide', L(t));
      c.addEventListener('click', async () => {
        if (c.classList.contains('gone') || pos === syls.length) return;
        if (t === syls[pos]) {
          sfx.pop(); slots[pos].textContent = t; slots[pos].classList.add('filled', 'pop', pos % 2 ? 'sb' : 'sa'); c.classList.add('gone');
          say(`${t}.`); pos++;
          if (pos === syls.length) { await wait(400); await api.ok(`wb:${w}`, ['Ano!', `${w}.`]); resolve(); }
        } else {
          wiggle(c);
          api.miss(null, ['Poslouchej:', `${w}.`, 'Kterou slabiku slyšíš teď?'], {
            restart, again: ['Nevadí. Zkus to znovu:', `${w}.`], slow: `${w}.`, hide: `${w}.`,
            hint: () => shine(buttons.find((b, k) => tiles[k] === syls[pos] && !b.classList.contains('gone'))),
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
    api.guide.say('Poslechni si slovo a slož ho ze slabik.', { silent: true });
    say(['Slož slovo', `${w}.`]);
  });
}
export function sylbuild(node) {
  runExercise({ area: node.area, node, rounds: 4, intro: 'Mňau! Trpaslík nám rozházel slabiky. Poskládáme z nich slova!', round: (s, i, api) => sylbuildRound(s, api, node.known) });
}

// --- Dlouhá slova: přečti a ukaž obrázek ---
export function longRound(stage, api, level = 1) {
  const list = LONG_WORDS[level];
  const [syls, pic] = pickNew(list, ([x]) => `wd:${join(x)}`);
  const others = shuffle(list.filter(([s]) => s !== syls)).slice(0, 2);
  const opts = shuffle([[syls, pic], ...others]);
  api.say('Přečti dlouhé slovo po slabikách a ukaž obrázek.');
  stage.append(h('div.card', { style: 'height:auto;padding:16px 36px;font-size:96px' }, level === 1 ? colored(syls) : L(join(syls))));
  stage.append(h('div.row', ...opts.map(([os, op]) => {
    const c = h('button.card.emoji', op);
    c.addEventListener('click', () => {
      if (os === syls) { c.classList.add('ok'); api.ok(`wd:${join(syls)}`, ['Ano!', `${join(syls)}.`]); } else { wiggle(c); api.miss(null, ['Tohle je', `${join(os)}.`, 'Přečti to ještě jednou, slabiku po slabice.'], { help: ['Poslouchej:', `${join(syls)}.`], slow: `${join(syls)}.` }); }
    });
    return c;
  })));
}
export function long(node) {
  runExercise({ area: node.area, node, rounds: 5, intro: node.level === 1 ? 'Prrr. Dlouhá slova čteme po slabikách. Barvičky ti pomůžou.' : 'Mňau! Teď bez barviček. Zvládneš to!', round: (s, i, api) => longRound(s, api, node.level) });
}

// --- Kouzelná krabička: tři kartičky se slovy a tři předměty, přiřaď je ---
export function objboxRound(stage, api) {
  return new Promise((resolve) => {
    const all = [...SYL_WORDS, ...LONG_WORDS[1]].filter((x, k, arr) => arr.findIndex((y) => join(y[0]) === join(x[0])) === k);
    const pool = [0, 1, 2].map(() => pickNew(all, ([x]) => `wd:${join(x)}`));
    let picked = null; let done = 0;
    const cards = shuffle(pool).map(([syls]) => {
      const c = h('button.card.wordcard', L(join(syls)));
      c.addEventListener('click', () => {
        if (c.classList.contains('gone')) return;
        sfx.tap(); [...stage.querySelectorAll('.wordcard')].forEach((x) => x.classList.remove('sel'));
        c.classList.add('sel'); picked = [join(syls), c];
      });
      return c;
    });
    const pics = shuffle(pool).map(([syls, pic]) => {
      const p = h('button.card.emoji', pic);
      p.addEventListener('click', async () => {
        if (p.classList.contains('ok')) return;
        if (!picked) { api.guide.say('Nejdřív ťukni na kartičku se slovem.'); return; }
        if (picked[0] === join(syls)) {
          p.classList.add('ok'); picked[1].classList.add('gone'); sfx.pop(); say(`${join(syls)}.`); picked = null; done++;
          if (done === 3) { await wait(500); await api.ok(null, null, pool.map(([x]) => join(x)).join(', ')); resolve(); }
        } else { wiggle(p); api.miss(null, 'Přečti kartičku ještě jednou a podívej se na obrázky.', {
          restart: () => { picked = null; done = 0; [...cards, ...pics].forEach((x) => x.classList.remove('ok', 'gone', 'sel')); },
          help: ['Poslouchej:', `${picked[0]}.`], slow: `${picked[0]}.`,
        }); }
      });
      return p;
    });
    api.say('Ťukni na kartičku se slovem a pak na předmět, ke kterému patří.');
    stage.append(h('div.row', ...cards), h('div', { style: 'font-size:40px' }, '📦✨'), h('div.row', ...pics));
  });
}
export function objbox(node) {
  runExercise({ area: node.area, node, rounds: 3, intro: 'Mňau! V kouzelné krabičce jsou předměty a kartičky. Patří k sobě.', round: (s, i, api) => objboxRound(s, api) });
}

// --- Těžší slabiky: doplň do slova dě nebo de, ů nebo ú… ---
export function phonoRound(stage, api, set) {
  const [w, pic, right, wrong] = pickNew(PHONO[set], ([x]) => `ph:${x}`);
  const at = w.indexOf(right);
  const more = 'ůú'.includes(right) ? ['u'] : shuffle(PHONO_MORE[set].filter((x) => x !== right && x !== wrong)).slice(0, 2);
  const gap = h('span.gapbox', '?');
  api.say(['Poslouchej:', `${w}.`, 'Co patří do okénka?'], { hide: `${w}.` });
  stage.append(h('div.row', { style: 'align-items:center' }, h('button.pic', { onclick: () => say(`${w}.`) }, pic), h('button.icon-btn', { onclick: () => say(`${w}.`) }, '🔊')));
  stage.append(h('div.card', { style: 'height:auto;padding:12px 40px;font-size:96px' }, h('span.letter', w.slice(0, at), gap, w.slice(at + right.length))));
  stage.append(h('div.row', ...shuffle([right, wrong, ...more]).map((o) => {
    const c = h('button.card.wide', L(o));
    c.addEventListener('click', () => {
      if (o === right) { gap.textContent = right; gap.classList.add('ok'); c.classList.add('ok'); api.ok(`ph:${right}`, ['Ano!', `${w}.`]); } else {
        wiggle(c);
        const rule = right.length === 2 && o[0] !== right[0] ? 'Poslechni si slovo ještě jednou. Kterou hláskou ta slabika začíná?' : right === 'ů' ? 'Uprostřed slova píšeme u s kroužkem.' : right === 'ú' ? 'Na začátku slova píšeme u s čárkou.' : set === 2 ? `Píše se to jinak, než se to říká. Píšeme ${right}.` : `Slyšíš to měkce. Píšeme ${right}.`;
        api.miss(`ph:${right}`, rule);
      }
    });
    return c;
  })));
}
export function phono(node) {
  const intro = { 1: 'Mňau! Dě, tě, ně se čtou měkce. Poslouchej pozorně.', 2: 'Prrr. Bě, pě, vě, mě. Píše se to jinak, než se to říká!', 3: 'Mňau! Slabiky di, ti, ni se čtou měkce.', 4: 'Mňau! Píše se u s kroužkem, nebo s čárkou?' }[node.set];
  runExercise({ area: node.area, node, rounds: 5, intro, round: (s, i, api) => phonoRound(s, api, node.set) });
}

const KINDS = {
  syl: (s, a, n) => sylpicRound(s, a, n.known || 'mlsptvnkdrbhzcj'.split('')),
  sylpic: (s, a, n) => sylpicRound(s, a, n.known || 'mlsptvnkdrbhzcj'.split('')),
  sylbuild: (s, a, n) => sylbuildRound(s, a, n.known),
  long: (s, a) => longRound(s, a, pick([1, 2])),
  objbox: (s, a) => objboxRound(s, a),
  phono: (s, a) => phonoRound(s, a, pick([1, 2, 3, 4].filter((k) => covered('library', (n) => n.type === 'phono' && n.set === k)))),
};
export const libraryBossRound = (stage, api, node) => KINDS[pick(node.kinds || Object.keys(KINDS))](stage, api, node);
export const LIBRARY = { syl, sylpic, sylbuild, long, objbox, phono, potion };
