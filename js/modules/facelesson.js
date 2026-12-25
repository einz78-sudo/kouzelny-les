// Lekce Obličeje a nálady má tři části: co udělá obočí a pusa, jak se asi cítí, moje postavička.
// Podle Montessori: změnu vidí Bibi hned na obličeji, oporou je zrcadlo a její vlastní obličej. Jak se kdo cítí, má víc odpovědí a žádná se nehodnotí.
import { h } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { pad } from './hatchlesson.js';
import { draw, vol, el, line, box, shadow } from '../art.js';
import { shapeBoard } from '../shapes.js';
import { CALM, GRIPS, FACE_KINDS, face, head, partArt, partTile } from '../faces.js';

const INK = '#5b3a52'; const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// ---- 1. část: ok = obličej už tu náladu má. Hranice jsou volné, stejná nálada může vypadat různě.
// need = co ještě chybí, pro nápovědu: [úchyt, směr (-1 nahoru, 1 dolů)] ----
const MOODS = [
  { who: 'medved', ask: 'Medvídek je překvapený.', done: 'Medvídek je překvapený. Všimni si, co všechno se posunulo.', ok: (f) => f.out < -0.3 && f.inn < -0.3 && f.o > 0.3, need: (f) => (f.inn >= -0.3 ? ['inn', -1] : f.out >= -0.3 ? ['out', -1] : ['o', 1]) },
  { who: 'zaba', ask: 'Žabka je smutná.', done: 'Žabka je smutná.', ok: (f) => f.c < -0.3 && f.inn < f.out + 0.15 && f.lid < 0.8, need: (f) => (f.c >= -0.3 ? ['c', 1] : f.lid >= 0.8 ? ['lid', -1] : ['inn', -1]) },
  { who: 'lev', ask: 'Lev se zlobí.', done: 'Lev se zlobí. Stačilo pohnout pár čárami.', ok: (f) => f.inn - f.out > 0.45 && f.c < 0.35, need: (f) => (f.c >= 0.35 ? ['c', 1] : f.inn < 0.3 ? ['inn', 1] : ['out', -1]) },
  { who: 'mys', ask: 'Myška je ospalá.', done: 'Myška už skoro spí.', ok: (f) => f.lid > 0.5 && f.c > -0.75, need: (f) => (f.lid <= 0.5 ? ['lid', 1] : ['c', -1]) },
];
const VIEW = [-20, -40, 340, 350]; // výřez velkého obličeje
const PART = { out: 'obočí', inn: 'obočí', lid: 'víčko', c: 'koutek pusy', o: 'pusu' };
const IDLE = 16000; // po jaké době bez pohybu přijde další nápověda

// ---- 2. část: scénky v poli 360 × 320, hlava je vlevo dole (střed 130, 200, měřítko 0.62) ----
const who = (k) => shadow(130, 312, 92, 9) + vol('M76 330Q72 262 130 262T184 330Z', '#8fb8e8', { w: 8, ink: INK }) + `<g transform="translate(37 102) scale(.62)">${head(k)}</g>`;
const STORIES = {
  mrkev: { k: 'zajic', sky: '#e6f3d2', art: () => `<g transform="rotate(28 285 190)">${vol('M252 130Q285 108 318 130L288 286Z', '#ff9440', { w: 9, ink: INK })}${line('M268 160H290M280 196H298M276 232H290', '#c9622a', 5)}${vol('M285 122Q246 96 254 54Q276 70 284 96Q286 50 306 40Q314 72 296 100Q318 78 336 84Q328 116 285 122Z', '#6cbf5a', { w: 6, ink: INK })}</g>` },
  balonek: { k: 'medved', say: 'Medvídkovi uletěl balónek.', name: 'Medvídek', sky: '#cfeaf8', art: () => line('M286 118Q270 156 292 190T278 246', INK, 4) + vol(el(286, 70, 42, 50), '#e8584a', { w: 11, ink: INK }) + vol('M278 122H294L286 112Z', '#e8584a', { w: 2, ink: INK }) + line('M336 60V28M322 42L336 26L350 42', '#8fc0dc', 6) },
  krabice: { k: 'zaba', say: 'Žabka otevřela krabici a něco z ní vyskočilo.', name: 'Žabka', sky: '#fdeecb', art: () => line('M286 226Q252 206 288 190T286 154T288 120', '#8d86a3', 9) + vol(el(288, 92, 32), '#ffd45e', { w: 8, ink: INK }) + line('M262 58L250 40M288 50V28M314 58L328 42', '#f2903c', 7) + vol(box(232, 220, 112, 86, 8), '#a070e0', { w: 10, ink: INK }) + line('M288 222V304', '#ffd45e', 13) },
  miska: { k: 'kocka', say: 'Kočce někdo snědl večeři.', name: 'Kočka', sky: '#f3dfe6', art: () => vol(el(284, 252, 60, 18), '#fff6df', { w: 5, ink: INK }) + vol('M224 254Q232 306 262 306H308Q336 306 344 254Q284 286 224 254Z', '#5a8be8', { w: 9, ink: INK }) + [[262, 210], [300, 200], [322, 228]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#c98f62" stroke="${INK}" stroke-width="3"/>`).join('') },
  noc: { k: 'mys', say: 'Myška slyší v noci divný zvuk.', name: 'Myška', sky: '#8f8fd0', art: () => vol('M306 34A34 34 0 1 0 330 88A28 28 0 0 1 306 34Z', '#ffe9a0', { w: 5, ink: INK }) + vol(box(248, 150, 86, 156, 6), '#a9744f', { w: 9, ink: INK }) + `<circle cx="318" cy="232" r="6" fill="#ffd45e" stroke="${INK}" stroke-width="3"/>` + line('M236 176Q222 192 236 208M222 164Q200 192 222 220', '#fff6df', 6) },
};
const TALES = ['balonek', 'krabice', 'miska', 'noc'];
const scene = (t) => draw('0 0 360 320', () => `<rect width="360" height="320" fill="${t.sky}"/>${t.art()}${who(t.k)}`, 'width="100%" height="100%"');
const FEEL = ['radost', 'smutek', 'vztek', 'strach', 'překvapení'];
const EYES = (x, y) => x > 72 && x < 188 && y > 150 && y < 202; const MOUTH = (x, y) => x > 78 && x < 182 && y > 204 && y < 262; // kde na papíře bývají oči a kde pusa
const COLORS = [['#e8584a', 'červená'], ['#f2a03c', 'oranžová'], ['#ffd45e', 'žlutá'], ['#4bb58f', 'zelená'], ['#5a8be8', 'modrá'], ['#a070e0', 'fialová'], ['#ff8fb8', 'růžová'], ['#5b3a52', 'tmavá']];

export const faceLesson = () => partsLesson({
  id: 'faces', names: ['Co udělá obočí a pusa?', 'Jak se asi cítí?', 'Moje postavička'], state: { mood: 0, tale: 0 }, // hotové nálady a příběhy
  learned: 'Lekce je hotová. V editoru teď najdeš oči, obočí a pusy.', again: 'Stačí pohnout obočím nebo pusou a obličej vypráví něco jiného.',
  exits: [['obliceje', 'faces', 'Malovat s obličeji']],
}, (L) => {
  const { st, doll, room, say, hint, keep, present, offer, passed } = L;
  // Nápověda přidává po troškách: nejdřív otázka, pak kde hledat, nakonec co přesně udělat. Přijde sama, když se nedaří nebo se nic neděje, nebo si o ni Bibi řekne.
  let level = 0; let idle = 0; let assist = null;
  const waitMore = () => { clearTimeout(idle); const run = L.run; idle = setTimeout(() => { if (L.alive(run) && !L.locked) help(); }, IDLE); };
  function help() { if (!assist || L.locked) return; level++; assist(level); if (level < 3) waitMore(); else clearTimeout(idle); }
  const helping = (f) => { assist = f; level = 0; clearTimeout(idle); if (f) waitMore(); };
  L.foot.prepend(h('button.btn.fa-help', { onclick: () => { sfx.tap(); help(); } }, '💡 Nápověda'));
  const counter = (all) => { const b = h('div.wc-count'); return [b, (n) => b.replaceChildren(...Array.from({ length: all }, (_, i) => h(`i${i < n ? '.on' : ''}`)))]; };

  // ---- 1. Co udělá obočí a pusa? ----
  function moods(again) {
    const view = h('div.fa-view'); const grips = Object.entries(GRIPS).map(([id, g]) => h('button.fa-grip', { 'aria-label': g.name, title: g.name, 'data-g': id })); const pic = h('div.sl-pic.fa-pic', view, ...grips); const [count, tally] = counter(MOODS.length); const row = h('div.fa-row');
    let f = { ...CALM }; let who1 = 'kocka'; let k = 0; let moves = 0; let won = false; const kept = [];
    const card = (q) => h('span.fa-card', { html: draw(VIEW.join(' '), () => face(q.who, q.f)) });
    function paint() {
      view.innerHTML = draw(VIEW.join(' '), () => face(who1, f), 'width="100%" height="100%"');
      grips.forEach((b) => { const [x, y] = GRIPS[b.dataset.g].at(f); b.style.left = `${((x - VIEW[0]) / VIEW[2]) * 100}%`; b.style.top = `${((y - VIEW[1]) / VIEW[3]) * 100}%`; });
    }
    // Ukáže na puntík, kterým zbývá pohnout; od třetího stupně i kam
    function point(n) { const [g, d] = MOODS[k].need(f); for (const b of grips) { b.classList.toggle('tip', n > 1 && b.dataset.g === g); b.classList.toggle('up', n > 2 && b.dataset.g === g && d < 0); b.classList.toggle('down', n > 2 && b.dataset.g === g && d > 0); } return [g, d]; }
    const clear = () => grips.forEach((b) => b.classList.remove('tip', 'up', 'down'));
    function advise(n) { if (won) return; const [g, d] = point(n); hint(n === 1 ? 'Udělej ten obličej sama, třeba před zrcadlem. Co se na něm pohne?' : n === 2 ? 'Zkus pohnout puntíkem, který bliká.' : `Posuň ${PART[g]} ${d < 0 ? 'nahoru' : 'dolů'}.`, 'premysli'); }
    function put(id, v) { const g = GRIPS[id]; f[id] = clamp(v, g.min, 1); paint(); }
    function rest() { // po každém pohybu: buď už obličej náladu má, nebo občas rada
      const q = MOODS[k]; if (!q) return; moves++; const ok = q.ok(f);
      if (ok && !won) { won = true; clear(); helping(null); sfx.pop(); doll.react(); say(q.done, 'napad'); offer(k + 1 < MOODS.length ? 'Další nálada ➜' : 'Další část ➜', close); } else if (!ok && won) { won = false; moves = 0; L.hideNext(); helping(advise); } else if (!ok) { if (moves % 4 === 0 && level < 3) help(); else if (level > 1) { point(level); if (level > 2) advise(level); } waitMore(); }
    }
    function close() {
      kept.push({ who: who1, f: { ...f } }); row.replaceChildren(...kept.map(card)); k++; if (!st.part) st.mood = Math.max(st.mood, k); tally(k); L.hideNext();
      if (k < MOODS.length) { keep(st.part ? 0 : k / MOODS.length); return deal(); }
      passed(1); L.offer('Další část ➜'); room.querySelector('.wc-next').click();
    }
    function deal() { L.run++; L.locked = false; won = false; moves = 0; who1 = MOODS[k].who; f = { ...CALM }; clear(); helping(advise); paint(); tally(k); say(k || again ? `${MOODS[k].ask} Posuň puntíky, ať je to vidět.` : `Teď ty. Posouvej puntíky nahoru a dolů. ${MOODS[k].ask}`, 'postoj'); }
    let held = null;
    pic.addEventListener('pointerdown', (e) => { // chytí se nejbližší puntík, nemusí se trefit přesně
      e.preventDefault(); if (L.locked || held) return; let best = null; let near = 46; for (const b of grips) { const r = b.getBoundingClientRect(); const d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < near) { near = d; best = b; } }
      if (!best) return; const r = best.getBoundingClientRect(); held = { id: e.pointerId, g: best.dataset.g, dy: r.top + r.height / 2 - e.clientY, b: best }; best.classList.add('on'); try { pic.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ }
    });
    pic.addEventListener('pointermove', (e) => { if (!held || e.pointerId !== held.id) return; const r = view.getBoundingClientRect(); put(held.g, GRIPS[held.g].set(((e.clientY + held.dy - r.top) / r.height) * VIEW[3] + VIEW[1], f)); });
    for (const t of ['pointerup', 'pointercancel']) pic.addEventListener(t, (e) => { if (!held || e.pointerId !== held.id) return; held.b.classList.remove('on'); held = null; rest(); });
    grips.forEach((b) => b.addEventListener('keydown', (e) => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!d || L.locked) return; e.preventDefault(); const g = b.dataset.g; put(g, f[g] + d * 0.15 * (g === 'c' ? -1 : 1)); rest(); }));
    k = !st.part && !again ? Math.min(st.mood, MOODS.length - 1) : 0; room.replaceChildren(pic, h('div.fa-under', row, count), L.foot); tally(k); paint();
    if (st.sawMood && !again) return deal();
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const to = (goal, ms = 900) => async (on) => { const from = { ...f }; const t0 = performance.now(); const act = grips.filter((b) => b.dataset.g in goal); act.forEach((b) => b.classList.add('on')); while (on()) { const p = calm ? 1 : Math.min(1, (performance.now() - t0) / ms); const e = p * p * (3 - 2 * p); for (const [q, v] of Object.entries(goal)) f[q] = from[q] + (v - from[q]) * e; paint(); if (p === 1) break; await new Promise((ok) => requestAnimationFrame(ok)); } act.forEach((b) => b.classList.remove('on')); };
    present([() => say('Tahle kočka se tváří jen tak.', 'postoj'), () => say('Koutky pusy posunu nahoru.'), to({ c: 0.95 }), () => say('Trochu otevřu pusu a zvednu obočí.'), to({ o: 0.5, out: -0.35, inn: -0.35 }), () => say('A kočka má radost.', 'napad'), to({ o: 0.7 }, 500)], () => { st.sawMood = 1; keep(st.part ? 0 : st.mood / MOODS.length); deal(); });
  }

  // ---- 2. Jak se asi cítí? ----
  const stage = (t, opt) => { const p = pad(360, 320, [box(0, 0, 360, 320, 12)], scene(t), { size: 6, ink: () => '#3b2233', ...opt }); p.el.classList.add('fa-pad'); return p; };
  function tales(again) {
    let k = st.part > 1 || again ? 0 : Math.min(st.tale, TALES.length - 1); const [count, tally] = counter(TALES.length);
    function deal() {
      const t = STORIES[TALES[k]]; let n = 0; let asked = false; helping(advise); const words = h('div.fa-words');
      const p = stage(t, { locked: () => L.locked, onStroke: () => {
        n++; if (asked) return; const [eyes, mouth] = seen();
        if (eyes && mouth) { mark(); helping(null); offer('Obličej je hotový', ask); } else { L.hideNext(); if (!assist) helping(advise); if (n % 4 === 0 && level < 3) help(); else { if (level > 1) mark(eyes, mouth); waitMore(); } }
      } });
      const spots = h('div.fa-spots'); p.el.append(spots); const seen = () => [p.dark(EYES) > 0.006, p.dark(MOUTH) > 0.004];
      // Místa pro oči a pusu, bez tvaru, ať neprozradí náladu
      function mark(eyes = true, mouth = true) { const ring = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" fill-opacity=".4" stroke="#fff" stroke-width="4" stroke-dasharray="9 7"/>`; spots.innerHTML = eyes && mouth ? '' : draw('0 0 360 320', () => (eyes ? '' : ring(104, 180, 22, 22) + ring(156, 180, 22, 22)) + (mouth ? '' : ring(130, 238, 34, 17)), 'width="100%" height="100%"'); }
      function advise(l) { const [eyes, mouth] = seen(); if (l > 1) mark(eyes, mouth); hint(l === 1 ? 'Představ si, že se to stalo tobě. Jak by ses tvářila?' : !eyes ? 'Začni očima. Sem patří.' : 'Oči už jsou. Teď nakresli pusu sem dolů.', 'premysli'); }
      function ask() { asked = true; helping(null); L.hideNext(); say('Který pocit je to podle tebe?', 'premysli'); words.replaceChildren(...FEEL.map((w) => h('button.btn', { onclick: () => { sfx.tap(); if (!L.locked) told(w); } }, w))); }
      function told(w) { for (const b of words.children) b.classList.toggle('green', b.textContent === w); say(`${t.name} cítí ${w}. Někdo jiný by tam mohl vidět něco jiného.`, 'napad'); offer(k + 1 < TALES.length ? 'Další příběh ➜' : 'Další část ➜', close); }
      function close() { k++; if (st.part < 2) st.tale = Math.max(st.tale, k); L.hideNext(); tally(k); if (k < TALES.length) { keep(st.part > 1 ? 0 : k / TALES.length); return deal(); } passed(2); L.offer('Další část ➜'); room.querySelector('.wc-next').click(); }
      room.replaceChildren(h('div.hl-round', h('div.hl-side', p.tools), h('div.hl-card', p.el)), words, count, L.foot); tally(k);
      say(`${t.say} Jak se asi cítí? Nakresli obličej.`, 'postoj');
    }
    if (st.sawTale && !again) return deal();
    const p = stage(STORIES.mrkev, { locked: () => true }); room.replaceChildren(h('div.hl-round', h('div.hl-card', p.el)), L.foot);
    const arc = (x, y, rx, ry, a, b) => Array.from({ length: 13 }, (_, i) => { const t = a + ((b - a) * i) / 12; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; }); const lines = (...ps) => async (on) => { for (const q of ps) await p.auto(q, on, 0); };
    const blob = (x, y) => [...arc(x, y, 5, 7, 0, 6.3), ...arc(x, y, 2, 3, 0, 6.3)];
    present([() => say('Zajíček našel obří mrkev.', 'postoj'), () => say('Myslím, že má radost. Nakreslím mu velké oči.', 'maluje'), lines(blob(104, 186), blob(156, 186)), () => say('Zvednuté obočí.'), lines(arc(104, 172, 15, 11, 3.5, 5.9), arc(156, 172, 15, 11, 3.5, 5.9)), () => say('A pusu od ucha k uchu.'), lines(arc(130, 212, 32, 26, 0.1, 3.04), [[98, 214], [162, 214]]), () => say('Tak to vidím já.', 'napad')], () => { st.sawTale = 1; keep(st.part > 1 ? 0 : st.tale / TALES.length); deal(); });
  }

  // ---- 3. Moje postavička ----
  const FACES = { w: 360, h: 320, size: 110, art: partArt, kinds: FACE_KINDS, tile: partTile, max: 14 };
  function mine(again) {
    const blank = (opt) => pad(360, 320, [box(0, 0, 360, 320, 12)], '', { size: 13, ...opt });
    function own() {
      let color = COLORS[5][0]; let placing = false; const items = [];
      const p = blank({ ink: () => color, locked: () => L.locked || placing, onStroke: () => { if (!placing) { if (p.dark(() => true) > 0.006) { helping(null); offer('Dát jí obličej ➜', dress); } else waitMore(); } } });
      const inks = h('div.shb-inks', ...COLORS.map(([c, name]) => h('button.shb-ink', { 'aria-label': name, title: name, style: `--c:${c}`, onclick: (e) => { color = c; sfx.tap(); p.use('pastelka'); for (const b of inks.children) b.classList.toggle('on', b === e.currentTarget); } }))); inks.children[5].classList.add('on');
      const b = shapeBoard({ ...FACES, items, locked: () => L.locked, onChange: ready }); b.el.classList.add('fa-over'); const under = h('div.fa-under', inks);
      const back = h('button.btn.fa-back', { onclick: () => { sfx.tap(); stopPlacing(); } }, 'Ještě kreslit');
      const eyes = () => items.some((q) => q.k.startsWith('oci')); const mouth = () => items.some((q) => q.k.startsWith('pusa'));
      const lit = (kind) => { for (const t of b.tiles.children) t.classList.toggle('tip', !!kind && t.dataset.k.startsWith(kind)); };
      function ready() { if (eyes() && mouth()) { lit(); helping(null); offer('Mám hotovo ➜', close); } else { L.hideNext(); if (level > 1) lit(eyes() ? 'pusa' : 'oci'); if (assist !== fit) helping(fit); else waitMore(); } }
      function fit(l) { const miss = eyes() ? 'pusa' : 'oci'; if (l > 1) lit(miss); hint(l === 1 ? 'Co všechno je na obličeji? Podívej se, co ještě chybí.' : miss === 'oci' ? 'Vyber oči z těch, co blikají, a přetáhni je na postavičku.' : 'Ještě pusa. Vyber jednu z těch, co blikají.', 'premysli'); }
      function start(l) { hint(l === 1 ? 'Může to být cokoli, zvířátko, strašidlo, nebo třeba ovoce.' : 'Začni jednoduchým tvarem, třeba kruhem, a pak ho vybarvi.', 'premysli'); }
      function dress() { placing = true; p.el.classList.add('placing'); b.select(null); p.el.append(b.el); under.replaceChildren(h('div.sl-row.fa-tiles', b.tiles, b.acts), back); ready(); say('Vyber oči, obočí a pusu a posuň je na místo. Jakou náladu má tvoje postavička?', 'postoj'); }
      function stopPlacing() { placing = false; p.el.classList.remove('placing'); b.select(null); helping(null); lit(); under.replaceChildren(inks); offer('Zpátky k obličeji ➜', dress); say('Dokresli, co ještě chybí.', 'maluje'); }
      async function close() { const run = ++L.run; b.select(null); L.hideNext(); L.locked = true; doll.react(); under.replaceChildren(); await say('Tohle je tvoje postavička a už něco cítí.', 'napad'); if (!L.alive(run)) return; L.locked = false; placing = true; b.el.style.pointerEvents = 'none'; L.offer('Dokončit lekci'); }
      room.replaceChildren(h('div.hl-round', h('div.hl-side', p.tools), h('div.hl-card', p.el)), under, L.foot);
      helping(start); say('Teď ty. Nakresli jakoukoli postavičku, zatím bez obličeje.', 'postoj');
    }
    if (st.sawMine && !again) return own();
    const items = []; const p = blank({ ink: () => '#7fb6e6', locked: () => true }); const b = shapeBoard({ ...FACES, items, locked: () => true }); b.el.classList.add('fa-over'); p.el.append(b.el); room.replaceChildren(h('div.hl-round', h('div.hl-card', p.el)), L.foot);
    const arc = (x, y, r, a, z) => Array.from({ length: 9 }, (_, i) => { const t = a + ((z - a) * i) / 8; return [x + Math.cos(t) * r, y + Math.sin(t) * r]; }); const cloud = [...arc(110, 190, 48, 1.6, 4.4), ...arc(180, 130, 66, 3.6, 5.9), ...arc(258, 190, 46, 4.9, 7.8), [110, 238]];
    const set = (k, x, y, w) => async () => { const q = FACE_KINDS[k]; items.push({ k, x, y, w, h: (w * q.h) / q.w, r: 0 }); b.paint(); sfx.pop(); await new Promise((ok) => setTimeout(ok, 500)); };
    present([() => say('Nakreslím mráček.', 'maluje'), (on) => p.auto(cloud, on, 0), () => say('A teď mu dám obličej.', 'postoj'), set('oci-zavrene', 182, 164, 110), set('pusa-nahoru', 182, 204, 58), () => say('Je spokojený a pluje si po nebi.', 'napad')], () => { st.sawMine = 1; keep(0); own(); });
  }
  return [moods, tales, mine];
});
