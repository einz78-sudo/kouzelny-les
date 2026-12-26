// Lekce Mapa ostrova: pohled z boku a shora, místa na plánku, cesta k pokladu podle šipek.
// Chybu pozná Bibi sama: obrázek se překlopí shora, přes plánek se položí skutečný ostrov a na konci cesty je truhla, nebo jen mušle.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { lesson, sparing, rounds, lightPic, pic } from '../lightkit.js';
import { slots } from '../musickit.js';
import { MAP } from '../island.js';
import { SPOTS, sidePic, topPic, isleSvg } from '../maps.js';
import { GUIDES } from '../guides.js';

const VIEW = [['majak', 'galerie', 'dum'], ['galerie', 'zahrada', 'hvezdarna'], ['dum', 'majak', 'zahrada'], ['zahrada', 'dum', 'les'], ['hvezdarna', 'majak', 'galerie']]; // první je správně; altán předvádí průvodkyně
const PLACE = ['majak', 'les', 'galerie', 'pristav', 'zahrada', 'hvezdarna'];
const DIRS = { '→': [1, 0, 'doprava'], '←': [-1, 0, 'doleva'], '↑': [0, -1, 'nahoru'], '↓': [0, 1, 'dolů'] };
const COLS = 6; const ROWS = 4; // [start, šipky, věci na mapě]
const DEMO = [[1, 1], '→→↓']; const WAY = [[[0, 3], '↑↑→'], [[5, 0], '←←↓←'], [[1, 0], '↓→→↓→'], [[4, 3], '←←↑↑→↑'], [[0, 1], '→→↓→→↑←']];
const DECOR = ['🌲', '🌳', '🌸', '🍄', '🌲', '🌷'];

export const isleLesson = () => partsLesson(lesson({
  id: 'mapa', names: ['Pohled shora', 'Místa na mapě', 'Cesta k pokladu'], state: { seen: 0, placed: 0, dug: 0 },
  learned: 'Lekce je hotová. Na ochozu si teď nakreslíš vlastní mapu s pokladem.', again: 'Mapa ukazuje svět tak, jak ho vidí pták. Shora.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Z boku a shora ----
  function above(again) {
    const r = rounds(L, 0, 'seen', VIEW.length); const flip = h('div.mj-flip'); const bank = h('div.mu-cards.mj-tops'); room.replaceChildren(flip, bank, r.count, L.foot);
    const lay = (k) => { flip.classList.remove('up'); flip.replaceChildren(h('div.mj-face', sidePic(k)), h('div.mj-face.back', topPic(k))); };
    const card = (k) => h('button.mu-card', { 'data-k': k, 'aria-label': `Pohled shora ${k === VIEW[r.k]?.[0] ? 1 : 2}` }, topPic(k));
    function deal() {
      const set = VIEW[r.k]; lay(set[0]); const cards = shuffle(set).map((k) => { const c = card(k); c.onclick = () => { if (!L.locked) choose(k, c, set); }; return c; }); bank.replaceChildren(...cards);
      L.tips(['Představ si, že letíš přesně nad tím. Co uvidíš nejvíc?', 'Shora je vidět hlavně střecha. Jakou má barvu a tvar?', () => ['Je to tenhle obrázek.', cards.find((c) => c.dataset.k === set[0])]]); say(r.k ? 'A tohle? Jak vypadá shora?' : 'Teď ty. Jak vypadá maják, když nad ním letíš?', 'premysli');
    }
    async function choose(k, c, set) {
      const run = ++L.run; sfx.tap(); L.locked = true; bank.querySelectorAll('.on').forEach((q) => q.classList.remove('on')); c.classList.add('on'); flip.classList.add('up'); await wait(1100); if (!L.alive(run)) return;
      if (k !== set[0]) { L.write('Podívej, shora to vypadá takhle. Najdi stejný obrázek.', 'premysli'); await wait(1500); if (!L.alive(run)) return; flip.classList.remove('up'); c.classList.remove('on'); L.locked = false; return; }
      const more = r.won(); await say('Ano, tak to vidí pták.', 'napad'); await wait(500); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Mapa je celá nakreslená shora. Proto se do ní vejde celý ostrov.', 'postoj');
    }
    if (st.met1 && !again) return deal();
    lay('altan'); bank.replaceChildren(card('les'), card('altan'));
    present([() => L.say('Tohle je altán. Takhle ho vidíš, když stojíš před ním.', 'postoj'), () => L.say('A teď vyletím nahoru.', 'napad'), () => { flip.classList.add('up'); return wait(1500); }, () => L.say('Shora vidím jen střechu.', 'premysli'), () => { bank.lastChild.classList.add('on'); return wait(1200); }], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Plánek ostrova: značky na správná místa podle obrázku ----
  function places(again) {
    const r = rounds(L, 1, 'placed', 1); const plan = h('div.mj-plan', { html: isleSvg() }); const photo = h('div.mj-photo', h('img', { src: MAP.src, alt: 'Obrázek Kouzelného ostrova', draggable: 'false' })); const bank = h('div.mu-bank.mj-tokens', { 'data-spot': 'bank' });
    const ghost = h('img.mj-over', { src: MAP.src, alt: '', draggable: 'false' }); room.replaceChildren(h('div.mj-two', photo, plan), bank, L.foot); let open = false;
    const spots = PLACE.map((k, i) => h('div.mj-spot', { 'data-spot': i, style: `left:${SPOTS[k].at[0] / 8}%;top:${SPOTS[k].at[1] / 6}%` })); const token = (k) => h('button.mj-token', { 'data-k': k, 'aria-label': SPOTS[k].name }, topPic(k), h('b', SPOTS[k].name));
    const fixed = h('div.mj-spot.full', { style: `left:${SPOTS.altan.at[0] / 8}%;top:${SPOTS.altan.at[1] / 6}%` }); plan.append(...spots, fixed, ghost);
    const all = shuffle(PLACE).map(token); const b = slots(L, { spots, bank, settled, tap: () => sfx.pop() });
    async function settled(on) {
      L.hideNext(); const run = ++L.run; plan.classList.remove('show'); if (!b.full()) return; await wait(500); if (!L.alive(run)) return; plan.classList.add('show'); open = true;
      const wrong = PLACE.findIndex((k, i) => on[i].dataset.k !== k);
      if (wrong >= 0) { await say('Přes mapu se ukázal skutečný ostrov. Sedí každá značka na svém místě?', 'premysli'); await wait(1200); if (L.alive(run)) plan.classList.remove('show'); return; }
      L.locked = true; r.won(); await say('Všechno sedí. Tohle je opravdová mapa našeho ostrova.', 'napad'); await wait(400); if (!L.alive(run)) return; offer('Další část ➜'); say('Na mapě je všechno malinké, ale leží to stejně jako ve skutečnosti.', 'postoj');
    }
    const mine = () => { fixed.replaceChildren(topPic('altan')); bank.replaceChildren(...all); all.forEach(b.add); L.tips(['Najdi maják na obrázku. Je nahoře, nebo dole? Vlevo, nebo vpravo?', 'Dívej se na cestičky. Z náměstíčka vede cesta ke každému místu.', () => { const i = PLACE.findIndex((k, n) => b.on[n]?.dataset.k !== k); if (i < 0) return 'Všechno sedí.'; return [`${SPOTS[PLACE[i]].name} patří sem.`, all.find((t) => t.dataset.k === PLACE[i]), spots[i]]; }]); say('Teď ty. Dej každou značku na její místo. Pomůže ti obrázek.', 'postoj'); };
    if (st.met2 && !again) return mine();
    const t = token('altan'); bank.replaceChildren(t); const mark = h('i.mj-ring', { style: 'left:30.8%;top:27%' });
    present([() => L.say('Vlevo je obrázek ostrova, vpravo jeho mapa.', 'postoj'), () => { photo.append(mark); return L.say('Altán je na obrázku vlevo nahoře.', 'premysli'); }, () => wait(700), () => { fixed.replaceChildren(t); sfx.pop(); return L.say('Tak bude vlevo nahoře i na mapě.', 'napad'); }, () => wait(700)], () => { mark.remove(); st.met2 = 1; save(); mine(); });
  }

  // ---- 3. Šipky vedou k pokladu ----
  function treasure(again) {
    const r = rounds(L, 2, 'dug', WAY.length); const strip = h('div.mj-arrows'); const field = h('div.mj-field', { style: `--c:${COLS};--r:${ROWS}` }); const dig = h('button.btn.green', { onclick: () => { if (!L.locked) open(); } }, 'Kopat'); const back = h('button.btn', { onclick: () => { if (L.locked || path.length < 2) return; sfx.tap(); path.pop(); paint(); } }, '↩ Krok zpět');
    room.replaceChildren(strip, field, h('div.mj-row', back, dig), r.count, L.foot); let path = []; let task = null; const cells = [];
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) { const c = h('button.mj-cell', { 'aria-label': `Políčko ${x + 1}, ${y + 1}`, onclick: () => { if (!L.locked) step(x, y); } }); cells.push(c); field.append(c); }
    const cell = ([x, y]) => cells[y * COLS + x]; const goal = ([[x, y], way]) => [...way].reduce(([a, b], d) => [a + DIRS[d][0], b + DIRS[d][1]], [x, y]); const same = (a, b) => a[0] === b[0] && a[1] === b[1];
    const bird = h('img.mj-bird', { src: GUIDES.lighthouse.pic, alt: GUIDES.lighthouse.name, draggable: 'false' });
    function lay(t) {
      task = t; path = [t[0]]; strip.replaceChildren(...[...t[1]].map((d) => h('b.mj-arrow', { 'aria-label': DIRS[d][2], 'data-d': d }, h('i', '➜')))); const way = [t[0]]; [...t[1]].forEach((d) => way.push([way.at(-1)[0] + DIRS[d][0], way.at(-1)[1] + DIRS[d][1]]));
      let n = 0; cells.forEach((c, i) => { c.className = 'mj-cell'; const free = !way.some((w) => same(w, [i % COLS, (i / COLS) | 0])); c.replaceChildren(...(free && (i * 7 + t[1].length) % 3 === 0 ? [h('span.emoji', DECOR[n++ % DECOR.length])] : [])); }); paint();
    }
    function paint() { cells.forEach((c) => c.classList.remove('went', 'now')); path.forEach((p) => cell(p).classList.add('went')); cell(path.at(-1)).classList.add('now'); cell(path.at(-1)).append(bird); [...strip.children].forEach((a, i) => { a.classList.toggle('done', i < path.length - 1); a.classList.toggle('now', i === path.length - 1); }); dig.disabled = path.length - 1 !== task[1].length; back.disabled = path.length < 2; }
    const step = (x, y) => { const [a, b] = path.at(-1); if (Math.abs(a - x) + Math.abs(b - y) !== 1) return void L.write(GUIDES.lighthouse.step, 'premysli'); if (path.length > task[1].length) return void L.write('Šipky už došly. Můžeš kopat.', 'postoj'); path.push([x, y]); sfx.pop(); paint(); };
    async function open(show = false) {
      const run = show ? L.run : ++L.run; L.locked = true; const c = cell(path.at(-1)); const good = same(path.at(-1), goal(task)); c.classList.add('dug'); const find = pic(lightPic(good ? 'poklad' : 'musle'), '.mj-find'); c.append(find); if (good) sfx.win(); await wait(show ? 900 : 700); if (show || !L.alive(run)) return;
      if (!good) { await say('Tady je jen mušle. Projdi šipky ještě jednou od začátku.', 'premysli'); await wait(300); if (!L.alive(run)) return; find.remove(); c.classList.remove('dug'); path = [task[0]]; paint(); L.locked = false; return; }
      const more = r.won(); await say('Truhla s pokladem!', 'napad'); await wait(600); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Podle mapy a šipek najdeš cestu, i když tam jdeš poprvé.', 'postoj');
    }
    const deal = () => { lay(WAY[r.k]); L.tips(['Která šipka je na řadě? Ta žlutá.', () => { const d = task[1][path.length - 1]; return d ? [`Teď jdi ${DIRS[d][2]}.`, strip.children[path.length - 1]] : ['Šipky jsou hotové. Kopej!', dig]; }, () => { const ok = path.every((p, i) => same(p, [...task[1]].slice(0, i).reduce(([a, b], d) => [a + DIRS[d][0], b + DIRS[d][1]], task[0]))); if (!ok) return ['Někde jsi odbočila jinam. Vrať se o krok.', back]; const d = task[1][path.length - 1]; return d ? ['Ťukni na tohle políčko.', cell([path.at(-1)[0] + DIRS[d][0], path.at(-1)[1] + DIRS[d][1]])] : ['Tady kopej.', dig]; }]); say(['Teď ty. Veď mě podle šipek a na konci kopej.', 'Další poklad!', 'Tady je šipek víc.', 'Zvládneš i delší cestu?', 'Poslední poklad je nejdál.'][r.k], 'postoj'); };
    if (st.met3 && !again) return deal();
    lay(DEMO); const go = (x, y) => () => { path.push([x, y]); sfx.pop(); paint(); return wait(900); };
    present([() => L.say('Každá šipka je jeden krok.', 'postoj'), go(2, 1), go(3, 1), () => L.say('A teď dolů.', 'premysli'), go(3, 2), () => L.say('Šipky došly. Tady budu kopat.', 'postoj'), () => open(true), () => wait(700)], () => { st.met3 = 1; save(); deal(); });
  }
  return [above, places, treasure];
});
