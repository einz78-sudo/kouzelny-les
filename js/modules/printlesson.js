// Lekce Otisky má tři části: kdo to otiskl, silný a slabý otisk, tvorové z otisků.
// Podle Montessori: Bibi pozná shodu sama, protože její otisk leží hned vedle záhadného. Obrázky se nehodnotí.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { pad } from './hatchlesson.js';
import { draw, box, line, el } from '../art.js';
import { PRINTS, printOn, stampLayer, printTile, thingArt, dishArt, fade } from '../prints.js';

const INK = '#5b3a52';
// ---- 1. část: záhadné otisky. ask = na co se podívat, why = podle čeho se pozná ----
const CASES = [
  { k: 'jablko', c: '#e8584a', r: -14, ask: 'Má otisk uprostřed něco, co barvu nechytilo?', why: 'Uprostřed zůstala místa po jadérkách. Byla to půlka jablka.' },
  { k: 'houbicka', c: '#5a8be8', r: 9, ask: 'Jaké má otisk rohy a co je v něm za dírky?', why: 'Dírky houbičky barvu neotisknou.' },
  { k: 'siska', c: '#b07a4a', r: 20, ask: 'Je otisk vcelku, nebo z malých kousků?', why: 'Papíru se dotkly jen špičky šupinek. Byla to šiška.' },
  { k: 'paprika', c: '#4bb58f', r: 16, ask: 'Která věc je uvnitř dutá?', why: 'Paprika je uvnitř dutá, proto se otiskl jen okraj a přepážky.' },
  { k: 'list', c: '#a070e0', r: -24, ask: 'Vidíš tenké čárky? Co má takové žilky?', why: 'Čárky jsou žilky listu.' },
];
const BANK = ['siska', 'list', 'korek', 'paprika', 'houbicka', 'jablko'];
// ---- 2. část: krajiny v poli 480 × 330. Nahoře je dálka, dole blízko ----
const FARY = 196; const NEARY = 222; const NEED = 3;
const LANDS = [
  { k: 'stromek', c: '#2f8a5a', say: 'Teď ty otiskni les. Vepředu ať jsou stromy silné, vzadu na kopci slabé.', near: 'silné stromy', far: 'světlé stromy',
    art: () => `<rect width="480" height="330" fill="#eaf6fb"/><path d="M0 150Q110 96 230 132T480 112V330H0Z" fill="#eef5df"/><path d="M0 214Q140 188 280 212T480 200V330H0Z" fill="#f6eed6"/>${line('M0 150Q110 96 230 132T480 112', '#c5d9b0', 4)}${line('M0 214Q140 188 280 212T480 200', '#d9c9a0', 4)}` },
  { k: 'lodka', c: '#c2453f', say: 'A teď moře. Které lodičky jsou blízko a které daleko?', near: 'silné lodičky', far: 'světlé lodičky',
    art: () => `<rect width="480" height="330" fill="#fff4e2"/><path d="M0 120H480V330H0Z" fill="#e6f3f8"/><path d="M0 208Q60 196 120 208T240 208T360 208T480 208V330H0Z" fill="#d3e9f3"/>${line('M0 120H480', '#b8d3e0', 4)}${line('M0 208Q60 196 120 208T240 208T360 208T480 208M30 292Q60 282 90 292M330 282Q360 272 390 282M210 312Q240 302 270 312', '#a5cbdc', 4)}<circle cx="396" cy="62" r="26" fill="#ffe08a"/>` },
];
const SEA = () => `<rect width="480" height="330" fill="#e6f3f8"/>${line('M20 60Q50 50 80 60M390 270Q420 260 450 270M60 288Q90 278 120 288', '#a5cbdc', 4)}`;
// ---- 3. část ----
const COLORS = [['#e8584a', 'červená'], ['#f2a03c', 'oranžová'], ['#ffd45e', 'žlutá'], ['#4bb58f', 'zelená'], ['#5a8be8', 'modrá'], ['#a070e0', 'fialová'], ['#b07a4a', 'hnědá'], ['#4a2c3c', 'tmavá']];
const MADE_OF = ['prst', 'list', 'jablko', 'siska'];
const size = { prst: 74, list: 104, jablko: 100, siska: 104 };

export const printLesson = () => partsLesson({
  id: 'print', names: ['Kdo to otiskl?', 'Silný a slabý otisk', 'Tvorové z otisků'], state: { found: 0, land: 0 }, // vyřešené záhady a hotové krajiny
  learned: 'Lekce je hotová. V editoru teď najdeš tiskátka a jedno si můžeš složit sama.', again: 'Otiskne se jen to, co se papíru dotkne.',
  exits: [['tiskatko', 'razitko', 'Malovat tiskátky']],
}, (L) => {
  const { st, doll, room, say, hint, keep, present, offer, passed, helping, help, waitMore } = L; L.helpButton();
  const counter = (all) => { const b = h('div.wc-count'); return [b, (n) => b.replaceChildren(...Array.from({ length: all }, (_, i) => h(`i${i < n ? '.on' : ''}`)))]; };
  const next = () => room.querySelector('.wc-next').click();
  // Papír s otisky: items se kreslí znovu při každé změně, takže jde otisk i vzít zpátky
  function sheet(w, ht, back, opt) {
    const cv = h('canvas', { width: w * 2, height: ht * 2 }); const x = cv.getContext('2d'); x.scale(2, 2); const items = []; const over = h('div.fa-spots');
    const paint = () => { x.clearRect(0, 0, w, ht); for (const o of items) printOn(x, o); };
    const layer = stampLayer(w, ht, opt); return { el: h('div.pr-sheet', { style: `aspect-ratio:${w} / ${ht}` }, h('div.fa-spots', { html: draw(`0 0 ${w} ${ht}`, back, 'width="100%" height="100%"') }), cv, over, layer), items, over, paint, print(o) { items.push(o); paint(); } };
  }

  // ---- 1. Kdo to otiskl? ----
  function who(again) {
    let k = 0; let held = null; let won = false; let tries = 0; const [count, tally] = counter(CASES.length);
    const back = () => `<path d="${box(0, 0, 400, 220, 0)}" fill="#fffdf8"/>${line('M200 18V202', '#d8c7b0', 4).replace('<path', '<path stroke-dasharray="4 14"')}`;
    const p = sheet(400, 220, back, { item: () => held && { k: held, c: CASES[k].c, w: 158, r: 0 }, locked: () => L.locked || won, onEmpty: () => hint('Nejdřív si vyber věc, kterou chceš namočit.', 'premysli'), onPrint });
    const bank = h('div.pr-things', ...BANK.map((t) => h('button.pr-thing', { 'aria-label': PRINTS[t].name, title: PRINTS[t].name, 'data-k': t, html: thingArt(t), onclick: () => { if (L.locked || won) return; sfx.tap(); take(t); } })));
    function take(t) { held = t; p.items.length = 1; p.paint(); for (const b of bank.children) { b.classList.toggle('on', b.dataset.k === t); b.classList.remove('tip'); } waitMore(); }
    function advise(l) {
      const q = CASES[k]; if (l > 2) for (const b of bank.children) b.classList.toggle('tip', b.dataset.k === q.k);
      else if (l === 2) { const no = BANK.filter((t) => t !== q.k); const other = no[(k * 2 + 1) % no.length]; for (const b of bank.children) b.classList.toggle('tip', b.dataset.k === q.k || b.dataset.k === other); }
      hint(l === 1 ? q.ask : l === 2 ? 'Je to jedna z těch dvou, které blikají.' : 'Zkus tu, která bliká, a otisky porovnej.', 'premysli');
    }
    function onPrint({ x, y }) {
      const q = CASES[k]; p.items.length = 1; p.print({ k: held, c: q.c, w: 158, r: 0, x: Math.min(322, Math.max(282, x)), y: Math.min(140, Math.max(80, y)) }); sfx.pop(); tries++;
      if (held !== q.k) { hint('Porovnej oba otisky. V čem jsou jiné?', 'premysli'); if (tries % 3 === 0 && L.level < 3) help(); else waitMore(); return; }
      won = true; helping(null); for (const b of bank.children) b.classList.remove('tip'); doll.react(); say(`Otisky jsou stejné. ${q.why}`, 'napad'); offer(k + 1 < CASES.length ? 'Další otisk ➜' : 'Další část ➜', close);
    }
    function close() { k++; if (!st.part) st.found = Math.max(st.found, k); tally(k); L.hideNext(); if (k < CASES.length) { keep(st.part ? 0 : k / CASES.length); return deal(); } passed(1); offer('Další část ➜'); next(); }
    function deal() {
      L.run++; L.locked = false; won = false; held = null; tries = 0; const q = CASES[k]; p.items.length = 0; p.print({ k: q.k, c: q.c, w: 158, r: q.r, x: 100, y: 110 }); for (const b of bank.children) b.classList.remove('on', 'tip'); bank.style.setProperty('--c', q.c); bank.hidden = false; tally(k); helping(advise);
      say(k ? 'A kdo otiskl tohle?' : 'Kdo otiskl tohle? Vyber věc, polož ji na papír vedle a porovnej.', 'postoj');
    }
    room.replaceChildren(p.el, bank, count, L.foot); k = !st.part && !again ? Math.min(st.found, CASES.length - 1) : 0; tally(k); if (st.sawWho && !again) return deal();
    bank.hidden = true; const demo = h('div.pr-demo', { html: thingArt('citron') }); p.el.append(demo); const done = () => { demo.remove(); st.sawWho = 1; keep(st.part ? 0 : st.found / CASES.length); deal(); };
    present([() => say('Tohle je půlka citronu.', 'postoj'), () => say('Namočím ji do barvy a přitisknu na papír.', 'maluje'), async () => { demo.classList.add('press'); await wait(700); p.print({ k: 'citron', c: '#f2a03c', w: 158, r: 0, x: 200, y: 110 }); sfx.pop(); demo.classList.add('off'); await wait(600); }, () => say('Otisklo se jen to, co se papíru dotklo.', 'napad')], done);
  }

  // ---- 2. Silný a slabý otisk ----
  function depth(again) {
    let k = st.part > 1 || again ? 0 : Math.min(st.land, LANDS.length - 1); const [count, tally] = counter(LANDS.length);
    const drop = (c) => { const e = h('span.wt-load', { 'aria-hidden': 'true' }); return [e, (n) => { e.style.setProperty('--c', c); e.style.setProperty('--o', n == null ? 0 : fade(n)); }]; };
    function deal() {
      L.run++; L.locked = false; const Q = LANDS[k]; let load = null; let done = false; const W = 82; const [mark, level] = drop(Q.c); level(null);
      const p = sheet(480, 330, Q.art, { item: () => load !== null && { k: Q.k, c: Q.c, w: W, load }, locked: () => L.locked, onEmpty: () => { dish.classList.add('tip'); if (!done) hint('Tiskátko je suché. Namoč ho do misky.', 'premysli'); }, onPrint: ({ x, y }) => { p.print({ k: Q.k, c: Q.c, w: W, load, x, y, r: 0 }); used(y); } });
      const tool = (name, html, act) => h('button.pt-btn', { 'aria-label': name, title: name, html, onclick: () => { if (L.locked) return; sfx.tap(); act(); } });
      const dish = tool('Namočit do barvy', dishArt(Q.c), () => { load = 0; level(0); dish.classList.remove('tip'); waitMore(); });
      const scrap = tool('Otisknout na papírek', draw('0 0 100 100', () => `<path d="M16 14L82 8L88 86L22 92Z" fill="#fffdf8" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><g transform="translate(52 50) rotate(-6) scale(.52)" opacity=".5"><path d="${PRINTS[Q.k].on}" fill="${Q.c}"/></g>`), () => { if (load === null) { dish.classList.add('tip'); return hint('Tiskátko je suché. Namoč ho do misky.', 'premysli'); } sfx.pop(); spend(); });
      const undo = tool('Krok zpět', draw('0 0 100 100', () => line('M26 42H60Q82 42 82 62T60 82H40', INK, 13) + `<path d="M36 16L8 42L36 68Z" fill="${INK}"/>`), () => { p.items.pop(); p.paint(); check(); });
      function spend() { load = load >= 5 ? null : load + 1; level(load); if (load === null) dish.classList.add('tip'); }
      const seen = () => { const far = p.items.filter((o) => o.y < FARY && fade(o.load) <= 0.5).length; const near = p.items.filter((o) => o.y >= NEARY && fade(o.load) >= 0.7).length; return [far, near]; };
      function check() { const [far, near] = seen(); if (far >= NEED && near >= NEED) { if (!done) { done = true; helping(null); doll.react(); say('Podívej se zdálky. Silné vypadají blízko a slabé daleko.', 'napad'); } p.over.innerHTML = ''; offer(k + 1 < LANDS.length ? 'Další obrázek ➜' : 'Další část ➜', close); return true; } done = false; L.hideNext(); if (!L.assist) helping(advise); return false; }
      function used(y) {
        const s = fade(load); sfx.pop(); spend(); if (check()) return; const [far, near] = seen();
        if (y < FARY && s > 0.5) hint('Tenhle vypadá blízko. Co se stane s barvou, když otiskneš víckrát bez namočení?', 'premysli');
        else if (y >= NEARY && s < 0.5) hint('Tenhle vypadá daleko. Jak ho vepředu uděláš silnější?', 'premysli');
        else if (near >= NEED && far < NEED) hint(`Vepředu je hotovo. Vzadu ještě chybí ${Q.far}.`); else if (far >= NEED && near < NEED) hint(`Vzadu je hotovo. Vepředu ještě chybí ${Q.near}.`);
        if (p.items.length % 7 === 0 && L.level < 3) help(); else waitMore();
      }
      function advise(l) {
        const [far] = seen(); const back = far < NEED; if (l > 1) p.over.innerHTML = draw('0 0 480 330', () => `<rect x="12" y="${back ? 74 : 226}" width="456" height="${back ? 112 : 94}" rx="26" fill="#ffb84d" fill-opacity=".2" stroke="#ff8c28" stroke-width="5" stroke-dasharray="14 12"/>`, 'width="100%" height="100%"');
        if (l > 2) { dish.classList.toggle('tip', !back); scrap.classList.toggle('tip', back); }
        hint(l === 1 ? 'První otisk po namočení je nejsilnější. A další?' : l === 2 ? (back ? 'Sem patří světlé otisky.' : 'Sem patří silné otisky.') : back ? 'Namoč tiskátko, třikrát ho otiskni na papírek, který bliká, a pak tiskni dozadu.' : 'Před každým otiskem dopředu tiskátko znovu namoč.', 'premysli');
      }
      function close() { k++; if (st.part < 2) st.land = Math.max(st.land, k); L.hideNext(); tally(k); if (k < LANDS.length) { keep(st.part > 1 ? 0 : k / LANDS.length); return deal(); } passed(2); offer('Další část ➜'); next(); }
      room.replaceChildren(p.el, h('div.pr-row', dish, mark, scrap, undo, count), L.foot); tally(k); helping(advise); say(Q.say, 'postoj');
    }
    if (st.sawDepth && !again) return deal();
    const c = '#5a7fd0'; let n = 0; const p = sheet(480, 330, SEA, { item: () => null, locked: () => true }); const [mark, level] = drop(c); level(0); room.replaceChildren(p.el, h('div.pr-row', h('span.pr-dish', { html: dishArt(c) }), mark), L.foot);
    const fish = (x, y) => async (on) => { if (!on()) return; p.print({ k: 'rybka', c, w: 96, load: n, x, y, r: 0 }); level(++n); sfx.pop(); await wait(650); };
    present([() => say('Tiskátko namočím jen jednou.', 'postoj'), fish(80, 236), fish(170, 196), fish(258, 156), fish(340, 116), fish(414, 78), () => say('Každý další otisk je slabší. Hejno plave do dálky.', 'napad')], () => { st.sawDepth = 1; keep(st.part > 1 ? 0 : st.land / LANDS.length); deal(); });
  }

  // ---- 3. Tvorové z otisků ----
  const paper = (opt) => pad(400, 300, [box(0, 0, 400, 300, 12)], '', { size: 6, ...opt });
  function beings(again) {
    function own() {
      let mode = 'prst'; const color = { stamp: COLORS[4][0], pen: COLORS[7][0] }; let prints = 0; let lines = 0; let ended = false; const enough = () => prints >= 3 && lines >= 5;
      const p = paper({ ink: () => color.pen, locked: () => L.locked || ended, onStroke: () => { lines++; ready(); } });
      const layer = stampLayer(400, 300, { item: () => mode !== 'pen' && { k: mode, c: color.stamp, w: size[mode], r: 0 }, locked: () => L.locked || ended, onPrint: ({ x, y }) => { p.stamp({ k: mode, c: color.stamp, w: size[mode], r: 0, x, y }); sfx.pop(); prints++; ready(); } }); p.el.append(layer);
      const tiles = h('div.shb-tiles', ...MADE_OF.map((t) => h('button.shb-tile', { 'aria-label': PRINTS[t].name, title: PRINTS[t].name, 'data-k': t, onclick: () => { sfx.tap(); pick(t); } })));
      const inks = h('div.shb-inks', ...COLORS.map(([c, name]) => h('button.shb-ink', { 'aria-label': name, title: name, style: `--c:${c}`, onclick: () => { sfx.tap(); color[mode === 'pen' ? 'pen' : 'stamp'] = c; if (mode === 'pen') p.use('pastelka'); face(); } })));
      function face() { const now = color[mode === 'pen' ? 'pen' : 'stamp']; for (const b of tiles.children) { b.innerHTML = printTile(b.dataset.k, color.stamp); b.classList.toggle('on', b.dataset.k === mode); } [...inks.children].forEach((b, i) => b.classList.toggle('on', COLORS[i][0] === now)); p.tools.classList.toggle('idle', mode !== 'pen'); layer.hidden = mode === 'pen'; }
      function pick(t) { mode = t; for (const b of [...tiles.children, ...p.tools.children]) b.classList.remove('tip'); face(); waitMore(); }
      p.tools.addEventListener('click', () => pick('pen'));
      function ready() {
        if (enough()) { helping(null); offer('Mám hotovo ➜', close); return; } if (!L.assist) helping(advise); else waitMore();
        if (prints === 1 && !lines) hint('Komu patří tohle tělíčko? Vezmi si pastelku a dokresli nožičky a oči.', 'napad'); else if (prints >= 3 && lines < 5) hint('Tělíčka máš. Dokresli jim nožičky, oči nebo uši.', 'maluje'); else if (lines >= 5 && prints < 3) hint('Ten se povedl. Otiskni mu ještě kamarády.', 'postoj');
      }
      function advise(l) { const draws = prints > 0 && lines < 5; if (l > 1) { for (const b of tiles.children) b.classList.toggle('tip', !draws); p.tools.firstChild.classList.toggle('tip', draws); } hint(l === 1 ? (draws ? 'Otoč hlavu a podívej se na otisk z jiné strany. Komu je podobný?' : 'Který otisk by mohl být tělíčko?') : draws ? 'Vezmi si pastelku, která bliká, a dokresli nohy a oči.' : 'Vyber tiskátko, které bliká, a ťukni na papír.', 'premysli'); }
      async function close() { ended = true; const run = ++L.run; L.hideNext(); L.locked = true; doll.react(); layer.hidden = true; await say('Z obyčejných otisků jsou tvorové. Takové ještě nikdo neviděl.', 'napad'); if (!L.alive(run)) return; L.locked = false; offer('Dokončit lekci'); }
      room.replaceChildren(h('div.hl-round', h('div.hl-side', p.tools), h('div.hl-card.pr-card', p.el)), h('div.fa-under', tiles, inks), L.foot); face(); helping(advise);
      say('Teď ty. Otiskni aspoň tři tělíčka a dokresli jim nohy, oči nebo křídla.', 'postoj');
    }
    if (st.sawBeings && !again) return own();
    const p = paper({ ink: () => '#4a2c3c', locked: () => true }); room.replaceChildren(h('div.hl-round', h('div.hl-card.pr-card', p.el)), L.foot);
    const go = (...ps) => async (on) => { for (const q of ps) await p.auto(q, on, 0); }; const ring = (x, y, r) => Array.from({ length: 10 }, (_, i) => [x + Math.cos(i * 0.72) * r, y + Math.sin(i * 0.72) * r]);
    present([() => say('Otisknu prst.', 'postoj'), async () => { p.stamp({ k: 'prst', c: '#e8584a', w: 170, r: 90, x: 205, y: 150 }); sfx.pop(); await wait(600); }, () => say('A dokreslím, co chybí.', 'maluje'), go(ring(126, 150, 15), ring(126, 150, 7), [[142, 150], [204, 149], [272, 150]], ring(180, 126, 6), ring(222, 124, 6), ring(186, 174, 6), ring(230, 172, 6)), go([[172, 104], [160, 84]], [[208, 100], [210, 78]], [[242, 108], [256, 90]], [[172, 197], [160, 216]], [[208, 201], [210, 222]], [[242, 193], [256, 210]], [[118, 137], [102, 118]], [[118, 163], [102, 182]]), () => say('Je z něj beruška.', 'napad')], () => { st.sawBeings = 1; keep(0); own(); });
  }
  return [who, depth, beings];
});
