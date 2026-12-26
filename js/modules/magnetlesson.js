// Lekce Magnet: co přitáhne, jestli každý kov, a jak působí i skrz papír. Stůl s magnetem je i ve volném hraní.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx, note } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { skyPic } from '../sky-art.js';
import { lesson, trials, face, glide, percent } from '../skyschool.js';

export const METALS = Object.fromEntries([
  ['sponka', 'Sponka', skyPic('sponka'), true], ['guma', 'Guma', skyPic('guma'), false], ['hrebik', 'Hřebík', skyPic('hrebik'), true], ['tuzka', 'Tužka', skyPic('tuzka'), false], ['mince', 'Koruna', skyPic('mince'), true], ['list', 'List', '🍃', false], ['podkova', 'Podkova', skyPic('podkova'), true], ['korek', 'Korek', skyPic('korek'), false],
  ['plechovka', 'Plechovka z hliníku', skyPic('plechovka'), false], ['drat', 'Měděný drát', skyPic('drat'), false], ['prsten', 'Zlatý prsten', '💍', false], ['pila', 'Ocelová pila', '🪚', true],
].map(([id, name, pic, iron]) => [id, { id, name, pic, iron }]));

// Stůl: things = [věc, x, y] v procentech. Magnet se tahá prstem, železné věci k němu z malé dálky přiskočí a drží. touched(věc) = magnet se k ní dostal.
export function magnetTable({ touched = () => {}, allowed = () => true } = {}) {
  const mag = h('button.hv-mag', { 'aria-label': 'Magnet' }, h('img', { src: skyPic('podkovovy'), alt: '', draggable: 'false' })); const el = h('div.hv-table', mag); let list = []; let pos = [0.5, 0.2];
  const place = (q) => { q.el.style.left = percent(q.x * 100); q.el.style.top = percent(q.y * 100); };
  function move(x, y) {
    pos = [Math.min(0.95, Math.max(0.05, x)), Math.min(0.92, Math.max(0.08, y))]; mag.style.left = percent(pos[0] * 100); mag.style.top = percent(pos[1] * 100); const ar = el.clientWidth / el.clientHeight || 1.8; const tip = [pos[0], pos[1] + 0.13];
    for (const q of list) {
      if (q.held) { q.x = tip[0] + q.held[0]; q.y = tip[1] + q.held[1]; place(q); continue; } const d = Math.hypot((q.x - tip[0]) * ar, q.y - tip[1]);
      if (q.t.iron ? d < 0.3 : d < 0.17) { if (q.t.iron) { const n = list.filter((p) => p.held).length; q.held = [((n % 3) - 1) * 0.045, 0.03 + ((n / 3) | 0) * 0.05]; q.el.classList.add('stuck'); q.x = tip[0] + q.held[0]; q.y = tip[1] + q.held[1]; place(q); note(1500, 0, 0.05, 'square', 0.07); note(900, 0.03, 0.08, 'triangle', 0.14); } else if (!q.met) { q.el.classList.remove('nudge'); void q.el.offsetWidth; q.el.classList.add('nudge'); note(260, 0, 0.09, 'sine', 0.1); } if (!q.met) { q.met = 1; touched(q.t); } }
      else if (d > 0.4) q.met = q.t.iron ? q.met : 0;
    }
  }
  glide(mag, el, move, allowed); move(...pos);
  return { el, mag, move, async slide(x, y, ms = 900) { const [a, b] = pos; const t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); move(a + (x - a) * k, b + (y - b) * k); if (k === 1 || !el.isConnected) return; await wait(16); } },
    lay(things) { list.forEach((q) => q.el.remove()); list = things.map(([t, x, y]) => { const q = { t, x: x / 100, y: y / 100, el: h('div.hv-item', { 'data-id': t.id }, face(t.pic)) }; el.prepend(q.el); place(q); return q; }); }, home: () => move(0.5, 0.2) };
}

// Cesta pod papírem: beruška má na nohách železo, magnet se tahá pod stolem. Moc rychlý magnet ji ztratí.
function trail({ allowed, got, won, lost }) {
  const mag = h('button.hv-mag.under', { 'aria-label': 'Magnet pod papírem' }, h('img', { src: skyPic('podkovovy'), alt: '', draggable: 'false' })); const bug = h('div.hv-bug', h('img', { src: skyPic('brouk'), alt: 'Beruška' })); const el = h('div.hv-table.paper', mag, bug);
  let b = [0.12, 0.8]; let m = [0.12, 0.8]; let goal = []; let rocks = []; let on = 0; let far = false;
  const put = (e, [x, y]) => { e.style.left = percent(x * 100); e.style.top = percent(y * 100); };
  let then = 0; // rychlost se počítá z času, ať je beruška stejně rychlá i na pomalejším tabletu
  function tick(now) {
    const pace = Math.min(3, Math.max(0.2, (now - then) / 16.7)); then = now; if (!on || !el.isConnected) { on = 0; return; } requestAnimationFrame(tick); const ar = el.clientWidth / el.clientHeight || 1.8; const dx = (m[0] - b[0]) * ar; const dy = m[1] - b[1]; const d = Math.hypot(dx, dy);
    if (d > 0.34) { if (!far) { far = true; bug.classList.add('lonely'); lost(); } } else { if (far) { far = false; bug.classList.remove('lonely'); sfx.pop(); } if (d > 0.015) { const s = Math.min(d, 0.011 * pace, d * 0.2 * pace); b = [b[0] + ((dx / d) * s) / ar, b[1] + (dy / d) * s]; bug.style.rotate = `${(Math.atan2(dy, dx) * 180) / Math.PI + 90}deg`; } }
    for (const [x, y] of rocks) { const ex = (b[0] - x) * ar; const ey = b[1] - y; const q = Math.hypot(ex, ey) || 0.01; if (q < 0.17) b = [x + ((ex / q) * 0.17) / ar, y + (ey / q) * 0.17]; } put(bug, b);
    for (const g of goal) if (!g.done && Math.hypot((b[0] - g.x) * ar, b[1] - g.y) < 0.11) { g.done = 1; g.el.classList.add('got'); note(700 + goal.filter((q) => q.done).length * 120, 0, 0.2, 'triangle', 0.15); got?.(); if (goal.every((q) => q.done)) won(); }
  }
  const release = glide(mag, el, (x, y) => { m = [Math.min(0.96, Math.max(0.04, x)), Math.min(0.94, Math.max(0.06, y))]; put(mag, m); }, allowed);
  return { el, mag, lay({ start, flowers, stones }) { release(); b = [...start]; m = [...start]; far = false; bug.style.rotate = '0deg'; bug.classList.remove('lonely'); el.querySelectorAll('.hv-flower, .hv-rock').forEach((e) => e.remove()); rocks = stones; goal = flowers.map(([x, y]) => { const e = h('span.hv-flower.emoji', '🌼'); el.prepend(e); put(e, [x, y]); return { x, y, el: e }; }); for (const s of stones) { const e = h('div.hv-rock', h('img', { src: skyPic('kamen'), alt: '' })); el.append(e); put(e, s); } put(bug, b); put(mag, m); if (!on) { on = 1; requestAnimationFrame(tick); } },
    async slide(x, y, ms) { const [a, c] = m; const t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); m = [a + (x - a) * k, c + (y - c) * k]; put(mag, m); if (k === 1 || !el.isConnected) return; await wait(16); } }, stop: () => { on = 0; } };
}
const FIRST = ['hrebik', 'tuzka', 'mince', 'list', 'podkova']; const SECOND = ['plechovka', 'pila', 'drat', 'prsten'];
const WAYS = [{ start: [0.12, 0.8], flowers: [[0.5, 0.3], [0.86, 0.72]], stones: [] }, { start: [0.1, 0.25], flowers: [[0.36, 0.8], [0.62, 0.24], [0.9, 0.8]], stones: [[0.34, 0.42], [0.66, 0.66]] }, { start: [0.5, 0.5], flowers: [[0.1, 0.2], [0.9, 0.2], [0.9, 0.84], [0.1, 0.84]], stones: [[0.28, 0.5], [0.72, 0.5], [0.5, 0.2], [0.5, 0.84]] }];

export const magnetLesson = () => partsLesson(lesson({
  id: 'magnet', names: ['Co magnet přitáhne?', 'Je to každý kov?', 'Beruška na papíře'], state: { tried: 0, metal: 0, ways: 0 },
  learned: 'Lekce je hotová. Magnet na tebe čeká ve hvězdárně.', again: 'Magnet přitahuje železo a ocel. Hliník, měď a zlato ne.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);
  function tests(part, key, ids, demo, met, words, again) {
    let done = null; let now = null; const t = magnetTable({ allowed: () => !L.locked && !!done, touched: (x) => { if (x === now && done) { const ok = done; done = null; setTimeout(ok, 700); } } });
    const T = trials(L, { part, key, list: ids.map((id) => ({ ...METALS[id], ask: `${METALS[id].name}. ${words.ask}` })), says: ['Přitáhne', 'Nepřitáhne'], truth: (x) => x.iron, say, start: 'Teď to vyzkoušej. Přibliž magnet k věci.', right: 'Stalo se to, co jsi hádala.', wonder: words.wonder, sum: words.sum,
      stage: { ready(x) { now = METALS[x.id]; t.lay([[now, 50, 78]]); t.home(); t.mag.classList.remove('go'); }, test: () => new Promise((ok) => { done = ok; t.mag.classList.add('go'); }) } });
    room.replaceChildren(h('div.hv-two', t.el, T.book), T.ask, T.count, L.foot); if (st[met] && !again) return T.next(); T.off(); t.lay([[METALS[demo[0]], 24, 74], [METALS[demo[1]], 76, 74]].slice(0, demo[1] ? 2 : 1));
    present(words.demo(t), () => { st[met] = 1; save(); T.next(); });
  }
  const what = (again) => tests(0, 'tried', FIRST, ['sponka', 'guma'], 'met1', { ask: 'Co udělá magnet?', wonder: 'To je překvapení! Zapíšu si to do sešitu.', sum: 'Podívej se do sešitu. Co mají společné věci, které magnet přitáhl? Jsou ze železa.',
    demo: (t) => [() => L.say('Tohle je magnet. Zkusím ho přiblížit ke sponce.', 'maluje'), () => t.slide(0.28, 0.5), () => wait(700), () => L.say('Cvak! Sponka přiskočila.', 'napad'), () => t.slide(0.72, 0.56, 1100), () => wait(600), () => L.say('Guma ani nehnula. Tu magnet nepřitahuje.', 'premysli')] }, again);
  const metals = (again) => tests(1, 'metal', SECOND, ['mince'], 'met2', { ask: 'Je to kov. Co udělá magnet?', wonder: 'To je překvapení! Kov, a zachoval se jinak.', sum: 'Magnet přitahuje železo a ocel. Hliník, měď a zlato jsou také kovy, ale magnet je nechá být.',
    demo: (t) => [() => L.say('Koruna je uvnitř z oceli a ocel je hlavně železo.', 'postoj'), () => t.slide(0.3, 0.5), () => wait(500), () => L.say('Přitáhla se. Přitáhne magnet každý kov? Vyzkoušej to.', 'premysli')] }, again);

  function bug(again) {
    const r = rounds(L, 2, 'ways', WAYS.length); const p = trail({ allowed: () => !L.locked, lost: () => L.hint('Beruška magnet ztratila. Vrať se k ní a jeď pomaleji.', 'premysli'), async won() {
      L.locked = true; L.helping(null); const run = ++L.run; const more = r.won(); await say('Beruška navštívila všechny květiny.', 'napad'); await wait(500); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Hotovo ➜'); say('Magnet působí i skrz papír. Ruku pod stolem beruška vůbec nevidí.', 'postoj');
    } });
    const old = L.tidy; L.tidy = () => { old?.(); p.stop(); }; room.replaceChildren(h('div.hv-solo', p.el), r.count, L.foot);
    const deal = () => { p.lay(WAYS[r.k]); say(r.k ? 'Teď jsou v cestě kameny. Objeď je.' : 'Teď ty. Doveď berušku ke všem květinám.', 'postoj'); L.tips(['Táhni magnet pomalu, ať ho beruška stačí sledovat.', 'Když beruška zůstane stát, vrať magnet zpátky k ní.']); };
    if (st.met3 && !again) return deal(); p.lay({ start: [0.2, 0.5], flowers: [[0.72, 0.4]], stones: [] });
    present([() => L.say('Beruška má na bříšku kousek železa. Magnet schovám pod papír.', 'maluje'), () => p.slide(0.45, 0.62, 1800), () => L.say('Vidíš? Jde za magnetem, i když je mezi nimi papír.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [what, metals, bug];
});
