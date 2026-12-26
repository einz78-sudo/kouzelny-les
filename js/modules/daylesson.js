// Lekce Den a noc: Země se otáčí před Sluncem. Pohled shora na severní pól, domeček na okraji ukazuje, kde Bibi bydlí. Glóbus (globe) je i ve volném hraní.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, slots } from '../musickit.js';
import { draw, vol, line, el as oval, box, glow, at } from '../art.js';
import { starPath } from '../sky-art.js';
import { lesson, percent } from '../skyschool.js';

const INK = '#5b3a52'; const o = (w, sw = 5) => ({ w, sw, ink: INK });
export const sunArt = () => glow(0, 0, 110) + line(Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `M${(Math.cos(a) * 66).toFixed(1)} ${(Math.sin(a) * 66).toFixed(1)}L${(Math.cos(a) * 86).toFixed(1)} ${(Math.sin(a) * 86).toFixed(1)}`; }).join(''), '#f2b53a', 9) + vol(oval(0, 0, 52), '#ffd23e', o(9));
// Část dne podle toho, kde domeček stojí: 0 = přímo u Slunce (poledne), dál proti směru hodinových ručiček večer, půlnoc, ráno
const PART = [[25, 'Poledne'], [65, 'Odpoledne'], [115, 'Večer'], [245, 'Noc'], [295, 'Ráno'], [335, 'Dopoledne'], [361, 'Poledne']]; const partOf = (a) => PART.find(([to]) => a < to)[1]; const norm = (a) => ((a % 360) + 360) % 360;
const R = 150; const CX = 470; const CY = 235;
// Domeček míří od středu ven. Úhel a se počítá od Slunce (vlevo) proti směru hodin: bod = střed + R(-cos a, sin a)
const spot = (a, r = R) => { const q = (a * Math.PI) / 180; return [CX - Math.cos(q) * r, CY + Math.sin(q) * r]; };

export function globe({ turned = () => {}, allowed = () => true, house = true, window: pane = true } = {}) {
  const base = draw('0 0 800 470', () => at(96, CY, 1, sunArt()) + line([-90, -45, 0, 45, 90].map((y) => `M210 ${CY + y}H${300 + Math.abs(y) * 0.1}`).join(''), '#f2b53a', 6, 0.8) + vol(oval(CX, CY, R), '#5aa6e4', o(12, 6)));
  const spin = draw('0 0 800 470', () => at(CX, CY, 1, `<clipPath id="hvzem"><circle r="146"/></clipPath><g clip-path="url(#hvzem)"><path d="M-120-50Q-90-110-30-116Q10-96-20-64Q-60-60-66-26Q-100-10-120-50ZM30-126Q100-110 124-50Q110-20 72-34Q40-60 30-126ZM70 20Q130 20 122 66Q90 122 44 118Q30 70 70 20ZM-110 40Q-70 30-54 66Q-60 110-90 96Q-118 70-110 40Z" fill="#6cb565" stroke="#4d8f4c" stroke-width="4"/></g>` + vol(oval(0, 0, 30), '#fbfdff', o(5, 4)) + line('M-10 0H10M0-10V10', '#a9b9d6', 4) + (house ? at(-R + 6, 0, 1, `<g transform="rotate(-90)">${vol(box(-21, -34, 42, 36, 4), '#fff3da', o(5, 4))}${vol('M-29-32L0-62L29-32Z', '#e8584a', o(5, 4))}${vol(box(-7, -18, 14, 20, 3), '#c98f62', o(2, 3))}</g>`) : '')));
  const night = `<svg viewBox="0 0 800 470"><path d="M${CX} ${CY - R - 3}A${R + 3} ${R + 3} 0 0 1 ${CX} ${CY + R + 3}Z" fill="#1d2350" opacity=".6"/><path d="M${CX} ${CY - R - 24}V${CY + R + 24}" stroke="#1d2350" stroke-width="3" stroke-dasharray="8 9" opacity=".5"/>${[[680, 80, 9], [740, 170, 7], [690, 300, 8], [752, 390, 10], [640, 420, 6], [650, 40, 6]].map(([x, y, r]) => `<path d="${starPath(x, y, r)}" fill="#ffe07a" stroke="${INK}" stroke-width="2"/>`).join('')}</svg>`;
  const disc = h('div.hv-layer.spin', { html: spin }); const over = h('div.hv-layer', { html: night }); const extra = h('div.hv-layer'); const view = h('div.hv-pane', h('i.sun'), h('i.stars'), h('i.hills'), h('b')); const el = h('div.hv-stage.globe', h('div.hv-layer', { html: base }), disc, over, extra, pane ? view : null); let a = 0;
  function lay(end) {
    disc.style.transform = `rotate(${-a}deg)`; const n = norm(a); const day = Math.cos((n * Math.PI) / 180); const mix = Math.max(0, Math.min(1, (day + 0.25) / 0.5)); view.style.setProperty('--day', mix); view.style.setProperty('--dusk', Math.max(0, 1 - Math.abs(day) * 3)); view.style.setProperty('--x', percent(n > 180 ? ((n - 270) / 180) * 100 + 8 : 50 + (n / 90) * 42)); view.style.setProperty('--y', percent(82 - Math.max(-0.5, day) * 62)); view.lastChild.textContent = partOf(n); turned(n, partOf(n), end);
  }
  let hold = null; el.addEventListener('pointerdown', (e) => { if (!allowed() || hold || e.target.closest('button')) return; hold = { id: e.pointerId, last: ang(e) }; try { el.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } });
  function ang(e) { const b = el.getBoundingClientRect(); return (Math.atan2(e.clientY - b.top - (CY / 470) * b.height, e.clientX - b.left - (CX / 800) * b.width) * 180) / Math.PI; }
  el.addEventListener('pointermove', (e) => { if (e.pointerId !== hold?.id) return; const q = ang(e); let d = q - hold.last; if (d > 180) d -= 360; if (d < -180) d += 360; hold.last = q; a -= d; lay(false); }); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, (e) => { if (e.pointerId === hold?.id) { hold = null; lay(true); } });
  lay(); return { el, extra, angle: () => norm(a), set(v) { a = v; lay(); }, async slide(to, ms = 2200) { const f = a; const t0 = performance.now(); for (;;) { const q = Math.min(1, (performance.now() - t0) / ms); a = f + (to - f) * q; lay(); if (q === 1 || !el.isConnected) return; await wait(16); } } };
}
const Z = (id, spi) => `img/zviratka/${id}${spi ? '-spi' : ''}.webp`;
const TIMES = [['Noc', 'Zastav Zemi tak, aby u domečku byla noc.'], ['Ráno', 'A teď ráno, když se u domečku teprve rozednívá.'], ['Večer', 'A teď večer, když se u domečku stmívá.']];
const NAPS = [[['leo', 20], ['fanynka', 150], ['kuba', 205], ['zuzka', 318]], [['tonda', 60], ['gabinka', 125], ['misa', 235], ['verka', 340]], [['paja', 112], ['olinka', 180], ['pepik', 250], ['jenik', 0], ['cipik', 295]]];
const DAY = [{ who: 'Bibi', items: [['🥣', 'snídaně'], ['🍲', 'oběd'], ['📖', 'pohádka před spaním'], ['🛏️', 'spánek']], ask: 'Co dělá Bibi ráno, v poledne, večer a v noci? Dej obrázky kolem Země.' }, { who: 'sova', items: [['img/zviratka/sofie.webp', 'sova letí domů'], ['img/zviratka/sofie-spi.webp', 'sova spí'], ['👀', 'sova se probouzí'], ['img/veci/dalekohled.webp', 'sova pozoruje hvězdy']], ask: 'A co já, sova? Já mám všechno naopak. Poslouchej: ve dne spím.' }];
const PLACE = [[270, 'ráno'], [0, 'poledne'], [90, 'večer'], [180, 'noc']];

export const dayLesson = () => partsLesson(lesson({
  id: 'den', names: ['Otáčej Zemí', 'Kdo teď spí?', 'Celý den'], state: { times: 0, naps: 0, day: 0 },
  learned: 'Lekce je hotová. Ve hvězdárně teď máš glóbus s lampou.', again: 'Slunce nikam nechodí. To Země se otáčí a my s ní.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Najít noc, ráno a večer ----
  function turn(again) {
    const r = rounds(L, 0, 'times', TIMES.length); let want = null; const g = globe({ allowed: () => !L.locked, turned(a, part, end) { if (!end || !want || L.locked) return; if (part === want) return void hit(); say('Podívej se do okna. Je u domečku světlo, nebo tma?', 'premysli'); } });
    room.replaceChildren(h('div.hv-solo', g.el), r.count, L.foot);
    async function hit() { L.locked = true; L.helping(null); sfx.ok(); const run = ++L.run; const w = want; want = null; const more = r.won(); await say({ Noc: 'U domečku je noc. Slunce svítí na druhou stranu Země.', Ráno: 'Ráno! Domeček se právě vynořil ze tmy.', Večer: 'Večer. Domeček odjíždí do tmy.' }[w], 'napad'); await wait(600); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Slunce nezapadá. To se jen Země i s domečkem otočila.', 'postoj'); }
    const deal = () => { [want] = TIMES[r.k]; say(TIMES[r.k][1], 'postoj'); L.tips(['Otáčej Zemí prstem a sleduj okno.', { Noc: 'Kam na Zemi Slunce nesvítí?', Ráno: 'Ráno je na hranici tmy a světla, když domeček jede ze tmy ke Slunci.', Večer: 'Večer je na hranici světla a tmy, když domeček jede od Slunce do tmy.' }[want]]); };
    if (st.met1 && !again) return deal(); g.set(-34);
    present([() => L.say('Díváme se na Zemi shora. Tady vlevo svítí Slunce a na okraji stojí domeček.', 'maluje'), () => g.slide(0, 1500), () => L.say('Domeček je přímo u Slunce, je poledne. V okně vidíš, jak to vypadá z domečku.', 'napad'), () => g.slide(48, 1800), () => L.say('Země se pomalu točí, pořád stejným směrem.', 'premysli')], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Kdo je na straně, kde je noc? ----
  function naps(again) {
    const r = rounds(L, 1, 'naps', NAPS.length); const g = globe({ allowed: () => false, house: false, window: false }); room.replaceChildren(h('div.hv-solo', g.el), r.count, L.foot);
    const pet = ([id, a], tap) => { const [x, y] = spot(a, R + 32); return h('button.hv-napper', { 'data-id': id, 'data-a': a, 'aria-label': 'Zvířátko', style: `left:${percent(x / 8)};top:${percent(y / 4.7)}`, onclick: (e) => tap(id, a, e.currentTarget) }, h('img', { src: Z(id), alt: '', draggable: 'false' })); }; const dark = (a) => a > 90 && a < 270;
    function deal() {
      const list = NAPS[r.k]; g.set(r.k * 70); const left = new Set(list.filter(([, a]) => dark(a)).map(([id]) => id));
      g.extra.replaceChildren(...list.map((p) => pet(p, async (id, a, b) => {
        if (L.locked || b.classList.contains('nap')) return; sfx.pop(); if (!dark(a)) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); return void say('Sem svítí Slunce, tady je den.', 'premysli'); }
        b.classList.add('nap'); b.firstChild.src = Z(id, true); left.delete(id); if (left.size) return; L.locked = true; L.helping(null); const run = ++L.run; sfx.ok(); const more = r.won(); await say('Všichni na tmavé straně spí a na světlé si hrají.', 'napad'); await wait(700); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Když je u nás den, jinde na Zemi děti zrovna spí.', 'postoj');
      }))); say(r.k ? 'A kdo spí teď?' : 'Ťukni na všechna zvířátka, u kterých je noc.', 'postoj'); L.tips(['Odkud svítí Slunce?', 'Noc je na té straně, která je od Slunce odvrácená.']);
    }
    if (st.met2 && !again) return deal(); g.set(20); const one = pet(['dobik', 190], () => {}); g.extra.replaceChildren(one, pet(['aja', 350], () => {}));
    present([() => L.say('Ježek je na tmavé straně. Slunce na něj nesvítí.', 'maluje'), () => { one.classList.add('nap'); one.firstChild.src = Z('dobik', true); return wait(700); }, () => L.say('Má noc, a tak spí. Kachna má den.', 'napad')], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Celý den kolem Země ----
  function day(again) {
    const r = rounds(L, 2, 'day', DAY.length); const g = globe({ allowed: () => false, house: false, window: false }); const bank = h('div.mu-bank.hv-tray', { 'data-spot': 'bank' }); room.replaceChildren(h('div.hv-solo.low', g.el), bank, r.count, L.foot);
    const card = ([p, name], i) => h('button.hv-pict', { 'data-i': i, 'aria-label': name }, p.startsWith('img/') ? h('img', { src: p, alt: '', draggable: 'false' }) : h('span.emoji', p));
    const ring = () => PLACE.map(([a, t], i) => { const [x, y] = spot(a, R + (a % 180 ? 26 : 34)); return h('div.hv-slot.round', { 'data-spot': i, style: `left:${percent(x / 8)};top:${percent(y / 4.7)}` }, h('i', t)); });
    function deal() {
      const d = DAY[r.k]; const spots = ring(); g.extra.replaceChildren(...spots); const own = d.items.map(card); let mix = shuffle(own); if (mix.every((c, i) => +c.dataset.i === i)) mix = mix.reverse(); bank.replaceChildren(...mix);
      const s = slots(L, { spots, bank, tap: () => sfx.pop(), async settled(on) {
        sfx.pop(); if (!s.full()) return; const run = ++L.run; const off = spots.map((_, i) => +on[i].dataset.i !== i); spots.forEach((q, i) => q.classList.toggle('off', off[i])); if (off.some(Boolean)) { say('Něco nesedí. Podívej se, kde je světlo a kde tma.', 'premysli'); await wait(1600); spots.forEach((q) => q.classList.remove('off')); return; }
        L.locked = true; L.helping(null); sfx.ok(); const more = r.won(); await say(r.k === 1 ? 'Tak vypadá jedno celé otočení Země. Jeden den a jedna noc.' : 'Ano! V noci pozoruju hvězdy a ve dne spím.', 'napad'); await wait(700); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); offer('Hotovo ➜');
      } }); own.forEach(s.add); say(d.ask, 'postoj'); L.tips(r.k ? ['Ve dne sova spí a večer se budí.', 'Hvězdy jsou vidět v noci, tedy na tmavé straně.', () => ['Tenhle obrázek patří k poledni.', own[1]]] : ['Co se dělá, když je největší tma?', 'Ráno je nahoře, večer dole.', () => ['Tenhle obrázek patří k ránu.', own[0]]]);
    }
    if (st.met3 && !again) return deal(); g.extra.replaceChildren(...ring()); g.set(0);
    present([() => L.say('Země se za jeden den a jednu noc otočí právě jednou.', 'maluje'), () => g.slide(360, 3600), () => L.say('Ráno, poledne, večer, noc. A pak zase ráno.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [turn, naps, day];
});
