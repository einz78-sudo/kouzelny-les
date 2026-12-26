// Lekce Souhvězdí: spojit hvězdy podle čísel, najít Velký vůz na obloze a vymyslet vlastní souhvězdí. Kreslení (ownSky) je i ve volném hraní.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx, note } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { rng } from '../art.js';
import { skyPic, starPath } from '../sky-art.js';
import { lesson, sky, face, percent } from '../skyschool.js';

// Hvězdy na ploše 800 × 470, way = pořadí spojování (smí se vracet), pic = obrázek, který v nich lidé viděli: [zdroj, x, y, šířka]
export const CON = {
  kasiopeja: { name: 'Kasiopeja', pts: [[180, 170], [290, 300], [410, 200], [520, 320], [640, 180]], way: [0, 1, 2, 3, 4], pic: ['👑', 410, 240, 330] },
  labut: { name: 'Labuť', pts: [[650, 130], [520, 190], [400, 245], [210, 335], [470, 70], [580, 330]], way: [0, 1, 2, 3], more: [4, 1, 5], pic: [skyPic('labut'), 440, 225, 380] },
  vuz: { name: 'Velký vůz', pts: [[110, 130], [230, 122], [325, 172], [425, 215], [455, 335], [625, 325], [640, 195]], way: [0, 1, 2, 3, 4, 5, 6, 3], pic: [skyPic('vuz'), 420, 240, 420] },
  lev: { name: 'Lev', pts: [[600, 110], [545, 80], [500, 130], [520, 190], [560, 250], [240, 270], [130, 330], [235, 180]], way: [0, 1, 2, 3, 4, 5, 6, 7, 3], pic: ['🦁', 380, 210, 330] },
};
const svg = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); return e; };
export function starfield(seed = 5, n = 60) { const r = rng(seed * 991 + 7); return Array.from({ length: n }, () => { const q = 1 + r() * 2.4; return `<circle cx="${(r() * 800).toFixed(0)}" cy="${(r() * 470).toFixed(0)}" r="${q.toFixed(1)}" fill="#fff" opacity="${(0.35 + r() * 0.5).toFixed(2)}"/>`; }).join(''); }
// Noční obloha: hvězdy jako tlačítka, čáry se kreslí mezi nimi
export function skyBoard(seed) {
  const back = h('div.hv-layer', { html: `<svg viewBox="0 0 800 470">${starfield(seed)}</svg>` }); const lines = svg('svg', { viewBox: '0 0 800 470' }); const el = h('div.hv-stage.space.nightsky', back, h('div.hv-layer', lines)); let dots = [];
  return { el, lines, star([x, y], label, tap, big = 1) { const b = h('button.hv-star', { 'aria-label': 'Hvězda', style: `left:${percent(x / 8)};top:${percent(y / 4.7)};--b:${big}`, html: `<svg viewBox="-50 -50 100 100"><path d="${starPath(0, 0, 30)}" fill="#ffe07a" stroke="#fff6d0" stroke-width="4" stroke-linejoin="round"/></svg>` }); if (label) b.append(h('i', label)); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); tap?.(b); }); b.addEventListener('click', (e) => { if (e.detail === 0) tap?.(b); }); el.append(b); dots.push(b); return b; },
    join([a, b], [c, d]) { const l = svg('path', { d: `M${a} ${b}L${c} ${d}`, class: 'hv-join' }); lines.append(l); return l; }, clear() { dots.forEach((d) => d.remove()); dots = []; lines.replaceChildren(); el.querySelectorAll('.hv-ghost').forEach((g) => g.remove()); }, ghost([src, x, y, w]) { el.append(h('div.hv-ghost', { style: `left:${percent(x / 8)};top:${percent(y / 4.7)};width:${percent(w / 8)}` }, face(src))); } };
}
const turnPts = (pts, deg, k, [cx, cy]) => { const [mx, my] = [380, 230]; const q = (deg * Math.PI) / 180; return pts.map(([x, y]) => [cx + ((x - mx) * Math.cos(q) - (y - my) * Math.sin(q)) * k, cy + ((x - mx) * Math.sin(q) + (y - my) * Math.cos(q)) * k]); };
const JOIN = ['labut', 'lev', 'vuz']; const FIND = [[-12, 0.8, [390, 235], 3], [95, 0.66, [300, 235], 8], [190, 0.62, [470, 250], 12]]; // [otočení, zvětšení, střed, kolik cizích hvězd]
export const NAMES = [['🦋', 'Motýl'], ['🐱', 'Kotě'], ['🐟', 'Ryba'], ['🌷', 'Tulipán'], ['⛵', 'Loď'], ['🐲', 'Drak'], ['🔑', 'Klíč'], ['❤️', 'Srdce']];

// Vlastní souhvězdí: ťukáním vznikají hvězdy a spojují se čárou. done(hvězdy) po uložení
export function ownSky({ allowed = () => true, ready = () => {} } = {}) {
  const b = skyBoard(3); let pts = []; const redraw = () => { b.clear(); pts.forEach((p, i) => { b.star(p, '', null, 0.85); if (i) b.join(pts[i - 1], p); }); ready(pts); };
  b.el.addEventListener('pointerdown', (e) => { if (!allowed() || pts.length >= 12) return; const r = b.el.getBoundingClientRect(); pts.push([Math.round(((e.clientX - r.left) / r.width) * 800), Math.round(((e.clientY - r.top) / r.height) * 470)]); note(500 + pts.length * 70, 0, 0.22, 'triangle', 0.13); redraw(); });
  return { ...b, back() { pts.pop(); redraw(); }, wipe() { pts = []; redraw(); }, load(l) { pts = l.map((p) => [...p]); redraw(); }, get: () => pts };
}
export const keepOwn = (pts, k) => { const me = sky(); me.own.push({ pts, k }); if (me.own.length > 12) me.own.shift(); save(); };
export const nameRow = (tap) => h('div.hv-names', ...NAMES.map(([e, t], k) => h('button.hv-name', { 'aria-label': t, onclick: () => tap(k) }, face(e), h('b', t))));

export const starLesson = () => partsLesson(lesson({
  id: 'souhvezdi', names: ['Spoj hvězdy', 'Najdi Velký vůz', 'Moje souhvězdí'], state: { joined: 0, found: 0, made: 0 },
  learned: 'Lekce je hotová. Tvoje souhvězdí teď svítí na obloze ve hvězdárně.', again: 'Velký vůz má sedm hvězd: čtyři jsou kola a tři oj.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Spojit hvězdy podle čísel, pak se ukáže, co v nich lidé viděli ----
  function join(again) {
    const r = rounds(L, 0, 'joined', JOIN.length); const b = skyBoard(2); const title = h('div.hv-riddle.small'); room.replaceChildren(h('div.hv-solo', b.el), title, r.count, L.foot);
    function lay(id, tap) { const c = CON[id]; b.clear(); title.textContent = ' '; const order = [...c.way, ...(c.more || [])]; const nums = {}; let n = 0; for (const p of order) if (!(p in nums)) nums[p] = ++n; return c.pts.map((p, i) => b.star(p, nums[i], () => tap(i))); }
    async function finale(id) { const c = CON[id]; b.ghost(c.pic); title.textContent = c.name; await wait(700); }
    function deal() {
      const id = JOIN[r.k]; const c = CON[id]; const steps = c.way; let at = 0; const next = () => steps[at];
      const dots = lay(id, async (i) => {
        if (L.locked) return; if (i !== next()) { if (i !== steps[at - 1]) { dots[i].classList.remove('nudge'); void dots[i].offsetWidth; dots[i].classList.add('nudge'); } return; } dots[i].classList.add('lit'); note(420 + at * 60, 0, 0.25, 'triangle', 0.15); if (at) b.join(c.pts[steps[at - 1]], c.pts[i]); at++;
        if (at < steps.length) return; L.locked = true; L.helping(null); const run = ++L.run; if (c.more) for (let k = 0; k < c.more.length; k++) { dots[c.more[k]].classList.add('lit'); if (k) b.join(c.pts[c.more[k - 1]], c.pts[c.more[k]]); await wait(300); }
        await finale(id); if (!L.alive(run)) return; const more = r.won(); await say({ labut: 'Tohle je Labuť. Letí s roztaženými křídly.', lev: 'Tohle je Lev. Má velkou hlavu s hřívou.', vuz: 'Tohle je Velký vůz. Vidíš kola a oj?' }[id], 'napad'); await wait(1100); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Lidé si odedávna v hvězdách představovali obrázky. Doopravdy tam čáry nejsou.', 'postoj');
      }); say(r.k ? 'Spoj další hvězdy. Co z nich bude?' : 'Ťukej na hvězdy podle čísel od jedničky.', 'postoj'); L.tips(['Které číslo je teď na řadě?', () => [at > 0 && next() === c.way[3] && at === steps.length - 1 ? 'Nakonec se vrať k hvězdě, která obrázek uzavře.' : 'Teď je na řadě tahle hvězda.', dots[next()]]]);
    }
    if (st.met1 && !again) return deal(); const dots = lay('kasiopeja', () => {}); const c = CON.kasiopeja;
    present([() => L.say('Tyhle hvězdy spojím podle čísel. Jedna, dvě, tři, čtyři, pět.', 'maluje'), async (on) => { for (const [k, i] of c.way.entries()) { if (!on()) return; dots[i].classList.add('lit'); note(420 + k * 60, 0, 0.25, 'triangle', 0.15); if (k) b.join(c.pts[c.way[k - 1]], c.pts[i]); await wait(420); } }, () => finale('kasiopeja'), () => L.say('Je to královna Kasiopeja a její koruna.', 'napad')], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Velký vůz mezi ostatními hvězdami ----
  function find(again) {
    const r = rounds(L, 1, 'found', FIND.length); const b = skyBoard(6); const model = h('div.hv-model', h('b', 'Velký vůz'), h('div', { html: `<svg viewBox="70 80 620 300"><path d="M${CON.vuz.way.map((i) => CON.vuz.pts[i].join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="9" opacity=".8"/>${CON.vuz.pts.map(([x, y]) => `<path d="${starPath(x, y, 27)}" fill="#ffe07a"/>`).join('')}</svg>` })); b.el.append(model); room.replaceChildren(h('div.hv-solo', b.el), r.count, L.foot);
    const others = (own, n, seed) => { const q = rng(seed * 77 + 3); const out = []; for (let t = 0; out.length < n && t < 900; t++) { const p = [50 + q() * 700, 40 + q() * 390]; if ([...own, ...out].every(([x, y]) => Math.hypot(x - p[0], y - p[1]) > 74) && !(p[0] > 560 && p[1] < 170)) out.push(p); } return out; };
    function deal() {
      const [deg, k, mid, n] = FIND[r.k]; b.clear(); const own = turnPts(CON.vuz.pts, deg, k, mid); const lit = new Set(); const dots = [];
      others(own, n, r.k + 2).forEach((p) => b.star(p, '', (e) => { if (L.locked) return; sfx.pop(); e.classList.remove('nudge'); void e.offsetWidth; e.classList.add('nudge'); say('Tahle hvězda k Velkému vozu nepatří. Porovnej ji s obrázkem.', 'premysli'); }));
      own.forEach((p, i) => { dots[i] = b.star(p, '', async () => {
        if (L.locked || lit.has(i)) return; lit.add(i); dots[i].classList.add('lit'); note(420 + lit.size * 60, 0, 0.25, 'triangle', 0.15); if (lit.size < 7) return; L.locked = true; L.helping(null); const run = ++L.run; CON.vuz.way.forEach((q, j) => { if (j) b.join(own[CON.vuz.way[j - 1]], own[q]); }); await wait(600); if (!L.alive(run)) return; const more = r.won(); await say(['Našla jsi všech sedm hvězd.', 'Velký vůz se přes noc otáčí a tady stojí na oji.', 'Tentokrát byl vzhůru nohama, a přece jsi ho poznala.'][r.k - 1], 'napad'); await wait(800); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜');
      }); }); say(r.k ? 'Velký vůz se otočil. Najdeš ho znovu?' : 'Na obloze je Velký vůz schovaný mezi ostatními hvězdami. Ťukni na jeho sedm hvězd.', 'postoj'); L.tips(['Podívej se na malý obrázek. Čtyři hvězdy tvoří vůz a tři oj.', () => ['Začni touhle hvězdou.', dots[[0, 1, 2, 3, 4, 5, 6].find((i) => !lit.has(i))]]]);
    }
    if (st.met2 && !again) return deal(); model.classList.add('big');
    present([() => L.say('Velký vůz už znáš. Tři hvězdy jsou oj a čtyři vůz.', 'maluje'), () => L.say('Na opravdové obloze čísla ani čáry nejsou. A občas je Velký vůz i otočený.', 'premysli')], () => { model.classList.remove('big'); st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Vlastní souhvězdí, správně je cokoli ----
  function mine() {
    const r = rounds(L, 2, 'made', 1); const o = ownSky({ allowed: () => !L.locked, ready(p) { undo.disabled = wipe.disabled = !p.length; go.hidden = p.length < 4; } }); const undo = h('button.btn', { onclick: () => { sfx.tap(); o.back(); } }, '↩️ Zpět'); const wipe = h('button.btn', { onclick: () => { sfx.tap(); o.wipe(); } }, '🧽 Smazat');
    const go = h('button.btn.green', { onclick: () => { sfx.tap(); L.locked = true; tools.replaceWith(names); say('Co v tom vidíš ty? Vyber mu jméno.', 'premysli'); } }, 'Pojmenovat ➜'); const tools = h('div.hv-row', undo, wipe, go); undo.disabled = wipe.disabled = true; go.hidden = true;
    const names = nameRow(async (k) => { const run = ++L.run; sfx.ok(); keepOwn(o.get(), k); o.ghost([NAMES[k][0], 400, 235, 260]); names.replaceWith(h('div.hv-riddle.small', `Souhvězdí ${NAMES[k][1]}`)); r.won(); await say('Tohle souhvězdí je jen tvoje. Uložila jsem ho na oblohu.', 'napad'); if (L.alive(run)) offer('Hotovo ➜'); });
    room.replaceChildren(h('div.hv-solo', o.el), tools, r.count, L.foot); say('Teď si vymysli vlastní souhvězdí. Ťukni na oblohu a rozsviť hvězdu, další se s ní spojí.', 'postoj'); L.tips(['Rozsviť aspoň čtyři hvězdy. Obrázek může být, jaký chceš.']);
  }
  return [join, find, mine];
});
