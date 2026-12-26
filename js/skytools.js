// Pomůcky hvězdárny na volné hraní: devět přihrádek ve skříňce a dalekohled. Plochy jsou tytéž jako v lekcích, jen bez úkolů. Každá pomůcka vrací [název, uvítání, plocha, ovládání].
import { h } from './ui.js';
import { sfx } from './speech.js';
import { skyPic, moonPic, starPath, PLANETS, SEASONS } from './sky-art.js';
import { face, sky } from './skyschool.js';
import { THINGS, tank } from './modules/floatlesson.js';
import { METALS, magnetTable } from './modules/magnetlesson.js';
import { theatre, garden } from './modules/shadowlesson.js';
import { glass } from './modules/waterstatelesson.js';
import { globe } from './modules/skydaylesson.js';
import { orbit, phaseOf, moonToday } from './modules/moonlesson.js';
import { solar } from './modules/planetlesson.js';
import { CON, NAMES, starfield, ownSky, keepOwn, nameRow } from './modules/starlesson.js';
import { seasonPane } from './modules/seasonlesson.js';

const btn = (text, tap) => h('button.btn', { onclick: () => { sfx.tap(); tap(); } }, text);
const pick = (name, pic, tap) => h('button.hv-pick', { 'aria-label': name, onclick: tap }, face(pic));
const row = (...kids) => h('div.hv-row.hv-picks', ...kids);
const TODAY = { nov: 'Dnes je nov, Měsíc na obloze neuvidíš.', dorůstá: 'Dnes Měsíc dorůstá. Má bříško vpravo jako písmeno D.', 'první čtvrt': 'Dnes je první čtvrt. Svítí pravá půlka Měsíce.', úplněk: 'Dnes je úplněk. Měsíc svítí celý.', couvá: 'Dnes Měsíc couvá. Bříško má vlevo jako písmeno C.', 'poslední čtvrt': 'Dnes je poslední čtvrt. Svítí levá půlka Měsíce.' };
export const todayText = () => TODAY[phaseOf(moonToday())];
const SHADOWS = ['img/veci/kytara.webp', 'img/veci/vlacek.webp', 'img/veci/stromecek.webp', 'img/zviratka/jenik.webp', 'img/zviratka/kuba.webp', 'img/veci/medvidek.webp', 'img/veci/lodka.webp'];

export const TOOLS = {
  nadrz() {
    const t = tank(); let nth = 0; const drop = async (x) => { sfx.pop(); const all = t.el.querySelectorAll('.hv-in'); if (all.length > 5) all[0].remove(); await t.put(h('div.hv-pure', face(x.pic)), x.floats, { x: 18 + ((nth++ * 29) % 66), w: x.w }); };
    return ['Nádrž na pokusy', 'Ťukni na věc a pusť ji do vody. Zkus nejdřív hádat.', t.el, row(...Object.values(THINGS).map((x) => pick(x.name, x.pic, () => drop(x)))), btn('Vyndat všechno', t.clear)];
  },
  magnet() {
    const t = magnetTable(); const all = Object.values(METALS); let from = 0; const AT = [[12, 78], [30, 60], [50, 80], [70, 60], [88, 78], [90, 30]]; const lay = () => { t.home(); t.lay(AT.map(([x, y], i) => [all[(from + i) % all.length], x, y])); }; lay();
    return ['Magnet', 'Táhni magnetem po stole. Co všechno sebereš?', t.el, btn('Jiné věci', () => { from += 6; lay(); })];
  },
  divadlo() {
    const t = theatre(); const g = garden(); t.set(SHADOWS[0]); g.pet(null); g.set(50); const box = h('div.hv-swap', t.el); const things = row(...SHADOWS.map((s) => pick('Vyměnit věc', s, () => { sfx.pop(); t.set(s); })));
    const other = btn('☀️ Ven na zahradu', () => { const out = box.firstChild === t.el; box.replaceChildren(out ? g.el : t.el); things.hidden = out; other.replaceChildren(out ? 'Zpátky k lampě' : 'Ven na zahradu'); }); return ['Stínové divadlo', 'Posouvej lampu a hraj si se stínem.', box, things, other];
  },
  sklenice() { const g = glass(); g.set(2); return ['Sklenice s vodou', 'Kam sklenici postavíš? V mrazáku a na vařiči se voda změní.', g.el]; },
  globus: () => ['Glóbus s lampou', 'Otáčej Zemí a sleduj, kdy je u domečku den a kdy noc.', globe().el],
  kalendar() { const o = orbit(); o.set(moonToday()); return ['Měsíční kalendář', todayText(), o.el, btn('🌙 Jak je dnes', () => o.slide(moonToday(), 900))]; },
  planety: (say) => ['Model planet', 'Ťukni na planetu a představí se ti.', solar({ tapped: (p) => { sfx.pop(); say(`Já jsem ${p.name}. ${p.line}`); } })],
  souhvezdi(say) {
    const undo = btn('↩️ Zpět', () => o.back()); const wipe = btn('🧽 Smazat', () => o.wipe()); const keep = btn('Pojmenovat ➜', () => { tools.hidden = true; names.hidden = false; say('Co v tom vidíš? Vyber mu jméno.'); }); const tools = h('div.hv-row', undo, wipe, keep);
    const o = ownSky({ allowed: () => !tools.hidden, ready(p) { undo.disabled = wipe.disabled = !p.length; keep.disabled = p.length < 4; } }); const names = nameRow((k) => { sfx.ok(); keepOwn(o.get(), k); o.wipe(); names.hidden = true; tools.hidden = false; say(`${NAMES[k][1]} už svítí na obloze. Najdeš ho dalekohledem.`); }); names.hidden = true; undo.disabled = wipe.disabled = keep.disabled = true;
    return ['Moje souhvězdí', 'Ťukáním rozsviť aspoň čtyři hvězdy a pojmenuj je.', o.el, tools, names];
  },
  okno() {
    const box = h('div.hv-swap.sq'); const keys = SEASONS.map(([k, t]) => { const b = h('button.btn', { onclick: () => { sfx.pop(); set(k); } }, t); b.dataset.k = k; return b; }); const set = (k) => { box.replaceChildren(seasonPane(k)); keys.forEach((b) => b.classList.toggle('green', b.dataset.k === k)); }; const m = new Date().getMonth(); set(SEASONS[m < 2 || m === 11 ? 3 : m < 5 ? 0 : m < 8 ? 1 : 2][0]);
    return ['Okno do zahrady', 'Za oknem je pořád stejný strom. Změň mu roční období.', box, h('div.hv-row', ...keys)];
  },
};

// Dalekohled: široká obloha 4300 × 1000, posouvá se prstem. Souhvězdí se po ťuknutí spojí, když už je Bibi zná z lekce.
const WIDE = 4300; const PLACES = { vuz: [700, 480], labut: [1250, 60], kasiopeja: [2050, 80], lev: [2250, 520] }; const K = 0.8; const LIGHTS = [['venuse', 250, 720, 130], ['mars', 1560, 640, 110], ['jupiter', 1960, 680, 220], ['saturn', 2990, 260, 230]]; const OWN = [[3180, 80], [3730, 80], [3180, 540], [3730, 540]];
export function telescope(say) {
  const knows = !!sky().done.souhvezdi; const at = (x, y, w, hh) => `left:${(x / WIDE) * 100}%;top:${y / 10}%;width:${(w / WIDE) * 100}%;height:${hh / 10}%`;
  const stars = (pts, [ox, oy], k) => pts.map(([x, y]) => `<path d="${starPath(ox + x * k, oy + y * k, 20)}" fill="#ffe9a0"/>`).join(''); const lines = (pts, way, [ox, oy], k) => `<path d="M${way.map((i) => `${ox + pts[i][0] * k} ${oy + pts[i][1] * k}`).join('L')}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"/>`;
  const field = Array.from({ length: 12 }, (_, i) => `<g transform="translate(${(i >> 1) * 720} ${(i % 2) * 500}) scale(.9 1.06)">${starfield(i + 20, 26)}</g>`).join(''); const own = sky().own.slice(-OWN.length);
  const pan = h('div.hv-pan', { html: `<svg viewBox="0 0 ${WIDE} 1000" preserveAspectRatio="none">${field}${Object.entries(PLACES).map(([id, p]) => `<g data-con="${id}"><g class="hv-lines">${lines(CON[id].pts, CON[id].way, p, K)}${CON[id].more ? lines(CON[id].pts, CON[id].more, p, K) : ''}</g>${stars(CON[id].pts, p, K)}</g>`).join('')}${own.map(({ pts }, i) => `<g>${lines(pts, pts.map((_, n) => n), OWN[i], 0.6)}${stars(pts, OWN[i], 0.6)}</g>`).join('')}</svg>` });
  const spot = (name, style, tap, ...kids) => pan.append(h('button.hv-spot', { 'aria-label': name, style, onclick: (e) => { if (!moved) { sfx.pop(); tap(e.currentTarget); } } }, ...kids)); let moved = false;
  spot('Měsíc', at(400, 170, 260, 260), () => say(`Tohle je Měsíc. ${todayText()}`), h('img', { src: moonPic(moonToday()), alt: '', draggable: 'false' }));
  for (const [id, x, y, w] of LIGHTS) { const p = PLANETS.find((q) => q.id === id); spot(p.name, at(x - w / 2, y - w / 2, w, w), () => say(`Já jsem ${p.name}. ${p.line}`), h('img', { src: skyPic(id), alt: '', draggable: 'false' })); }
  for (const [id, [x, y]] of Object.entries(PLACES)) { const c = CON[id]; const xs = c.pts.map((p) => p[0] * K + x); const ys = c.pts.map((p) => p[1] * K + y); const [l, t] = [Math.min(...xs) - 30, Math.min(...ys) - 30]; spot('Souhvězdí', `${at(l, t, Math.max(...xs) + 30 - l, Math.max(...ys) + 30 - t)};z-index:0`, () => { if (!knows) return void say('Tyhle hvězdy patří k sobě. Co z nich je, zjistíš v lekci Souhvězdí.'); pan.querySelector(`[data-con="${id}"]`).classList.add('on'); say(`Tohle souhvězdí je ${c.name}.`); }); }
  own.forEach(({ k }, i) => spot(NAMES[k][1], at(OWN[i][0], OWN[i][1], 480, 282), () => say(`${NAMES[k][1]}. Tohle souhvězdí jsi vymyslela ty.`)));
  const el = h('div.hv-scope', pan); let x = 0; let hold = null; const set = (v) => { const min = Math.min(0, el.clientWidth - pan.offsetWidth); x = Math.max(min, Math.min(0, v)); pan.style.transform = `translateX(${x}px)`; };
  el.addEventListener('pointerdown', (e) => { if (hold) return; hold = { id: e.pointerId, from: e.clientX, x }; moved = false; });
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== hold?.id) return; const d = e.clientX - hold.from; if (!moved && Math.abs(d) > 9) { moved = true; try { el.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } } if (moved) set(hold.x + d); });
  for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, (e) => { if (e.pointerId === hold?.id) hold = null; });
  return ['Dalekohled', 'Posouvej oblohu prstem a ťukej na to, co tě zajímá.', el];
}
