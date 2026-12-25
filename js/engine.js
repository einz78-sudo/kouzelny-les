// Společný rámec všech cvičení: horní lišta, průvodce, kola, hodnocení a odměny.
// Stejný ve všech modulech, aby hra vypadala a fungovala všude stejně.
import { pic, badgePic } from './pics.js';
import { h, show, guide, confetti, wait, pick, deal, newSession, PRAISE, RETRY, cheer } from './ui.js';
import { S, save, stat, giveBadge, limitReached } from './state.js';
import { AREAS, BOSSES, BADGES } from './data/curriculum.js';
import { sfx, speak, stop, joinParts } from './speech.js';
import { nav } from './nav.js';
import { count, gather } from './basket.js';
import { workDone, playState, CARDS } from './plan.js';
import { calm, calmMath } from './calm.js';
import { present, showsFor } from './show.js';
import { rescueScene } from './modules/rescue.js';
import { icon } from './icons.js';

// spec: { area, node, rounds, intro, round(stage, i, api), again }
// tapes = hotová zadání k procvičení, onDone = co dál místo závěrečné obrazovky (procvičení před strážcem)
// again: false = nepovedená kola se na konci nevracejí (psaní, kde se tah opravuje hned).
const MAX_AGAIN = 4;
const FORWARD = { posypka: 'Ještě jednou, prrr, zvládneš to.', kumula: 'Ještě jednou, hop, zvládneš to.' };

export function runExercise(spec) {
  const area = AREAS[spec.area];
  const who = area.guide;
  const g = guide(who);
  const s = S();
  const total = spec.rounds;
  const dots = h('div.dots', ...Array.from({ length: total }, () => h('i')));
  const stage = h('div.stage');
  // Nové postupy průvodce poprvé předvede na jiném příkladu, potom kdykoli na ťuknutí.
  const shows = spec.onDone ? [] : showsFor(spec.node);
  const look = shows.length ? h('button.icon-btn.look', { 'aria-label': 'Ukázat znovu', onclick: () => { sfx.tap(); replay(); } }, '👀') : null;
  const home = h('button.icon-btn', { onclick: () => { stop(); nav.area(spec.area); } }, '⬅️');
  const screen = h('div.screen.area.' + spec.area,
    h('div.topbar', home, h('div.spacer'), dots, h('div.spacer'), look || h('div.topbar-pad')),
    stage, g.el);
  show(screen);
  newSession(shows.map((x) => x.id));

  // Rozdělané cvičení pokračuje tam, kde skončilo.
  s.resume ||= {};
  let i = spec.onDone ? 0 : s.resume[spec.node.id] || 0;
  if (i >= total) i = 0;
  for (let k = 0; k < i; k++) dots.children[k].classList.add('done');

  if (!i) delete s.resumeMiss?.[spec.node.id];
  let hard = s.resumeMiss?.[spec.node.id] || 0; // kolik kol se nepovedlo napoprvé
  const again = [];           // kola, která se napoprvé nepovedla
  const log = [];             // co se dělalo: { text, first }
  let cur = null; let busy = false; let extra = 0; let anyMiss = false;
  const api = {
    guide: g, stage, who,
    say: (t) => { asked = t; return g.say(t); },
    // label = popis pro závěrečnou obrazovku; když chybí, vezme se z odpovědi
    async ok(key, text, label) {
      if (busy) return; busy = true;
      if (key && !cur.keys.has(key)) stat(key, !cur.missed);
      sfx.ok(); g.cheer();
      dots.children[cur.dot]?.classList.add('done');
      const what = label || (Array.isArray(text) && /^(Ano!|Přesně)$/.test(text[0]) ? joinParts(text.slice(1)).replace(/\.$/, '') : '');
      if (what) { const old = log.find((x) => x.text === what); if (old) old.first = !cur.missed; else log.push({ text: what, first: !cur.missed }); }
      if (cur.missed && spec.again !== false && cur.tries < 2 && extra < MAX_AGAIN) { again.push({ i: cur.i, tape: cur.tape, tries: cur.tries + 1 }); extra++; dots.append(h('i.again')); }
      await g.say(text || pick(PRAISE[who]));
      await wait(250);
      if (!screen.isConnected) return;
      if (!cur.tries) {
        i++; if (cur.missed) hard++;
        if (!spec.onDone) {
          if (i < total) { s.resume[spec.node.id] = i; (s.resumeMiss ||= {})[spec.node.id] = hard; } else { delete s.resume[spec.node.id]; delete s.resumeMiss?.[spec.node.id]; }
          save();
        }
      }
      busy = false;
      next();
    },
    // more = začátek znovu a nápověda u čtení (js/calm.js), slow = slovo, které průvodce řekne pomalu
    miss(key, text, more) {
      if (busy) return;
      anyMiss = true; cur.missed = true;
      if (key && !cur.keys.has(key)) { cur.keys.add(key); stat(key, false); }
      sfx.oops();
      g.say(quiet?.miss(more) || text || pick(RETRY[who]), { slow: more?.slow });
    },
  };

  const quiet = area.kind === 'reading' ? calm(stage) : area.kind === 'math' ? calmMath(stage) : null;
  let asked = null; let playing = false;
  const showing = async () => { if (playing) return; playing = true; await present(shows, { screen, stage, guide: g, who, round: spec.round }); playing = false; };
  async function replay() { if (busy || playing || !cur) return; stop(); await showing(); if (asked) g.say(asked); }
  let shown = i;
  async function next() {
    const redo = i >= total ? again.shift() : null;
    if (i >= total && !redo) return spec.onDone ? spec.onDone() : finish(spec.area, spec.node, { clean: !anyMiss, log, bloom: hard <= total / 5 });
    cur = { i: redo ? redo.i : i, dot: shown++, tries: redo ? redo.tries : 0, tape: null, missed: false, keys: new Set() };
    [...dots.children].forEach((d, k) => d.classList.toggle('now', k === cur.dot));
    stage.replaceChildren(); quiet?.reset();
    if (redo) { await g.say(FORWARD[who]); if (!screen.isConnected) return; }
    const { result, tape } = deal(() => spec.round(stage, cur.i, api), redo?.tape || spec.tapes?.[cur.i]);
    cur.tape = tape;
    await result;
  }

  (async () => {
    // Úvod se říká jen poprvé a dá se přeskočit.
    if (spec.intro && !s.nodes[spec.node.id] && !i) {
      const skip = h('button.btn.big', 'Začít ▶');
      const tapped = new Promise((r) => skip.addEventListener('click', () => { sfx.tap(); stop(); r(); }));
      stage.append(skip);
      await Promise.race([g.say(spec.intro), tapped]);
      if (!screen.isConnected) return;
    }
    if (shows.length && !s.nodes[spec.node.id] && !i) { stage.replaceChildren(); await showing(); if (!screen.isConnected) return; }
    next();
  })();
}

// Konec cvičení. Žádná měna ani známka: odměnou je zachráněné zvířátko, nový kamarád a to, co už jde.
// Chyba není trest, jen znamení, co si ještě zopakovat.
export function finish(areaId, node, { boss = null, pet = null, clean = false, log = [], bloom = true } = {}) {
  const s = S();
  const area = AREAS[areaId];
  const rec = s.nodes[node.id] || { stars: 0, plays: 0 };
  const firstTime = !rec.stars;
  rec.stars = 3; rec.plays++;
  // Květ = šlo to samo, poupě = ještě roste. Nic to nezamyká a jednou rozkvetlé už neuvadne.
  const wasBud = !!rec.bud; rec.bud = !bloom && (firstTime || wasBud);
  if (firstTime) rec.firstAt = Date.now();
  s.nodes[node.id] = rec;

  // Zachráněný mazlíček se stěhuje na Palouček.
  s.pets ||= {};
  const newPet = pet && !s.pets[pet.id] ? pet : null;
  if (newPet) s.pets[pet.id] = { since: Date.now(), love: 1, hat: '', fed: {}, petted: '' };
  if (boss && !s.bosses.includes(boss)) s.bosses.push(boss);
  s.lastArea = areaId;
  save();
  const found = gather(area.kind); // kousek materiálu do košíku

  const planned = workDone(area.kind, area.id); // splní kartičku v plánu dne

  const newBadges = [];
  if (giveBadge('first')) newBadges.push('first');
  if (clean && giveBadge('perfect')) newBadges.push('perfect');
  if (boss && giveBadge('boss-' + boss)) newBadges.push('boss-' + boss);
  if (areaId === 'reading' && AREAS.reading.nodes.filter((n) => n.type === 'intro').every((n) => s.nodes[n.id]?.stars) && giveBadge('letters')) newBadges.push('letters');

  if (newPet) return showRescue({ area, pet: newPet, newBadges, found, planned });
  showReward({ area, node, boss, newBadges, log, bud: rec.bud, opened: wasBud && !rec.bud, found, planned });
}

// Co přibylo v košíku: kousek dřeva, látky nebo barvy na vyrábění v dílně.
export const foundCard = (g) => h('div.bsk-found.pop', pic('item', g), h('span', '➜'), pic('item', 'kosik'), h('b', String(count(g))));

// Po splněné kartičce se jde do lesa, kde na ni čeká proužek s plánem.
const onward = (area, planned) => h('button.btn.big.green', { onclick: () => { stop(); if (planned) nav.map(area.chapter, { why: 'back' }); else if (limitReached()) nav.enough(); else nav.area(area.id); } }, planned ? 'Do lesa ➜' : 'Dál ➜');
const planNote = (c) => h('div.newfriend.pop', h('span.e', '🗓️'), h('span', `Kartička ${CARDS[c.k].name} je hotová`));

async function showReward({ area, node, boss, newBadges, log, bud, opened, found, planned }) {
  const who = area.guide;
  const g = guide(who);
  // Místo známky popis: co se povedlo a k čemu se ještě vrátíme.
  const good = log.filter((x) => x.first); const later = log.filter((x) => !x.first);
  const list = (title, items, cls) => (items.length ? h('div.did', h('div.did-title', title), h('div.did-row', ...items.slice(0, 8).map((x) => h('span.did-chip' + cls, x.text)))) : null);
  const parts = [
    h('h2', boss ? `${BOSSES[boss].name} je kamarád!` : 'Hotovo!'),
    boss ? null : h('div.bloom.pop', bud ? '🌷' : icon('kvitek')),
    list('Tohle ti šlo', good, ''), list('Tohle si ještě zopakujeme', later, '.later'),
  ].filter(Boolean);
  if (found) parts.push(foundCard(found));
  const extras = h('div.extras');
  if (boss) extras.append(h('div.newfriend.pop', h('span.e', pic('boss', boss)), h('span', 'Nový kamarád v lese!')));
  for (const id of newBadges) { const b = BADGES.find((x) => x.id === id); extras.append(h('div.newfriend.pop', h('span.e', badgePic(b)), h('span', `Odznak: ${b.name}`))); }
  if (planned) extras.append(planNote(planned));
  if (extras.children.length) parts.push(extras);
  parts.push(h('div.row',
    boss ? null : h('button.btn.big', { onclick: () => { stop(); if (limitReached()) nav.enough(); else nav.node(area.id, node); } }, '🔁 Ještě jednou'),
    onward(area, planned)));
  const screen = h('div.screen.reward', ...parts, g.el);
  show(screen);
  sfx.win(); if (boss) confetti(['🌸', '✨', '🍄', '⭐']);
  cheer(g.el.firstChild);
  if (opened) confetti(['🌸', '✨']);
  g.say(boss ? BOSSES[boss].friend : bud ? 'Tady roste poupě. Rozkvete, až si to zopakuješ.' : opened ? 'Podívej, poupě rozkvetlo!' : pick(PRAISE[who]));
}

// Vysvobození mazlíčka: trní spadne, zvířátko vyskočí, poděkuje a stěhuje se na Palouček.
async function showRescue({ area, pet, newBadges, found, planned }) {
  const petEl = rescueScene(pet, 5, 5); petEl.classList.add('free');
  const extras = h('div.extras');
  for (const id of newBadges) { const b = BADGES.find((x) => x.id === id); extras.append(h('div.newfriend', h('span.e', badgePic(b)), h('span', `Odznak: ${b.name}`))); }
  if (planned) extras.append(planNote(planned));
  const screen = h('div.screen.area.reward.rescue.' + area.id,
    h('h2', 'Zachráněno! 🎉'),
    petEl,
    h('div.pet-name', pet.name.replace(/^./, (c) => c.toUpperCase())),
    h('div.pet-why', `Odměna ${pet.why}`), found && foundCard(found),
    extras,
    h('div.row',
      playState('meadow') === 'open' && h('button.btn.big.pink', { onclick: () => { stop(); nav.meadow(pet.id); } }, '🐾 Na Palouček'),
      onward(area, planned)));
  show(screen);
  sfx.win(); confetti(['🌸', '✨', '💗', '⭐']);
  await wait(900);
  if (!screen.isConnected) return;
  if (await speak(pet.line, 'narrator')) speak('Děkuju, že jsi mě vysvobodila! Běžím na Palouček, přijď si se mnou pohrát.', 'narrator');
}
