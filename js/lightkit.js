// Pomůcky lekcí v majáku: škola s papouškem, angličtina a poslech s výběrem.
import { h, wait, shuffle } from './ui.js';
import { S, save } from './state.js';
import { sfx, speakEnglish } from './speech.js';
import { nav } from './nav.js';
import { STEPS } from './data/lighthouse.js';
import { lightPic } from './lighthouse-art.js';
import { rounds, pic, sparing } from './musickit.js';

const POSE = { postoj: 'papousek', maluje: 'papousek-mluvi', napad: 'papousek-raduje', premysli: 'papousek-premysli', odpociva: 'papousek-spi' };
export const pose = (p) => POSE[p] || p;
export function light() { const s = S(); return (s.light ||= { seen: {}, prog: {}, done: {}, facts: {}, shown: {} }); }
export const LIGHT = {
  steps: STEPS, me: light, finished: (id) => { const m = light(); m.done[id] = 1; m.prog[id] = 1; save(); }, name: 'Papoušek', who: 'papousek', pose, icon: lightPic, open: (paper) => nav.lightSchool(paper), lesson: (id) => nav.lightLesson(id),
  title: '⚓ Námořní škola', back: ['Zpět na ochoz', () => nav.lighthouse()], pause: true, cls: '.mu-hall.mj-hall',
  hello: 'Vítej v Námořní škole! Naučíš se číst mapu a mluvit s námořníky z celého světa. Začneme mapou.', soon: 'Tuhle lekci teprve chystám.',
  diploma: { id: 'majak', title: 'Diplom z Námořní školy', text: 'umí číst mapu, zná sedm světadílů a domluví se s námořníky anglicky.', sign: 'Papoušek', pose: 'napad', img: 'img/majak/papousek-mluvi.webp', say: 'Prošla jsi celou Námořní školu. Tenhle diplom je tvůj. Na ochozu na tebe čekají lodě z celého světa.' },
};
export const lesson = (o) => ({ school: LIGHT, exits: [[() => nav.lighthouse(), 'img/majak/skola.webp', 'Na ochoz majáku']], ...o });
export { rounds, pic, sparing, lightPic };

// Anglická slova se zatím nepíšou, aby se nepletla se čtením v češtině: papoušek je jen říká a v bublině zůstává česká věta.
// Vrátí false, když řeč něco přerušilo.
export async function english(L, text, how = 'maluje') { L.doll.pose(pose(how)); L.doll.talk(true); const ok = await speakEnglish(text); L.doll.talk(false); return ok; }

// Poslech s výběrem: Bibi si nejdřív všechny kartičky vyzkouší, potom poznává po sluchu.
// items = { id: { en, cz, face } }, decks = skupiny [{ cards, order }], demo = co se předvede, tasted(id) = co se stane kromě slova
export function listen(L, { part, key, items, decks, demo, start, quiz, end, last, again, tasted = () => {} }) {
  const say = sparing(L); const { st, room } = L; const flat = decks.flatMap((d, i) => d.order.map((id, k) => ({ id, deck: i, first: !k })));
  const r = rounds(L, part, key, flat.length); let met = new Set(); let asking = false; let cards = []; const bank = h('div.mu-cards.mj-cards');
  const ear = h('button.mu-ear.small', { 'aria-label': 'Poslechnout znovu', onclick: () => { if (!L.locked && asking) hear(); } }, h('span', '👂')); room.replaceChildren(ear, bank, r.count, L.foot);
  const of = (id) => cards.find((c) => c.dataset.k === id); const face = (id) => { const f = items[id].face; return f instanceof Node ? f.cloneNode(true) : f; };
  const make = (id) => h('button.mu-card.mj-word', { 'data-k': id, 'aria-label': items[id].cz, onclick: () => { if (!L.locked) pick(id); } }, face(id));
  const clear = () => cards.forEach((c) => c.classList.remove('on', 'good'));
  async function hear() { const run = ++L.run; clear(); ear.classList.add('on'); await english(L, items[flat[r.k].id].en); if (L.alive(run)) ear.classList.remove('on'); }
  async function pick(id) {
    const run = ++L.run; ear.classList.remove('on'); clear(); of(id).classList.add('on'); tasted(id);
    if (!asking) { met.add(id); if (!await english(L, items[id].en) || !L.alive(run)) return; of(id).classList.add('met'); if (met.size === cards.length) { await say(quiz, 'premysli'); if (L.alive(run)) ask(); } return; }
    if (!await english(L, items[id].en) || !L.alive(run)) return;
    if (id !== flat[r.k].id) { L.write('Zní to stejně? Ťukni na ucho a porovnej.', 'premysli'); return; }
    L.locked = true; of(id).classList.add('good'); sfx.pop(); L.write(`Ano. Je to ${items[id].cz.toLowerCase()}.`, 'napad'); const more = r.won(); await wait(1500); if (!L.alive(run)) return; L.locked = false;
    if (!more) { L.locked = true; clear(); L.offer(last ? 'Mám hotovo' : 'Další část ➜'); return void say(end, 'postoj'); }
    if (flat[r.k].first) return deal(); ask();
  }
  function ask() { asking = true; ear.classList.remove('wait'); L.tips(['Ťukni na ucho a poslechni si slovo ještě jednou.', 'Ťukej na kartičky. Každá řekne svoje slovo. Které zní stejně?', () => ['Je to tahle kartička.', of(flat[r.k].id)]]); L.write('Co jsem řekl? Ťukni na kartičku.', 'premysli'); hear(); }
  function deal(intro = false) {
    const d = decks[flat[r.k].deck]; met = new Set(); asking = false; cards = shuffle(d.cards).map(make); bank.replaceChildren(...cards);
    if (!flat[r.k].first && !intro) return ask(); ear.classList.add('wait'); L.tips(['Ťukni na každou kartičku a poslechni si ji.', () => ['Tuhle jsi ještě neslyšela.', cards.find((c) => !met.has(c.dataset.k))]]); say(r.k ? 'Teď poznáš další slova. Ťukni na každou kartičku.' : start, 'postoj');
  }
  if (st[`${key}Met`] && !again) return deal();
  const demoCards = demo.show.map((id) => h('div.mu-card.mj-word', { 'data-k': id }, face(id))); bank.replaceChildren(...demoCards); ear.classList.add('wait');
  L.present(demo.steps({ card: (id) => demoCards.find((c) => c.dataset.k === id), hear: (id) => async (alive) => { demoCards.forEach((c) => c.classList.toggle('on', c.dataset.k === id)); tasted(id); await english(L, items[id].en); if (alive()) await wait(500); } }), () => { st[`${key}Met`] = 1; save(); deal(true); });
}

// Teď mluví Bibi: řekne slovo nahlas, může se nahrát a porovnat s papouškem. Hra výslovnost nehodnotí a nahrávka se nikam neukládá.
// Bez mikrofonu (nebo když ho rodič nepovolí) stačí říct slovo nahlas a ťuknout.
export function speakUp(L, { en, done, model = true }) {
  let rec = null; let mine = null; let closed = false; const el = h('div.mj-speak'); const can = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder) && !speakUp.denied;
  const listenBtn = h('button.btn', { onclick: () => { if (!rec) { sfx.tap(); english(L, en); } } }, '🦜 Poslechnout'); const mic = h('button.btn.mj-mic', { onclick: toggle }); const told = h('button.btn.green', { onclick: () => { finish(); } });
  const face = () => { mic.replaceChildren(rec ? 'Hotovo' : mine ? 'Nahrát znovu' : 'Nahrát se'); mic.classList.toggle('on', !!rec); told.replaceChildren(mine || model ? 'Řekla jsem to ➜' : 'Řekla jsem to ➜'); told.disabled = !!rec; };
  function finish() { if (rec || closed) return; closed = true; sfx.tap(); if (mine) URL.revokeObjectURL(mine); done(); }
  async function toggle() {
    if (rec) { const r = rec; rec = null; face(); const blob = await r.stop().catch(() => null); if (!blob || !el.isConnected) return; if (mine) URL.revokeObjectURL(mine); mine = URL.createObjectURL(blob); face(); const a = new Audio(mine); L.write('Tohle jsi ty. A potom já. Porovnej to.', 'premysli'); a.onended = async () => { await wait(300); if (el.isConnected && !closed) english(L, en); }; a.play().catch(() => {}); return; }
    try { const { Recorder } = await import('./rec.js'); const r = new Recorder(); await r.start(); if (!el.isConnected || closed) return void r.stop(); rec = r; face(); L.write('Mluv. Pak ťukni na Hotovo.', 'premysli'); } catch (e) { speakUp.denied = true; mic.remove(); L.write('Mikrofon tu nejde zapnout. Řekni to jen nahlas.', 'postoj'); }
  }
  L.tidy = () => { if (rec) { rec.stop().catch(() => {}); rec = null; } };
  if (model) el.append(listenBtn); if (can) el.append(mic); el.append(told); face(); return el;
}

// Námořník v loďce
export function sailor(face, sail, hull) { return h('div.mj-sailor', pic(face.boat), h('span.emoji', face.who)); }
