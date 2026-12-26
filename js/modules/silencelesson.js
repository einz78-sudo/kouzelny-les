// Lekce Ticho a zvuky: kdo se ozval v tichu, krabičky potichu a nahlas, dlouhé a krátké tóny na trubku.
// Podle Montessori: Bibi si každý zvuk může kdykoli znovu poslechnout a chybu pozná sama (kartička zní jinak, vlnky nesedí, stužky jsou různě dlouhé).
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { clip, preload, quietClip, shake, horn } from '../tones.js';
import { musicPic, loudness } from '../music-art.js';
import { fresh, moreSounds, moreBoxes, moreHolds } from '../music-tasks.js';
import { lesson, sparing, pic, tally, carrier, quiet } from '../musickit.js';

// ---- 1. část: kočku předvede Hraník, proto se mezi úlohami neozve ----
const NAME = { kocka: 'Kočka', sova: 'Sova', vcela: 'Včela', hodiny: 'Hodiny', kapky: 'Kapky', zvonek: 'Zvonek', dvere: 'Klepání na dveře', zaba: 'Žába', vitr: 'Vítr' };
const EMOJI = { kocka: '🐱', sova: '🦉', vcela: '🐝', kapky: '💧', dvere: '🚪', zaba: '🐸', vitr: '🍃' };
const HEAR1 = [[['sova'], ['vcela', 'zvonek']], [['hodiny'], ['zaba', 'vitr']], [['zvonek', 'kapky'], ['sova', 'dvere']], [['zaba', 'vcela'], ['hodiny', 'kapky']], [['vitr', 'dvere', 'sova'], ['zvonek', 'vcela']]]; // [co se ozve, co na kartičkách přebývá]
// ---- 2. část: v každé krabičce je něco jiného [co, nahlas?]; Hraník předvede písek, ten pak Bibi netřídí ----
const BOXES1 = [['kostky', 0], ['mince', 1], ['voda', 0], ['tamburina', 1], ['knofliky', 1], ['retizek', 0]]; const LIDS = ['#f29bb8', '#9cc7ee', '#9fd3a0', '#f7d27a', '#c3a8ea', '#f2b186'];
// ---- 3. část: délky tónů v sekundách ----
const HOLD1 = [[2], [0.35], [0.35, 1.7], [1.7, 0.35, 0.35], [0.35, 0.35, 1.7, 0.35]]; const long = (s) => s > 0.8;

export const silenceLesson = () => partsLesson(lesson({
  id: 'ticho', names: ['Kdo se ozval?', 'Potichu a nahlas', 'Dlouze a krátce'], state: { heard: 0, blown: 0 },
  learned: 'Lekce je hotová. V altánu teď najdeš triangl. Poslechni si, jak dlouho zní!', again: 'Kdo umí být potichu, ten toho nejvíc uslyší.',
}), (L) => {
  const { st, room, keep, present, offer, passed } = L; const done = (n) => st.part > n; const say = sparing(L); preload();
  const face = (k) => (EMOJI[k] ? h('span.emoji', EMOJI[k]) : pic(musicPic(k)));
  const card = (k) => h('button.mu-card', { 'aria-label': NAME[k], 'data-k': k }, face(k));
  const alone = async (k, run) => { const d = await clip(k); await wait(d * 1000 + 250); return L.alive(run); };

  // ---- 1. Kdo se ozval? ----
  function who(again) {
    const HEAR = fresh(L, 0, HEAR1, moreSounds); let k = done(0) ? 0 : st.heard; const count = tally(HEAR.length); const bank = h('div.mu-cards'); const ear = h('button.mu-ear', { 'aria-label': 'Poslechnout znovu', onclick: () => { if (!L.locked) ask(true); } }, pic(musicPic('ticho')));
    let picked = new Set(); count.set(k); room.replaceChildren(ear, h('button.btn.mu-more', { onclick: () => { if (!L.locked) { sfx.tap(); ask(true); } } }, '👂 Ještě jednou'), bank, count, L.foot);
    async function ask(more) {
      const run = ++L.run; L.locked = true; room.classList.add('hush'); picked = new Set(); bank.querySelectorAll('.on').forEach((c) => c.classList.remove('on'));
      if (more) { L.write('Poslouchej.', 'premysli'); } else { if (!await say(k ? 'Zavři oči a poslouchej.' : 'Teď ty. Zavři oči a poslouchej, kdo se ozve.', 'premysli') || !L.alive(run)) return; }
      await quiet(1600); if (!L.alive(run)) return; ear.classList.add('on'); for (const s of HEAR[k][0]) if (!await alone(s, run)) return; ear.classList.remove('on');
      room.classList.remove('hush'); L.locked = false; const n = HEAR[k][0].length; say(n > 1 ? ['Ozvaly se', n === 2 ? 'dva zvuky.' : 'tři zvuky.', 'Najdi je na kartičkách. Každá ti zahraje, jak zní.'] : 'Kdo to byl? Ťukni na kartičku, zahraje ti, jak zní.', 'postoj');
    }
    function deal() {
      bank.replaceChildren(...shuffle(HEAR[k].flat()).map((s) => { const c = card(s); c.onclick = () => { if (!L.locked) choose(c, s); }; return c; })); ask();
    }
    async function choose(c, s) {
      const run = ++L.run; const on = !picked.has(s); on ? picked.add(s) : picked.delete(s); c.classList.toggle('on', on); if (!on) return sfx.tap();
      if (!await alone(s, run)) return;
      const want = HEAR[k][0]; if (picked.size < want.length) return; if (want.every((w) => picked.has(w))) return right(run);
      if (picked.size >= want.length) { say(want.length > 1 ? 'Některá kartička zní jinak. Poslechni si zvuky ještě jednou.' : 'Zní to stejně? Poslechni si zvuk ještě jednou a porovnej.', 'premysli'); bank.querySelectorAll('.on').forEach((q) => q.classList.remove('on')); picked = new Set(); }
    }
    async function right(run) {
      L.locked = true; bank.querySelectorAll('.mu-card').forEach((c) => c.classList.toggle('dim', !c.classList.contains('on'))); if (k + 1 > st.heard && !done(0)) st.heard = k + 1; count.set(k + 1); if (k + 1 < HEAR.length) keep(done(0) ? 0 : (k + 1) / HEAR.length); else passed(1);
      await say(HEAR[k][0].length > 1 ? 'Ano, všechny jsi poznala.' : 'Ano, to je ono.', 'napad'); await wait(300); if (!L.alive(run)) return;
      if (++k < HEAR.length) { L.locked = false; return deal(); } offer('Další část ➜'); say('Zvuky jsou pořád kolem nás. Slyšíš je, když jsi potichu.', 'postoj');
    }
    if (st.met1 && !again) return deal();
    const demo = card('kocka'); bank.replaceChildren(card('zaba'), demo); const run = () => L.run;
    present([() => L.say('Hudba začíná tichem. Teprve v tichu uslyšíš všechny zvuky.', 'postoj'), () => { L.write('Teď je chvíli ticho.', 'premysli'); return quiet(2200); }, () => { ear.classList.add('on'); return alone('kocka', run()); }, () => { ear.classList.remove('on'); return L.say('To byla kočka.', 'napad'); }, () => { demo.classList.add('on'); return wait(900); }], () => { st.met1 = 1; ear.classList.remove('on'); save(); deal(); });
  }

  // ---- 2. Krabičky potichu a nahlas: vždycky jen jedna v ruce, v košících leží na porovnání písek od Hraníka ----
  function boxes(again) {
    const BOXES = fresh(L, 1, BOXES1, moreBoxes); const place = {}; let k = 0; let shown = false; const count = tally(BOXES.length);
    const make = (what, isLoud, color) => { const b = h('button.mu-box', { 'aria-label': 'Krabička', style: `--c:${color}` }, h('span', pic(loudness(isLoud ? 3 : 0.3)))); b.play = () => { shake(what, isLoud); b.classList.remove('shaken'); void b.offsetWidth; b.classList.add('shaken'); }; return b; };
    const basket = (side, label, art) => h('div.mu-basket', { 'data-spot': side, 'aria-label': label }, pic(musicPic(art)), h('b', label), h('div.mu-in'));
    const spots = { ticho: basket('ticho', 'Potichu', 'pst'), nahlas: basket('nahlas', 'Nahlas', 'roh') }; const put = (b, side) => spots[side].querySelector('.mu-in').append(b);
    const table = h('div.mu-one'); room.replaceChildren(h('div.mu-baskets.sort', spots.ticho, spots.nahlas), table, count, L.foot);
    const all = BOXES.map(([what, isLoud], i) => Object.assign(make(what, isLoud, LIDS[i]), { i })); const sand = [make('pisek', 0, '#fffdf8'), make('pisek', 1, '#fffdf8')];
    const next = () => { if (k >= all.length) return; table.replaceChildren(all[k]); carry.hold(all[k]); };
    const carry = carrier(L, { keep: true, tap: (b) => b.play(), drop: (b, s) => {
      const fresh = place[b.i] === undefined; place[b.i] = s.dataset.spot; put(b, s.dataset.spot); sfx.pop(); if (fresh) { k++; count.set(k); if (!done(1)) keep((k / BOXES.length) * 0.9); }
      if (k < all.length) return next(); table.replaceChildren(); check();
    } });
    function check() {
      if (!shown) { shown = true; all.forEach((b) => b.classList.add('open')); }
      if (!BOXES.every(([, isLoud], i) => (place[i] === 'nahlas') === !!isLoud)) return void say('Krabičky se otevřely. Velké vlnky znamenají hlasitý zvuk. Nepatří některá jinam?', 'premysli');
      L.locked = true; passed(2); offer('Další část ➜'); say('Čím větší vlnky, tím hlasitější zvuk.', 'napad');
    }
    function samples() { sand.forEach((b, i) => { b.classList.add('open', 'sample'); put(b, i ? 'nahlas' : 'ticho'); b.onclick = () => { if (!L.locked) b.play(); }; }); }
    const mine = () => { samples(); all.forEach(carry.add); count.set(0); next(); st.met2 = 1; save(); say('Teď ty. Ťukni na krabičku a poslouchej. Pak ťukni na koš, kam patří.', 'postoj'); };
    if (st.met2 && !again) return mine();
    const show = (b) => () => { table.replaceChildren(b); b.play(); return wait(1500); };
    present([() => { table.replaceChildren(sand[0]); return L.say('V každé krabičce se něco skrývá. Tady je písek.', 'postoj'); }, show(sand[0]), () => L.say('Tahle krabička je potichu.', 'premysli'), () => { put(sand[0], 'ticho'); sfx.pop(); return wait(700); }, show(sand[1]), () => L.say('A tahle je nahlas.', 'napad'), () => { put(sand[1], 'nahlas'); sfx.pop(); return wait(500); }], mine);
  }

  // ---- 3. Dlouhé a krátké tóny: Bibi drží trubku tak dlouho, jak zněl Hraníkův tón ----
  function longs(again) {
    const HOLD = fresh(L, 2, HOLD1, moreHolds); let k = done(2) ? 0 : st.blown; const count = tally(HOLD.length); const his = h('div.mu-ribbon', { 'aria-label': 'Hraníkovy tóny' }); const hers = h('div.mu-ribbon.mine', { 'aria-label': 'Tvoje tóny' }); let list = []; let on = null; let timer = 0;
    const strip = (box, s) => { const i = h('i', { style: `--s:${s}` }); box.append(i); return i; };
    const grow = (box, from) => { const i = strip(box, 0); const step = () => { if (!i.live) return; i.style.setProperty('--s', Math.min(4, (performance.now() - from) / 1000)); requestAnimationFrame(step); }; i.live = true; requestAnimationFrame(step); return i; };
    const blow = h('button.mu-horn', { 'aria-label': 'Trubka, drž prst' }, pic(musicPic('roh')), h('b', 'Drž prst'));
    async function blowHis(tones, run) { for (const s of tones) { const t = horn(349.23); const i = grow(his, performance.now()); await wait(s * 1000); t.stop(); i.live = false; i.style.setProperty('--s', s); if (!L.alive(run)) return false; await wait(380); if (!L.alive(run)) return false; } return true; }
    const start = (e) => { e.preventDefault(); if (L.locked || on) return; clearTimeout(timer); L.run++; try { blow.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } if (list.length >= HOLD[k].length) { list = []; hers.replaceChildren(); } const from = performance.now(); on = { tone: horn(440), from, i: grow(hers, from) }; blow.classList.add('on'); };
    const end = () => { if (!on) return; const s = Math.min(4, (performance.now() - on.from) / 1000); on.tone.stop(); on.i.live = false; on.i.style.setProperty('--s', s); on = null; blow.classList.remove('on'); list.push(s); if (list.length === HOLD[k].length) timer = setTimeout(judge, 650); };
    blow.addEventListener('pointerdown', start); for (const ev of ['pointerup', 'pointercancel']) blow.addEventListener(ev, end);
    blow.addEventListener('keydown', (e) => { if (e.key === ' ' && !e.repeat) start(e); }); blow.addEventListener('keyup', (e) => { if (e.key === ' ') end(); });
    async function judge() {
      if (!room.isConnected || L.locked) return; const want = HOLD[k]; const good = want.every((s, i) => long(s) === long(list[i]) && (!long(s) || (list[i] > s * 0.5 && list[i] < s * 1.8)));
      if (!good) return void say('Porovnej stužky. Která má být delší a která kratší? Zkus to ještě jednou.', 'premysli');
      L.locked = true; const run = ++L.run; if (k + 1 > st.blown && !done(2)) st.blown = k + 1; count.set(k + 1); if (k + 1 < HOLD.length) keep(done(2) ? 0 : (k + 1) / HOLD.length); else passed(3);
      await say(want.length > 1 ? 'Stužky se podobají. Zní to jako u mě.' : long(want[0]) ? 'Ano, dlouhý tón.' : 'Ano, krátký tón.', 'napad'); await wait(300); if (!L.alive(run)) return;
      if (++k < HOLD.length) return ask(); offer('Mám hotovo'); say('Z dlouhých a krátkých tónů se skládá každá melodie.', 'postoj');
    }
    async function ask() {
      const run = ++L.run; L.locked = true; list = []; his.replaceChildren(); hers.replaceChildren(); if (!await say(HOLD[k].length > 1 ? 'Poslouchej, tónů bude víc.' : 'Poslouchej.', 'maluje') || !L.alive(run)) return;
      await quiet(400); if (!L.alive(run) || !await blowHis(HOLD[k], run)) return; L.locked = false; say('Zahraj to stejně dlouze. Drž prst na trubce.', 'postoj');
    }
    room.replaceChildren(h('div.mu-ribbons', his, hers), blow, h('button.btn.mu-more', { onclick: () => { if (!L.locked && !on) { sfx.tap(); ask(); } } }, '👂 Ještě jednou'), count, L.foot); count.set(k);
    if (st.met3 && !again) return ask();
    present([() => L.say('Na trubku se dá zahrát krátký tón, nebo dlouhý.', 'postoj'), () => blowHis([0.7, 1.2], L.run), () => L.say('Každý tón má svou stužku. Delší tón má delší stužku.', 'napad'), () => wait(500)], () => { st.met3 = 1; save(); ask(); });
  }
  return [who, boxes, longs].map((f) => (again) => { quietClip(); f(again); });
});
