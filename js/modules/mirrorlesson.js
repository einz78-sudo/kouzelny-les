// Lekce Souměrnost má tři části: kam patří zrcadlo, dokresli druhou půlku, kouzelné zrcadlo.
// Podle Montessori: jestli obě půlky sedí, ukáže zrcadlo, ne hra. Přesnost kresby se nehodnotí, stačí druhou půlku dokreslit.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { pad } from './hatchlesson.js';
import { axesEl } from '../mirror.js';
import { draw, el, box, line, lin, lite, vol } from '../art.js';

const INK = '#5b3a52'; const RAD = Math.PI / 180; const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Souměrná kresba: stín jde ze všech krajů stejně, jinak by se půlky lišily. pair = totéž i na druhé straně osy x = 0.
let uid = 0;
const sym = (d, c, w = 9) => { const id = `mr${++uid}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${lin(lite(c, 0.3), c, null, 'v')}"/><path d="${d}" clip-path="url(#${id})" fill="none" stroke="#4a1f78" stroke-opacity=".17" stroke-width="${w * 2}"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`; };
const pair = (s) => `${s}<g transform="scale(-1 1)">${s}</g>`;
const spot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;

// ---- 1. část: kresby kolem bodu 0, 0 s osou x = 0. at = [x, y, natočení] v poli 360 × 360, start = kde zrcadlo stojí na začátku [úhel, posun] ----
const LEAF = 'M0 100Q-36 116-72 80Q-106 36-66-30Q-38-84 0-124Q38-84 66-30Q106 36 72 80Q36 116 0 100Z';
const FLAKE = Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60})">${line('M0 0V-132M0-54L-26-80M0-54L26-80M0-92L-20-112M0-92L20-112', INK, 17)}</g>`).join('') + Array.from({ length: 6 }, (_, i) => `<g transform="rotate(${i * 60})">${line('M0 0V-132M0-54L-26-80M0-54L26-80M0-92L-20-112M0-92L20-112', '#8fd0f5', 8)}</g>`).join('');
const THINGS = {
  motyl: { at: [180, 180, 0], start: [0, -74], art: () => pair(sym('M8-6C22-96 118-116 122-48C124 4 66 22 8 8Z', '#f29bb8') + spot(84, -50, 20, '#ffd428') + sym('M8 10C70 12 112 48 88 88C62 116 16 74 8 18Z', '#a98be6') + spot(60, 60, 13, '#8fd0f5') + line('M4-50Q16-92 34-100', INK, 6)) + sym(el(0, 6, 13, 66), '#8a5c3c', 4) },
  list: { at: [186, 180, 38], start: [-18, 44], art: () => sym(LEAF, '#7cc05a') + line('M0 142V-100', '#3f7d3a', 7) + pair(line('M0-50L28-74M0-10L46-42M0 34L52 2M0 74L58 46', '#3f7d3a', 5)) },
  brouk: { at: [160, 188, -24], start: [40, -40], art: () => pair(line('M50-20L96-48L112-34M58 22L108 22L120 40M46 62L90 92L88 112', INK, 9) + line('M12-96Q26-128 48-126', INK, 6)) + sym(el(0, -74, 40, 34), '#5b3a52', 5) + sym(el(0, 18, 68, 84), '#4bb58f', 12) + line('M0-62V100', INK, 6) + pair(spot(32, -18, 12, '#ffd45e') + spot(38, 30, 14, '#ffd45e') + spot(20, 70, 9, '#ffd45e') + spot(16, -82, 6, '#fffdf8')) },
  vlocka: { at: [180, 180, 0], start: [14, 46], many: 3, art: () => FLAKE },
  snek: { at: [180, 190, 0], start: [0, -30], none: true, art: () => vol('M-128 84Q-140 62-118 58H40Q74 54 82-6Q86-44 114-40Q142-34 132 10Q122 84 52 90H-110Z', '#f3cfa0', { w: 9, ink: INK }) + line('M106-38Q100-74 90-84M126-34Q132-68 146-76', INK, 6) + spot(90, -86, 7, INK) + spot(147, -78, 7, INK) + vol(el(-24, 0, 80), '#e07a5a', { w: 12, ink: INK }) + line('M-24 0Q-8-14 4 4Q6 34-26 34Q-66 26-62-10Q-50-52-8-48Q38-34 34 12', INK, 7) + line('M112-6Q122 2 132-4', INK, 4) },
};
const ORDER = ['list', 'brouk', 'vlocka', 'snek'];
const DEMO = 'motyl'; const LONG = 158; // polovina délky zrcadla
const axis = ([x, y, r]) => [r, (x - 180) * Math.cos(r * RAD) + (y - 180) * Math.sin(r * RAD)]; // [úhel, posun] osy natočené kresby
const goals = (t) => (t.none ? [] : t.many ? [0, 30, 60, 90, 120, 150].map((a) => [a, 0]) : [axis(t.at)]);
// Jak daleko je zrcadlo [a, d] od osy g: [otočit o, posunout o]
const off = ([a, d], [ga, gd]) => { let q = (((ga - a) % 180) + 180) % 180; let e = gd; if (q > 90) q -= 180; if (Math.cos((a + q - ga) * RAD) < 0) e = -gd; return [q, e - d]; };
const spotOf = ([a, d], k = 0) => [180 + Math.cos(a * RAD) * d + Math.sin(a * RAD) * k, 180 + Math.sin(a * RAD) * d - Math.cos(a * RAD) * k]; // bod na zrcadle, k = kolik nahoru od středu

// ---- 2. část: obrázky v poli 360 × 320 kolem bodu 180, 160. rim = obrysy (celé, nebo jen pravá strana), po kterých se dá dokreslit druhá půlka ----
const HEART = 'M0 112C-60 62-118 22-112-40C-106-94-34-104 0-48C34-104 106-94 112-40C118 22 60 62 0 112Z';
const HALVES = {
  srdce: { art: () => sym(HEART, '#e8584a', 12), rim: [HEART] },
  vaza: { ask: 'Tohle je půlka vázy.', inks: ['#4a7fd0', '#ffd45e', '#5b3a52'], art: () => sym('M-46-126H46Q30-92 26-70Q92-40 88 26Q82 92 44 124H-44Q-82 92-88 26Q-92-40-26-70Q-30-92-46-126Z', '#6aa8ee', 12) + line('M-84 6L-56 34L-28 6L0 34L28 6L56 34L84 6', '#ffd45e', 10) + line('M-28-70H28', INK, 5), rim: ['M-46-126H46Q30-92 26-70Q92-40 88 26Q82 92 44 124H-44Q-82 92-88 26Q-92-40-26-70Q-30-92-46-126Z', 'M0 34L28 6L56 34L84 6'] },
  sova: { ask: 'Tohle je půlka sovy.', inks: ['#b07a4a', '#ffd45e', '#5b3a52'], art: () => sym('M0-104Q34-104 62-136Q92-96 86-10Q88 110 0 118Q-88 110-86-10Q-92-96-62-136Q-34-104 0-104Z', '#c98f5a', 12) + pair(sym(el(38, -46, 32), '#fff6df', 4) + spot(36, -46, 13, INK) + line('M80 0Q40 20 50 84', INK, 6) + line('M22 118V134M36 114V132', '#f2a03c', 8)) + sym('M0-34L14-20L0 4L-14-20Z', '#f2a03c', 3) + pair(line('M0 34Q12 46 24 34M0 62Q12 74 24 62', INK, 4)), rim: ['M0-104Q34-104 62-136Q92-96 86-10Q88 110 0 118Q-88 110-86-10Q-92-96-62-136Q-34-104 0-104Z', el(38, -46, 32), 'M80 0Q40 20 50 84'] },
  raketa: { ask: 'Tohle je půlka rakety.', inks: ['#e8584a', '#6aa8ee', '#f2a03c', '#5b3a52'], art: () => pair(sym('M44 26Q96 44 98 104L46 80Z', '#6aa8ee')) + sym('M0 140Q-30 118-24 84H24Q30 118 0 140Z', '#f2a03c', 6) + sym('M0-144Q56-96 52 10Q50 54 34 86H-34Q-50 54-52 10Q-56-96 0-144Z', '#fff3dc', 10) + sym('M0-144Q36-114 46-68H-46Q-36-114 0-144Z', '#e8584a', 8) + sym(el(0, -22, 26), '#8fd0f5', 5) + line('M-46 46H46', '#e8584a', 9), rim: ['M0-144Q56-96 52 10Q50 54 34 86H-34Q-50 54-52 10Q-56-96 0-144Z', 'M44 26Q96 44 98 104L46 80', 'M46-68H0', el(0, -22, 26)] },
};
const PICS = ['vaza', 'sova', 'raketa'];
const points = (list) => list.flatMap((d) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const n = p.getTotalLength(); const out = []; for (let t = 0; t <= n; t += 6) { const q = p.getPointAtLength(t); if (q.x > 4) out.push([q.x + 180, q.y + 160]); } return out; });
const side = (g, right, more = '') => draw('0 0 360 320', () => `<clipPath id="mrside${right ? 1 : 0}"><rect x="${right ? 180 : 0}" width="180" height="320"/></clipPath>${right ? '' : `<path d="${box(6, 6, 180, 308, 8)}" fill="#fffdf8"/>`}<g clip-path="url(#mrside${right ? 1 : 0})"><g transform="translate(180 160)">${g.art()}</g></g>${more}`, 'width="100%" height="100%"');
const MIRROR = line('M180 6V314', '#7fa9d6', 5); // čára, kde je papír přeložený
const INKS = [['#e8584a', 'červená'], ['#f2a03c', 'oranžová'], ['#ffd45e', 'žlutá'], ['#4bb58f', 'zelená'], ['#5a8be8', 'modrá'], ['#a070e0', 'fialová'], ['#ff8fb8', 'růžová'], ['#5b3a52', 'tmavá']];
const NAMES = { '#4a7fd0': 'modrá', '#b07a4a': 'hnědá', '#6aa8ee': 'světle modrá', ...Object.fromEntries(INKS) };

export const mirrorLesson = () => partsLesson({
  id: 'mirror', names: ['Kam patří zrcadlo?', 'Dokresli druhou půlku', 'Kouzelné zrcadlo'], state: { thing: 0, half: 0, fold: 0 }, // hotové obrázky, půlky a kreslení v zrcadle
  learned: 'Lekce je hotová. V editoru teď najdeš kouzelné zrcadlo.', again: 'Když obě půlky sedí na sebe, je obrázek souměrný.',
  exits: [['zrcadlo', 'mirror', 'Malovat v zrcadle']],
}, (L) => {
  const { st, doll, room, say, hint, keep, present, offer, passed, helping, help, waitMore } = L; L.helpButton();
  const counter = (all) => { const b = h('div.wc-count'); return [b, (n) => b.replaceChildren(...Array.from({ length: all }, (_, i) => h(`i${i < n ? '.on' : ''}`)))]; };
  const next = () => room.querySelector('.wc-next').click();
  const swatches = (list, first, pick) => { const row = h('div.shb-inks', ...list.map((c, i) => h(`button.shb-ink${i === first ? '.on' : ''}`, { 'aria-label': NAMES[c], title: NAMES[c], style: `--c:${c}`, onclick: (e) => { sfx.tap(); pick(c); for (const b of row.children) b.classList.toggle('on', b === e.currentTarget); } }))); return row; };

  // ---- 1. Kam patří zrcadlo? ----
  function place(again) {
    const view = h('div.fa-view'); const move = h('button.fa-grip.mr-move', { 'aria-label': 'Posunout zrcadlo', title: 'Posunout zrcadlo' }); const turn = h('button.fa-grip.mr-turn', { 'aria-label': 'Otočit zrcadlo', title: 'Otočit zrcadlo' });
    const pic = h('div.sl-pic.fa-pic.mr-pic', view, move, turn); const [count, tally] = counter(ORDER.length); const never = h('button.btn.mr-never', { onclick: () => { sfx.tap(); if (!L.locked && !won) refuse(); } }, 'Tady žádné není');
    let name = DEMO; let m = [0, 0]; let k = 0; let tries = 0; let won = false; let found = []; let ghost = null;
    function set(n) {
      name = n; const T = THINGS[n]; m = [...T.start]; found = []; ghost = null; const [x, y, r] = T.at;
      view.innerHTML = draw('0 0 360 360', () => `<defs><g id="mrart" transform="translate(${x} ${y}) rotate(${r})">${T.art()}</g></defs>`, 'style="position:absolute;pointer-events:none"') + '<svg class="mr-live" viewBox="0 0 360 360" width="100%" height="100%"></svg>'; paint();
    }
    // Před zrcadlem je obrázek, za ním jeho odraz. Bledě je vidět, jak vypadá doopravdy.
    function paint() {
      const [a, d] = m; const nx = Math.cos(a * RAD); const ny = Math.sin(a * RAD); const [cx, cy] = spotOf(m); const c = cx * nx + cy * ny; const frame = `translate(${cx} ${cy}) rotate(${a})`; const rod = (q, body) => { const [x, y] = spotOf(q); return `<g transform="translate(${x} ${y}) rotate(${q[0]})">${body}</g>`; };
      view.lastChild.innerHTML = `<clipPath id="mrfront"><rect x="-600" y="-600" width="600" height="1200" transform="${frame}"/></clipPath><clipPath id="mrback"><rect y="-600" width="600" height="1200" transform="${frame}"/></clipPath>
        <use href="#mrart" opacity=".3"/><g clip-path="url(#mrfront)"><use href="#mrart"/></g><rect y="-600" width="600" height="1200" transform="${frame}" fill="#bfe3f7" opacity=".28"/><g clip-path="url(#mrback)"><g transform="matrix(${1 - 2 * nx * nx} ${-2 * nx * ny} ${-2 * nx * ny} ${1 - 2 * ny * ny} ${2 * c * nx} ${2 * c * ny})"><use href="#mrart"/></g></g>
        ${found.map((g) => rod(g, line(`M0-${LONG}V${LONG}`, '#f2a03c', 5, 0.9))).join('')}${ghost ? rod(ghost, line('M0-172V172', '#fff', 15) + `<path d="M0-172V172" stroke="#ff8c28" stroke-width="9" stroke-dasharray="16 10"/>`) : ''}
        ${rod(m, `<rect x="-6" y="-${LONG}" width="12" height="${LONG * 2}" rx="6" fill="#e8a13a" stroke="${INK}" stroke-width="4"/><path d="M1-${LONG - 9}V${LONG - 9}" stroke="#fff6d8" stroke-width="3" stroke-linecap="round"/>`)}`;
      for (const [b, q] of [[move, 0], [turn, LONG - 26]]) { const [x, y] = spotOf(m, q); b.style.left = `${(x / 360) * 100}%`; b.style.top = `${(y / 360) * 100}%`; }
    }
    const left = () => goals(THINGS[name]).filter((g) => !found.includes(g)).map((g) => [g, off(m, g)]).sort(([, p], [, q]) => Math.abs(p[0]) + Math.abs(p[1]) - Math.abs(q[0]) - Math.abs(q[1]));
    const blink = (b) => { for (const q of [move, turn, never]) q.classList.toggle('tip', q === b); };
    function advise(n) {
      const T = THINGS[name]; if (T.none) { if (n > 2) blink(never); hint(n === 1 ? 'Zkus zrcadlo na pár místech. Sedí někde obě půlky?' : n === 2 ? 'Podívej se na ulitu a na hlavu. Je něco stejného na druhé straně?' : 'Když zrcadlo nesedí nikde, řekni, že tu žádné místo není.', 'premysli'); return; }
      const [[g, [da]]] = left(); if (n > 1) blink(Math.abs(da) > 6 ? turn : move); if (n > 2) { ghost = g; paint(); }
      hint(n === 1 ? 'Představ si, že je obrázek z papíru. Kudy bys ho přeložila, aby se půlky kryly?' : n === 2 ? (Math.abs(da) > 6 ? 'Zkus zrcadlo natočit. Chyť puntík, který bliká.' : 'Natočené je dobře. Teď ho posuň za puntík, který bliká.') : 'Polož zrcadlo na oranžovou čáru.', 'premysli');
    }
    function rest() { // po každém pohybu zrcadla
      if (won) return; tries++; const T = THINGS[name]; const near = left()[0]; const again1 = goals(T).find((g) => found.includes(g) && off(m, g).every((v, i) => Math.abs(v) < [7, 12][i]));
      if (near && Math.abs(near[1][0]) < 7 && Math.abs(near[1][1]) < 12) {
        m = [m[0] + near[1][0], m[1] + near[1][1]]; ghost = null; blink(null); sfx.pop(); doll.react(); if (T.many) found.push(near[0]); paint();
        if (T.many && found.length < T.many) { tries = 0; helping(advise); say(found.length === 1 ? 'Tady obě půlky sedí. Vločka ale má takových míst víc. Najdi další.' : 'To je další. Ještě jedno?', 'napad'); return; }
        return win(T.many ? 'Vločka má takových míst dokonce šest.' : 'Obě půlky sedí na sebe.');
      }
      if (again1) hint('Tohle místo už máš. Zkus zrcadlo natočit jinak.', 'premysli');
      if (tries % 4 === 0 && L.level < 3) help(); else if (L.level > 1 && !again1) advise(L.level); waitMore();
    }
    function refuse() { if (THINGS[name].none) return win('Šnek je na každé straně jiný. Zrcadlo mu nesedí nikde.'); tries++; hint(found.length ? 'Ještě jedno místo by se našlo.' : 'Já bych tu jedno místo našla. Zkus zrcadlo otočit nebo posunout.', 'premysli'); waitMore(); }
    function win(text) { won = true; blink(null); helping(null); if (THINGS[name].none) { sfx.pop(); doll.react(); } say(text, 'napad'); offer(k + 1 < ORDER.length ? 'Další obrázek ➜' : 'Další část ➜', close); }
    function close() { k++; if (!st.part) st.thing = Math.max(st.thing, k); tally(k); L.hideNext(); if (k < ORDER.length) { keep(st.part ? 0 : k / ORDER.length); return deal(); } passed(1); offer('Další část ➜'); next(); }
    function deal() { L.run++; L.locked = false; won = false; tries = 0; set(ORDER[k]); blink(null); never.hidden = false; helping(advise); tally(k); say(k ? ['', 'A co brouk? Kam patří zrcadlo?', 'Teď vločka. Kam patří zrcadlo?', 'A co šnek?'][k] : 'Teď ty. Prostředním puntíkem zrcadlo posuneš, horním ho otočíš. Najdi místo, kde obě půlky sedí.', 'postoj'); }
    let held = null; const at = (e) => { const r = view.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 360, ((e.clientY - r.top) / r.height) * 360]; };
    const slide = (x, y) => (x - 180) * Math.cos(m[0] * RAD) + (y - 180) * Math.sin(m[0] * RAD);
    pic.addEventListener('pointerdown', (e) => { e.preventDefault(); if (L.locked || won || held) return; const [x, y] = at(e); const [tx, ty] = spotOf(m, LONG - 26); const spin = Math.hypot(x - tx, y - ty) < 46; held = { id: e.pointerId, spin, by: m[1] - slide(x, y) }; (spin ? turn : move).classList.add('on'); try { pic.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } });
    pic.addEventListener('pointermove', (e) => {
      if (!held || e.pointerId !== held.id) return; const [x, y] = at(e);
      if (held.spin) { const [cx, cy] = spotOf(m); const a = Math.atan2(x - cx, cy - y) / RAD; m = [a, (cx - 180) * Math.cos(a * RAD) + (cy - 180) * Math.sin(a * RAD)]; } else m[1] = clamp(slide(x, y) + held.by, -130, 130); paint();
    });
    for (const t of ['pointerup', 'pointercancel']) pic.addEventListener(t, (e) => { if (!held || e.pointerId !== held.id) return; held = null; move.classList.remove('on'); turn.classList.remove('on'); rest(); });
    for (const [b, i, step] of [[move, 1, 6], [turn, 0, 5]]) b.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key]; if (!d || L.locked || won) return; e.preventDefault(); m[i] += d * step; paint(); rest(); });
    k = !st.part && !again ? Math.min(st.thing, ORDER.length - 1) : 0; never.hidden = true; room.replaceChildren(pic, h('div.fa-under', never, count), L.foot); tally(k); set(DEMO);
    if (st.sawPlace && !again) return deal();
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const to = (goal, ms, b) => async (on) => { const from = [...m]; const t0 = performance.now(); b.classList.add('on'); while (on()) { const p = calm ? 1 : Math.min(1, (performance.now() - t0) / ms); const e = p * p * (3 - 2 * p); m = from.map((v, i) => v + (goal[i] - v) * e); paint(); if (p === 1) break; await new Promise((ok) => requestAnimationFrame(ok)); } b.classList.remove('on'); };
    present([() => say('Tohle je zrcadlo. Ukazuje odraz toho, co je před ním.', 'postoj'), () => say('Tady motýl nevypadá jako motýl.', 'premysli'), to([24, -50], 900, turn), to([0, 0], 1400, move), () => say('A teď ano. Obě půlky jsou stejné.', 'napad'), () => wait(500)], () => { st.sawPlace = 1; keep(st.part ? 0 : st.thing / ORDER.length); deal(); });
  }

  // ---- 2. Dokresli druhou půlku ----
  const HALF = [box(182, 6, 172, 308, 8)];
  function half(again) {
    let k = st.part > 1 || again ? 0 : Math.min(st.half, PICS.length - 1); const [count, tally] = counter(PICS.length);
    function deal() {
      const g = HALVES[PICS[k]]; const rim = points(g.rim); let color = INK; let n = 0; let shown = false; const extra = h('div.fa-spots.mr-half');
      const p = pad(360, 320, HALF, side(g, false, MIRROR), { size: 7, ink: () => color, locked: () => L.locked, onStroke: () => {
        n++; if (shown) return; if (covered()) { extra.replaceChildren(); helping(null); offer('Přiložit zrcadlo', reveal); } else { if (!L.assist) helping(advise); L.hideNext(); if (n % 6 === 0 && L.level < 3) help(); else waitMore(); }
      } });
      p.el.append(extra); const covered = () => p.near(rim, 14) >= 0.55;
      const trace = draw('0 0 360 320', () => `<clipPath id="mrtrace"><rect x="4" y="-160" width="180" height="320"/></clipPath><path clip-path="url(#mrtrace)" d="${g.rim.join('')}" transform="translate(180 160)" fill="none" stroke="#ff8c28" stroke-width="5" stroke-dasharray="3 10" stroke-linecap="round"/>`, 'width="100%" height="100%"');
      function advise(l) {
        if (l === 2) extra.innerHTML = draw('0 0 360 320', () => rim.filter((_, i) => i % 9 === 0).map(([x, y]) => spot(x, y, 5, '#ff8c28')).join(''), 'width="100%" height="100%"'); if (l > 2) extra.innerHTML = trace;
        hint(l === 1 ? 'Vyber si jedno místo na čáře. Jak daleko je od zrcadla? Na druhé straně bude stejně daleko.' : l === 2 ? 'Puntíky ukazují, kudy čára vede.' : 'Druhou půlku ti ukážu. Obtáhni ji tmavou.', 'premysli');
      }
      function reveal() { shown = true; extra.innerHTML = side(g, true); extra.classList.add('seen'); say('Tohle ukázalo zrcadlo. Kde se čáry potkaly a kde jsou vedle? Můžeš je ještě opravit.', 'napad'); offer(k + 1 < PICS.length ? 'Další obrázek ➜' : 'Další část ➜', close); }
      function close() { k++; if (st.part < 2) st.half = Math.max(st.half, k); L.hideNext(); tally(k); if (k < PICS.length) { keep(st.part > 1 ? 0 : k / PICS.length); return deal(); } passed(2); offer('Další část ➜'); next(); }
      const row = swatches(g.inks, g.inks.length - 1, (c) => { color = c; p.use('pastelka'); });
      room.replaceChildren(h('div.hl-round', h('div.hl-side', p.tools), h('div.hl-card', p.el)), h('div.fa-under', row, count), L.foot); tally(k); helping(advise);
      say(`${g.ask} ${k ? 'Dokresli druhou.' : 'Nakresli druhou, aby byly obě stejné. Pak ji můžeš vybarvit.'}`, 'postoj');
    }
    if (st.sawHalf && !again) return deal();
    const g = HALVES.srdce; const p = pad(360, 320, HALF, side(g, false, MIRROR), { size: 7, ink: () => INK, locked: () => true }); const extra = h('div.fa-spots.mr-half'); p.el.append(extra); room.replaceChildren(h('div.hl-round', h('div.hl-card', p.el)), L.foot);
    const rim = points(['M0-48C34-104 106-94 112-40C118 22 60 62 0 112']);
    present([() => say('Tohle je půlka srdce. Druhou dokreslím.', 'postoj'), () => say('Kde je čára daleko od zrcadla, bude daleko i tady.', 'maluje'), (on) => p.auto(rim, on, 0), () => say('Přiložím zrcadlo a porovnám.'), async () => { extra.innerHTML = side(g, true); extra.classList.add('seen'); await wait(900); }, () => say('Skoro stejné. To stačí.', 'napad')], () => { st.sawHalf = 1; keep(st.part > 1 ? 0 : st.half / PICS.length); deal(); });
  }

  // ---- 3. Kouzelné zrcadlo ----
  function magic(again) {
    const sheet = (folds, opt) => { const p = pad(360, 320, [box(0, 0, 360, 320, 12)], '', { size: 9, folds: () => folds, ...opt }); p.el.append(axesEl(folds, 360, 320, 3)); return p; };
    function own(folds) {
      let color = INKS[4][0]; let done = false; const need = folds > 2 ? 0.012 : 0.006;
      const p = sheet(folds, { ink: () => color, locked: () => L.locked || done, onStroke: () => { if (p.dark(() => true) > need) { helping(null); offer(folds > 2 ? 'Mám hotovo ➜' : 'Víc zrcadel ➜', close); } else waitMore(); } });
      const row = swatches(INKS.map(([c]) => c), 4, (c) => { color = c; p.use('pastelka'); }); const under = h('div.fa-under', row);
      function start(l) { hint(folds > 2 ? (l === 1 ? 'Začni jednou čárou od středu ke kraji.' : 'Přidej obloučky a puntíky. Čím blíž ke středu, tím víc se potkají.') : l === 1 ? 'Nakresli jednu čáru a sleduj druhou stranu.' : 'Zkus čáru, která začíná přímo na zrcadle.', 'premysli'); }
      async function close() {
        L.hideNext(); if (folds === 2) { if (st.part === 2) { st.fold = 1; keep(0.5); } return own(6); }
        done = true; const run = ++L.run; L.locked = true; doll.react(); under.replaceChildren(); await say('Tohle je tvůj ornament. Stačilo kreslit na jednom místě.', 'napad'); if (!L.alive(run)) return; L.locked = false; offer('Dokončit lekci');
      }
      room.replaceChildren(h('div.hl-round', h('div.hl-side', p.tools), h('div.hl-card', p.el)), under, L.foot); L.run++; helping(start);
      say(folds > 2 ? 'Teď jsou zrcadla tři a každý tah se objeví šestkrát. Nakresli ornament.' : 'Teď ty. Kresli, co chceš, zrcadlo to hned zopakuje.', 'postoj');
    }
    const begin = () => own(!again && st.part === 2 && st.fold ? 6 : 2); if (st.sawMagic && !again) return begin();
    let color = '#e8584a'; const p = sheet(2, { ink: () => color, locked: () => true }); room.replaceChildren(h('div.hl-round', h('div.hl-card', p.el)), L.foot);
    const arc = (x, y, rx, ry, a, b, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; });
    const lines = (c, ...ps) => async (on) => { color = c; for (const q of ps) await p.auto(q, on, 0); };
    present([() => say('Tohle zrcadlo je kouzelné. Kreslím jen na jedné straně.', 'maluje'), lines('#e8584a', [[180, 112], [212, 96], [262, 88], [318, 70], [312, 130], [290, 176], [246, 196], [206, 184], [180, 158]]), () => say('Vzniká maska.'), lines('#5b3a52', arc(244, 138, 28, 16, 0, 6.3)), lines('#f2a03c', [[312, 74], [336, 40]], [[288, 80], [300, 34]], [[262, 88], [262, 40]]), () => say('Obě strany jsou hotové naráz.', 'napad')], () => { st.sawMagic = 1; keep(st.part === 2 && st.fold ? 0.5 : 0); begin(); });
  }
  return [place, half, magic];
});
