// Lekce Plave, nebo se potopí?: hádám a zkouším, velikost nerozhoduje, lodička z plastelíny. Nádrž (tank) je i ve volném hraní ve hvězdárně.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx, note } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, carrier } from '../musickit.js';
import { skyPic } from '../sky-art.js';
import { lesson, trials, face, percent } from '../skyschool.js';

// [id, jméno, obrázek, plave?, šířka v nádrži v %]
export const THINGS = Object.fromEntries([
  ['korek', 'Korek', skyPic('korek'), true, 12], ['jablko', 'Jablko', '🍎', true, 17], ['kamen', 'Kámen', skyPic('kamen'), false, 21], ['klacek', 'Klacek', skyPic('klacek'), true, 26], ['klic', 'Klíč', '🔑', false, 14], ['mince', 'Mince', skyPic('mince'), false, 11], ['micek', 'Míč', skyPic('micek'), true, 25],
  ['dyne', 'Dýně', '🎃', true, 27], ['sklenenka', 'Skleněná kulička', skyPic('sklenenka'), false, 9], ['meloun', 'Meloun', '🍉', true, 29], ['kaminek', 'Kamínek', skyPic('kaminek'), false, 11], ['klada', 'Kláda', skyPic('klada'), true, 38], ['hrebik', 'Hřebík', skyPic('hrebik'), false, 11], ['pero', 'Lístek', '🍃', true, 12], ['led', 'Led', '🧊', true, 16],
].map(([id, name, pic, floats, w]) => [id, { id, name, pic, floats, w }]));
const LINE = 0.36; // hladina v podílu výšky

export function tank() {
  const el = h('div.hv-tank', { 'data-spot': 'voda' }, h('i.hv-water'), h('i.hv-wave'));
  const splash = (x) => { const s = h('i.hv-splash', { style: `left:${x}%` }); el.append(s); s.addEventListener('animationend', () => s.remove()); note(420, 0, 0.16, 'sine', 0.13); note(230, 0.07, 0.22, 'sine', 0.13); };
  // Pustí věc do vody: žuchne, zhoupne se a vyplave, nebo klesne ke dnu. deep = jak hluboko plave (0 na hladině, 1 celé pod ní)
  async function put(what, floats, { x = 50, w = 20, deep = 0.55 } = {}) {
    const box = h('div.hv-in', { style: `left:${x}%;width:${w}%` }, what); el.append(box); await new Promise((ok) => requestAnimationFrame(ok));
    const H = el.clientHeight; const own = box.offsetHeight || H * 0.2; const at = (y) => `${y}px`; const top = LINE * H; const float = top - own * (1 - deep); const down = H * 0.95 - own; box.go = (d) => { box.style.top = percent(((top - box.offsetHeight * (1 - d)) / el.clientHeight) * 100); };
    const end = floats ? float : down; box.style.top = percent((end / H) * 100);
    const steps = floats ? [{ top: at(-own), easing: 'ease-in' }, { top: at(float + own * 0.7), offset: 0.3, easing: 'ease-out' }, { top: at(float - own * 0.18), offset: 0.55, easing: 'ease-in-out' }, { top: at(float + own * 0.08), offset: 0.78, easing: 'ease-in-out' }, { top: at(float) }] : [{ top: at(-own), easing: 'ease-in' }, { top: at(top), offset: 0.22, easing: 'linear' }, { top: at(down), offset: 0.92, easing: 'ease-out' }, { top: at(down) }];
    const time = floats ? 1700 : 1900; setTimeout(() => el.isConnected && splash(x), time * 0.2); const move = box.animate(steps, { duration: time }); await Promise.race([move.finished.catch(() => {}), wait(time + 400)]); if (floats) box.classList.add('bob'); else note(140, 0, 0.12, 'sine', 0.14); return box;
  }
  return { el, put, clear: () => el.querySelectorAll('.hv-in').forEach((b) => b.remove()) };
}

const LIST = ['kamen', 'klacek', 'klic', 'jablko', 'mince', 'micek']; const PAIRS = [['meloun', 'kaminek'], ['hrebik', 'klada'], ['pero', 'kamen'], ['led', 'sklenenka']];
const SHAPES = [['kulicka', false], ['placka', false], ['miska', true]]; const LOAD = 6;

export const floatLesson = () => partsLesson(lesson({
  id: 'plave', names: ['Hádej a zkoušej', 'Velké a malé', 'Lodička z plastelíny'], state: { tried: 0, pairs: 0, boat: 0 },
  learned: 'Lekce je hotová. Ve hvězdárně teď máš vlastní nádrž na pokusy.', again: 'Nerozhoduje jen velikost, ale i z čeho věc je a jaký má tvar.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L); const thing = (id) => { const t = THINGS[id]; return h('button.hv-thing', { 'data-id': id, 'aria-label': t.name }, face(t.pic), h('b', t.name)); };
  const loose = (id) => h('div.hv-pure', face(THINGS[id].pic));

  // ---- 1. Hádám, zkusím, podívám se ----
  function guess(again) {
    const t = tank(); const bank = h('div.mu-one.hv-one', { 'data-spot': 'bank' }); let done = null; let nth = 0;
    const carry = carrier(L, { tap: () => sfx.pop(), drop: async (el, s) => { if (s !== t.el || !done || el.dataset.id === undefined) return; const id = el.dataset.id; const ok = done; done = null; el.remove(); L.hint('Sleduj, co se stane.', 'maluje'); await t.put(loose(id), THINGS[id].floats, { x: 22 + ((nth++ * 29) % 58), w: THINGS[id].w }); ok(); } });
    const T = trials(L, { part: 0, key: 'tried', list: LIST.map((id) => ({ ...THINGS[id], ask: `${THINGS[id].name}. Co myslíš, že udělá ve vodě?` })), says: ['Plave', 'Potopí se'], truth: (x) => x.floats, say,
      start: 'Teď to vyzkoušej. Pusť věc do vody.', right: 'Stalo se to, co jsi hádala.', wonder: 'To je překvapení! Kvůli tomu se pokusy dělají.', sum: 'Podívej se do sešitu. Dřevo a jablko plavou, kov a kámen klesly ke dnu.',
      stage: { ready(x) { done = null; if (nth >= 3) { t.clear(); nth = 0; } bank.replaceChildren(thing(x.id)); }, test: () => new Promise((ok) => { done = ok; carry.add(bank.firstChild); bank.firstChild.classList.add('go'); }) } });
    room.replaceChildren(h('div.hv-two', t.el, T.book), h('div.hv-row', bank, T.ask), T.count, L.foot);
    if (st.met1 && !again) return T.next(); T.off(); const cork = thing('korek'); bank.replaceChildren(cork);
    present([() => L.say('Tohle je korek. Nejdřív hádám: myslím, že bude plavat.', 'premysli'), () => { T.ask.firstChild.classList.add('on'); sfx.tap(); return wait(700); }, () => L.say('Teď ho pustím do vody.', 'maluje'), () => { cork.remove(); return t.put(loose('korek'), true, { x: 50, w: 12 }); }, () => L.say('Plave! Výsledek si zapíšu do sešitu.', 'napad'), () => { T.note(THINGS.korek); return wait(900); }], () => { T.ask.firstChild.classList.remove('on'); t.clear(); T.book.querySelectorAll('[aria-label="Korek"]').forEach((e) => e.remove()); st.met1 = 1; save(); T.next(); });
  }

  // ---- 2. Velká věc může plavat a malá se potopit ----
  function pairs(again) {
    const r = rounds(L, 1, 'pairs', PAIRS.length); const t = tank(); const bank = h('div.mu-cards'); room.replaceChildren(h('div.hv-solo', t.el), bank, r.count, L.foot);
    const card = (id, tap) => { const c = thing(id); c.classList.add('mu-card', 'hv-card'); c.style.setProperty('--z', Math.max(0.42, THINGS[id].w / 38)); c.onclick = () => tap(id, c); return c; };
    const both = ([a, b]) => Promise.all([t.put(loose(a), THINGS[a].floats, { x: 30, w: THINGS[a].w }), t.put(loose(b), THINGS[b].floats, { x: 72, w: THINGS[b].w })]);
    function deal() {
      const p = PAIRS[r.k]; t.clear(); bank.replaceChildren(...p.map((id) => card(id, async (w, c) => {
        if (L.locked) return; L.locked = true; L.helping(null); const run = ++L.run; sfx.tap(); c.classList.add('on'); await both(p); if (!L.alive(run)) return; const sunk = p.find((q) => !THINGS[q].floats); const more = r.won();
        await say(w === sunk ? 'Ano, přesně tohle kleslo ke dnu.' : `Ke dnu klesl${sunk === 'sklenenka' ? 'a' : ''} ${THINGS[sunk].name.toLowerCase()}. Velikost asi nerozhoduje.`, w === sunk ? 'napad' : 'premysli'); await wait(700); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Velký meloun plave a malý kamínek ne. Záleží na tom, z čeho věc je.', 'postoj');
      }))); say(r.k ? 'A co z téhle dvojice klesne ke dnu?' : 'Ťukni na to, co podle tebe klesne ke dnu.', 'premysli'); L.tips(['Nedívej se jen na velikost. Z čeho ty věci jsou?', 'Vzpomeň si na sešit. Co kleslo ke dnu minule?']);
    }
    if (st.met2 && !again) return deal(); const show = ['dyne', 'sklenenka']; bank.replaceChildren(...show.map((id) => card(id, () => {})));
    present([() => L.say('Velká dýně a maličká skleněná kulička. Která se potopí?', 'premysli'), () => both(show), () => L.say('Dýně plave, i když je obrovská!', 'napad')], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Kulička z plastelíny klesne, miska ze stejné plastelíny uveze náklad ----
  function boat(again) {
    const r = rounds(L, 2, 'boat', 2); const t = tank(); const bank = h('div.hv-row.hv-clay', { 'data-spot': 'bank' }); let shape = 0; let load = 0; let lod = null; room.replaceChildren(h('div.hv-solo', t.el), bank, r.count, L.foot);
    const lump = () => { const b = h('button.hv-thing.go', { 'aria-label': 'Plastelína', 'data-id': 'hmota' }, h('img', { src: skyPic(SHAPES[shape][0]), alt: '', draggable: 'false' })); return b; };
    const carry = carrier(L, { tap: () => {}, drop: async (el, s) => { if (s !== t.el) return; if (el.dataset.id === 'hmota') return launch(el); add(el); } });
    function mould() {
      const el = carry.add(lump()); const press = h('button.btn.hv-press', { onclick: () => { if (L.locked) return; sfx.pop(); shape = (shape + 1) % SHAPES.length; el.querySelector('img').src = skyPic(SHAPES[shape][0]); el.classList.remove('squash'); void el.offsetWidth; el.classList.add('squash'); } }, 'Zmáčknout'); bank.replaceChildren(el, press);
    }
    async function launch(el) {
      L.locked = true; const run = ++L.run; el.remove(); const [name, floats] = SHAPES[shape]; const box = await t.put(h('div.hv-pure.hv-boat', h('span.hv-load'), h('img', { src: skyPic(name), alt: '' })), floats, { x: 50, w: floats ? 40 : 22, deep: 0.34 }); if (!L.alive(run)) return; L.locked = false;
      if (floats) { lod = box; const more = r.won(); await say('Plave! Je to pořád stejná plastelína, jen má jiný tvar.', 'napad'); if (more && L.alive(run)) loading(); return; }
      say(shape ? 'Placka se potopila. Zkus ještě jiný tvar. Co má na krajích každá loď?' : 'Kulička klesla ke dnu. Zkus plastelínu zmáčknout do jiného tvaru.', 'premysli'); await wait(900); if (!L.alive(run)) return; t.clear(); mould();
    }
    async function loading() {
      t.clear(); load = 0; L.locked = true; const run = ++L.run; lod = await t.put(h('div.hv-pure.hv-boat', h('span.hv-load'), h('img', { src: skyPic('miska'), alt: '' })), true, { x: 50, w: 40, deep: 0.34 }); if (!L.alive(run)) return; L.locked = false;
      bank.replaceChildren(...Array.from({ length: LOAD + 1 }, () => carry.add(h('button.hv-thing.go.hv-ball', { 'data-id': 'naklad', 'aria-label': 'Kulička do lodičky' }, h('img', { src: skyPic('sklenenka'), alt: '', draggable: 'false' }))))); say('Kolik kuliček lodička uveze? Hádej a pak je do ní po jedné dávej.', 'premysli'); L.tips(['Dej do lodičky další kuličku a sleduj hladinu.']);
    }
    async function add(el) {
      if (!lod) return; el.remove(); load++; sfx.pop(); lod.querySelector('.hv-load').append(h('img', { src: skyPic('sklenenka'), alt: '' })); if (load <= LOAD) { lod.go(0.34 + load * 0.085); if (load === LOAD - 1) say('Lodička už je skoro celá ponořená. Uveze ještě jednu?', 'premysli'); return; }
      L.locked = true; L.helping(null); const run = ++L.run; lod.classList.remove('bob'); lod.classList.add('sink'); lod.style.top = percent(95 - (lod.offsetHeight / t.el.clientHeight) * 100); note(300, 0, 0.3, 'sine', 0.12); note(180, 0.2, 0.4, 'sine', 0.12); await wait(1500); if (!L.alive(run)) return; r.won(); await say(`Potopila se! Uvezla ${LOAD} kuliček, sedmá už byla moc.`, 'napad'); if (!L.alive(run)) return; offer('Hotovo ➜');
    }
    const start = () => { L.locked = false; t.clear(); if (r.k === 1) return loading(); shape = 0; mould(); say('Tahle kulička z plastelíny se potopí. Dokážeš z plastelíny udělat něco, co bude plavat?', 'premysli'); L.tips(['Zmáčkni plastelínu a zkus jiný tvar.', 'Loď má vysoké kraje, aby do ní nenatekla voda.', () => ['Mačkej, dokud nevznikne miska.', bank.querySelector('.hv-press')]]); };
    if (st.met3 && !again) return start(); const el = lump(); bank.replaceChildren(el);
    present([() => L.say('Mám kuličku z plastelíny. Pustím ji do vody.', 'maluje'), () => { el.remove(); return t.put(h('div.hv-pure', h('img', { src: skyPic('kulicka'), alt: '' })), false, { x: 50, w: 22 }); }, () => L.say('Potopila se. A přitom velké lodě ze železa plavou. Jak to?', 'premysli')], () => { st.met3 = 1; save(); start(); });
  }
  return [guess, pairs, boat];
});
