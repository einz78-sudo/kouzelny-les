// Strážci lesa (velké boss fighty) a záchranné výpravy (malé boss fighty, kde se vysvobozuje mazlíček z trní).
// Legrační, ne zlí. Bez časového limitu. Každá správná odpověď vezme strážci srdíčko / ustřihne šlahoun.
// Po 5 chybách nabídne průvodce procvičení a nový pokus.
import { h, show, guide, wait, pick, deal, newSession, PRAISE, RETRY, cheer, wiggle } from '../ui.js';
import { AREAS, BOSSES } from '../data/curriculum.js';
import { PETS } from '../data/pets.js';
import { finish, runExercise } from '../engine.js';
import { S, stat } from '../state.js';
import { covered } from '../progress.js';
import { sfx, stop, speak } from '../speech.js';
import { nav } from '../nav.js';
import { pic } from '../pics.js';
import { petDoll, guardMoves } from '../puppet.js';
import { calm, calmMath } from '../calm.js';
import { rescueScene } from './rescue.js';
import { readingBossRound, READING_KINDS } from './reading.js';
import { writingBossRound } from './writing.js';
import { mathBossRound, BOSS_KINDS } from './math.js';
import { libraryBossRound } from './library.js';
import { bridgeBossRound } from './bridge.js';
import { castleBossRound } from './castle.js';
import { towerBossRound, BOSS_MODES } from './post.js';
import { marketBossRound } from './market.js';

const ROUNDS = { reading: readingBossRound, writing: writingBossRound, math: mathBossRound, library: libraryBossRound, mill: writingBossRound, bridge: bridgeBossRound, castle: castleBossRound, tower: towerBossRound, market: marketBossRound };
const MAX_MISSES = 5;
const CUT = ['Cvak! Mňau!', 'Šlahoun je pryč! Hop hop!', 'Ještě kousek! Prrr!', 'Už je to lepší! Vrrr!', 'Cvak cvak! Hop hop!'];

// Co všechno má strážce ověřit: každý druh úlohy, u psaní písmenka rozdělená na tolik částí, kolik má srdíček.
// Každá položka jen zúží zadání uzlu, takže se z ní losuje stejně jako jindy.
function parts(areaId, node, hp) {
  if (areaId === 'writing' || areaId === 'mill') {
    const n = Math.min(hp, node.letters.length); const all = node.letters;
    return Array.from({ length: n }, (_, k) => ({ letters: all.slice(Math.round((k * all.length) / n), Math.round(((k + 1) * all.length) / n)) }));
  }
  if (areaId === 'tower') return node.type === 'boss' ? BOSS_MODES.map((m) => ({ modes: [m] })) : [{}];
  return (node.kinds || (areaId === 'reading' ? READING_KINDS(node) : BOSS_KINDS)).filter((k) => covered(areaId, (n) => n.type === k)).map((k) => ({ kinds: [k] }));
}
const nameOf = (p) => (p.letters || p.modes || p.kinds || []).join();
// Slabší místa první: co se nepovedlo v minulém pokusu, pak poupata a písmenka s chybami, pak to, co je nejdéle hotové.
function weakFirst(list, areaId, failed) {
  const s = S(); const score = (p) => {
    let v = failed.includes(nameOf(p)) ? 4 : 0;
    for (const l of p.letters || []) { const st = s.stats[`w:${l}`]; if (st) v = Math.max(v, (2 * st.err) / (st.ok + st.err)); }
    const what = p.kinds?.[0] || p.modes?.[0]; const type = { storyq: 'story', capital: 'write' }[what] || what;
    for (const n of AREAS[areaId].nodes) { const rec = n.type === type && s.nodes[n.id]; if (rec) v = Math.max(v, rec.bud ? 2 : Math.min(0.9, (Date.now() - (rec.firstAt || 0)) / (30 * 864e5))); }
    return v + Math.random() * 0.1;
  };
  return list.map((p) => [score(p), p]).sort((a, b) => b[0] - a[0]).map(([, p]) => p);
}

// failed = druhy úloh, které se nepovedly v minulém pokusu
export function bossFight(areaId, node, failed = []) {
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
  const all = parts(areaId, node, boss.hp); let todo = weakFirst(all, areaId, failed); let must = todo.length; // must = kolik druhů ještě nebylo
  let part = {}; const slips = new Set(); // druhy úloh s chybou
  let turn = 0; const later = []; // čtení: co se nepovedlo napoprvé, přijde za chvíli ještě jednou
  const api = {
    guide: g, stage,
    say: (t, o) => g.say(t, o),
    async ok(key, text) {
      if (busy) return; busy = true;
      if (key && !missed.has(key)) stat(key, !dirty);
      if (quiet && dirty && !again) later.push({ tape, part, at: turn + 2 });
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
      misses++; slips.add(nameOf(part)); if (tape && !wrong.includes(tape)) wrong.push(tape);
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
    // Oprava starší chyby nesmí vytlačit druh úlohy, který ještě nebyl.
    const due = later.length && left > must && (later[0].at <= turn || left === 1) ? later.shift() : null; again = !!due;
    if (due) part = due.part; else { if (!todo.length) todo = weakFirst(all, areaId, [...slips]); part = todo.shift(); must = Math.max(0, must - 1); }
    const round = deal(() => ROUNDS[areaId](stage, api, { ...node, ...part }), due?.tape);
    tape = round.tape;
    await round.result;
  }

  // Procvičení beze strachu ze srdíček: nejdřív zadání, která se pletla, případně pár podobných, a pak hned nový pokus.
  const retry = () => bossFight(areaId, node, [...slips]);
  function practise() {
    stop(); const weak = all.filter((p) => slips.has(nameOf(p)));
    runExercise({ area: areaId, node, rounds: Math.max(3, wrong.length), tapes: wrong, round: (st, i, a) => ROUNDS[areaId](st, a, { ...node, ...weak[i % weak.length], practice: true }), onDone: retry });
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
        h('button.btn.big.pink', { onclick: retry }, '🔁 Zkusit znovu')),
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
