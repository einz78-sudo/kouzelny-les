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
import { petDoll, guardMoves } from '../puppet.js';
import { calm, calmMath } from '../calm.js';
import { rescueScene } from './rescue.js';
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

export function bossFight(areaId, node) {
  const area = AREAS[areaId];
  const isRescue = node.type === 'rescue';
  const pet = isRescue ? PETS.find((p) => p.id === node.pet) : null;
  const boss = isRescue
    ? { name: `Zachraň: ${pet.name.replace(/^./, (c) => c.toUpperCase())}`, hp: 5, intro: ['Pomoc!', `${pet.name.replace(/^./, (c) => c.toUpperCase())}`, 'potřebuje pomoct z trní. Každá správná odpověď ustřihne jeden šlahoun. Pomůžeš?'] }
    : BOSSES[node.boss];
  const g = guide(area.guide);
  const hp = isRescue ? null : h('div.boss-hp', ...Array.from({ length: boss.hp }, () => h('span', '❤️')));
  const face = isRescue ? rescueScene(pet, boss.hp) : h('div.boss-face', guardMoves(node.boss) ? petDoll(node.boss) : pic('boss', node.boss));
  const stage = h('div.stage');
  const screen = h(`div.screen.area.${areaId}${isRescue ? '.rescuing.focus' : ''}`,
    h('div.topbar', h('button.icon-btn', { onclick: () => { stop(); nav.area(areaId); } }, '⬅️'), h('div.spacer'),
      isRescue ? h('div.rescue-title', boss.name) : h('div.boss-head', face, h('div', h('div', { style: 'font-size:24px;font-weight:900' }, boss.name), hp)),
      h('div.spacer'), h('div.topbar-pad')),
    isRescue ? face : null, stage, g.el);
  // Při záchraně je zvířátko velké uprostřed; když je na řadě úkol, poodstoupí stranou.
  const focus = (on) => { if (isRescue) screen.classList.toggle('focus', on); };
  show(screen);

  newSession();
  let left = boss.hp; let misses = 0; let busy = false; let missed = new Set(); let dirty = false;
  let tape = null; let again = false; const wrong = []; // zadání, která se nepovedla
  const quiet = area.kind === 'reading' ? calm(stage) : null;
  const pause = area.kind === 'math' ? calmMath(stage) : null;
  let turn = 0; const later = []; // čtení: co se nepovedlo napoprvé, přijde za chvíli ještě jednou
  const api = {
    guide: g, stage,
    say: (t, o) => g.say(t, o),
    async ok(key, text) {
      if (busy) return; busy = true;
      if (key && !missed.has(key)) stat(key, !dirty);
      if (quiet && dirty && !again) later.push({ tape, at: turn + 2 });
      sfx.ok(); g.cheer();
      left--;
      let cut = null;
      if (isRescue) { focus(true); cut = face.cut(); } else { hp.children[left]?.classList.add('lost'); face.classList.remove('hit'); void face.offsetWidth; face.classList.add('hit'); }
      await g.say(text || pick(isRescue ? CUT : PRAISE[area.guide]));
      await cut; await wait(isRescue ? 1100 : 250); busy = false;
      if (!screen.isConnected) return;
      next();
    },
    miss(key, text, more) {
      if (busy) return;
      misses++; if (tape && !wrong.includes(tape)) wrong.push(tape);
      dirty = true;
      if (key && !missed.has(key)) { missed.add(key); stat(key, false); }
      sfx.oops(); if (isRescue) face.shake(); else wiggle(face);
      if (misses >= MAX_MISSES) return retreat();
      pause?.miss();
      g.say(quiet?.miss(more) || text || pick(RETRY[area.guide]), { slow: more?.slow, hide: more?.hide });
    },
  };

  async function next() {
    if (left <= 0) {
      return finish(areaId, node, isRescue ? { pet } : { boss: node.boss });
    }
    missed = new Set(); dirty = false;
    stage.replaceChildren(); focus(false); quiet?.reset(); pause?.reset();
    turn++;
    const due = later.length && (later[0].at <= turn || left === 1) ? later.shift() : null; again = !!due;
    const round = deal(() => ROUNDS[areaId](stage, api, node), due?.tape);
    tape = round.tape;
    await round.result;
  }

  // Procvičení beze strachu ze srdíček: nejdřív zadání, která se pletla, případně pár podobných, a pak hned nový pokus.
  function practise() {
    stop();
    runExercise({ area: areaId, node, rounds: Math.max(3, wrong.length), tapes: wrong, round: (st, i, a) => ROUNDS[areaId](st, a, { ...node, practice: true }), onDone: () => bossFight(areaId, node) });
  }

  async function retreat() {
    stop(); focus(false); quiet?.reset(); pause?.reset();
    const text = isRescue
      ? 'Trní je dneska nějak tuhé. Nevadí! Zvířátko na tebe počká. Trochu si to procvičíme a zkusíme to znovu.'
      : `${boss.name} se zasmál a schoval se. Nevadí! Trochu si to procvičíme a zkusíme to znovu.`;
    stage.replaceChildren(
      h('div.retreat', text),
      h('div.row',
        h('button.btn.big', { onclick: practise }, '🌿 Procvičit'),
        h('button.btn.big.pink', { onclick: () => bossFight(areaId, node) }, '🔁 Zkusit znovu')),
    );
    await g.say('To nevadí, {jmeno}. Pojď si to se mnou procvičit.');
  }

  (async () => {
    if (!isRescue) face.classList.add('pop');
    await speak(boss.intro, area.guide);
    if (!screen.isConnected) return;
    g.say(boss.intro, { silent: true });
    if (!isRescue) cheer(face);
    next();
  })();
}
