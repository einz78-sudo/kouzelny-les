// Lekce s miskou: Míchání barev, Víc barev, Světlejší a tmavší. Podle Montessori: Muchomůrka pojmenuje a jednou předvede, pak Bibi zkoumá sama.
// Nic se neboduje. Kartičky si jen pamatují, co už v misce vzniklo, a míchat se dá cokoli.
import { tripButton } from '../plan-note.js';
import { h, show, wait } from '../ui.js';
import { save } from '../state.js';
import { speak, sfx, stop } from '../speech.js';
import { nav } from '../nav.js';
import { puppet } from '../puppet.js';
import { academy, finished, ART } from '../academy.js';
import { realButton } from '../real.js';
import { STEPS } from '../data/academy.js';
import { bowl, pots, fling, POTS, mixColor, mixName } from '../bowl.js';

// jars = kelímky Bibi, name = které se na začátku pojmenují, demo = [kapky, co Muchomůrka řekne], cards = recepty k objevení, row = řada odstínů
// Pravidlo: co Muchomůrka předvede (demo), nesmí být mezi cards ani v dalších lekcích, Bibi objevuje jen nové věci. extra = kelímky jen pro předvedení.
const LESSONS = {
  mix: { jars: 'ryb', extra: 'wk', intro: 'Ukážu ti, jak se míchají barvy.', name: '', demo: [['wk', 'Bílá a černá. Vznikla šedá.']], cards: ['yb', 'ry', 'rb'],
    start: 'Teď ty. Máš červenou, žlutou a modrou. Vyber dvě a zjisti, co vznikne.', all: 'Ze tří barev vznikly další tři.', tool: 'V editoru teď najdeš míchací paletu.' },
  more: { jars: 'ryb', intro: 'Dvě barvy už míchat umíš. Co když jich bude víc?', name: '', demo: [['yyb', 'Dvě kapky žluté a jedna modré. Vznikla žlutozelená.']], cards: ['ryb', 'rry', 'rbb', 'ybb'],
    start: 'Teď ty. Zkus jiné tři kapky. Záleží na tom, které barvy je v misce víc.', all: 'Stačí jedna kapka navíc a barva se změní.' },
  shade: { jars: 'rybwk', intro: 'Dnes přidáme bílou a černou.', name: 'wk', demo: [['bw', 'Modrá a bílá. Vznikla světle modrá.'], ['bk', 'Modrá a černá. Vznikla tmavě modrá.']], cards: ['rw', 'rk', 'yw', 'yk'], row: true,
    start: 'Teď ty. Zkus červenou nebo žlutou. Udělej ji světlejší nebo tmavší.', all: 'Bílá barvu zesvětlí, černá ztmaví. Zkus celou řadu od tmavé ke světlé.', tool: 'Obě teď najdeš i v míchací paletě.' },
};
const color = (k) => POTS.find((p) => p[0] === k)[1];
const key = (n) => { // recept v nejmenším tvaru: dvě žluté a dvě modré je totéž co jedna a jedna
  const v = ['r', 'y', 'b', 'w', 'k'].map((k) => [k, n[k] || 0]).filter(([, c]) => c); const gcd = v.map(([, c]) => c).reduce((a, b) => { while (b) [a, b] = [b, a % b]; return a; }, 0);
  return v.map(([k, c]) => k.repeat(c / (gcd || 1))).join('');
};
const light = (c) => [1, 3, 5].reduce((s, i, k) => s + parseInt(c.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0);

export function mixLesson(id) {
  const L = LESSONS[id]; const step = STEPS.find((t) => t.id === id); if (!L) return nav.academy();
  stop(); const me = academy();
  const doll = puppet('postoj', 'Muchomůrka'); const text = h('span'); let run = 0; let last = ''; // run = číslo běžícího předvedení, změnou se zastaví
  async function say(t, pose) { last = t; text.textContent = t; if (pose) doll.pose(pose); doll.talk(true); const ok = await speak(t, 'muchomurka'); if (last === t) doll.talk(false); return ok; }

  const locked = () => !!b.el.dataset.locked;
  const b = bowl({ onReady: ready, onChange: (n) => { wash.disabled = !Object.values(n).some(Boolean); }, onFull: () => { const t = 'Miska je plná. Umyj ji a můžeš míchat znovu.'; if (!locked() && last !== t) say(t); } });
  const jars = pots(b, [...L.jars, ...(L.extra || '')], () => !locked()); for (const k of L.extra || '') jars.pot(k).classList.add('extra');
  const wash = h('button.mx-wash', { disabled: true, onclick: () => { if (locked()) return; sfx.pop(); b.wash(); } }, '💧 Umýt');
  const cards = L.cards.map((r) => h('div.mx-card', { 'data-id': r }, ...[...r].flatMap((k, i) => [i ? '+' : null, h('i', { style: `background:${color(k)}` })]), '=', h('i.res')));
  const fill = () => cards.forEach((c) => { const made = me.made[c.dataset.id]; const r = c.querySelector('.res'); r.textContent = made ? '' : '?'; r.style.background = made || ''; });
  // Řada odstínů od nejtmavšího po nejsvětlejší, jako barevné destičky v Montessori.
  const row = L.row ? h('div.mx-row', { 'aria-label': 'Od tmavé ke světlé' }) : null; const tones = [];
  const lineUp = () => row?.replaceChildren(...[...tones].sort((a, c) => light(a) - light(c)).map((c) => h('i', { style: `background:${c}` })), ...Array.from({ length: Math.max(0, 7 - tones.length) }, () => h('i.none')));
  const go = h('button.btn.green.mx-go', { hidden: !me.done.mix || !me.done[id], onclick: () => { run++; stop(); sfx.tap(); nav.paint(null, null, true); } }, '🎨 Malovat s paletou');
  const real = realButton(step, ART, '.mx-go'); real.hidden = !me.done[id];
  const again = h('button.icon-btn', { 'aria-label': 'Ukázat znovu', onclick: () => { sfx.tap(); demo(); } }, '🔁');
  const skip = h('button.btn.mx-skip', { onclick: () => { sfx.tap(); stop(); mine(); } }, 'Přeskočit ukázku ➜');

  // Nápověda jako v ostatních lekcích: otázka, která kartička, které barvy. Přijde i sama, když se nic neděje.
  let level = 0; let idle = 0; const missing = () => cards.find((c) => !me.made[c.dataset.id]);
  const later = () => { clearTimeout(idle); if (!me.done[id]) idle = setTimeout(() => { if (screen.isConnected && !locked() && !screen.querySelector('.busy')) help(); }, 16000); };
  const glow = (...list) => list.forEach((e) => { e.classList.add('tip'); setTimeout(() => e.classList.remove('tip'), 6000); });
  function help() {
    const c = missing(); if (!c || locked()) return; level = Math.min(3, level + 1); const need = [...c.dataset.id]; if (level < 3) later(); else clearTimeout(idle);
    if (level === 1) return void say('Které barvy jsi spolu ještě nezkusila?', 'premysli'); glow(c); if (level === 2) return void say('Podívej se na kartičku, která bliká. Které barvy na ní jsou?', 'premysli');
    if (b.total()) glow(wash); glow(...new Set(need.map((k) => jars.pot(k)))); say(`${b.total() ? 'Umyj misku a kápni do ní' : 'Kápni do misky'} ${need.map((k) => ({ r: 'červenou', y: 'žlutou', b: 'modrou', w: 'bílou', k: 'černou' })[k]).join(', ').replace(/, ([^,]*)$/, ' a $1')}. Pak míchej.`, 'premysli');
  }
  const helpB = h('button.btn.fa-help.mx-help', { hidden: !!me.done[id], onclick: () => { sfx.tap(); help(); } }, '💡 Nápověda');

  async function ready(n) {
    later(); if (locked()) return; const c = mixColor(n); const r = key(n); doll.react(); const had = L.cards.every((q) => me.made[q]); const first = L.cards.includes(r) && !me.made[r];
    if (first) { me.made[r] = c; me.prog[id] = L.cards.filter((q) => me.made[q]).length / L.cards.length; save(); fill(); level = 0; }
    if (had && L.cards.includes(r)) ART.passed(id, screen); // opakovaná lekce splní zastávku jednou namíchanou barvou
    if (row && !tones.includes(c)) { tones.push(c); if (tones.length > 7) tones.shift(); lineUp(); }
    const t = `Vznikla ${mixName(n).name}.`;
    if (!had && L.cards.every((q) => me.made[q])) { me.facts[id] = 1; finished(id); clearTimeout(idle); helpB.hidden = true; go.hidden = !me.done.mix; real.hidden = false; const home = tripButton('.mx-go'); if (home) go.before(home); if (await say([t, L.all, L.tool].filter(Boolean).join(' '), 'napad') && screen.isConnected && !locked()) say(`A víš, co je zajímavé? ${step.fact}`, 'premysli'); } else say(t, first ? 'napad' : 'postoj');
  }

  // ---- Předvedení ----
  async function demo() {
    const mineRun = ++run; const on = () => mineRun === run && screen.isConnected; stop(); b.el.dataset.locked = 1; screen.classList.add('demo'); b.wash();
    const steps = [() => say(L.intro, 'postoj'),
      ...[...L.name].map((k) => async () => { const p = jars.pot(k); p.classList.add('named'); const [, , name] = POTS.find((q) => q[0] === k); await say(`${name[0].toUpperCase()}${name.slice(1)}.`); p.classList.remove('named'); }),
      () => say('Dívej se.', 'maluje'),
      ...L.demo.flatMap(([keys, words], i) => [...(i ? [async () => { b.wash(); await wait(500); }] : []), ...[...keys].map((k) => async () => { fling(b, jars.pot(k), k, color(k)); await wait(1050); }), () => b.show(on), () => wait(900), () => say(words, 'napad'), () => wait(900)])];
    for (const f of steps) { await f(); if (!on()) return; }
    mine();
  }
  function mine() {
    run++; delete b.el.dataset.locked; screen.classList.remove('demo'); jars.el.querySelectorAll('.named').forEach((p) => p.classList.remove('named')); b.wash(); me.seen[id] = 1; save();
    say(L.start, 'postoj'); later();
  }

  const screen = h('div.screen.mx',
    h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět do akademie', onclick: () => { run++; stop(); sfx.tap(); nav.academy(); } }, '⬅️'), h('div.chip', step.name), h('div.spacer'), again),
    h('div.mx-room',
      h('div.mx-side', h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (!locked()) say(last); } }, '🔊'), text), h('div.mx-girl', doll.el)),
      h('div.mx-mid', h('div.mx-bowl', b.el, wash), jars.el),
      h('div.mx-cards', ...cards, row, helpB, go, real, skip)));
  screen.addEventListener('pointerdown', later);
  fill(); lineUp(); show(screen);
  if (!me.seen[id]) demo(); else { later(); say(me.done[id] ? 'Miska je připravená. Co dnes namícháš?' : 'Miska je připravená. Které kartičky ještě čekají na barvu?', 'postoj'); }
}
