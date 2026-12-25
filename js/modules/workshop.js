// Dílna: věci do domečku si dítě samo vyrobí. Nic se neplatí, prací je samotné navlékání, počítání, čtení a psaní.
// Montessori: praktický život, lísteček s návodem a kontrola chyby v materiálu (korálky se porovnají s lístečkem).
import { h, show, guide, wait, shuffle, pick, rand, wiggle, cheer, confetti } from '../ui.js';
import { stat } from '../state.js';
import { maxChapter } from '../progress.js';
import { LETTER_INFO, base, tokenize } from '../data/letters.js';
import { CURSIVE } from '../data/cursive.js';
import { speak, sfx, stop } from '../speech.js';
import { form, showCount, numberChoices, NUM } from './math.js';
import { writeLetter } from './writing.js';
import { numbers, plates } from '../tiles.js';

const COLORS = [
  { id: 'zluta', css: '', f: ['žlutý', 'žluté', 'žlutých'] },
  { id: 'modra', css: 'blue', f: ['modrý', 'modré', 'modrých'] },
  { id: 'ruzova', css: 'pink', f: ['růžový', 'růžové', 'růžových'] },
];
const bead = (c, n) => form(n, c.f[0], c.f[1], c.f[2]);
const koralky = (n) => form(n, 'korálek', 'korálky', 'korálků');
const num = (n) => ({ 1: 'jeden', 2: 'dva' }[n] || NUM[n]);

// Kolik korálků: podle toho, kam už se v lese došlo.
function recipe() {
  const ch = maxChapter();
  // druhé číslo nejvýš 7: na větší počty nejsou nahrané lístečky
  const a = ch === 1 ? rand(3, 6) : rand(5, 9); const b = ch === 1 ? rand(1, 10 - a) : rand(11 - a, 7);
  const [c1, c2] = shuffle(COLORS);
  return [[c1, a], [c2, b]];
}

// 1. krok: navlékni korálky podle lístečku
function beadsStep(stage, say, parts) {
  return new Promise((resolve) => {
    const string = h('div.bead-row.string');
const cap = (t) => t[0].toUpperCase() + t.slice(1);
    const [[c1, n1], [c2, n2]] = parts;
    const read = [`${cap(num(n1))} ${bead(c1, n1)}`, `a ${num(n2)} ${bead(c2, n2)} ${koralky(n2)}.`];
    const dots = (c) => h('span.bead.mini' + (c.css ? '.' + c.css : ''));
    const note = h('div.card.readcard.note',
      h('span.letter', `${parts[0][1]} ${bead(...parts[0])} `, dots(parts[0][0]), ` a ${parts[1][1]} ${bead(...parts[1])} `, dots(parts[1][0])),
      h('button.icon-btn.mini', { onclick: () => speak(read, 'posypka') }, '🔊'));
    const have = {};
    const add = (c) => {
      if (string.children.length >= 20) return;
      string.querySelectorAll('.num').forEach((x) => { x.classList.remove('num'); x.textContent = ''; });
      const el = h('div.bead' + (c.css ? '.' + c.css : '')); have[c.id] = (have[c.id] || 0) + 1; sfx.pop();
      el.addEventListener('click', () => { have[c.id]--; el.remove(); sfx.tap(); });
      // stejné barvy zůstávají pohromadě, aby šly spočítat očima
      const same = [...string.children].filter((x) => x.dataset.c === c.id).pop(); el.dataset.c = c.id;
      if (same) same.after(el); else string.append(el);
    };
    const jars = h('div.row', ...COLORS.map((c) => { const j = h('button.jar', h('span.bead' + (c.css ? '.' + c.css : ''))); j.setAttribute('aria-label', `${c.f[0]} korálek`); j.addEventListener('click', () => add(c)); return j; }));
    const done = h('button.btn.big.pink', 'Hotovo ✔');
    done.addEventListener('click', () => {
      if (COLORS.every((c) => (have[c.id] || 0) === (parts.find(([x]) => x === c)?.[1] || 0))) { sfx.ok(); resolve(); return; }
      sfx.oops(); wiggle(string);
      // každá barva ukáže svoje pořadí, dítě samo porovná s lístečkem
      for (const c of COLORS) [...string.children].filter((x) => x.dataset.c === c.id).forEach((x, k) => { x.classList.add('num'); x.textContent = k + 1; });
      say('Porovnej korálky s lístečkem. Kolik jich má být?');
    });
    stage.replaceChildren(note, string, jars, done);
    say('Navlékni korálky podle lístečku.');
  });
}

// 2. krok: kolik jich je dohromady
function sumStep(stage, say, [[c1, a], [c2, b]]) {
  return new Promise((resolve) => {
    const row = (c, n) => h('div.bead-row', ...Array.from({ length: n }, () => h('div.bead' + (c.css ? '.' + c.css : ''))));
    const key = `ex:${a}+${b}`; let missed = false; let over = false; const q = h('div.q', '?');
    stage.replaceChildren(h('div.row', { style: 'align-items:center' }, row(c1, a), row(c2, b)), h('div.eq', ...numbers(`${a} + ${b} = `), q),
      h('div.row.numrow', ...numberChoices(a + b, a + b > 10 ? 11 : 2, a + b > 10 ? 18 : 10).map((n) => {
        const k = h('button.card', ...numbers(n));
        k.addEventListener('click', async () => {
          if (over) return;
          if (n === a + b) { over = true; k.classList.add('ok'); q.replaceChildren(...numbers(n)); stat(key, !missed); sfx.ok(); await wait(700); resolve(); return; }
          missed = true; sfx.oops(); wiggle(k); showCount(stage, a + b); say('Spočítej všechny korálky.');
        });
        return k;
      })));
    say('Kolik korálků je to dohromady?');
  });
}

// 3. krok: jméno na štítek. Nejdřív z písmenek, ve třetí kapitole tužkou.
async function nameStep(stage, say, word) {
  if (maxChapter() >= 3 && word.length <= 6 && [...word].every((c) => CURSIVE[c])) {
    stage.replaceChildren(h('div.card.readcard', h('span.letter', word)));
    say('Napiš na štítek jméno tužkou.');
    await writeLetter(stage, word, 'faint', { onMiss: () => sfx.oops() });
    stat(`d:${word}`, true); await wait(400);
    return;
  }
  await new Promise((resolve) => {
    const toks = tokenize(word); let pos = 0; let missed = false;
    const slots = toks.map(() => h('div.slot'));
    const hear = () => speak(`${word}.`, 'posypka');
    stage.replaceChildren(h('button.icon-btn', { onclick: hear }, '🔊'), h('div.slots', ...slots), h('div.row.tiles', ...shuffle(toks).map((t) => {
      const k = h('button.card', h('span.letter', ...plates(t)));
      k.addEventListener('click', async () => {
        if (k.classList.contains('gone')) return;
        if (t !== toks[pos]) { missed = true; sfx.oops(); wiggle(k); say('Které písmenko slyšíš teď?'); return; }
        sfx.pop(); slots[pos].replaceChildren(...plates(t)); slots[pos].classList.add('filled', 'pop'); k.classList.add('gone'); pos++;
        speak(`${LETTER_INFO[base(t)]?.sound || t}.`, 'posypka');
        if (pos === toks.length) { stat(`wb:${word}`, !missed); await wait(700); resolve(); }
      });
      return k;
    })));
    say('Teď tomu dáme jméno. Slož ho z písmenek.');
  });
}

// Tapety a ozdoby: pokračuj ve vzoru
const tile = (t) => (typeof t === 'function' ? t() : t); // znak, nebo malovaný obrázek
function patternStep(stage, say, tiles) {
  return new Promise((resolve) => {
    const unit = pick([[0, 1], [0, 0, 1], [0, 1, 1], [0, 1, 2]]).filter((k) => k < tiles.length);
    const start = unit.length * 2; const total = start + 4; let pos = start;
    const row = h('div.pattern', ...Array.from({ length: total }, (_, k) => h('div.ptile.emoji', k < start ? tile(tiles[unit[k % unit.length]]) : '')));
    stage.replaceChildren(row, h('div.row', ...tiles.map((t, k) => {
      const c = h('button.card.emoji', tile(t));
      c.addEventListener('click', async () => {
        if (pos >= total) return;
        if (k !== unit[pos % unit.length]) { sfx.oops(); wiggle(c); say('Podívej se na vzor. Co přijde dál?'); return; }
        sfx.pop(); row.children[pos].replaceChildren(tile(t)); row.children[pos].classList.add('pop'); pos++;
        if (pos === total) { await wait(600); resolve(); }
      });
      return c;
    })));
    say('Podívej se na vzor. Co přijde dál?');
  });
}

// what: { name, e | swatch, word?, tiles? }; onDone = co se stane s hotovou věcí, back = kam vede šipka
export async function workshop(what, onDone, back) {
  stop();
  const g = guide('posypka');
  const stage = h('div.stage');
  const steps = [];
  if (what.tiles) steps.push((s, say) => patternStep(s, say, what.tiles));
  if (what.beads !== false) { const parts = recipe(); steps.push((s, say) => beadsStep(s, say, parts), (s, say) => sumStep(s, say, parts)); }
  if (what.word) steps.push((s, say) => nameStep(s, say, what.word));
  const thing = h('div.making', what.e?.() || h('span.swatch', { style: what.swatch }));
  const dots = h('div.dots', ...steps.map(() => h('i')));
  const screen = h('div.screen.area.workshop',
    h('div.topbar', h('button.icon-btn', { onclick: () => { stop(); back(); } }, '⬅️'), thing, h('div.spacer'), dots, h('div.spacer'), h('div.topbar-pad')),
    stage, g.el);
  show(screen);
  const paint = (k) => { thing.style.filter = `grayscale(${1 - k / steps.length})`; thing.style.opacity = String(0.4 + (0.6 * k) / steps.length); };
  paint(0);
  for (let k = 0; k < steps.length; k++) {
    dots.children[k].className = 'now';
    await steps[k](stage, (t) => g.say(t));
    if (!screen.isConnected) return;
    dots.children[k].className = 'done'; paint(k + 1); cheer(thing); g.cheer();
  }
  thing.remove();
  stage.replaceChildren(h('div.made.pop', what.e?.() || h('span.swatch', { style: what.swatch })), h('div.did-title', what.name),
    h('button.btn.big.green', { onclick: () => { stop(); onDone(); } }, what.cta || 'Dát do domečku ➜'));
  sfx.win(); confetti(['✨', '🌸', '⭐']);
  g.say('Hotovo! To jsi vyrobila sama!');
}
