// Strážci lesa (velké boss fighty) a záchranné výpravy (malé boss fighty, kde se vysvobozuje mazlíček z trní).
// Legrační, ne zlí. Bez časového limitu. Každá správná odpověď vezme strážci srdíčko / ustřihne šlahoun.
// Po 5 chybách nabídne průvodce procvičení a nový pokus.
import { h, show, guide, wait, pick, deal, newSession, PRAISE, RETRY, cheer, wiggle } from '../ui.js';
import { AREAS, BOSSES } from '../data/curriculum.js';
import { PETS } from '../data/pets.js';
import { finish, runExercise } from '../engine.js';
import { stat } from '../state.js';
import { sfx, stop, speak } from '../speech.js';
import { nav } from '../nav.js';
import { pic } from '../pics.js';
import { readingBossRound } from './reading.js';
import { writingBossRound } from './writing.js';
import { mathBossRound } from './math.js';
import { libraryBossRound } from './library.js';
import { bridgeBossRound } from './bridge.js';
import { castleBossRound } from './castle.js';
import { towerBossRound } from './post.js';
import { marketBossRound } from './market.js';

const ROUNDS = { reading: readingBossRound, writing: writingBossRound, math: mathBossRound, library: libraryBossRound, mill: writingBossRound, bridge: bridgeBossRound, castle: castleBossRound, tower: towerBossRound, market: marketBossRound };
const MAX_MISSES = 5;
const CUT = ['Cvak! Mňau!', 'Šlahoun je pryč! Hop hop!', 'Ještě kousek! Prrr!', 'Už je to lepší! Vrrr!', 'Cvak cvak! Hop hop!'];

// Mazlíček zamotaný v trní: emoji a přes něj SVG šlahouny, které se postupně stříhají.
export function tangle(pet, n, size = 150) {
  const vines = [];
  for (let k = 0; k < n; k++) {
    const y = 20 + (k * 60) / Math.max(1, n - 1);
    const flip = k % 2 ? -1 : 1;
    const d = `M${flip > 0 ? -5 : 105} ${y} C 30 ${y - 25 * flip}, 70 ${y + 30 * flip}, ${flip > 0 ? 105 : -5} ${y + 8}`;
    vines.push(`<g class="vine"><path d="${d}" fill="none" stroke="#2a2233" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#4f9a3a" stroke-width="5" stroke-linecap="round"/>${[0.25, 0.5, 0.75].map((t) => `<circle cx="${(flip > 0 ? -5 : 105) + (flip > 0 ? 110 : -110) * t}" cy="${y + (t - 0.5) * 6}" r="3.5" fill="#2a2233"/>`).join('')}</g>`);
  }
  const el = h('div.tangle', { style: `width:${size}px;height:${size}px` },
    h('div.pet', { style: `font-size:${size * 0.7}px` }, pic('pet', pet.id)),
    h('div', { html: `<svg viewBox="0 0 100 100" class="vines">${vines.join('')}</svg>` }));
  el.cut = () => { const v = el.querySelector('.vine:not(.cut)'); if (v) v.classList.add('cut'); };
  return el;
}

export function bossFight(areaId, node) {
  const area = AREAS[areaId];
  const isRescue = node.type === 'rescue';
  const pet = isRescue ? PETS.find((p) => p.id === node.pet) : null;
  const boss = isRescue
    ? { name: `Zachraň: ${pet.name}`, hp: 5, intro: ['Pomoc!', `${pet.name.replace(/^./, (c) => c.toUpperCase())}`, 'potřebuje pomoct z trní. Každá správná odpověď ustřihne jeden šlahoun. Pomůžeš?'] }
    : BOSSES[node.boss];
  const g = guide(area.guide);
  const hp = h('div.boss-hp', ...Array.from({ length: boss.hp }, () => h('span', isRescue ? '🌿' : '❤️')));
  const face = isRescue ? tangle(pet, boss.hp, 140) : h('div.boss-face', pic('boss', node.boss));
  const stage = h('div.stage');
  const screen = h('div.screen.area.' + areaId,
    h('div.topbar', h('button.icon-btn', { onclick: () => { stop(); nav.area(areaId); } }, '⬅️'), h('div.spacer'),
      h('div.boss-head', face, h('div', h('div', { style: 'font-size:24px;font-weight:900' }, boss.name), hp)), h('div.spacer'), h('div.topbar-pad')),
    stage, g.el);
  show(screen);

  newSession();
  let left = boss.hp; let misses = 0; let busy = false; let missed = new Set(); let dirty = false;
  let tape = null; const wrong = []; // zadání, která se nepovedla
  const api = {
    guide: g, stage,
    say: (t) => g.say(t),
    async ok(key, text) {
      if (busy) return; busy = true;
      if (key && !missed.has(key)) stat(key, !dirty);
      sfx.ok(); g.cheer();
      left--; hp.children[left]?.classList.add('lost');
      if (isRescue) { face.cut(); sfx.pop(); } else { face.classList.remove('hit'); void face.offsetWidth; face.classList.add('hit'); }
      await g.say(text || pick(isRescue ? CUT : PRAISE[area.guide]));
      await wait(250); busy = false;
      if (!screen.isConnected) return;
      next();
    },
    miss(key, text) {
      misses++; if (tape && !wrong.includes(tape)) wrong.push(tape);
      dirty = true;
      if (key && !missed.has(key)) { missed.add(key); stat(key, false); }
      sfx.oops(); wiggle(face);
      if (misses >= MAX_MISSES) return retreat();
      g.say(text || pick(RETRY[area.guide]));
    },
  };

  async function next() {
    if (left <= 0) {
      return finish(areaId, node, isRescue ? { pet } : { boss: node.boss });
    }
    missed = new Set(); dirty = false;
    stage.replaceChildren();
    const round = deal(() => ROUNDS[areaId](stage, api, node));
    tape = round.tape;
    await round.result;
  }

  // Procvičení beze strachu ze srdíček: nejdřív zadání, která se pletla, případně pár podobných, a pak hned nový pokus.
  function practise() {
    stop();
    runExercise({ area: areaId, node, rounds: Math.max(3, wrong.length), tapes: wrong, round: (st, i, a) => ROUNDS[areaId](st, a, { ...node, practice: true }), onDone: () => bossFight(areaId, node) });
  }

  async function retreat() {
    stop();
    const text = isRescue
      ? 'Trní je dneska nějak tuhé. Nevadí! Zvířátko na tebe počká. Trochu si to procvičíme a zkusíme to znovu.'
      : `${boss.name} se zasmál a schoval se. Nevadí! Trochu si to procvičíme a zkusíme to znovu.`;
    stage.replaceChildren(
      h('div', { style: 'font-size:34px;font-weight:800;text-align:center;max-width:700px' }, text),
      h('div.row',
        h('button.btn.big', { onclick: practise }, '🌿 Procvičit'),
        h('button.btn.big.pink', { onclick: () => bossFight(areaId, node) }, '🔁 Zkusit znovu')),
    );
    await g.say('To nevadí, {jmeno}. Pojď si to se mnou procvičit.');
  }

  (async () => {
    face.classList.add('pop');
    await speak(boss.intro, area.guide);
    g.say(boss.intro, { silent: true });
    cheer(face);
    next();
  })();
}
