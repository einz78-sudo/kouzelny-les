// Lekce Měsíc: proč se mění jeho tvar, D dorůstá a C couvá, celý měsíc za sebou. Měsíční dráha (orbit) je i ve volném hraní.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, slots, carrier } from '../musickit.js';
import { draw, vol, line, el as oval, at } from '../art.js';
import { moonArt, moonPic, planetArt } from '../sky-art.js';
import { sunArt } from './skydaylesson.js';
import { lesson, glide, percent } from '../skyschool.js';

const CX = 470; const CY = 235; const R = 168; const norm = (a) => ((a % 360) + 360) % 360;
export const PHASES = [[8, 'nov'], [82, 'dorůstá'], [98, 'první čtvrt'], [172, 'dorůstá'], [188, 'úplněk'], [262, 'couvá'], [278, 'poslední čtvrt'], [352, 'couvá'], [361, 'nov']];
export const phaseOf = (e) => PHASES.find(([to]) => norm(e) < to)[1];
// Kde je Měsíc doopravdy dnes: počítá se od známého novu 6. ledna 2000, přesnost asi na půl dne
export const moonToday = (d = new Date()) => norm(((d.getTime() - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588) * 360);

// Pohled shora: vlevo Slunce, uprostřed Země, Měsíc obíhá proti směru hodinových ručiček. Vpravo nahoře je vidět, jak vypadá ze Země.
export function orbit({ moved = () => {}, allowed = () => true } = {}) {
  const base = draw('0 0 800 470', () => at(96, CY, 1, sunArt()) + line([-120, -60, 0, 60, 120].map((y) => `M206 ${CY + y}H262`).join(''), '#f2b53a', 6, 0.8) + `<circle cx="${CX}" cy="${CY}" r="${R}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round" opacity=".75"/>` + at(CX, CY, 1, planetArt('zeme', 52)));
  const moon = h('button.hv-moon', { 'aria-label': 'Měsíc', html: draw('-40 -40 80 80', () => vol(oval(0, 0, 30), '#f6e8b4', { w: 5, sw: 4, ink: '#1d2350', tex: '<circle cx="-10" cy="-8" r="6" fill="#d3c394"/><circle cx="-14" cy="10" r="4" fill="#d3c394"/>' }) + '<path d="M0-30A30 30 0 0 1 0 30Z" fill="#1d2350" opacity=".8"/>') });
  const view = h('div'); const tag = h('b'); const el = h('div.hv-stage.globe.space', h('div.hv-layer', { html: base }), moon, h('div.hv-moonview', view, tag)); let e = 30;
  function lay(end) { const q = (e * Math.PI) / 180; moon.style.left = percent((CX - Math.cos(q) * R) / 8); moon.style.top = percent((CY + Math.sin(q) * R) / 4.7); view.innerHTML = draw('-108 -108 216 216', () => moonArt(e)); tag.textContent = phaseOf(e); moved(norm(e), end); }
  glide(moon, el, (x, y, end) => { e = norm((Math.atan2(y * 470 - CY, CX - x * 800) * 180) / Math.PI); lay(end); }, allowed); lay();
  return { el, moon, set(v) { e = v; lay(); }, get: () => norm(e), async slide(to, ms = 2200) { const f = e; const t0 = performance.now(); for (;;) { const q = Math.min(1, (performance.now() - t0) / ms); e = f + (to - f) * q; lay(); if (q === 1 || !el.isConnected) return; await wait(16); } } };
}
const WANT = [[180, 'Úplněk'], [90, 'Půlka vpravo'], [300, 'Srpek vlevo'], [0, 'Nov']]; const SIDES = [130, 270, 40, 232, 320, 90]; const ROWS = [[60, 90, 135, 180], [180, 225, 270, 315], [0, 50, 90, 180, 270, 315]];
const near = (a, b) => { const d = Math.abs(norm(a) - norm(b)); return Math.min(d, 360 - d); };

export const moonLesson = () => partsLesson(lesson({
  id: 'mesic', names: ['Proč se Měsíc mění', 'Dorůstá, nebo couvá?', 'Měsíc za měsíc'], state: { want: 0, sides: 0, rows: 0 },
  learned: 'Lekce je hotová. Ve hvězdárně teď najdeš měsíční kalendář a uvidíš, jak Měsíc vypadá dnes.', again: 'Měsíc jako písmeno D dorůstá, jako písmeno C couvá.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L); const pic = (e) => h('img', { src: moonPic(e), alt: '', draggable: 'false' });

  // ---- 1. Obíhat Zemi, dokud Měsíc nevypadá jako na obrázku ----
  function around(again) {
    const r = rounds(L, 0, 'want', WANT.length); let want = null; const goal = h('div.hv-want', h('b', 'Najdi')); const o = orbit({ allowed: () => !L.locked, moved(e, end) { if (!end || want === null || L.locked) return; if (near(e, want) < 13) return void hit(); say('Porovnej oba obrázky. Která strana Měsíce má svítit?', 'premysli'); } });
    o.el.append(goal); room.replaceChildren(h('div.hv-solo', o.el), r.count, L.foot);
    async function hit() { L.locked = true; L.helping(null); o.set(want); sfx.ok(); const w = want; want = null; const run = ++L.run; const more = r.won(); await say({ 180: 'Úplněk! Vidíme celou osvětlenou stranu.', 90: 'Tomuhle se říká první čtvrt. Vidíme půlku.', 300: 'Zbyl jen tenký srpek.', 0: 'Nov. Svítí strana, kterou nevidíme, a Měsíc jako by zmizel.' }[w], 'napad'); await wait(600); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Slunce svítí pořád na půlku Měsíce. My jen pokaždé vidíme jiný kousek.', 'postoj'); }
    const deal = () => { [want] = WANT[r.k]; goal.replaceChildren(h('b', 'Najdi'), pic(want)); goal.hidden = false; say(r.k ? 'Teď najdi tenhle tvar.' : 'Posouvej Měsíc kolem Země, dokud nebude vypadat jako na obrázku.', 'postoj'); L.tips(['Posouvej Měsíc pomalu a dívej se na obrázek vpravo nahoře.', { 180: 'Úplněk je, když je Země mezi Sluncem a Měsícem.', 90: 'Zkus Měsíc dát pod Zemi.', 300: 'Zkus Měsíc dát nahoru a kousek ke Slunci.', 0: 'Nov je, když je Měsíc mezi Zemí a Sluncem.' }[want]]); };
    if (st.met1 && !again) return deal(); goal.hidden = true; o.set(205);
    present([() => L.say('Měsíc obíhá kolem Země. Sám nesvítí, svítí na něj Slunce.', 'maluje'), () => o.slide(245, 2600), () => L.say('Vpravo nahoře vidíš, jak vypadá od nás ze Země. Jeho tvar se mění.', 'premysli')], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. D dorůstá, C couvá ----
  function sides(again) {
    const r = rounds(L, 1, 'sides', 1); const bank = h('div.mu-one', { 'data-spot': 'bank' }); let queue = []; const basket = (k, t, l) => h('div.mu-basket.mn-fam.hv-night', { 'data-spot': k }, h('b', h('span.hv-letter', l), t), h('div.mu-in')); const D = basket('d', 'dorůstá', 'D'); const C = basket('c', 'couvá', 'C'); room.replaceChildren(h('div.mu-baskets', D, C), bank, r.count, L.foot);
    const item = (e) => h('button.mn-item.hv-mooncard', { 'data-k': e < 180 ? 'd' : 'c', 'aria-label': 'Měsíc' }, pic(e)); const carry = carrier(L, { tap: () => sfx.pop(), drop(el, s) { if (s === bank || el.closest('[data-spot]') === s) return; s.querySelector('.mu-in').append(el); el.classList.remove('off'); sfx.pop(); if (!bank.children.length) { if (queue.length) hand(); else check(); } } }); const hand = () => bank.append(carry.add(item(queue.shift())));
    async function check() { const run = ++L.run; const off = [...room.querySelectorAll('.mn-item')].filter((e) => e.dataset.k !== e.closest('[data-spot]').dataset.spot); off.forEach((e) => e.classList.add('off')); if (off.length) return void say('Jeden Měsíc je jinde, než patří. Kde má bříško, vpravo jako D, nebo vlevo jako C?', 'premysli'); L.locked = true; L.helping(null); sfx.ok(); r.won(); await say('Výborně roztříděno. Večer to můžeš poznat i z okna.', 'napad'); if (L.alive(run)) offer('Další část ➜'); }
    const deal = () => { queue = [...SIDES]; for (const b of [D, C]) b.querySelector('.mu-in').replaceChildren(); bank.replaceChildren(); hand(); say('Kam patří tenhle Měsíc? Přetáhni ho k písmenu.', 'postoj'); L.tips(['Na které straně má Měsíc svítící bříško?', 'Písmeno D má bříško vpravo, písmeno C vlevo.']); };
    if (st.met2 && !again) return deal(); const [a, b] = [item(120), item(245)]; bank.replaceChildren(a, b);
    present([() => L.say('Podle tvaru poznáš, jestli Měsíc roste. Tenhle má bříško vpravo jako písmeno D. Dorůstá.', 'maluje'), () => { D.querySelector('.mu-in').append(a); sfx.pop(); return wait(600); }, () => L.say('A tenhle vypadá skoro jako C. Couvá, bude ho ubývat.', 'maluje'), () => { C.querySelector('.mu-in').append(b); sfx.pop(); return wait(700); }], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Jak šly tvary za sebou ----
  function month(again) {
    const r = rounds(L, 2, 'rows', ROWS.length); const row = h('div.hv-line.moons'); const bank = h('div.mu-bank.hv-tray', { 'data-spot': 'bank' }); room.replaceChildren(row, bank, r.count, L.foot);
    const card = (e) => h('button.hv-pict.dark', { 'data-e': e, 'aria-label': 'Měsíc' }, pic(e)); const lay = (list, mix) => { const spots = list.map((_, i) => h('div.hv-slot', { 'data-spot': i }, h('i', i + 1))); row.replaceChildren(...spots); const own = mix.map(card); bank.replaceChildren(...own); return { spots, own }; };
    function deal() {
      const list = ROWS[r.k]; let mix = shuffle(list); if (mix.join() === list.join()) mix = mix.reverse(); const { spots, own } = lay(list, mix);
      const s = slots(L, { spots, bank, tap: () => sfx.pop(), async settled(on) {
        sfx.pop(); if (!s.full()) return; const run = ++L.run; const off = list.map((e, i) => +on[i].dataset.e !== e); spots.forEach((q, i) => q.classList.toggle('off', off[i])); if (off.some(Boolean)) { say('Měsíc se mění po troškách. Kde je v řadě příliš velký skok?', 'premysli'); await wait(1600); spots.forEach((q) => q.classList.remove('off')); return; }
        L.locked = true; L.helping(null); sfx.ok(); const more = r.won(); await say(['Měsíc dorostl až do úplňku.', 'Po úplňku Měsíce ubývá.', 'To je celý měsíc! Odtud má jméno i měsíc v kalendáři.'][r.k - 1], 'napad'); await wait(700); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Hotovo ➜');
      } }); own.forEach(s.add); say(['Měsíc dorůstá. Seřaď ho od nejtenčího po úplněk.', 'Teď couvá. Začni úplňkem.', 'A teď celý měsíc. Začni novem, to Měsíc není vidět.'][r.k], 'postoj'); L.tips(['Který Měsíc je na začátku?', 'Dorůstající Měsíc má bříško vpravo, couvající vlevo.', () => ['Na začátek patří tenhle.', own.find((c) => +c.dataset.e === list[0])]]);
    }
    if (st.met3 && !again) return deal(); const { spots, own } = lay([20, 110], [110, 20]);
    present([() => L.say('Od jednoho úplňku ke druhému uplyne asi třicet dní.', 'postoj'), () => { spots[0].append(own[1]); sfx.pop(); return wait(600); }, () => { spots[1].append(own[0]); sfx.pop(); return wait(500); }, () => L.say('Nejdřív je tenký srpek, za pár dní je Měsíce víc.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [around, sides, month];
});
