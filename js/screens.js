import { puppet, doll, petDoll, guardMoves } from './puppet.js';
import { h, show, guide, confetti, cheer, wait, setRich } from './ui.js';
import { S, save, playedToday, resetAll, today, giveBadge, exportState, parseBackup, restoreState } from './state.js';
import { diploma } from './diploma.js';
import { cardUrl } from './plan-art.js';
import { startPractice, practisedToday, canPractise } from './practice.js';
import { AREAS, BADGES, ITEMS, CABIN_ITEMS, VAN_ITEMS, CAMP_ITEMS, ROOM, TURNS, CHAPTERS, BOSSES, lastBoss } from './data/curriculum.js';
import { areaOpen, chapterOpen, maxChapter, festivalOpen, lockText, isUnlocked } from './progress.js';
import { forestHtml, forestFolk, fromOldRoom, roomSvg, cabinSvg, vanSvg, campSvg, placesOf, WALLS, SURFACES, CABIN_SURFACES, VAN_SURFACES, CAMP_SURFACES, FLOOR } from './scenes.js';
import { PETS } from './data/pets.js';
import { ALL_LETTERS, GROUPS, LETTER_INFO, WORDS, wordsFor } from './data/letters.js';
import { CURSIVE } from './data/cursive.js';
import { speak, sfx, stop, czechVoices, loadOwn, OWN } from './speech.js';
import { nav } from './nav.js';
import { pic, badgePic } from './pics.js';
import { Recorder, saveRec, listRecs, deleteRec } from './rec.js';
import * as R from './modules/reading.js';
import { write } from './modules/writing.js';
import { MATH } from './modules/math.js';
import { bossFight } from './modules/boss.js';
import { LIBRARY } from './modules/library.js';
import { BRIDGE } from './modules/bridge.js';
import { CASTLE } from './modules/castle.js';
import { talesScreen } from './modules/tale.js';
import { TOWER } from './modules/post.js';
import { MARKET } from './modules/market.js';
import { workshop } from './modules/workshop.js';
import { enliven } from './modules/home.js';
import { planGlass } from './modules/letter.js';
import { planOn, playState, plan, atLeast, CARDS } from './plan.js';
import { planStrip, planFlags, nextChapter, chapterFlag } from './plan-strip.js';
import { icon } from './icons.js';
import { plates, numbers } from './tiles.js';

// Kolečko na cestičce: písmena ke čtení a čísla na destičkách, psací písmena a znaménka textem.
const discIcon = (a, n) => { const t = n.icon === '🔟' ? '10' : n.icon; return a.kind === 'math' && /^\d+$/.test(t) ? numbers(t) : a.kind === 'reading' && /^\p{L}{1,2}$/u.test(t) ? h('span.disc-tiles', ...plates(t)) : t; };

// ---------------- Úvod ----------------
export function startScreen() {
  const go = h('button.btn.big.pink', 'Hrát ▶');
  const ask = S().name ? null : h('input', { placeholder: 'Jak se jmenuješ?', style: 'font-size:28px;padding:12px 20px;border-radius:999px;border:4px solid #2a2233;text-align:center;font-family:inherit;width:340px' });
  const friends = [['posypka', ''], ['postoj', '.mid'], ['kumula', '']].map(([p, c]) => { const d = puppet(p); return h(`button.st-friend${c}`, { 'aria-label': 'Kamarád', onclick: () => { sfx.pop(); d.react(); } }, d.el); });
  const screen = h('div.screen.start', h('h1', 'Kouzelný ostrov'), h('div.st-trio', ...friends), ask, go);
  go.addEventListener('click', () => {
    if (ask && ask.value.trim()) { S().name = ask.value.trim(); save(); }
    sfx.unlock(); sfx.tap();
    const s = S();
    const first = !s.nodes || Object.keys(s.nodes).length === 0;
    // První spuštění za den začíná plánem. Úplně nové dítě nejdřív uvidí mapu.
    if (!first && planOn() && !plan().begun) return nav.plan();
    nav.world(); speak('Hop hop! Kam se dneska vydáme?', 'kumula'); // kdo kde bydlí, řeknou kamarádi až na mapě (js/world.js)
  });
  show(screen);
}

// ---------------- Mapa lesa ----------------
function areaProgress(id) {
  const a = AREAS[id]; const s = S();
  const done = a.nodes.filter((n) => s.nodes[n.id]?.stars).length;
  return `${done} / ${a.nodes.length}`;
}
// Kamarádi ze strážců postávají v lese u svého místa.
const FRIEND_AT = {
  skritek: [70, 905, 1], zmatlik: [262, 955, 1], chobotnicka: [985, 742, 1], brucoun: [1130, 850, 1],
  prehazal: [250, 846, 2], mlsalek: [640, 566, 2], mostnik: [1050, 704, 2],
  drak: [320, 905, 3], ficak: [990, 400, 3], straka: [1140, 512, 3],
};

export function mapScreen(chapter, hint) {
  stop();
  const s = S();
  const last = AREAS[s.lastArea];
  // Hned po naplánování se ukáže ta část roku, kde je první kartička.
  if (hint?.why === 'start') chapter = nextChapter() || chapter;
  chapter = chapter || s.mapChapter || (last ? last.chapter : maxChapter());
  if (!CHAPTERS[chapter - 1]) chapter = 1;
  s.mapChapter = chapter; save();
  const ch = CHAPTERS[chapter - 1];
  const pets = PETS.filter((p) => s.pets?.[p.id]).map((p) => p.id);
  const friends = s.bosses.filter((b) => FRIEND_AT[b]?.[2] === chapter).map((b) => [b, ...FRIEND_AT[b]]);
  const here = last && last.chapter === chapter ? s.lastArea : 'house';
  const places = ch.areas.map((id) => ({ id, title: AREAS[id].name.replace('Houbový kopec čísel', 'Houbový kopec'), sub: `${AREAS[id].subject} · ${areaProgress(id)}`, locked: !areaOpen(id), lockText: areaOpen(id) ? '' : lockText(id) }));
  const forest = forestHtml({ season: ch.season, flags: planFlags(), places, pets, friends: friends.filter(([b]) => !guardMoves(b)), napping: { house: ['wait', 'none'].includes(playState('house')), meadow: ['wait', 'none'].includes(playState('meadow')) } });
  const scene = h('div.scene', { html: forest });
  scene.querySelector('.forest-folk').append(...forestFolk(ch.season, places, here).map(([who, x, y, size]) => { const d = doll(who); d.style.cssText = `left:${x / 16}%;top:${y / 10}%;width:${size / 16}%`; return d; }));
  const BIG = { brucoun: 150, zmatlik: 138, skritek: 116, chobotnicka: 118, prehazal: 112, mlsalek: 112, mostnik: 140, drak: 146, ficak: 130, straka: 96 };
  scene.querySelector('.forest-folk').prepend(...friends.filter(([b]) => guardMoves(b)).map(([b, x, y]) => { const d = petDoll(b); d.style.cssText = `left:${x / 16}%;top:${(y + 10) / 10}%;width:${BIG[b] / 16}%`; return d; }));
  scene.addEventListener('click', (e) => {
    const lk = e.target.closest('[data-locked]');
    if (lk) {
      sfx.oops();
      const id = lk.dataset.locked; const b = lastBoss(AREAS[id].needs);
      speak(['Tahle část lesa je zatím v mlze.', `Otevře se, až porazíš strážce: ${BOSSES[b.boss].name}.`], AREAS[id].guide);
      return;
    }
    const g = e.target.closest('[data-go]'); if (!g) return;
    const id = g.dataset.go; sfx.tap();
    g.classList.add('tapped');
    if (id === 'house') {
      if (!chapterOpen(chapter)) { sfx.oops(); speak(chapter === 2 ? 'Srub se otevře, až se dostaneš do Zimního lesa.' : 'Karavan se otevře, až se dostaneš do Jarního lesa.', 'kumula'); return; }
      return setTimeout(() => nav.house(['dum', 'srub', 'karavan'][chapter - 1]), 250);
    }
    if (id === 'meadow') return setTimeout(() => nav.meadow(), 250);
    s.lastArea = id; save();
    setTimeout(() => nav.area(id), 300);
  });

  // Přepínání ročních období (kapitol). Zamčené kapitoly jdou prohlédnout, ale místa jsou v mlze.
  const tabs = h('div.chapters', ...CHAPTERS.map((c) => h('button.chap' + (c.id === chapter ? '.on' : '') + (chapterOpen(c.id) ? '' : '.closed'),
    { onclick: () => { sfx.tap(); mapScreen(c.id); if (!chapterOpen(c.id)) speak(`${c.name} je zatím v mlze. Uvidíš, co tě tam čeká!`, 'posypka'); } },
    `${c.icon} ${c.short}${chapterOpen(c.id) ? '' : ' 🔒'}${c.id !== chapter && chapterFlag(c.id) ? ' 🚩' : ''}`)),
  h('button.chap' + (festivalOpen() ? '.party' : '.closed'), { onclick: () => { sfx.tap(); if (festivalOpen()) festivalScreen(); else speak('Letní slavnost bude, až porazíš všechny strážce jarního lesa.', 'posypka'); } }, `☀️ Slavnost${festivalOpen() ? '' : ' 🔒'}`));

  const gear = parentGear();
  const screen = h('div.screen.map', scene,
    h('div.topbar', h('button.icon-btn', { 'aria-label': 'Kouzelný ostrov', onclick: () => { sfx.tap(); nav.world(); } }, '🏝️'), planOn() && h('button.icon-btn', { 'aria-label': 'Můj plán', onclick: () => { sfx.tap(); nav.plan(); } }, '🗓️'), h('div.chip', { style: 'font-size:26px' }, `${ch.icon} ${s.name || 'Kouzelný les'}`), h('div.spacer'), tabs, h('div.spacer')),
    gear);
  // Opakování: konvička v rohu mapy, v plánu má praporek s pořadím jako ostatní místa.
  const water = planFlags().practice;
  if (canPractise()) screen.append(h('button.opak' + (water?.now ? '.now' : ''), { 'data-go': 'practice', 'aria-label': 'Opakování', onclick: () => { stop(); sfx.tap(); startPractice(chapter); } }, h('img', { src: cardUrl('practice'), alt: '', draggable: 'false' }), h('b', 'Opakování'), water && h('i' + (water.did ? '.did' : ''), water.did ? '✓' : String(water.n))));
  const strip = planStrip(screen, chapter); if (strip) screen.append(strip.el);
  show(screen);
  // Na výšku se les posouvá prstem do stran; začneme u hráčka
  requestAnimationFrame(() => { const w = scene.scrollWidth; scene.scrollLeft = Math.max(0, (placesOf(ch.season)[here].x / 1600) * w - scene.clientWidth / 2); if (hint) strip?.hint(hint); });
}

// ---------------- Letní slavnost ----------------
export function festivalScreen() {
  stop();
  const s = S();
  giveBadge('festival');
  const friends = Object.keys(BOSSES).map((b) => ['boss', b]);
  const pets = PETS.filter((p) => s.pets?.[p.id]).map((p) => ['pet', p.id]);
  const paper = diploma({ id: 'les', title: 'Vysvědčení z Kouzelného lesa', text: 'umí číst věty a pohádky, psát psacím písmem, počítat do dvaceti a nakupovat za koruny.', sign: 'Posypka a Kumula', who: ['posypka', 'kumula'] });
  const screen = h('div.screen.festival',
    h('div.topbar', h('button.icon-btn', { onclick: () => nav.map(3) }, '🗺️'), h('div.chip', { style: 'font-size:26px' }, '☀️ Letní slavnost'), h('div.spacer'), h('button.btn.green', { onclick: () => { sfx.tap(); nav.house('tabor'); } }, '⛺ Do tábořiště ➜')),
    h('div.party-row', h('div', doll('posypka', 'raduje')), h('div.holka', doll('holka', 'raduje')), h('div', doll('kumula', 'raduje'))),
    h('div.party-friends', ...[...friends, ...pets].map((e, k) => h('span.critter', { style: `animation-delay:${(k % 6) * 0.3}s` }, pic(...e)))),
    paper);
  show(screen);
  confetti(['🎉', '⭐', '🍥', '💗', '🌸', '☀️']); sfx.win();
  (async () => {
    if (await speak('Mňau! Hurá, {jmeno}! Zvládla jsi celý kouzelný les. Jsi opravdová prvňačka!', 'posypka')) speak('Vrrr! Hop hop! Všichni kamarádi ti přišli zatleskat!', 'kumula');
  })();
}

// ---------------- Cesta v části lesa ----------------
export function areaScreen(id) {
  stop();
  if (!AREAS[id] || !areaOpen(id)) return mapScreen();
  const a = AREAS[id]; const s = S();
  const gap = 180; const w = a.nodes.length * gap + 200;
  const path = h('div.path', { style: `width:${w}px` });
  const pts = a.nodes.map((n, k) => [170 + k * gap, 50 + Math.sin(k * 0.9) * 20]);
  path.innerHTML = `<svg class="trail" width="${w}" viewBox="0 0 ${w} 100" preserveAspectRatio="none"><polyline points="${pts.map(([x, y]) => `${x},${y}`).join(' ')}" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity=".9" stroke-dasharray="2 22"/></svg>`;
  let current = -1;
  a.nodes.forEach((n, k) => {
    const unlocked = isUnlocked(a, k);
    const stars = s.nodes[n.id]?.stars || 0;
    if (unlocked && !stars && current < 0) current = k;
    const cls = ['node']; if (!unlocked) cls.push('locked'); if (n.type === 'boss') cls.push('boss'); if (current === k) cls.push('current');
    const el = h('button.' + cls.join('.'), { style: `left:${pts[k][0]}px;top:${pts[k][1]}%` },
      h('div.disc', h('span' + (n.type === 'intro' || n.type === 'pairs' || n.type === 'write' ? '.letter' : ''), !unlocked ? '🔒' : n.type === 'boss' ? pic('boss', n.boss) : n.type === 'rescue' ? pic('pet', n.pet) : discIcon(a, n))),
      h('div.stars', stars ? (s.nodes[n.id].bud ? '🌷' : icon('kvitek')) : s.resume?.[n.id] ? '🌱' : ''),
      h('div.name', n.name));
    el.addEventListener('click', () => {
      if (!unlocked) { sfx.oops(); speak('Tahle cestička se otevře, až si vyzkoušíš ty před ní.', a.guide); return; }
      sfx.tap(); nav.node(id, n);
    });
    path.append(el);
  });
  const wrap = h('div.path-wrap', path);
  const g = guide(a.guide);
  const extra = id === 'reading' ? h('button.btn', { onclick: () => studio() }, '🎤 Nahrávárna')
    : id === 'castle' && s.tales?.length ? h('button.btn', { onclick: () => { sfx.tap(); talesScreen(); } }, '📚 Moje knížky') : null;
  const screen = h('div.screen.area.' + id,
    h('div.topbar', h('button.icon-btn', { onclick: () => { sfx.tap(); nav.map(a.chapter); } }, '🗺️'),
      h('div.chip', { style: 'font-size:26px' }, a.name), extra, h('div.spacer')),
    wrap, g.el);
  show(screen);
  const focus = current >= 0 ? current : a.nodes.length - 1;
  requestAnimationFrame(() => { wrap.scrollLeft = Math.max(0, pts[focus][0] - wrap.clientWidth / 2); });
  const hi = a.guide === 'kumula' ? 'Hop hop!' : 'Mňau!';
  const msg = current < 0 ? `${hi} Všechno hotovo! Můžeš si cokoliv zopakovat.`
    : current === 0 && !s.nodes[a.nodes[0].id] ? `${hi} Vítej v části ${a.name}! Ťukni na žlutý kroužek.`
      : a.nodes[current].type === 'boss' ? `${hi} Pozor, čeká tu strážce! Zvládneš to.`
        : a.nodes[current].type === 'rescue' ? `${hi} Pozor, v trní je zamotané zvířátko! Pomůžeš mu?` : `${hi} Pokračujeme na žlutém kroužku.`;
  g.say(msg);
}

const MODULES = { reading: R, library: LIBRARY, castle: CASTLE, math: MATH, bridge: BRIDGE, market: MARKET, tower: TOWER };
export function openNode(areaId, n) {
  if (n.type === 'boss' || n.type === 'rescue') return bossFight(areaId, n);
  if (areaId === 'writing' || areaId === 'mill') return write(n);
  return MODULES[areaId][n.type](n);
}

// ---------------- Nahrávárna ----------------
async function studio() {
  stop();
  const s = S();
  const known = GROUPS.filter((grp, g) => s.nodes[`r-intro-${g}`]?.stars).flat();
  const words = known.length >= 8 ? wordsFor(known) : WORDS.slice(0, 12);
  const g = guide('posypka');
  const stage = h('div.stage');
  const screen = h('div.screen.area.reading',
    h('div.topbar', h('button.icon-btn', { onclick: () => nav.area('reading') }, '⬅️'), h('div.chip', { style: 'font-size:26px' }, '🎤 Nahrávárna'), h('div.spacer')),
    stage, g.el);
  show(screen);
  let idx = Math.floor(Math.random() * words.length);
  const render = () => {
    const [w, pic] = words[idx % words.length];
    const rec = h('button.rec-btn', '🎤');
    const play = h('button.icon-btn', { style: 'visibility:hidden' }, '▶');
    const nxt = h('button.btn', 'Další slovo ➜');
    let r = null; let url = null;
    stage.replaceChildren(h('div.pic', pic), h('div.card', { style: 'height:auto;padding:16px 44px;font-size:110px' }, h('span.letter', w)), h('div.row', { style: 'align-items:center' }, rec, play), nxt);
    rec.addEventListener('click', async () => {
      if (!r) {
        try { r = new Recorder(); await r.start(); rec.classList.add('on'); setRich(rec, '⏹'); g.say('Nahrávám. Přečti slovo nahlas a pak ťukni na čtvereček.', { silent: true }); } catch (e) { r = null; g.say('Mikrofon není povolený. Požádej tátu, ať ho povolí.'); }
      } else {
        const blob = await r.stop(); r = null; rec.classList.remove('on'); setRich(rec, '🎤');
        await saveRec(w, blob);
        url = URL.createObjectURL(blob); play.style.visibility = 'visible';
        sfx.ok(); g.cheer(); g.say('Prrr, krásně! Poslechni si, jak čteš.');
      }
    });
    play.addEventListener('click', () => { if (url) new Audio(url).play(); });
    nxt.addEventListener('click', () => { idx++; render(); });
  };
  render();
  g.say('Tady si můžeš nahrát, jak čteš. Ťukni na mikrofon, přečti slovo a ťukni znovu.');
}

// ---------------- Domeček ----------------
// Každá část lesa má vlastní místo k zabydlení: jiný pokoj, jiné věci. Kamarádi jsou všude stejní.
const HOMES = {
  dum: {
    title: '🏡 Domeček', items: ITEMS, floor: [530, 630], svg: (s) => roomSvg(s.wall), surfaces: SURFACES, key: 'char:', done: 'je v domečku. Můžeš to prstem přesunout, kam chceš.',
    spots: { posypka: [346, 612], holka: [644, 612], kumula: [446, 620] }, empty: 'Mňau! Tohle je náš domeček! V dílně si do něj vyrobíš, co budeš chtít.', full: 'Mňau! Domeček ožil! Ťukni na věci a uvidíš, co umí.',
  },
  srub: {
    title: '🛖 Srub', items: CABIN_ITEMS, svg: () => cabinSvg(), surfaces: CABIN_SURFACES, key: 'srub:', done: 'je ve srubu!',
    spots: { posypka: [286, 604], holka: [536, 622], kumula: [378, 618] }, empty: 'Mňau! To je náš zimní srub! Vyrobíme si do něj krb a palandu?', full: 'Mňau! Ve srubu je teplíčko. Ťukni na věci a uvidíš, co umí.',
  },
  karavan: {
    title: '🚐 Karavan', items: VAN_ITEMS, svg: () => vanSvg(), surfaces: VAN_SURFACES, key: 'karavan:', done: 'je v karavanu!',
    spots: { posypka: [452, 606], holka: [626, 612], kumula: [538, 622] }, empty: 'Mňau! To je náš karavan! Vyrobíme si volant a pojedeme na výlet?', full: 'Mňau! Kam dneska pojedeme? Ťukni na volant!',
  },
  tabor: {
    title: '⛺ Tábořiště', items: CAMP_ITEMS, svg: () => campSvg(), surfaces: CAMP_SURFACES, key: 'tabor:', done: 'je v táboře!',
    spots: { posypka: [424, 616], holka: [340, 612], kumula: [628, 620] }, empty: 'Mňau! To je naše tábořiště! Vyrobíme si stan a rozděláme oheň?', full: 'Mňau! Léto u vody je nejlepší! Ťukni na věci a uvidíš, co umí.',
  },
};
let homeId = 'dum';
// tab = otevřený šuplík; null = zavřený, takže má pokoj celou obrazovku
export function houseScreen(tab = null, id = homeId) {
  homeId = id; const home = HOMES[id]; const floor = home.floor || FLOOR;
  if (tab === 'walls' && id !== 'dum') tab = 'shop';
  stop();
  const s = S();
  s.itemPos ||= {}; s.wall ||= 'ruzova'; s.walls ||= ['ruzova'];
  s.items = s.items.map((i) => (i === 'korunka' ? 'drahokam' : i));
  s.itemPos2 ||= {};
  // Jednou uklidit: ozdoby do krabice a zbytek domečku na nová, volnější místa.
  if (!s.tidy) {
    s.tidy = 1; s.away = [...new Set([...(s.away || []), ...ITEMS.filter((i) => i.old && s.items.includes(i.id)).map((i) => i.id)])];
    for (const k of [...ITEMS.map((i) => i.id), 'char:posypka', 'char:holka', 'char:kumula']) delete s.itemPos2[k];
    save();
  }
  // Malovaný pokoj má nábytek jinde než dřívější kreslený: postavičky se jednou přestěhují s ním.
  if (!s.room2) {
    s.room2 = 1;
    for (const w of ['posypka', 'holka', 'kumula']) if (s.itemPos2[`char:${w}`]) s.itemPos2[`char:${w}`] = fromOldRoom(s.itemPos2[`char:${w}`], 'small');
    save();
  }
  s.away ||= []; // věci uklizené v krabici
  // V pokoji zůstane jen tolik věcí, aby bylo kde si hrát. fresh = právě vyrobená věc, ta zůstane vždycky.
  const { max, first } = ROOM[id]; const inRoom = () => home.items.map((i) => i.id).filter((i) => s.items.includes(i) && !s.away.includes(i));
  const inWay = (i) => inRoom().filter((x) => x !== i && !s.itemPos2[i] && !s.itemPos2[x] && TURNS.some((t) => t.includes(i) && t.includes(x)));
  const tidyUp = (fresh) => {
    const rank = (i) => (i === fresh ? -1 : first.includes(i) ? first.indexOf(i) : 99);
    for (const i of inRoom().sort((a, b) => rank(a) - rank(b))) if (!s.away.includes(i)) s.away.push(...inWay(i));
    s.away.push(...inRoom().sort((a, b) => rank(a) - rank(b)).slice(max));
  };
  // Jednou: přebytečné věci do krabice a velký nábytek na nová místa.
  s.airy ||= {};
  if (!s.airy[id]) { s.airy[id] = 1; for (const i of home.items) delete s.itemPos2[i.id]; tidyUp(); save(); }
  // Malovaná obydlí: nábytek i postavičky začnou jednou na nových místech a na skříňku i poličku přijdou dvě věci.
  const moved = { srub: 'cabin3', karavan: 'van4', tabor: 'camp3' }[id];
  if (moved && !s[moved]) {
    s[moved] = 1; for (const k of [...home.items.map((i) => i.id), ...['posypka', 'holka', 'kumula'].map((w) => home.key + w)]) delete s.itemPos2[k];
    s.away = s.away.filter((i) => !home.items.some((x) => x.id === i)); tidyUp(); save();
  }
  // Postavička hráčky měla dřív jiný klíč: její místo v pokoji se převezme.
  for (const k of Object.keys(s.itemPos2)) {
    if (k.startsWith('char:') && !['char:posypka', 'char:kumula', 'char:holka'].includes(k)) { s.itemPos2['char:holka'] ||= s.itemPos2[k]; delete s.itemPos2[k]; }
  }
  const stage = h('div.room-stage');
  stage.innerHTML = home.svg(s);
  const room = h('div.room', stage);
  const g = guide('posypka');
  // Čtvercové rámečky věcí se překrývají: ťuknutí dostane ta, jejíž střed je prstu nejblíž.
  stage.addEventListener('pointerdown', (e) => {
    const top = e.target.closest?.('.item'); if (!e.isTrusted || !top || top.classList.contains('occupied')) return;
    const far = (el) => { const r = el.getBoundingClientRect(); return Math.max(Math.abs(e.clientX - r.left - r.width / 2) / r.width, Math.abs(e.clientY - r.top - r.height / 2) / r.height); };
    const best = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest('.item')).filter(Boolean).reduce((a, x) => (far(x) < far(a) - 0.02 ? x : a), top);
    if (best !== top) { e.stopPropagation(); e.preventDefault(); best.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: e.pointerId, pointerType: e.pointerType, clientX: e.clientX, clientY: e.clientY })); }
  }, true);

  // Pokoj má souřadnice 1000 × 640. Věci se pokládají na nábytek (SURFACES) nebo na zem,
  // obrázky a balónky visí na zdi. Postavičky mají skutečnou velikost vůči nábytku.
  const place = (el, x, y) => { el.style.left = `${x / 10}%`; el.style.top = `${y / 6.4}%`; el.style.zIndex = el.dataset.kind === 'wall' ? 1 : Math.round(y); };
  function snap(kind, x, y) {
    x = Math.min(970, Math.max(30, x));
    if (kind === 'wall') return [x, Math.min(400, Math.max(50, y))];
    if (kind === 'small') {
      let best = null;
      for (const [x1, x2, sy] of home.surfaces) {
        if (x < x1 + 8 || x > x2 - 8) continue;
        const d = Math.abs(y - sy);
        if (d < 70 && (!best || d < best[1])) best = [sy, d];
      }
      if (best) return [x, best[0]];
    }
    return [x, Math.min(floor[1], Math.max(floor[0], y))]; // jinak spadne na zem
  }
  function draggable(el, key, kind, size, def, fixed) { // fixed = přidělané na místě (volant), jde na to jen ťuknout
    el.dataset.kind = kind;
    el.style.setProperty('--size', size);
    let [x, y] = s.itemPos2[key] || def;
    place(el, x, y);
    let drag = null; let moved = false; let hit = null; let guest = null; // guest = kde je věc jen na návštěvě (tanec, hostina)
    el.moveTo = (gx, gy) => { guest = [gx, gy]; place(el, gx, gy); };
    el.goHome = () => { guest = null; place(el, x, y); };
    const toRoom = (e) => { const r = stage.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 1000, ((e.clientY - r.top) / r.height) * 640]; };
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault(); el.setPointerCapture(e.pointerId); hit = e.target; if (guest) { [x, y] = guest; guest = null; }
      const [px, py] = toRoom(e); drag = [e.clientX, e.clientY, x - px, y - py]; moved = false; el.classList.add('lifted'); el.style.zIndex = 900;
    });
    el.addEventListener('pointermove', (e) => {
      if (!drag || fixed) return;
      if (Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) > 6) moved = true;
      const [px, py] = toRoom(e);
      el.style.left = `${(px + drag[2]) / 10}%`; el.style.top = `${(py + drag[3]) / 6.4}%`;
    });
    const end = (e) => {
      if (!drag) return;
      el.classList.remove('lifted');
      if (moved) {
        if (el.onDrop?.(e)) { drag = null; el.goHome(); return; }
        const [px, py] = toRoom(e);
        [x, y] = snap(kind, px + drag[2], py + drag[3]);
        el.classList.add('settle'); setTimeout(() => el.classList.remove('settle'), 300);
        s.itemPos2[key] = [Math.round(x), Math.round(y)]; save(); sfx.pop();
        el.onMoved?.();
      } else { sfx.tap(); drag = null; place(el, x, y); if (!el.onTap?.(hit)) cheer(el); return; }
      drag = null; if (!guest) place(el, x, y);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    return el;
  }
  // [kdo, výchozí místo, výška, kam smí, co řekne]
  const chars = [
    ['posypka', home.spots.posypka, 130, 'small', 'Mňau! Prrr, tady je nám krásně.'],
    ['holka', home.spots.holka, 270, 'floor', ''],
    ['kumula', home.spots.kumula, 150, 'small', id !== 'dum' ? 'Vrrr, tancujeme! Hop hop!' : 'Vrrr! Hop hop, to je ale útulný domeček!'],
  ];
  const people = {}; const things = {};
  for (const [who, def, size, kind, line] of chars) {
    const el = draggable(h('div.room-char', doll(who)), home.key + who, kind, size, def);
    if (line) el.onTap = () => { speak(line, who); };
    stage.append(el); people[who] = el;
  }
  for (const it of home.items.filter((i) => s.items.includes(i.id) && !s.away.includes(i.id))) {
    const el = (things[it.id] = draggable(h('div.item', pic('item', it.id)), it.id, it.kind, it.size, [it.x, it.y], it.fixed)); el.dataset.id = it.id;
    el.onDrop = (e) => { const r = document.querySelector('.housescr .tray')?.getBoundingClientRect(); if (!r || e.clientX < r.left || e.clientY < r.top) return false; putAway(it.id); return true; }; // puštěná na šuplík dole se uklidí
    stage.append(el);
  }

  // Šuplík dole: dílna, tapety, kamarádi, odznaky
  const tabs = { shop: '🔨 Dílna', box: '📦 Krabice', ...(id === 'dum' && { walls: '🎨 Tapety' }), badges: '🏅 Odznaky' };
  const tray = h('div.tray-content');
  const tabBar = h('div.tray-tabs', ...Object.entries(tabs).map(([k, v]) => h('button.tab' + (k === tab ? '.on' : ''), { onclick: () => { sfx.tap(); houseScreen(k === tab ? null : k); } }, v)),
    canPractise() && h('button.btn.green.practice', { onclick: () => { stop(); sfx.tap(); startPractice(id); } }, practisedToday() ? '🌿 Procvičit ještě něco' : '🌿 Procvičování na dnešní den'));
  // Vyrob si to v dílně, nebo (kdo má dárek z dřívějška) si to rovnou vezmi.
  const make = (what, take, name) => {
    const done = () => {
      take(); save(); atLeast('house', 60); if (s.items.length >= 5) giveBadge('house');
      houseScreen(tab === 'walls' ? tab : null);
      speak(['Hurá!', `${name}`, home.done], 'posypka');
    };
    sfx.tap();
    if (s.gifts > 0) { s.gifts--; sfx.win(); done(); } else workshop(what, done, () => houseScreen(tab));
  };
  // Hotová věc: ťuknutím dole se uklidí do krabice, dalším ťuknutím se zase vyndá.
  const putAway = (id) => {
    const swap = s.away.includes(id) ? inWay(id) : [];
    if (s.away.includes(id) && inRoom().length - swap.length >= max) { sfx.pop(); g.say('V pokoji už je plno. Nejdřív něco ukliď do krabice, ať máme kde si hrát.'); return; }
    s.away = s.away.includes(id) ? [...s.away.filter((x) => x !== id), ...swap] : [...s.away, id];
    save(); sfx.pop(); const left = tray.scrollLeft; houseScreen(tab === 'shop' ? 'shop' : 'box'); document.querySelector('.tray-content').scrollLeft = left;
  };
  const how = () => h('div.price', s.gifts > 0 ? '🎁 Vzít si' : '🔨 Vyrobit');
  if (tab === 'shop') {
    for (const it of home.items) {
      const owned = s.items.includes(it.id); if (it.old && !owned) continue;
      tray.append(h('button.shop-card' + (owned ? (s.away.includes(it.id) ? '.away' : '.owned') : '.can'), { onclick: () => (owned ? putAway(it.id) : make({ name: it.name, e: () => pic('item', it.id), word: it.name.split(' ').find((w) => !w.endsWith('ý')).toLowerCase() }, () => { s.items.push(it.id); tidyUp(it.id); }, it.name)) },
        h('span.e', pic('item', it.id)), h('span.n', it.name), owned ? h('div.price', s.away.includes(it.id) ? '📦 Vyndat' : '📦 Uklidit') : how()));
    }
  } else if (tab === 'box') { // Krabice: co je v pokoji, se ťuknutím uklidí, co je v krabici, se vyndá
    const boxed = home.items.filter((i) => s.items.includes(i.id) && s.away.includes(i.id));
    tray.append(h('div.box-tip', 'Ťukni na věc v pokoji a uklidí se sem.', h('small', `V pokoji ${inRoom().length} z ${max}`)));
    for (const it of boxed) tray.append(h('button.shop-card', { onclick: () => putAway(it.id) }, h('span.e', pic('item', it.id)), h('span.n', it.name), h('div.price', '📦 Vyndat')));
  } else if (tab === 'walls') {
    const TILES = { ruzova: ['🌸', '⚪', '🩷'], modra: ['⭐', '🔵', '🌙'], zelena: ['🍃', '🟢', '🌼'], zluta: ['🟡', '🟠', '⚪'] };
    for (const [id, w] of Object.entries(WALLS)) {
      const owned = s.walls.includes(id);
      const look = `background:${w.base};border-color:${w.dot}`;
      tray.append(h('button.shop-card' + (s.wall === id ? '.on' : ''), {
        onclick: () => {
          if (owned) { s.wall = id; save(); sfx.tap(); houseScreen('walls'); return; }
          make({ name: w.name, swatch: look, tiles: TILES[id] }, () => { s.walls.push(id); s.wall = id; }, `Tapeta ${w.name.toLowerCase()}`);
        },
      }, h('span.swatch', { style: look }), h('span.n', w.name), owned ? h('div.price', s.wall === id ? '✔️' : 'Použít') : how()));
    }
  } else {
    for (const b of BADGES) tray.append(h('div.shop-card' + (s.badges.includes(b.id) ? '.on' : '.missing'), h('span.e', badgePic(b)), h('span.n', b.name)));
  }
  const screen = h('div.screen.housescr',
    h('div.topbar', h('button.icon-btn', { onclick: () => nav.map() }, '🗺️'), h('div.chip', { style: 'font-size:26px' }, home.title), h('div.spacer'), planGlass('house')),
    room, h('div.tray' + (tab ? '' : '.shut'), tabBar, tray), g.el);
  screen.dataset.home = id;
  show(screen);
  enliven({ home: id, screen, stage, people, things });
  if (tab === 'box') { stage.classList.add('boxing'); for (const [k, el] of Object.entries(things)) el.onTap = () => { putAway(k); return true; }; }
  setTimeout(() => g.el.classList.add('hide'), 6000);
  if (!tab || tab === 'shop') g.say(s.gifts > 0 ? 'Máš tu dárek! Vyber si něco hned, bez vyrábění.' : home.items.some((i) => s.items.includes(i.id)) ? home.full : home.empty);
}

// ---------------- Dost na dnes ----------------
// Ozubené kolečko do rodičovského koutku: podržet 3 vteřiny (prstem i myší).
export function parentGear() {
  const gear = h('button.parent-gear', h('div.ring'), '⚙️');
  let t = null;
  const startHold = (e) => { e.preventDefault(); gear.classList.add('holding'); t = setTimeout(() => { gear.classList.remove('holding'); nav.parent(); }, 3000); };
  const endHold = () => { gear.classList.remove('holding'); clearTimeout(t); };
  gear.addEventListener('pointerdown', startHold);
  gear.addEventListener('pointerup', endHold); gear.addEventListener('pointerleave', endHold); gear.addEventListener('pointercancel', endHold);
  return gear;
}

export function enoughScreen() {
  stop();
  const screen = h('div.screen.enough',
    h('div.trio', ...['posypka', 'kumula'].map((w) => { const el = h('div', doll(w, 'spi')); el.addEventListener('click', () => { sfx.tap(); cheer(el); }); return el; })),
    h('h2', 'Pro dnešek stačí 🌙'),
    h('p', 'Posypka a Kumula jdou spinkat. Les bude zítra zase čekat. Moc ti to dnes šlo, {jmeno}!'),
    h('button.btn', { onclick: () => { sfx.tap(); nav.world(); } }, '🏝️ Kouzelný ostrov'),
    parentGear());
  show(screen);
  speak('Mňau, prrr… Pro dnešek stačí, {jmeno}. Moc ti to dnes šlo! Les bude zítra zase čekat.', 'posypka');
}

// ---------------- Rodičovský koutek ----------------
export async function parentScreen() {
  stop();
  const s = S();
  const fmt = (sec) => `${Math.round(sec / 60)} min`;
  const content = h('div.content');
  const back = h('button.btn', { onclick: () => nav.world() }, '← Zpět do hry');
  const screen = h('div.screen.parent', h('div.topbar', back, h('div.spacer'), h('div', { style: 'font-size:20px;font-weight:800' }, 'Rodičovský koutek')), content);
  show(screen);

  // Přehled
  const doneNodes = Object.values(s.nodes).filter((n) => n.stars).length;
  const totalNodes = Object.values(AREAS).reduce((a, x) => a + x.nodes.length, 0);
  content.append(h('h2', 'Přehled'), h('div.panel',
    h('div', `Splněno ${doneNodes} z ${totalNodes} úkolů · dnes hrála ${fmt(playedToday())}`),
    h('div', `Zachránění mazlíčci: ${Object.keys(s.pets || {}).length} z ${PETS.length} · Strážci: ${s.bosses.length}`),
    h('div', ...Object.values(AREAS).map((a) => h('div', `${a.name} (${a.subject.toLowerCase()}): ${areaProgress(a.id)}`)))));

  // Čas po dnech
  const days = [];
  for (let k = 13; k >= 0; k--) { const d = new Date(Date.now() - k * 864e5); const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; days.push([`${d.getDate()}.${d.getMonth() + 1}.`, s.days[key] || 0]); }
  const max = Math.max(60, ...days.map((d) => d[1]));
  content.append(h('h3', 'Čas ve hře (posledních 14 dní)'), h('div.panel', { style: 'padding-bottom:34px' }, h('div.bars', ...days.map(([l, v]) => h('div', { style: `height:${(v / max) * 100}%`, title: fmt(v) }, h('span', l))))));

  // Plány: co si vybrala, co stihla a co ji bavilo. Není to hodnocení, jen podklad k povídání.
  if (planOn()) {
    const names = (l) => l.map((k) => CARDS[k].name).join(', '); const p = plan();
    const days = [...(s.planLog || []), ...(p.begun ? [{ date: p.date, done: [...p.done, ...p.todo.filter((c) => c?.did)].map((c) => c.k), left: p.todo.filter((c) => c && !c.did).map((c) => c.k), fun: p.fun }] : [])].slice(-7).reverse();
    content.append(h('h3', 'Plány dne'), h('div.panel', ...(days.length ? days.map((d) => h('div', h('b', `${Number(d.date.slice(8))}. ${Number(d.date.slice(5, 7))}. `), [d.done.length && `hotovo: ${names(d.done)}`, d.left.length && `zbylo: ${names(d.left)}`, d.fun && `nejvíc bavilo: ${CARDS[d.fun].name}`].filter(Boolean).join(' · '))) : [h('div', 'Zatím žádný plán.')])));
  }

  // Co teď procvičovat
  const rate = Object.entries(s.stats).filter(([, v]) => v.ok + v.err >= 2).map(([k, v]) => [k, v.err / (v.ok + v.err)]).filter(([, r]) => r > 0.3).sort((a, b) => b[1] - a[1]);
  const weak = (...pre) => rate.filter(([k]) => pre.some((p) => k.startsWith(p))).slice(0, 6).map(([k]) => k.slice(k.indexOf(':') + 1).replace(/^10-(\d+)$/, 'doplnit $1 do 10').replace('-', ' − ').replace('+', ' + '));
  const tips = [
    ['Písmena a slabiky', weak('r:', 's:'), 'Hledejte spolu doma věci, které na ně začínají.'],
    ['Slova', weak('wd:', 'wb:', 'ph:'), 'Napište je na lístečky a přiřaďte k věcem nebo obrázkům.'],
    ['Psaní', weak('w:', 'd:'), 'Zkuste je prstem do mouky nebo krupice.'],
    ['Příklady', weak('ex:', 'sp:'), 'Vyložte je z fazolí nebo knoflíků, po pěti v řadě.'],
  ].filter(([, items]) => items.length);
  content.append(h('h3', 'Co si teď zopakovat'), h('div.panel', ...(tips.length
    ? tips.map(([t, items, tip]) => h('p', { style: 'margin:6px 0' }, h('b', `${t}: `), `${items.join(', ')}. ${tip}`))
    : [h('div', 'Zatím nic zvláštního. Objeví se tu, co se {jmeno} plete, a nápad, jak to zkusit i bez iPadu.')])));

  // Písmena
  const cell = (key, label) => {
    const st = s.stats[key]; const tot = st ? st.ok + st.err : 0;
    const cls = !tot ? '' : st.err / tot > 0.3 ? '.bad' : '.good';
    return h('div' + cls, label, h('small', tot ? `${st.ok}✓ ${st.err}✗` : '–'));
  };
  content.append(h('h3', 'Čtení – malá písmena (zelená = jde, červená = chybuje)'), h('div.panel', h('div.letter-grid', ...ALL_LETTERS.map((l) => cell(`r:${l}`, l)))));
  content.append(h('h3', 'Psaní – psací písmena'), h('div.panel', h('div.letter-grid', ...Object.keys(CURSIVE).map((l) => cell(`w:${l}`, l)))));
  content.append(h('h3', 'Počítání – čísla'), h('div.panel', h('div.letter-grid', ...Array.from({ length: 21 }, (_, n) => cell(`m:${n}`, n)))));

  // Hlásky vlastním hlasem: když Posypčina nezní dobře, namluví ji někdo doma.
  const ownBox = h('div.letter-grid.sounds');
  content.append(h('h3', 'Hlásky'), h('div.panel', h('div', 'Ťukni na písmeno a poslechni si hlásku. Když nezní dobře, podrž 🎤 a řekni ji sám: krátce „m“, ne „em“.'), ownBox));
  const drawOwn = async () => {
    const mine = (await listRecs().catch(() => [])).filter((r) => r.word.startsWith(OWN));
    ownBox.replaceChildren(...ALL_LETTERS.filter((l) => LETTER_INFO[l].sound === l).map((l) => {
      const has = mine.filter((r) => r.word === OWN + l);
      const mic = h('button.mic', { 'aria-label': `Namluvit ${l}` }, '🎤');
      let r = null; let held = false;
      const end = async () => {
        held = false; if (!r) return; const x = r; r = null; mic.classList.remove('on');
        const blob = await x.stop();
        for (const old of has) await deleteRec(old.id);
        await saveRec(OWN + l, blob); await loadOwn(); drawOwn();
      };
      mic.addEventListener('pointerdown', async (e) => {
        e.preventDefault(); stop(); held = true; const x = new Recorder();
        try { await x.start(); } catch (err) { held = false; setRich(mic, '🚫'); return; }
        r = x; mic.classList.add('on'); if (!held) { r = null; mic.classList.remove('on'); x.stop(); }
      });
      for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) mic.addEventListener(ev, end);
      return h('div' + (has.length ? '.mine' : ''), h('button.play', { onclick: () => speak(`${l}.`, 'posypka') }, l), h('span', mic,
        has.length ? h('button.mic', { 'aria-label': `Vrátit Posypčino ${l}`, onclick: async () => { for (const old of has) await deleteRec(old.id); await loadOwn(); drawOwn(); } }, '↩️') : null));
    }));
  };
  drawOwn();

  // Nahrávky
  const recBox = h('div.rec-list');
  content.append(h('h3', 'Nahrávky čtení'), h('div.panel', recBox));
  const allRecs = (await listRecs().catch(() => [])).filter((r) => !r.word.startsWith(OWN));
  const recs = allRecs.filter((r) => !r.blob.type.startsWith('image/'));
  const dict = allRecs.filter((r) => r.blob.type.startsWith('image/'));
  if (!recs.length) recBox.append(h('div', 'Zatím žádné. {jmeno} může nahrávat v části Světlinka písmen → 🎤 Nahrávárna.'));
  for (const r of recs.slice(0, 30)) {
    const url = URL.createObjectURL(r.blob);
    recBox.append(h('div', h('button.btn', { onclick: () => new Audio(url).play() }, '▶'), h('b', r.word), h('span', new Date(r.at).toLocaleString('cs-CZ')),
      h('button.btn', { onclick: async () => { await deleteRec(r.id); parentScreen(); } }, '🗑')));
  }

  if (dict.length) {
    content.append(h('h3', 'Diktáty'), h('div.panel.dictations', ...dict.slice(0, 12).map((r) => {
      const url = URL.createObjectURL(r.blob);
      return h('figure', h('img', { src: url, alt: `Napsané slovo ${r.word}` }), h('figcaption', `${r.word} · ${new Date(r.at).toLocaleDateString('cs-CZ')} `, h('button.btn', { onclick: async () => { await deleteRec(r.id); parentScreen(); } }, '🗑')));
    })));
  }

  // Nastavení
  const lim = h('select', ...[0, 10, 15, 20, 30, 45].map((m) => { const o = h('option', { value: m }, m ? `${m} minut` : 'bez limitu'); if (m === s.settings.limit) o.selected = true; return o; }));
  lim.addEventListener('change', () => { s.settings.limit = Number(lim.value); save(); });
  const mail = h('select', ...[0, 3, 5, 10, 15].map((m) => { const o = h('option', { value: m }, m ? `po ${m} minutách` : 'neposílat'); if (m === (s.settings.letter ?? 5)) o.selected = true; return o; }));
  mail.addEventListener('change', () => { s.settings.letter = Number(mail.value); save(); });
  const day = h('input', { type: 'checkbox' }); day.checked = planOn();
  day.addEventListener('change', () => { s.settings.plan = day.checked; save(); });
  const pen = h('input', { type: 'checkbox' }); pen.checked = s.settings.penOnly;
  pen.addEventListener('change', () => { s.settings.penOnly = pen.checked; save(); });
  const voices = czechVoices();
  const vsel = h('select', h('option', { value: '' }, 'automaticky'), ...voices.map((v) => { const o = h('option', { value: v.voiceURI }, v.name); if (v.voiceURI === s.settings.voice) o.selected = true; return o; }));
  vsel.addEventListener('change', () => { s.settings.voice = vsel.value; save(); });
  const unlock = h('input', { type: 'checkbox' }); unlock.checked = s.settings.unlockAll;
  unlock.addEventListener('change', () => { s.settings.unlockAll = unlock.checked; save(); });
  const extra = h('button.btn', { onclick: () => { s.settings.extraToday = today(); s.settings.extraFrom = playedToday(); save(); setRich(extra, '✔ Ještě 10 minut'); } }, '+10 minut hned teď');
  const zero = h('button.btn', { onclick: () => { s.days[today()] = 0; s.settings.extraToday = ''; save(); setRich(zero, '✔ Dnešní čas je 0 min'); } }, 'Vynulovat dnešní čas');
  const name = h('input', { value: s.name, style: 'width:160px' });
  name.addEventListener('change', () => { s.name = name.value.trim(); save(); });
  let armed = false;
  const reset = h('button.btn', { style: 'background:#ffd9d9' }, 'Smazat celý postup');
  reset.addEventListener('click', () => {
    if (!armed) { armed = true; reset.textContent = 'Opravdu smazat? Ťukni znovu'; setTimeout(() => { armed = false; reset.textContent = 'Smazat celý postup'; }, 4000); return; }
    resetAll(); nav.start();
  });
  // Záloha: soubor zůstane u rodiče, nikam se neposílá.
  const file = h('input', { type: 'file', accept: '.json,application/json' });
  const restore = h('div');
  file.addEventListener('change', async () => {
    const data = file.files[0] && parseBackup(await file.files[0].text());
    if (!data) { restore.replaceChildren('Tenhle soubor není záloha hry.'); return; }
    const n = Object.values(data.nodes).filter((x) => x.stars).length;
    restore.replaceChildren(h('button.btn', { style: 'background:#ffd9d9', onclick: () => { restoreState(data); nav.start(); } }, `Přepsat postup zálohou (${n} splněných úkolů)`));
  });
  const backup = h('button.btn', { onclick: async () => {
    const f = new File([exportState()], `kouzelny-les-${today()}.json`, { type: 'application/json' });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { /* zrušeno */ } return; }
    const a = h('a', { href: URL.createObjectURL(f), download: f.name }); a.click();
  } }, '💾 Uložit zálohu postupu');
  content.append(h('h3', 'Záloha'), h('div.panel', backup, h('label', 'Obnovit ze souboru:', file), restore, h('div', { style: 'font-size:15px;opacity:.7' }, 'Nahrávky a diktáty v záloze nejsou, jen postup ve hře.')));

  content.append(h('h3', 'Nastavení'), h('div.panel',
    h('label', 'Denní limit hraní v Kouzelném lese:', lim, extra, zero),
    h('div', { style: 'font-size:15px;opacity:.7' }, 'Malování v Kouzelné galerii se do limitu nepočítá. Při plánování dne ani čas, který si {jmeno} zvolí v domečku a na Paloučku.'),
    h('label', day, 'Plánování dne (tři kartičky, z toho dvě pracovní; bez plánu jsou domeček a Palouček pořád otevřené)'),
    h('label', 'Dopis z lesa zve zpátky k úkolům (jen bez plánování dne):', mail),
    h('label', pen, 'Psaní: když {jmeno} píše Apple Pencil, ignorovat dotyky dlaně'),
    h('label', 'Hlas iPadu:', vsel, h('button.btn', { onclick: () => speak('Mňau! Ahoj {jmeno}, já jsem Posypka.', 'posypka') }, '▶ Posypka'), h('button.btn', { onclick: () => speak('Vrrr! A já jsem Kumula.', 'kumula') }, '▶ Kumula')),
    h('div', { style: 'font-size:15px;opacity:.7' }, voices.length ? 'Tip: kvalitnější český hlas stáhneš v Nastavení iPadu → Zpřístupnění → Mluvený obsah → Hlasy → Čeština.' : 'Na tomto zařízení není český hlas. Na iPadu ho stáhneš v Nastavení → Zpřístupnění → Mluvený obsah → Hlasy.'),
    h('label', unlock, 'Odemknout všechny úkoly ({jmeno} může přeskakovat)'),
    h('label', 'Jméno hráčky:', name),
    h('div', { style: 'margin-top:14px' }, reset)));
}
