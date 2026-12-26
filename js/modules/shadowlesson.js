// Lekce Světlo a stín: čí je to stín, jak roste a kam na zahradě padá. Stínové divadlo (theatre) je i ve volném hraní.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { draw, vol, line, el as oval, box, glow, tree, at as put } from '../art.js';
import { lesson, glide, percent } from '../skyschool.js';

const V = (id) => `img/veci/${id}.webp`; const Z = (id) => `img/zviratka/${id}.webp`; const INK = '#5b3a52';
const FLOOR = 0.86; const OBJ = 0.45; const WALL = 0.8; const TALL = 0.2; const LAMP = [0.05, 0.345]; // v podílech plochy
export const grow = (x) => (WALL - x) / (OBJ - x); // kolikrát je stín větší než věc, když lampa stojí na x
const lampFor = (k) => (k * OBJ - WALL) / (k - 1);

// Pohled z boku: vlevo lampa na kolejničce, uprostřed věc, vpravo zeď se stínem. moved(zvětšení, konec) hlásí posun lampy.
export function theatre({ moved = () => {}, allowed = () => true } = {}) {
  const lamp = h('button.hv-lamp', { 'aria-label': 'Lampa', html: draw('0 0 120 150', () => glow(74, 44, 46) + vol('M54 140V62H66V140Z', '#c98f62', { w: 4, ink: INK }) + vol(box(26, 132, 68, 14, 6), '#b57d52', { w: 4, ink: INK }) + vol('M30 20H78L96 66H22Z', '#f2c84e', { w: 8, ink: INK })) });
  const img = h('img', { alt: '', draggable: 'false' }); const obj = h('div.hv-obj', img); const dark = h('img.hv-shade', { alt: '', draggable: 'false' }); const goal = h('i.hv-goal', { hidden: true }); const rays = h('div.hv-rays'); const el = h('div.hv-stage', h('i.hv-wall'), h('i.hv-rail'), rays, goal, dark, obj, lamp); let x = 0.2; let who = '';
  function lay(end) {
    const k = grow(x); lamp.style.left = percent(x * 100); dark.style.height = percent(TALL * k * 100); const top = FLOOR - TALL * k;
    rays.innerHTML = `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${x * 100} ${FLOOR * 100 - 1}L${WALL * 100} ${top * 100}V${FLOOR * 100}Z" fill="#ffe48a" opacity=".42"/><path d="M${x * 100} ${FLOOR * 100 - 1}L${WALL * 100} ${top * 100}" stroke="#f2b53a" stroke-width="3" stroke-dasharray="9 8" vector-effect="non-scaling-stroke"/></svg>`; moved(k, end);
  }
  const move = (v, end) => { x = Math.min(LAMP[1], Math.max(LAMP[0], v)); lay(end); }; glide(lamp, el, (v, _, end) => move(v, end), allowed);
  return { el, lamp, move, x: () => x, set(src, hide = false) { who = src; img.src = src; dark.src = src; obj.classList.toggle('secret', hide); lay(); }, reveal: () => obj.classList.remove('secret'), target(k) { goal.hidden = !k; if (k) goal.style.height = percent(TALL * k * 100); }, who: () => who,
    async slide(to, ms = 1300) { const a = x; const t0 = performance.now(); for (;;) { const q = Math.min(1, (performance.now() - t0) / ms); move(a + (to - a) * q); if (q === 1 || !el.isConnected) return; await wait(16); } } };
}

// Zahrada: slunce jede po obloze, strom stojí a stín padá vždycky na druhou stranu. settled(délka stínu se stranou) po puštění.
const GX = 400; const GY = 372; const TH = 185;
export function garden({ settled = () => {}, allowed = () => true } = {}) {
  const sun = h('button.hv-sun', { 'aria-label': 'Slunce', html: draw('0 0 120 120', () => glow(60, 60, 60) + vol(oval(60, 60, 30), '#ffd23e', { w: 6, ink: INK })) }); const pic = h('div.hv-gpic'); const pet = h('img.hv-pet', { alt: '', draggable: 'false' }); const el = h('div.hv-stage.garden', pic, pet, sun); let a = 60; // úhel slunce nad obzorem zleva 0 až 180
  const len = () => Math.max(-330, Math.min(330, TH / Math.tan((Math.max(8, Math.min(172, a)) * Math.PI) / 180)));
  const scene = draw('0 0 800 450', () => `<path d="M0 340Q200 318 400 336T800 330V450H0Z" fill="#a9d88a"/><path d="M0 398Q260 376 520 400T800 392V450H0Z" fill="#8cc870"/>`); const wood = draw('0 0 800 450', () => put(GX, GY, 0.92, tree('#5fae5a', 3)));
  function lay(end) {
    const R = 330; const r = (a * Math.PI) / 180; const X = GX - Math.cos(r) * R; const Y = 360 - Math.sin(r) * 300; sun.style.left = percent(X / 8); sun.style.top = percent(Y / 4.5); const L = len(); const w = 20; const low = Math.min(a, 180 - a); el.style.setProperty('--sky', low < 26 ? '#ffd9b0' : '#bfe6fb');
    pic.innerHTML = `${scene}<svg viewBox="0 0 800 450" class="over"><g fill="#1f3a2a" opacity=".38"><path d="M${GX - 12} ${GY}L${GX + L * 0.6} ${GY + 12}L${GX + L * 0.6 + 14} ${GY + 20}L${GX + 14} ${GY + 6}Z"/><ellipse cx="${GX + L * 0.74}" cy="${GY + 14}" rx="${Math.max(62, Math.abs(L) * 0.36)}" ry="${w}"/></g></svg>${wood}`; if (end) settled(L);
  }
  const move = (x, y, end) => { const dx = GX - x * 800; const dy = Math.max(1, 360 - y * 450); a = Math.max(12, Math.min(168, (Math.atan2(dy / 300, dx / 330) * 180) / Math.PI)); lay(end); }; glide(sun, el, move, allowed);
  const covers = (x) => { const L = len(); const c = GX + L * 0.74; return Math.abs(x - c) < Math.max(62, Math.abs(L) * 0.36) - 14; };
  return { el, sun, covers, len, angle: () => a, set(v) { a = v; lay(); }, pet(src, x) { pet.hidden = !src; if (src) { pet.src = src; pet.style.left = percent(x / 8); } }, async slide(to, ms = 1500) { const f = a; const t0 = performance.now(); for (;;) { const q = Math.min(1, (performance.now() - t0) / ms); a = f + (to - f) * q; lay(); if (q === 1 || !el.isConnected) return; await wait(16); } } };
}
const WHOSE = [[V('kytara'), V('stromecek'), V('dort')], [V('zidlicka'), V('kreslo'), V('stojan')], [Z('kuba'), Z('jenik'), Z('fanynka')], [V('svicka'), V('lucerna'), V('lampicka')]]; // první je správně
const SIZES = [[V('vlacek'), 3.3], [V('kocicka'), 1.95], [V('kvetinac'), 2.6], [V('lodka'), 3.9]];
const PETS = [['pepik', 590, 150], ['olinka', 205, 30], ['misa', 660, 140]]; // [zvířátko, kde sedí, kde začíná slunce]

export const shadowLesson = () => partsLesson(lesson({
  id: 'stin', names: ['Čí je to stín?', 'Velký a malý stín', 'Stín na zahradě'], state: { whose: 0, sizes: 0, yard: 0 },
  learned: 'Lekce je hotová. Ve hvězdárně máš teď vlastní stínové divadlo.', again: 'Čím blíž je věc k lampě, tím má větší stín.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Poznat věc podle stínu ----
  function whose(again) {
    const r = rounds(L, 0, 'whose', WHOSE.length); const t = theatre({ allowed: () => false }); const bank = h('div.mu-cards'); room.replaceChildren(h('div.hv-solo', t.el), bank, r.count, L.foot); t.move(0.24); t.lamp.classList.add('still');
    const card = (src, tap) => h('button.mu-card.hv-card', { 'data-src': src, 'aria-label': 'Kdo má takový stín?', onclick: (e) => tap(src, e.currentTarget) }, h('img', { src, alt: '', draggable: 'false' }));
    function deal() {
      const [right, ...rest] = WHOSE[r.k]; t.set(right, true); bank.replaceChildren(...shuffle([right, ...rest]).map((s) => card(s, async (src, c) => {
        if (L.locked) return; const run = ++L.run; sfx.pop(); if (src !== right) { c.classList.add('dim'); return void say('Porovnej okraje. Stín má stejný tvar jako věc, jen je celý tmavý.', 'premysli'); }
        L.locked = true; L.helping(null); c.classList.add('on'); t.reveal(); sfx.ok(); const more = r.won(); await say('Našla jsi ji. Stín má úplně stejný tvar.', 'napad'); await wait(700); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Stín vznikne tam, kam se světlo přes věc nedostane.', 'postoj');
      }))); say(r.k ? 'A čí je tenhle stín?' : 'Na zdi je stín. Která věc se schovala před lampou?', 'premysli'); L.tips(['Všímej si, co ze stínu vyčnívá.', 'Obkresli stín prstem ve vzduchu a pak zkus totéž u obrázků.', () => ['Je to tahle věc.', [...bank.children].find((c) => c.dataset.src === right)]]);
    }
    if (st.met1 && !again) return deal(); t.set(V('medvidek'), true); bank.replaceChildren(...[V('medvidek'), V('klavir')].map((s) => card(s, () => {})));
    present([() => L.say('Lampa svítí a na zdi je tmavý stín. Vidím dvě kulatá ouška.', 'premysli'), () => { bank.firstChild.classList.add('on'); return wait(500); }, () => { t.reveal(); return L.say('Je to medvídek! Světlo skrz něj neprojde, a tak za ním zůstane tma.', 'napad'); }], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Posunout lampu tak, aby stín přesně vyplnil čárkovaný obrys ----
  function sizes(again) {
    const r = rounds(L, 1, 'sizes', SIZES.length); let want = 0; let first = true;
    const t = theatre({ allowed: () => !L.locked, moved(k, end) { if (!end || !want || L.locked) return; const off = k / want; if (Math.abs(off - 1) < 0.075) return void hit(); say(off > 1 ? 'Stín je větší než obrys. Kam posuneš lampu?' : 'Stín je menší než obrys. Kam posuneš lampu?', 'premysli'); } });
    room.replaceChildren(h('div.hv-solo', t.el), r.count, L.foot);
    async function hit() { L.locked = true; L.helping(null); t.move(lampFor(want)); sfx.ok(); const run = ++L.run; const more = r.won(); await say('Přesně! Stín vyplnil celý obrys.', 'napad'); await wait(600); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Čím blíž je lampa, tím je stín větší. Čím dál je lampa, tím je menší.', 'postoj'); }
    const deal = () => { const [src, k] = SIZES[r.k]; want = 0; t.set(src); t.move(k > 2.8 ? 0.08 : 0.32); t.target(k); want = k; say(first ? 'Teď ty. Posouvej lampu, dokud stín nebude stejně vysoký jako čárkovaný obrys.' : 'Zkus trefit další obrys.', 'postoj'); first = false; L.tips(['Zkus lampu posunout na obě strany a dívej se na zeď.', 'Blíž k věci stín roste, dál od věci se zmenšuje.']); };
    if (st.met2 && !again) return deal(); t.set(V('sova')); t.move(0.2);
    present([() => L.say('Podívej, co udělá stín, když pohnu lampou.', 'maluje'), () => t.slide(0.33, 1800), () => wait(500), () => t.slide(0.07, 1800), () => L.say('Stín se mění, a plyšová sova přitom stojí pořád na místě.', 'premysli')], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Slunce na zahradě: udělat zvířátku stín, nakonec najít nejkratší stín ----
  function yard(again) {
    const n = PETS.length + 1; const r = rounds(L, 2, 'yard', n); let target = null;
    const g = garden({ allowed: () => !L.locked, settled(len) {
      if (target === null || L.locked) return; if (target === 'noon') { if (Math.abs(len) < 22) return void hit('Teď je slunce nejvýš a stín nejkratší. Je poledne.'); return void say(len > 0 ? 'Stín je ještě dlouhý vpravo. Zkus slunce výš.' : 'Stín je ještě dlouhý vlevo. Zkus slunce výš.', 'premysli'); }
      if (g.covers(target)) return void hit('Zvířátko už je ve stínu a je mu dobře.'); say((len > 0) === (target > GX) ? 'Správná strana. Teď ještě délka stínu: slunce níž, stín delší.' : 'Stín padá na opačnou stranu, než je slunce.', 'premysli');
    } });
    room.replaceChildren(h('div.hv-solo', g.el), r.count, L.foot);
    async function hit(t) { L.locked = true; L.helping(null); sfx.ok(); const run = ++L.run; const more = r.won(); await say(t, 'napad'); await wait(700); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Hotovo ➜'); }
    const deal = () => {
      if (r.k === PETS.length) { target = 'noon'; g.pet(null); g.set(35); say('A teď bez zvířátka. Kde musí být slunce, aby byl stín stromu co nejkratší?', 'premysli'); L.tips(['Zkus slunce posunout výš a níž a sleduj délku stínu.', 'Nejkratší stín je, když je slunce nejvýš.']); return; }
      const [id, x, from] = PETS[r.k]; target = x; g.pet(Z(id), x); g.set(from); say(r.k ? 'I tohle zvířátko chce do stínu.' : 'Zvířátku je horko. Posuň slunce tak, aby na něj padl stín stromu.', 'postoj'); L.tips(['Na kterou stranu od slunce padá stín?', 'Slunce musí být na druhé straně stromu než zvířátko.', 'Čím níž je slunce, tím je stín delší.']);
    };
    if (st.met3 && !again) return deal(); g.pet(null); g.set(40);
    present([() => L.say('Venku svítí místo lampy slunce. Ráno je nízko.', 'maluje'), () => g.slide(66, 1500), () => L.say('Jak stoupá, stín stromu se zkracuje.', 'premysli')], () => { st.met3 = 1; save(); deal(); });
  }
  return [whose, sizes, yard];
});
