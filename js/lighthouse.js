// Ochoz majáku: moře s loděmi, průvodkyně, námořní škola a věci, které přibývají po lekcích (opens v js/data/lighthouse.js). Volné hraní bez bodů a bez limitu.
// Načítá se až při vstupu do majáku (js/main.js), protože mapy světa jsou velké.
import { h, show, cheer, wait } from './ui.js';
import { save, personalize } from './state.js';
import { speak, speakEnglish, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { academyScreen } from './academy.js';
import { STEPS } from './data/lighthouse.js';
import { LIGHT, light, pose, lightPic, pic, sailor } from './lightkit.js';
import { boat, FLAGS, flagSvg, LIGHT_COLORS } from './lighthouse-art.js';
import { globe } from './globe.js';
import { PARTS, isleSvg } from './maps.js';
import { puzzle } from './puzzle.js';
import { lampFace, EN } from './lamps.js';
import { isleLesson } from './modules/islelesson.js';
import { earthLesson } from './modules/earthlesson.js';
import { partsOfWorld } from './modules/partslesson.js';
import { europeLesson } from './modules/europelesson.js';
import { helloLesson } from './modules/hellolesson.js';
import { colorsLesson } from './modules/colorslesson.js';
import { animalsLesson, ANIMALS } from './modules/animalslesson.js';
import { pleaseLesson, crate, order, GOODS } from './modules/pleaselesson.js';
import { GUIDES } from './guides.js';

export const LESSONS = { mapa: isleLesson, zeme: earthLesson, svetadily: partsOfWorld, evropa: europeLesson, pozdravy: helloLesson, barvy: colorsLesson, zvirata: animalsLesson, prosim: pleaseLesson };
export const lightSchool = (paper) => academyScreen(LIGHT, paper);

const TALK = [['postoj', 'Z ochozu je vidět až na obzor. Připlouvá nějaká loď?'], ['napad', 'Ťukni na loď. Kapitán ti zatroubí!'], ['premysli', 'Co je za obzorem? Další moře, a pak další pevnina.'], ['maluje', 'V Námořní škole ti ukážu, jak se čte mapa.']];
const CREW = [['🐻', 'Ben', '#fffaf0', '#3f7fd8'], ['🦊', 'Lucy', '#f7cf4c', '#46a857'], ['🐸', 'Tom', '#f6b7c8', '#8d63c9'], ['🐰', 'Anna', '#bfe4f4', '#e0574f'], ['🐼', 'Sam', '#fffaf0', '#e8a04a']];
const TOOLS = [['poklad', 'mapa', 'Moje mapa'], ['globus', 'zeme', 'Glóbus'], ['skladacka', 'svetadily', 'Skládačka'], ['vlajky', 'vlajky', 'Vlajky'], ['vysilacka', 'vysilacka', 'Vysílačka'], ['svetla', 'lampa', 'Světla'], ['karticky', 'zvirata', 'Zvířata'], ['lode', 'lod', 'Objednávky']];
const pick = (l) => l[Math.floor(Math.random() * l.length)];

export function lighthouseScreen() {
  stop(); const me = light(); const has = (what) => STEPS.some((t) => t.opens === what && me.done[t.id]);
  const doll = puppet(GUIDES.lighthouse.who, GUIDES.lighthouse.name); const text = h('span'); const tell = h('span.mj-tell'); // totéž v otevřeném panelu, který bublinu zakrývá
  let last = ''; let turn = 0; let guest = null;
  async function say(p, t) { last = t; text.textContent = tell.textContent = personalize(t); doll.pose(pose(p)); doll.react(); doll.talk(true); const ok = await speak(t, GUIDES.lighthouse.who); if (last === t) doll.talk(false); return ok; }
  const en = async (t) => { doll.talk(false); return speakEnglish(t); }; // mluví námořník, průvodkyně mlčí
  const leave = (go) => () => { closeSheet(); stop(); sfx.tap(); go(); };

  // ---- Lodě na moři: pořád nějaká pluje, po ťuknutí zatroubí ----
  const sea = h('div.mj-sea'); const horn = () => { import('./tones.js').then(({ horn: blow }) => { const t = blow(196); setTimeout(() => t.stop(), 650); }).catch(() => {}); };
  const ships = CREW.slice(0, 3).map(([who, name, a, b], k) => { const s = h('button.mj-ship', { 'aria-label': `Loď, kapitán ${name}`, style: `--t:${[70, 95, 82][k]}s;--d:-${[12, 60, 40][k]}s;--y:${[4, 26, 52][k]}%;--s:${[0.62, 0.85, 1.1][k]}` }, pic(boat(a, b)), h('span.emoji', who)); s.addEventListener('click', async () => { horn(); cheer(s, false); await wait(750); if (screen.isConnected && has('vysilacka')) en(pick(['Hello!', 'Good morning!', `Hello, {jmeno}!`])); }); return s; }); sea.append(...ships);
  // Loď u majáku: přijede, když ji zavolá vysílačka
  function dock(k) { guest?.el.remove(); const [who, name, a, b] = CREW[k % CREW.length]; const el = h('div.mj-dock', sailor({ boat: boat(a, b), who })); sea.append(el); guest = { el, name, who, k }; return guest; }

  // ---- Panel s věcí z police ----
  const sheet = h('div.mj-sheet', { hidden: true }); let tidy = null;
  const closeSheet = () => { tidy?.(); tidy = null; sheet.hidden = true; sheet.replaceChildren(); screen.classList.remove('opened', 'lights'); };
  function openSheet(title, ...body) { sheet.replaceChildren(h('div.mj-head', h('b', title), tell, h('button.icon-btn', { 'aria-label': 'Zavřít', onclick: () => { sfx.tap(); stop(); closeSheet(); } }, '✖️')), h('div.mj-body', ...body)); sheet.hidden = false; screen.classList.add('opened'); }

  const PLAY = {
    // Vlastní mapa s pokladem: kreslení značkami, křížek označí poklad
    poklad() {
      const m = me.map ||= []; const things = ['🌳', '🌲', '🌸', '🏠', '⛺', '🏰', '🌉', '⛵', '🐙']; let ink = '🌳'; const plan = h('div.mj-plan.big', { html: isleSvg(false) }); const face = (e) => (e === 'x' ? pic(lightPic('krizek')) : h('span.emoji', e));
      const paint = () => { plan.querySelectorAll('.mj-stamp').forEach((q) => q.remove()); m.forEach(([e, x, y], i) => plan.append(h('button.mj-stamp', { 'aria-label': 'Značka na mapě, ťuknutím zmizí', style: `left:${x}%;top:${y}%`, onclick: (ev) => { ev.stopPropagation(); m.splice(i, 1); sfx.pop(); save(); paint(); } }, face(e)))); };
      plan.addEventListener('click', (e) => { if (e.target.closest('.mj-stamp')) return; const r = plan.getBoundingClientRect(); const x = Math.round(((e.clientX - r.left) / r.width) * 1000) / 10; const y = Math.round(((e.clientY - r.top) / r.height) * 1000) / 10; if (ink === 'x') me.map = m.filter((q) => q[0] !== 'x').concat([['x', x, y]]); else if (m.length < 60) m.push([ink, x, y]); else return void say('premysli', 'Mapa je plná. Ťuknutím na značku ji smažeš.'); if (me.map !== m) { m.length = 0; m.push(...me.map); me.map = m; } sfx.pop(); save(); paint(); });
      const inks = h('div.mj-stamps', ...[...things, 'x'].map((e) => h('button.mj-pickthing', { 'data-e': e, 'aria-label': e === 'x' ? 'Křížek, tady je poklad' : 'Značka na mapu', onclick: () => { ink = e; sfx.tap(); mark(); if (e === 'x') say('napad', 'Křížek znamená poklad. Kam ho schováš?'); } }, face(e)))); const mark = () => [...inks.children].forEach((b) => b.classList.toggle('on', b.dataset.e === ink));
      openSheet('Moje mapa', plan, inks); mark(); paint(); say('postoj', 'Vyber si značku a ťukni na ostrov. Nakresli mapu a pak někomu řekni, ať najde poklad.');
    },
    globus() {
      const names = has('skladacka'); const tag = h('b.mj-ask.solo', names ? 'Ťukni na světadíl' : 'Ťukni na glóbus'); const g = globe({ colors: names, tap: (k, at) => { if (!at) return; sfx.pop(); const t = !k ? 'Moře' : names ? PARTS[k].name : k === 'an' ? 'Led' : 'Pevnina'; g.glow(k); g.marks([[...at, '#e0574f']]); tag.textContent = t; say(k ? 'napad' : 'premysli', `${t}.`); } });
      openSheet('Glóbus', tag, g.el); say('postoj', 'Zatoč s ním a podívej se, kam dojedeš prstem.');
    },
    skladacka() {
      const wrap = h('div.mj-fit'); const L = { screen, room: wrap, locked: false }; const p = puzzle(L, { tap: (k) => say('postoj', `${PARTS[k].name}.`), placed: (k, all) => { if (all) { again.hidden = false; say('napad', 'Celý svět je zase pohromadě!'); } } }); const again = h('button.btn', { hidden: true, onclick: () => { sfx.tap(); closeSheet(); PLAY.skladacka(); } }, 'Rozházet znovu'); wrap.append(p.map, p.bank, again);
      p.fill(); openSheet('Skládačka světa', wrap); tidy = () => L.tidy?.(); say('postoj', 'Slož celý svět.');
    },
    vlajky() { const list = h('div.mj-flags', ...Object.entries(FLAGS).map(([id, f]) => h(`button.mj-flagbtn${me.flag === id ? '.on' : ''}`, { 'aria-label': `Vlajka ${f.name}`, 'data-id': id, onclick: () => { me.flag = id; save(); sfx.pop(); fly(); list.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.id === id)); say('napad', `${f.name}. Vlajka už vlaje nad ochozem.`); } }, h('span', { html: flagSvg(id) }), h('b', f.name)))); openSheet('Vlajky', list); say('postoj', 'Kterou vlajku vyvěsíme?'); },
    // Vysílačka: Bibi vybírá, co loď uslyší, a loď odpovídá
    vysilacka() {
      let g = dock(Math.floor(Math.random() * CREW.length)); let busy = 0; const talk = async (mine, theirs, after) => { const run = ++busy; await en(mine); if (run !== busy || !screen.isConnected) return; await wait(350); g.el.firstChild.classList.add('happy'); await en(theirs); if (run !== busy || !screen.isConnected) return; g.el.firstChild.classList.remove('happy'); after?.(); };
      const b = (img, cz, on) => h('button.mj-radio', { 'aria-label': cz, onclick: () => { stop(); on(); } }, pic(lightPic(img)), h('b', cz));
      openSheet('Vysílačka', h('div.mj-radios', b('priplouva', 'Ahoj', () => talk('Hello!', pick(['Hello, {jmeno}!', 'Hello! Nice to meet you!']))), b('rano', 'Dobré ráno', () => talk('Good morning!', 'Good morning, {jmeno}!')), b('pozdravy', 'Jak se jmenuješ?', () => talk('What is your name?', `My name is ${g.name}.`)), b('noc', 'Dobrou noc', () => talk('Good night!', 'Good night!')), b('odplouva', 'Na shledanou', () => talk('Goodbye!', 'Goodbye!', () => { g.el.classList.add('gone'); setTimeout(() => { if (screen.classList.contains('opened') && screen.isConnected) g = dock(g.k + 1); }, 1500); }))));
      sheet.classList.add('low'); tidy = () => { busy++; sheet.classList.remove('low'); }; say('postoj', 'Ťukni, co mám do vysílačky říct. Loď ti odpoví.');
    },
    // Barevná světla: vybrat barvu a kolikrát má maják bliknout
    svetla() {
      let c = 'yellow'; let run = 0; const names = h('div.mj-inks', ...['red', 'blue', 'green', 'yellow', 'orange'].map((k) => h('button.mj-pickcol', { 'data-c': k, 'aria-label': k, onclick: () => { c = k; mark(); run++; beam.style.setProperty('--c', LIGHT_COLORS[k]); beam.classList.add('on'); en(k); } }, lampFace(k)))); const mark = () => [...names.children].forEach((b) => b.classList.toggle('on', b.dataset.c === c));
      const nums = h('div.mj-nums', ...Array.from({ length: 10 }, (_, i) => h('button.mn-tile', { onclick: async () => { const my = ++run; beam.classList.remove('on'); for (let k = 1; k <= i + 1; k++) { await wait(180); if (my !== run || !screen.isConnected) return; beam.classList.add('on'); await en(EN[k]); if (my !== run) return; beam.classList.remove('on'); } } }, i + 1)));
      openSheet('Světla majáku', names, nums); mark(); sheet.classList.add('low'); screen.classList.add('lights'); beam.style.setProperty('--c', LIGHT_COLORS[c]); beam.classList.add('on'); tidy = () => { run++; beam.classList.remove('on'); sheet.classList.remove('low'); }; say('maluje', 'Vyber barvu. Potom ťukni na číslo a maják tolikrát blikne.');
    },
    karticky() { openSheet('Zvířata anglicky', h('div.mu-cards.mj-cards', ...Object.entries(ANIMALS).map(([k, a]) => h('button.mu-card.mj-word', { 'data-k': k, 'aria-label': a.cz, onclick: (e) => { cheer(e.currentTarget, false); en(a.en); } }, a.face)))); say('postoj', 'Ťukni na zvíře a poslechni si ho.'); },
    // Lodě s objednávkou, pořád dokola a pokaždé jiné
    lode() {
      const L = { locked: false }; let o = []; let g = null; let run = 0; const c = crate(L, { changed: (l) => { go.disabled = !l.length; } }); const go = h('button.btn.green', { onclick: judge }, 'Naložit ➜'); const ear = h('button.btn', { onclick: () => { sfx.tap(); run++; en(order(o)); } }, '👂 Ještě jednou');
      async function next(first) { const my = ++run; g = dock(first ? Math.floor(Math.random() * 5) : g.k + 1); const all = Object.keys(GOODS); const a = pick(all); const b = pick(all.filter((q) => q !== a)); o = Math.random() < 0.6 ? [[1 + Math.floor(Math.random() * 3), a]] : [[1 + Math.floor(Math.random() * 2), a], [1 + Math.floor(Math.random() * 2), b]]; c.clear(); L.locked = false; if (first && !await say('postoj', 'Připlouvá loď a něco by chtěla.')) return; if (!first) await wait(900); if (my === run && screen.isConnected) en(order(o)); }
      async function judge() { if (L.locked) return; L.locked = true; const my = ++run; if (!c.fits(o)) { say('premysli', 'Něco nesedí. Poslechni si objednávku ještě jednou.'); await wait(2600); if (my !== run || !screen.isConnected) return; L.locked = false; return void en(order(o)); } sfx.ok(); g.el.firstChild.classList.add('happy'); await en('Thank you! Goodbye!'); if (my !== run || !screen.isConnected) return; g.el.classList.add('gone'); await wait(1300); if (my === run && screen.isConnected) next(); }
      openSheet('Objednávky', h('div.mj-order', c.box, h('div.mj-stall', c.shelf, h('div.mj-row', ear, go)))); sheet.classList.add('low'); tidy = () => { run++; sheet.classList.remove('low'); }; next(true);
    },
  };

  // ---- Police na zábradlí ----
  const tools = TOOLS.map(([what, img, name]) => { const open = has(what); const step = STEPS.find((t) => t.opens === what); const b = h(`button.mj-tool${open ? '' : '.later'}`, { 'data-w': what, 'aria-label': name, onclick: () => { stop(); if (!open) { cheer(b, false); sfx.pop(); return void say('premysli', `${name}: tohle ti otevře lekce ${step.name}.`); } sfx.tap(); const again = !sheet.hidden; closeSheet(); if (again) guest?.el.remove(); PLAY[what](); } }, pic(lightPic(img)), h('b', name), open ? null : h('i.mu-lock', '🔒')); return b; });
  const beam = h('div.mj-ray'); const mast = h('div.mj-mast', h('div.mj-cloth')); const fly = () => { mast.hidden = !me.flag; if (me.flag) mast.firstChild.innerHTML = flagSvg(me.flag); }; fly();
  const school = h('button.gal-academy.mj-school', { 'aria-label': 'Námořní škola', onclick: leave(() => nav.lightSchool()) }, h('img', { src: 'img/majak/skola.webp', alt: '', draggable: 'false' }), h('b', 'Námořní škola'));
  const boy = h('button.mj-boy', { 'aria-label': GUIDES.lighthouse.name, onclick: () => { sfx.tap(); say(...TALK[turn++ % TALK.length]); } }, doll.el);
  const screen = h('div.screen.mj', beam, sea, mast, school, h('div.topbar', h('button.icon-btn', { 'aria-label': 'Kouzelný ostrov', onclick: leave(() => nav.world()) }, '🏝️'), h('div.chip', 'Tajemný maják'), h('div.spacer')),
    h('div.mj-floor', boy, h('div.mj-side2', h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) say('postoj', last); } }, '🔊'), text), h('div.mj-tools', ...tools))), sheet);
  show(screen);
  // Co přibylo po lekci, průvodkyně jednou představí
  const NEW = { poklad: 'Na zábradlí máš papír na vlastní mapu. Kam schováš poklad?', globus: 'Glóbus je tvůj! Roztoč ho, jak chceš.', skladacka: 'Skládačka světa je připravená.', vlajky: 'Můžeš vyvěsit vlajku. Vybereš si?', vysilacka: 'Vysílačka funguje. Pozdrav nějakou loď!', svetla: 'Maják teď umí svítit barevně.', karticky: 'Tady máš kartičky zvířat.', lode: 'Lodě si u tebe můžou objednávat.' };
  const fresh = Object.keys(NEW).filter((w) => has(w) && !me.shown[w]);
  (async () => {
    if (!me.met) { me.met = 1; save(); return void say('postoj', GUIDES.lighthouse.hello + ' Ťukni na některou, zatroubí ti.'); }
    if (!fresh.length) return void say(...pick(TALK));
    for (const w of fresh) { const el = tools.find((b) => b.dataset.w === w); me.shown[w] = 1; save(); el.classList.add('new'); const ok = await say('napad', NEW[w]); el.classList.remove('new'); if (!ok || !screen.isConnected) return; }
  })();
}
