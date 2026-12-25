// Lekce Ticho a zvuky: kdo se ozval v tichu, krabičky potichu a nahlas, dlouhé a krátké tóny na trubku.
// Podle Montessori: Bibi si každý zvuk může kdykoli znovu poslechnout a chybu pozná sama (kartička zní jinak, vlnky nesedí, stužky jsou různě dlouhé).
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { SOUNDS, shake, horn, now } from '../tones.js';
import { musicPic, loudness } from '../music-art.js';
import { lesson, sparing, pic, tally, carrier, quiet } from '../musickit.js';

// ---- 1. část: kukačku předvede Hraník, proto se mezi úlohami neozve ----
const NAME = { kukacka: 'Kukačka', sova: 'Sova', vcela: 'Včela', hodiny: 'Hodiny', kapky: 'Kapky', zvonek: 'Zvonek', dvere: 'Klepání na dveře', zaba: 'Žába', vitr: 'Vítr' };
const EMOJI = { kukacka: '🐦', sova: '🦉', vcela: '🐝', kapky: '💧', dvere: '🚪', zaba: '🐸', vitr: '🍃' };
const HEAR = [[['sova'], ['vcela', 'zvonek']], [['hodiny'], ['zaba', 'vitr']], [['zvonek', 'kapky'], ['sova', 'dvere']], [['zaba', 'vcela'], ['hodiny', 'kapky']], [['vitr', 'dvere', 'sova'], ['zvonek', 'vcela']]]; // [co se ozve, co na kartičkách přebývá]
// ---- 2. část: hlasitost krabiček; dvě předvede Hraník ----
const SHOWN = [0.02, 0.95]; const BOXES = [0.06, 0.7, 0.13, 1, 0.03, 0.55]; const loud = (v) => v > 0.35; const LIDS = ['#f29bb8', '#9cc7ee', '#9fd3a0', '#f7d27a', '#c3a8ea', '#f2b186'];
// ---- 3. část: délky tónů v sekundách ----
const HOLD = [[2], [0.35], [0.35, 1.7], [1.7, 0.35, 0.35], [0.35, 0.35, 1.7, 0.35]]; const long = (s) => s > 0.8;

export const silenceLesson = () => partsLesson(lesson({
  id: 'ticho', names: ['Kdo se ozval?', 'Potichu a nahlas', 'Dlouze a krátce'], state: { heard: 0, blown: 0 },
  learned: 'Lekce je hotová. V altánu teď najdeš triangl. Poslechni si, jak dlouho zní!', again: 'Kdo umí být potichu, ten toho nejvíc uslyší.',
}), (L) => {
  const { st, room, keep, present, offer, passed } = L; const done = (n) => st.part > n; const say = sparing(L);
  const face = (k) => (EMOJI[k] ? h('span.emoji', EMOJI[k]) : pic(musicPic(k)));
  const card = (k) => h('button.mu-card', { 'aria-label': NAME[k], 'data-k': k }, face(k));
  const alone = async (k, run) => { const d = SOUNDS[k](now() + 0.05); await wait(d * 1000 + 250); return L.alive(run); };

  // ---- 1. Kdo se ozval? ----
  function who(again) {
    let k = done(0) ? 0 : st.heard; const count = tally(HEAR.length); const bank = h('div.mu-cards'); const ear = h('button.mu-ear', { 'aria-label': 'Poslechnout znovu', onclick: () => { if (!L.locked) ask(true); } }, pic(musicPic('ticho')));
    let picked = new Set(); count.set(k); room.replaceChildren(ear, bank, count, L.foot);
    async function ask(more) {
      const run = ++L.run; L.locked = true; room.classList.add('hush'); picked = new Set(); bank.querySelectorAll('.on').forEach((c) => c.classList.remove('on'));
      if (!await say(more ? 'Pšt. Poslouchej.' : k ? 'Pšt. Zavři oči a poslouchej.' : 'Teď ty. Zavři oči a poslouchej, kdo se ozve.', 'premysli') || !L.alive(run)) return;
      await quiet(1100); if (!L.alive(run)) return; ear.classList.add('on'); for (const s of HEAR[k][0]) if (!await alone(s, run)) return; ear.classList.remove('on');
      room.classList.remove('hush'); L.locked = false; const n = HEAR[k][0].length; say(n > 1 ? `Ozvaly se ${n} zvuky. Najdi je na kartičkách. Každá ti zahraje, jak zní.` : 'Kdo to byl? Ťukni na kartičku, zahraje ti, jak zní.', 'postoj');
    }
    function deal() {
      bank.replaceChildren(...shuffle(HEAR[k].flat()).map((s) => { const c = card(s); c.onclick = () => { if (!L.locked) choose(c, s); }; return c; })); ask();
    }
    async function choose(c, s) {
      const run = ++L.run; const on = !picked.has(s); on ? picked.add(s) : picked.delete(s); c.classList.toggle('on', on); if (!on) return sfx.tap();
      if (!await alone(s, run)) return;
      const want = HEAR[k][0]; if (picked.size < want.length) return; if (want.every((w) => picked.has(w))) return right(run);
      if (picked.size >= want.length) { say(want.length > 1 ? 'Některá kartička zní jinak. Ťukni na ucho a poslechni si je znovu.' : 'Zní to stejně? Ťukni na ucho a porovnej.', 'premysli'); bank.querySelectorAll('.on').forEach((q) => q.classList.remove('on')); picked = new Set(); }
    }
    async function right(run) {
      L.locked = true; bank.querySelectorAll('.mu-card').forEach((c) => c.classList.toggle('dim', !c.classList.contains('on'))); if (k + 1 > st.heard && !done(0)) st.heard = k + 1; count.set(k + 1); if (k + 1 < HEAR.length) keep(done(0) ? 0 : (k + 1) / HEAR.length); else passed(1);
      await say(HEAR[k][0].length > 1 ? 'Ano, všechny jsi poznala.' : 'Ano, to je ono.', 'napad'); await wait(300); if (!L.alive(run)) return;
      if (++k < HEAR.length) { L.locked = false; return deal(); } offer('Další část ➜'); say('Zvuky jsou pořád kolem nás. Slyšíš je, když jsi potichu.', 'postoj');
    }
    if (st.met1 && !again) return deal();
    const demo = card('kukacka'); bank.replaceChildren(card('zaba'), demo); const run = () => L.run;
    present([() => L.say('Hudba začíná tichem. Teprve v tichu uslyšíš všechny zvuky.', 'postoj'), () => L.say('Pšt.', 'premysli'), () => quiet(1300), () => { ear.classList.add('on'); return alone('kukacka', run()); }, () => { ear.classList.remove('on'); return L.say('To byla kukačka.', 'napad'); }, () => { demo.classList.add('on'); return wait(900); }], () => { st.met1 = 1; ear.classList.remove('on'); save(); deal(); });
  }

  // ---- 2. Krabičky potichu a nahlas ----
  function boxes(again) {
    const place = {}; let shown = false; const make = (v, i) => { const b = h('button.mu-box', { 'aria-label': 'Krabička', 'data-v': v, style: `--c:${LIDS[i]}` }, h('span', pic(loudness(0)))); return b; };
    const basket = (side, label, art) => h('div.mu-basket', { 'data-spot': side, 'aria-label': label }, pic(musicPic(art)), h('b', label), h('div.mu-in'));
    const quietly = basket('ticho', 'Potichu', 'pst'); const loudly = basket('nahlas', 'Nahlas', 'roh'); const spots = { ticho: quietly, nahlas: loudly }; const bank = h('div.mu-bank', { 'data-spot': 'bank' });
    const rattle = (b) => { shake(+b.dataset.v); b.classList.remove('shaken'); void b.offsetWidth; b.classList.add('shaken'); };
    const carry = carrier(L, { tap: rattle, drop: (b, s) => { const to = s.dataset.spot; (to === 'bank' ? bank : spots[to].querySelector('.mu-in')).append(b); if (to === 'bank') delete place[b.dataset.v]; else place[b.dataset.v] = to; sfx.pop(); check(); } });
    const lids = (list) => list.forEach((b) => { b.querySelector('img').src = loudness(1 + Math.round(+b.dataset.v * 2.2)); b.classList.add('open'); });
    function check() {
      const n = Object.keys(place).length; L.hideNext(); if (n < BOXES.length) { if (!done(1)) keep((n / BOXES.length) * 0.9); return; }
      if (!shown) { shown = true; lids(all); }
      if (!BOXES.every((v) => (place[v] === 'nahlas') === loud(v))) return void say('Podívej se na víčka. Velké vlnky znamenají hlasitý zvuk. Nepatří některá krabička jinam?', 'premysli');
      L.locked = true; passed(2); offer('Další část ➜'); say('Čím větší vlnky, tím hlasitější zvuk.', 'napad');
    }
    const all = BOXES.map(make); const lay = (list) => bank.replaceChildren(...list); room.replaceChildren(h('div.mu-baskets', quietly, loudly), bank, L.foot);
    const mine = () => { quietly.querySelector('.mu-in').replaceChildren(); loudly.querySelector('.mu-in').replaceChildren(); lay(all); all.forEach(carry.add); st.met2 = 1; save(); say('Teď ty. Zatřes každou krabičkou a dej ji tam, kam patří.', 'postoj'); };
    if (st.met2 && !again) return mine();
    const two = SHOWN.map((v, i) => make(v, i + 4)); lay(two);
    present([() => L.say('V krabičkách jsou zrníčka. Zvenku vypadají stejně, ale každá zní jinak.', 'postoj'), () => { rattle(two[0]); return wait(1200); }, () => L.say('Tahle je potichu.', 'premysli'), () => { quietly.querySelector('.mu-in').append(two[0]); sfx.pop(); return wait(600); }, () => { rattle(two[1]); return wait(1200); }, () => L.say('A tahle je nahlas.', 'napad'), () => { loudly.querySelector('.mu-in').append(two[1]); sfx.pop(); return wait(900); }], mine);
  }

  // ---- 3. Dlouhé a krátké tóny: Bibi drží trubku tak dlouho, jak zněl Hraníkův tón ----
  function longs(again) {
    let k = done(2) ? 0 : st.blown; const count = tally(HOLD.length); const his = h('div.mu-ribbon', { 'aria-label': 'Hraníkovy tóny' }); const hers = h('div.mu-ribbon.mine', { 'aria-label': 'Tvoje tóny' }); let list = []; let on = null; let timer = 0;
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
  return [who, boxes, longs];
});
