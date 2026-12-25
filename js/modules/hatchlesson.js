// Lekce Stínování má tři části: odkud svítí světlo, od světlé po tmavou, z kruhu je míč.
// Podle Montessori: správnost ukáže paprsek, vzorník a hotový předmět, ne hra. Krása se nehodnotí, stačí, aby stín byl na odvrácené straně.
import { h, wait } from '../ui.js';
import { S } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { Stroke, flatness, ICON } from './paint.js';
import { draw, vol, line, el, box } from '../art.js';
import { copies, together } from '../mirror.js';
import { printOn } from '../prints.js';

const INK = '#5b3a52'; const PAPER = '#fffdf8'; const GROUND = 320; const X = 320;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ---- 1. část: scéna 640 × 400. Předmět stojí na zemi v bodě X, tall = jeho výška, shape = obrys pro odvrácenou stranu ----
const THINGS = {
  houba: { tall: 116, shape: 'M296 320Q306 280 300 262H262Q256 206 320 204Q384 206 378 262H340Q334 280 344 320Z', body: () => vol('M296 320Q306 280 302 256H338Q334 280 344 320Z', '#fff3dc', { w: 7, ink: INK }) + vol('M262 262Q256 206 320 204Q384 206 378 262Q320 276 262 262Z', '#e8483a', { w: 8, ink: INK }) + [[294, 238, 9], [326, 226, 11], [354, 246, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('') },
  domecek: { tall: 130, shape: 'M270 320V250L254 252L320 190L386 252L370 250V320Z', body: () => vol(box(270, 246, 100, 74, 5), '#ffd98a', { w: 7, ink: INK }) + vol('M252 254L320 190L388 254Z', '#e07a5a', { w: 7, ink: INK }) + vol('M306 320V286Q320 270 334 286V320Z', '#8a5c3c', { w: 4, sw: 4, ink: INK }) },
  jablko: { tall: 104, shape: 'M320 236Q276 216 264 262Q262 316 304 320Q320 314 336 320Q378 316 376 262Q364 216 320 236Z', body: () => line('M320 238Q318 222 328 210', INK, 8) + vol('M330 222Q350 204 368 214Q354 234 330 222Z', '#6cc04a', { w: 5, sw: 4, ink: INK }) + vol('M320 236Q276 216 264 262Q262 316 304 320Q320 314 336 320Q378 316 376 262Q364 216 320 236Z', '#e8483a', { w: 9, ink: INK }) },
  smrk: { tall: 134, shape: 'M320 186L372 298H330V320H310V298H268Z', body: () => vol(box(309, 292, 22, 28, 3), '#a9744f', { w: 4, ink: INK }) + vol('M320 186L350 236H338L362 270H350L374 302H266L290 270H278L302 236H290Z', '#4fae6f', { w: 8, ink: INK }) },
  darek: { tall: 104, shape: 'M264 320V246H376V320Z', body: () => vol(box(268, 244, 104, 76, 6), '#6aa8ee', { w: 8, ink: INK }) + vol(box(309, 244, 22, 76, 2), '#ffd428', { w: 4, sw: 4, ink: INK }) + vol('M320 244Q282 246 284 220Q300 208 320 244Q340 208 356 220Q358 246 320 244Z', '#ffd428', { w: 5, sw: 5, ink: INK }) },
  snehulak: { tall: 134, shape: 'M320 184A24 24 0 0 1 342 222A46 46 0 0 1 320 320A46 46 0 0 1 298 222A24 24 0 0 1 320 184Z', body: () => vol(el(320, 276, 46, 44), '#f7fbff', { w: 8, ink: INK }) + vol(el(320, 212, 28), '#f7fbff', { w: 7, ink: INK }) + vol('M320 212L346 218L320 222Z', '#ff9a3c', { w: 3, sw: 3, ink: INK }) + [[310, 206], [328, 206], [320, 262], [320, 280]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${INK}"/>`).join('') },
};
const FOUR = [['jablko', -0.8], ['smrk', 0.5], ['darek', 0.88], ['snehulak', -0.4]]; // předmět a kde stojí slunce (-1 vlevo, 1 vpravo)
const sunAt = (t) => [X + 250 * t, 46 + 60 * t * t];
const tipOf = (name, t) => { const [x, y] = sunAt(t); const top = GROUND - THINGS[name].tall; return X + ((X - x) * THINGS[name].tall) / (top - y); }; // kam dopadne paprsek přes vršek předmětu
function scene(name, t, tip, rays) {
  const T = THINGS[name]; const [sx, sy] = sunAt(t); const land = tipOf(name, t); const far = Math.min(1, Math.abs(t) * 1.6) * 0.42; const ray = (x) => { const top = GROUND - T.tall; return `M${sx + (X - sx) * 0.2} ${sy + (top - sy) * 0.2}L${x} ${GROUND + 6}`; };
  const shade = tip == null || Math.abs(tip - X) < 14 ? '' : `<path d="M${X - 40} ${GROUND + 4}Q${X} ${GROUND - 12} ${X + 40} ${GROUND + 4}L${tip} ${GROUND + 14}Q${X} ${GROUND + 34} ${X - 40} ${GROUND + 4}Z" fill="#6f5a94" opacity=".5" stroke="#6f5a94" stroke-width="12" stroke-linejoin="round"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="100%" height="100%"><defs><linearGradient id="hlfar" x1="${t < 0 ? 0 : 1}" x2="${t < 0 ? 1 : 0}"><stop offset=".4" stop-color="#4a2f78" stop-opacity="0"/><stop offset="1" stop-color="#4a2f78" stop-opacity="${far}"/></linearGradient></defs>
    <rect width="640" height="400" rx="18" fill="#dff1fb"/><path d="M0 296Q160 284 320 292T640 290V382Q640 400 622 400H18Q0 400 0 382Z" fill="#cfe6a8"/><path d="M0 296Q160 284 320 292T640 290" stroke="#8fb86a" stroke-width="4" fill="none"/>
    ${shade}${rays ? `<path d="${ray(land)}" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".9"/><path class="hl-ray" d="${ray(land)}" stroke="#f5a623" stroke-width="7" stroke-linecap="round" stroke-dasharray="4 15"/><circle cx="${land}" cy="${GROUND + 8}" r="9" fill="#f5a623" stroke="#fff" stroke-width="4"/>` : ''}
    ${draw('0 0 640 400', T.body, 'width="640" height="400"')}<path d="${T.shape}" fill="url(#hlfar)"/><image href="img/technika/slunce.webp" x="${sx - 48}" y="${sy - 48}" width="96" height="96"/></svg>`;
}

// ---- 3. část: ploché obrysy v poli 360 × 320, sun = odkud svítí ----
const SHAPES = {
  vejce: { d: 'M180 46C236 46 268 130 268 188C268 242 230 274 180 274C130 274 92 242 92 188C92 130 124 46 180 46Z', c: [180, 168], r: 100, sun: [1, -0.7] },
  mic: { name: 'míč', d: el(180, 164, 112), c: [180, 164], r: 112, sun: [-1, -0.9] },
  hruska: { name: 'hruška', d: 'M180 44C212 44 214 84 224 118C238 146 270 170 268 212C266 256 226 276 180 276C134 276 94 256 92 212C90 170 122 146 136 118C146 84 148 44 180 44Z', extra: line('M180 46Q178 28 192 14', INK, 8), c: [180, 180], r: 104, sun: [1, -0.6] },
  hrnek: { name: 'hrnek', d: 'M92 88Q180 116 250 88L240 254Q172 288 102 254Z', extra: `${line('M248 120Q318 112 306 176Q296 224 243 218', INK, 20)}${line('M248 120Q318 112 306 176Q296 224 243 218', PAPER, 10)}<ellipse cx="171" cy="88" rx="79" ry="22" fill="${PAPER}" stroke="${INK}" stroke-width="6"/>`, c: [172, 180], r: 90, sun: [-1, -0.2] },
};
const ORDER = ['mic', 'hruska', 'hrnek'];
const sunMark = ([x, y]) => `<image href="img/technika/slunce.webp" x="${x < 0 ? 4 : 288}" y="${y < -0.4 ? 4 : 88}" width="68" height="68"/>`;
const finishedArt = (k) => { const s = SHAPES[k]; const n = Math.hypot(...s.sun); const [x, y] = s.sun.map((v) => v / n); // hotový předmět k porovnání
  return `<svg viewBox="0 0 360 320" width="100%" height="100%"><defs><radialGradient id="hlr${k}" gradientUnits="userSpaceOnUse" cx="${s.c[0] + x * s.r * 0.42}" cy="${s.c[1] + y * s.r * 0.42}" r="${s.r * 1.55}"><stop offset=".12" stop-color="#fffdf8"/><stop offset=".5" stop-color="#c9c4ce"/><stop offset="1" stop-color="#4b4453"/></radialGradient></defs>${s.extra && k === 'hruska' ? s.extra : ''}<path d="${s.d}" fill="url(#hlr${k})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${s.extra && k === 'hrnek' ? s.extra : ''}${sunMark(s.sun)}</svg>`; };

// Papír, na který se opravdu kreslí. Kreslí se jen dovnitř obrysů, aby šlo soustředit se na stínování.
// folds() = na kolik dílů kreslí kouzelné zrcadlo (js/mirror.js), 1 = bez něj
export function pad(w, ht, areas, over, { locked, onStroke, size = 13, ink, folds = () => 1 }) {
  const many = (make) => together(make, folds() > 1 ? copies(folds(), w, ht) : [(...q) => q]);
  const cv = h('canvas', { width: w * 2, height: ht * 2 }); const x = cv.getContext('2d', { willReadFrequently: true }); x.scale(2, 2);
  const clip = new Path2D(); areas.forEach((d) => clip.addPath(new Path2D(d))); x.fillStyle = PAPER; x.fill(clip); x.clip(clip); x.scale(0.5, 0.5);
  const box = h('div.hl-pad', { style: `aspect-ratio:${w} / ${ht}` }, cv, h('div.hl-over', { html: over })); const main = ink ? 'pastelka' : 'tuzka'; let tool = main; let s = null; let id = null; let penSeen = false; let frame = null;
  const brush = () => many(() => (tool === 'guma' ? new Stroke(x, 'guma', PAPER, 26) : new Stroke(x, main, ink?.() || '', size))); // ink = barva pastelky, bez ní se kreslí tužkou
  const add = (e) => s.add(((e.clientX - frame.left) / frame.width) * w * 2, ((e.clientY - frame.top) / frame.height) * ht * 2, e.timeStamp, flatness(e));
  box.addEventListener('pointerdown', (e) => {
    e.preventDefault(); if (e.pointerType === 'pen') penSeen = true; else if (e.pointerType === 'touch' && penSeen && S().settings.penOnly) return; // dlaň opřená o papír
    if (locked() || (s && e.pointerType !== 'pen')) return; id = e.pointerId; try { box.setPointerCapture(id); } catch (err) { /* už je pryč */ } frame = box.getBoundingClientRect(); s = brush(); add(e);
  });
  box.addEventListener('pointermove', (e) => { if (!s || e.pointerId !== id) return; const all = e.getCoalescedEvents?.() || []; for (const q of all.length ? all : [e]) add(q); });
  for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, (e) => { if (!s || e.pointerId !== id) return; s.end(); s = null; onStroke?.(); });
  for (const k of ['touchstart', 'touchmove']) box.addEventListener(k, (e) => e.preventDefault(), { passive: false });
  const small = h('canvas', { width: w / 4, height: ht / 4 }); const sx = small.getContext('2d', { willReadFrequently: true });
  const tools = h('div.hl-tools', ...[[main, ink ? 'Pastelka' : 'Tužka'], ['guma', 'Guma']].map(([t, name]) => h('button.pt-btn', { 'aria-label': name, title: name, 'data-t': t, html: ICON[t](ink?.() || '').replaceAll('#2a2233', INK), onclick: () => { sfx.tap(); use(t); } })));
  const use = (t) => { tool = t; tools.childNodes.forEach((b) => b.classList.toggle('on', b.dataset.t === t)); if (ink) tools.firstChild.innerHTML = ICON.pastelka(ink()).replaceAll('#2a2233', INK); }; use(main);
  return {
    el: box, tools, use,
    stamp(o) { printOn(x, { ...o, x: o.x * 2, y: o.y * 2, w: o.w * 2 }); }, // otisk (js/prints.js)
    // průměrná tmavost bodů, pro které test(x, y) platí: 0 = čistý papír, 1 = černá
    dark(test) {
      sx.clearRect(0, 0, small.width, small.height); sx.drawImage(cv, 0, 0, small.width, small.height); const p = sx.getImageData(0, 0, small.width, small.height).data; let sum = 0; let n = 0;
      for (let j = 0; j < small.height; j++) for (let i = 0; i < small.width; i++) { const o = (j * small.width + i) * 4; if (p[o + 3] > 250 && test(i * 4, j * 4)) { sum += 1 - (p[o] * 0.3 + p[o + 1] * 0.59 + p[o + 2] * 0.11) / 252; n++; } }
      return n ? Math.max(0, sum / n) : 0;
    },
    // jaký díl zadaných bodů má do vzdálenosti r nějakou čáru
    near(points, r) {
      sx.clearRect(0, 0, small.width, small.height); sx.drawImage(cv, 0, 0, small.width, small.height); const p = sx.getImageData(0, 0, small.width, small.height).data; const q = Math.ceil(r / 4);
      const inked = ([u, v]) => { const a = Math.round(u / 4); const b = Math.round(v / 4); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const o = ((b + j) * small.width + a + i) * 4; if (a + i >= 0 && a + i < small.width && p[o + 3] > 250 && Math.min(p[o], p[o + 1], p[o + 2]) < 225) return true; } return false; };
      return points.filter(inked).length / points.length;
    },
    // Muchomůrka kreslí sama: body v souřadnicích papíru
    async auto(points, on, flat = 1) {
      const a = many(() => new Stroke(x, main, ink?.() || '', size)); let t = 0; const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
      for (let i = 0; i < points.length; i++) { if (!on()) return; const [q, r] = points[i]; const [q0, r0] = points[i - 1] || points[i]; for (let k = 1; k <= 4; k++) a.add((q0 + ((q - q0) * k) / 4) * 2, (r0 + ((r - r0) * k) / 4) * 2, (t += 5), flat); if (!still) await new Promise((ok) => requestAnimationFrame(ok)); }
      a.end();
    },
  };
}
const zigzag = (x1, y1, x2, y2, gap) => { const out = []; for (let x = x1, i = 0; x <= x2; x += gap, i++) out.push(i % 2 ? [x, y2] : [x, y1], i % 2 ? [x, y1] : [x, y2]); return out; };

export const hatchLesson = () => partsLesson({
  id: 'hatch', names: ['Odkud svítí světlo?', 'Od světlé po tmavou', 'Z kruhu je míč'], state: { thing: 0, shape: 0 }, // kolik předmětů a obrysů je hotových
  learned: 'Lekce je hotová. V editoru teď najdeš měkkou tužku.', again: 'Kde je světlo, tam zůstává papír. Kde je stín, tam tužka přidá.',
  exits: [['tuzka', 'hatch', 'Malovat tužkou']],
}, (L) => {
  const { st, doll, room, say, hint, keep, present, offer, passed, tips } = L; let timer = 0; const later = (f, ms) => { clearTimeout(timer); const run = L.run; timer = setTimeout(() => { if (L.alive(run)) f(); }, ms); };

  // ---- 1. Odkud svítí světlo? ----
  function light(again) {
    let name = 'houba'; let t = -0.8; let tip = null; let rays = false; let mode = ''; let seen = {}; let k = 0; const view = h('div.hl-scene'); const count = h('div.wc-count'); room.replaceChildren(view, count, L.foot);
    const paint = () => { view.innerHTML = scene(name, t, mode === 'place' || mode === 'done' ? tip : tipOf(name, t), rays); };
    const tally = (n) => count.replaceChildren(...FOUR.map((_, i) => h(`i${i < n ? '.on' : ''}`)));
    function explore() { name = 'domecek'; mode = 'sun'; t = -0.5; seen = {}; rays = false; paint(); say('Teď ty. Posouvej sluníčko. Kam uhýbá stín?', 'postoj'); tips(['Co udělá stín, když se sluníčko pohne?', 'Chyť sluníčko a táhni ho do strany.', 'Posuň sluníčko až úplně doleva a pak úplně doprava.']); }
    function deal() { [name, t] = FOUR[k]; tip = X; rays = false; mode = 'place'; paint(); tally(k); say(k ? 'Kam dopadne stín teď?' : 'Teď udělej stín ty. Táhni po zemi na stranu, kam dopadne.', 'postoj'); tips(['Odkud teď svítí sluníčko?', 'Stín leží na opačné straně než sluníčko.', () => { rays = true; paint(); return `Polož prst na zem a táhni ho ${t < 0 ? 'doprava' : 'doleva'}, až k paprsku.`; }]); }
    async function judge() {
      rays = true; paint(); if (Math.abs(tip - tipOf(name, t)) > 38) return void hint('Podívej, kam dopadl paprsek. Přitáhni stín až k němu.', 'premysli');
      tips(null); mode = 'done'; tip = tipOf(name, t); paint(); const run = ++L.run; k++; if (st.part < 1) st.thing = Math.max(st.thing, k); if (k >= FOUR.length) passed(1); else keep(st.part ? 0 : k / FOUR.length); tally(k); doll.react(); sfx.pop();
      await say('Stín sahá tam, kam dopadl paprsek.', 'napad'); await wait(600); if (!L.alive(run)) return;
      if (k < FOUR.length) deal(); else { offer('Další část ➜'); say('Stín je vždycky na opačné straně než světlo.', 'postoj'); }
    }
    let held = null; const move = (e) => {
      const r = view.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width) * 640;
      if (mode === 'sun') { t = clamp((x - X) / 250, -1, 1); if (t < -0.6) seen.l = 1; if (t > 0.6) seen.r = 1; } else tip = clamp(x, 26, 614); paint();
    };
    view.addEventListener('pointerdown', (e) => { if (L.locked || held !== null || !/sun|place/.test(mode)) return; e.preventDefault(); held = e.pointerId; try { view.setPointerCapture(held); } catch (err) { /* už je pryč */ } move(e); });
    view.addEventListener('pointermove', (e) => { if (e.pointerId === held && !L.locked) move(e); });
    for (const q of ['pointerup', 'pointercancel']) view.addEventListener(q, (e) => {
      if (e.pointerId !== held) return; held = null; if (L.locked) return; if (mode === 'place') return void judge();
      if (mode === 'sun' && seen.l && seen.r) { mode = 'done'; L.hideNext(); say('Sluníčko jde na jednu stranu a stín na druhou.', 'napad'); offer('Zkusit stíny ➜', () => { L.run++; L.hideNext(); k = 0; deal(); }); }
    });
    for (const q of ['touchstart', 'touchmove']) view.addEventListener(q, (e) => e.preventDefault(), { passive: false });
    if (!st.part && st.thing && !again) { k = st.thing; return deal(); }
    paint(); if (L.me.seen.hatch && !again) return explore();
    const glide = (to) => async (on) => { const from = t; const t0 = performance.now(); while (on()) { const p = Math.min(1, (performance.now() - t0) / 1600); t = from + (to - from) * p * p * (3 - 2 * p); paint(); if (p === 1) return; await new Promise((ok) => requestAnimationFrame(ok)); } };
    present([() => say('Tahle houba stojí na sluníčku.', 'postoj'), () => say('Světlo svítí zleva. Stín leží vpravo.'), glide(0.8), () => say('Teď svítí zprava a stín leží vlevo.', 'napad'), () => wait(600)], () => { L.me.seen.hatch = 1; keep(0); explore(); });
  }

  // ---- 2. Od světlé po tmavou: jedna tužka, pět vrstev ----
  function tones(again) {
    const cells = [0, 1, 2, 3, 4].map((i) => box(8 + i * 128, 8, 112, 144, 14)); const frame = (list, w) => `<svg viewBox="0 0 ${w} 160" width="100%" height="100%">${list.map((d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="6"/>`).join('')}</svg>`;
    const own = () => { // pět políček pro Bibi a nad nimi vzorník
      const p = pad(640, 160, cells, frame(cells, 640), { locked: () => L.locked, onStroke: () => later(check, 1300) }); const levels = () => cells.map((_, i) => p.dark((x) => x > 14 + i * 128 && x < 114 + i * 128)); let asked = ''; let tries = 0;
      function check() {
        const d = levels(); const done = d.filter((v) => v > 0.04).length; if (!st.part || st.part < 2) keep(Math.min(0.9, done / 6)); if (done < 5) return; const steps = d.every((v, i) => !i || v > d[i - 1] + 0.01);
        if (steps) { if (asked === 'ok') return; asked = 'ok'; passed(2); offer('Další část ➜'); return void say('Z jedné tužky je pět odstínů, od světlého po tmavý.', 'napad'); }
        L.hideNext(); asked = 'more'; const full = d.findIndex((v, i) => i && v <= d[i - 1] + 0.01 && d[i - 1] > 0.38); // tmavší už to být nemůže, pomůže jen guma
        if (tries++ % 3 === 0 || full > 0) hint(full > 0 ? 'Některé políčko před koncem už je moc tmavé. Vygumuj ho a vybarvi znovu, lehčeji.' : 'Porovnej políčka se vzorníkem. Je každé o kousek tmavší než to před ním? Kde není, přidej vrstvu.', 'premysli');
      }
      room.replaceChildren(h('div.hl-sample', { 'aria-label': 'Vzorník' }, ...['#e6e3e8', '#c4bfc9', '#9d97a4', '#746d7d', '#4b4453'].map((c) => h('i', { style: `background:${c}` }))), h('div.hl-strip', p.el), p.tools, L.foot);
      say('Teď ty. Vybarvi pět políček. První lehce a každé další o kousek tmavší.', 'postoj');
      tips(['Které políčko má být nejsvětlejší?', 'První vybarvi lehce. Do každého dalšího přidej o vrstvu víc.', () => { const d = levels(); const i = d.findIndex((v, n) => v <= 0.04 || (n && v <= d[n - 1] + 0.01)); return i < 0 ? 'Porovnej políčka se vzorníkem.' : `Přidej vrstvu do ${['prvního', 'druhého', 'třetího', 'čtvrtého', 'pátého'][i]} políčka.`; }]);
    };
    if (st.tones && !again) return own();
    const d = box(8, 8, 224, 144, 14); const p = pad(240, 160, [d], frame([d], 240), { locked: () => true }); room.replaceChildren(h('div.hl-strip.one', p.el), L.foot);
    present([() => say('Tužku položím na bok a lehce vybarvím.', 'maluje'), (on) => p.auto(zigzag(4, 4, 236, 156, 9), on), () => say('Jedna vrstva je světlá.'), (on) => p.auto(zigzag(120, 4, 236, 156, 9), on), () => say('Druhá vrstva navrch a je to tmavší.', 'napad'), () => wait(700)], () => { st.tones = 1; keep(0); own(); });
  }

  // ---- 3. Z kruhu je míč ----
  function round(again) {
    let k = st.part > 2 ? 0 : st.shape; const count = h('div.wc-count'); const tally = (n) => count.replaceChildren(...ORDER.map((_, i) => h(`i${i < n ? '.on' : ''}`)));
    const outline = (q) => { const s = SHAPES[q]; return `<svg viewBox="0 0 360 320" width="100%" height="100%">${s.extra && q === 'hruska' ? s.extra : ''}<path d="${s.d}" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>${s.extra && q === 'hrnek' ? s.extra : ''}${sunMark(s.sun)}</svg>`; };
    function deal() {
      const q = ORDER[k]; const s = SHAPES[q]; const n = Math.hypot(...s.sun); const side = (x, y) => (((x - s.c[0]) * s.sun[0] + (y - s.c[1]) * s.sun[1]) / n) / s.r; let said = '';
      const p = pad(360, 320, [s.d], outline(q), { locked: () => L.locked, onStroke: () => later(check, 1100) });
      function check() {
        const shadow = p.dark((x, y) => side(x, y) < -0.3); const lit = p.dark((x, y) => side(x, y) > 0.3);
        if (shadow > 0.13 && shadow > lit + 0.06) { if (said === 'ok') return; said = 'ok'; offer(k + 1 < ORDER.length ? 'Další předmět ➜' : 'Mám hotovo', close); return void say('Teď je vidět, odkud svítí sluníčko. Můžeš ještě přidat, nebo jít dál.', 'napad'); }
        if (lit > 0.1 && lit >= shadow) { L.hideNext(); if (said !== 'side') hint('Kde je sluníčko? Tam nech papír světlý. Stín patří na druhou stranu.', 'premysli'); said = 'side'; }
      }
      function close() { clearTimeout(timer); k++; if (st.part < 3) st.shape = Math.min(ORDER.length - 1, Math.max(st.shape, k)); L.hideNext(); keep(Math.min(0.95, k / ORDER.length)); tally(k); if (k < ORDER.length) deal(); else { k = 0; L.offer('Mám hotovo'); room.querySelector('.wc-next').click(); } }
      const model = h('div.hl-model', { hidden: true, html: finishedArt(q) }); const peek = h('button.btn.hl-peek', { onclick: () => { sfx.tap(); model.hidden = !model.hidden; peek.textContent = model.hidden ? 'Ukázat hotový' : 'Schovat hotový'; } }, 'Ukázat hotový');
      room.replaceChildren(h('div.hl-round', h('div.hl-side', p.tools), h('div.hl-card', p.el), h('div.hl-side', model, peek)), count, L.foot); tally(k);
      say(k ? `Teď ${s.name}. Pozor, sluníčko svítí odjinud.` : 'Teď ty. Z kruhu udělej míč. Přidej stín na stranu, kam sluníčko nesvítí.', 'postoj'); tips(['Kde je sluníčko? A na které straně bude tma?', () => ['Prohlédni si hotový předmět a porovnej.', peek], `Vybarvi ${s.sun[0] < 0 ? 'pravou' : 'levou'} stranu. Ke kraji přidej ještě jednu vrstvu.`]);
    }
    if (st.round && !again) return deal();
    const p = pad(360, 320, [SHAPES.vejce.d], outline('vejce'), { locked: () => true }); room.replaceChildren(h('div.hl-round', h('div.hl-card', p.el)), L.foot);
    // oblouky podél kraje na odvrácené straně, od kraje ke středu; k = kam až vrstva sahá
    const arcs = (k) => { const out = []; let back = false; for (let r = 1; r > k; r -= 0.075) { const wide = 1.45 - (1 - r) * 0.75; const row = Array.from({ length: 13 }, (_, i) => { const a = 2.53 - wide + (i / 12) * 2 * wide; return [180 + Math.cos(a) * r * 88, 164 + Math.sin(a) * r * 110]; }); out.push(...(back ? row.reverse() : row)); back = !back; } return out; };
    present([() => say('Tohle vejce je zatím ploché. Sluníčko svítí zprava.', 'postoj'), () => say('Přidám stín na levou stranu.', 'maluje'), (on) => p.auto(arcs(0.12), on), () => say('Ke kraji přidám další vrstvu.'), (on) => p.auto(arcs(0.45), on), (on) => p.auto(arcs(0.72), on), () => say('A vejce je kulaté.', 'napad'), () => wait(700)], () => { st.round = 1; keep(st.shape / 3); deal(); });
  }
  return [light, tones, round];
});
