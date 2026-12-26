// Lekce Prosím a děkuji anglicky: kdy se co říká, obsluha lodi podle objednávky a vlastní objednávka u průvodkyně.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { lesson, sparing, rounds, english, speakUp, sailor, lightPic, pic } from '../lightkit.js';
import { boat } from '../lighthouse-art.js';
import { EN } from '../lamps.js';

// [jedno, víc, obrázek, česky 4. pád pro 1, 2 až 4]
export const GOODS = { apple: ['apple', 'apples', '🍎', 'jablko', 'jablka'], banana: ['banana', 'bananas', '🍌', 'banán', 'banány'], egg: ['egg', 'eggs', '🥚', 'vejce', 'vejce'], carrot: ['carrot', 'carrots', '🥕', 'mrkev', 'mrkve'], cake: ['cake', 'cakes', '🎂', 'dort', 'dorty'] };
const NUM = ['', 'jeden', 'dva', 'tři', 'čtyři']; const count = (n, g) => ({ banana: ['', 'jeden', 'dva', 'tři'], cake: ['', 'jeden', 'dva', 'tři'], carrot: ['', 'jednu', 'dvě', 'tři'] }[g] || ['', 'jedno', 'dvě', 'tři'])[n] || NUM[n];
export const cz = (o) => o.map(([n, g]) => `${count(n, g)} ${GOODS[g][n > 1 ? 4 : 3]}`).join(' a ');
export const order = (o) => `${o.map(([n, g]) => `${EN[n]} ${GOODS[g][n > 1 ? 1 : 0]}`).join(' and ')}, please.`;
const WHEN = [['please', '🐸', 'banana', 'Žabák by si dal banán. Co má říct?'], ['thanks', '🐸', 'banana', 'Žabák banán dostal. Co řekne teď?'], ['thanks', '🦊', 'egg', 'Liška dostala vejce. Co řekne?'], ['please', '🐻', 'carrot', 'Medvěd by chtěl mrkev. Co má říct?'], ['thanks', '🐻', 'carrot', 'A teď ji má. Co řekne?']];
const ORDERS = [['🐻', [[1, 'banana']]], ['🦊', [[2, 'apple']]], ['🐸', [[3, 'egg']]], ['🐰', [[2, 'carrot']]], ['🦉', [[1, 'apple'], [2, 'banana']]]]; // dort předvádí průvodkyně
const SAILS = [['#fffaf0', '#3f7fd8'], ['#f7cf4c', '#46a857'], ['#f6b7c8', '#8d63c9'], ['#bfe4f4', '#e0574f'], ['#fffaf0', '#e8a04a']];

// Obchod: police a bedna. L = lekce nebo ochoz se stejným rozhraním { locked }
export function crate(L, { goods = Object.keys(GOODS), changed = () => {} } = {}) {
  const have = []; const box = h('div.mj-crate'); const paint = () => { box.replaceChildren(...have.map((g, i) => h('button.mj-good', { 'aria-label': `Vrátit ${GOODS[g][3]}`, onclick: () => { if (L.locked) return; have.splice(i, 1); sfx.pop(); paint(); } }, h('span.emoji', GOODS[g][2])))); changed(have); };
  const shelf = h('div.mj-shelf', ...goods.map((g) => h('button.mj-good', { 'data-g': g, 'aria-label': GOODS[g][3], onclick: () => { if (L.locked || have.length > 7) return; have.push(g); sfx.pop(); paint(); } }, h('span.emoji', GOODS[g][2]))));
  return { box, shelf, have, clear() { have.length = 0; paint(); }, put(g) { have.push(g); paint(); }, fits: (o) => o.every(([n, g]) => have.filter((q) => q === g).length === n) && have.length === o.reduce((a, [n]) => a + n, 0) };
}

export const pleaseLesson = () => partsLesson(lesson({
  id: 'prosim', names: ['Prosím, nebo děkuji?', 'Objednávka z lodi', 'Teď objednáváš ty'], state: { when: 0, served: 0, asked: 0 },
  learned: 'Lekce je hotová. K majáku teď budou připlouvat lodě a budou si u tebe objednávat.', again: 'Prosím a děkuji se hodí v každé řeči.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L); const words = { please: 'Please!', thanks: 'Thank you!' };

  // ---- 1. Kdy se co říká ----
  function when(again) {
    const r = rounds(L, 0, 'when', WHEN.length); const scene = h('div.mj-scene'); const met = new Set(); let asking = false; const card = (k, p, label) => h('button.mu-card.mj-word.wide', { 'data-k': k, 'aria-label': label, onclick: () => { if (!L.locked) choose(k); } }, pic(lightPic(p))); const cards = [card('please', 'prosba', 'Prosím'), card('thanks', 'dik', 'Děkuji')]; const of = (k) => cards.find((c) => c.dataset.k === k);
    room.replaceChildren(scene, h('div.mu-cards.mj-cards', ...cards), r.count, L.foot); const set = (who, g, has) => scene.replaceChildren(h('span.emoji.mj-who', who), h(`span.mj-think${has ? '.has' : ''}`, h('span.emoji', GOODS[g][2])));
    async function choose(k) {
      const run = ++L.run; cards.forEach((c) => c.classList.toggle('on', c.dataset.k === k)); if (!await english(L, words[k]) || !L.alive(run)) return;
      if (!asking) { met.add(k); of(k).classList.add('met'); if (met.size === 2) { asking = true; ask(); } return; } const [good] = WHEN[r.k];
      if (k !== good) return void L.write(good === 'please' ? 'Tohle se říká, až když už něco máš. Zatím to jen chce.' : 'Tohle se říká, když něco chceš. Už to ale má.', 'premysli');
      L.locked = true; sfx.ok(); if (good === 'please') scene.querySelector('.mj-think').classList.add('has'); const more = r.won(); L.write('Ano, přesně tak.', 'napad'); await wait(1300); if (!L.alive(run)) return; if (more) { L.locked = false; return ask(); } offer('Další část ➜'); say('Když něco chceš, popros. Když to dostaneš, poděkuj. Námořníci to dělají stejně.', 'postoj');
    }
    function ask() { asking = true; cards.forEach((c) => c.classList.remove('on')); const [k, who, g, t] = WHEN[r.k]; set(who, g, k === 'thanks'); L.tips(['Má to už v ruce, nebo to teprve chce?', 'Ruka znamená prosím, srdíčko děkuji.', () => ['Řekne tohle.', of(k)]]); say(t, 'premysli'); }
    const start = () => { if (r.k) return ask(); L.tips(['Ťukni na ruku i na srdíčko.', () => ['Tuhle jsi ještě neslyšela.', cards.find((c) => !met.has(c.dataset.k))]]); say('Teď ty. Ťukni na obě kartičky a poslechni si je. Ruka je prosím, srdíčko je děkuji.', 'postoj'); };
    if (st.met1 && !again) return start(); set('🐼', 'cake', false);
    present([() => L.say('Panda by si dala dort. Anglicky poprosí.', 'postoj'), () => { of('please').classList.add('on'); return english(L, 'Please!'); }, () => { set('🐼', 'cake', true); of('please').classList.remove('on'); return L.say('Dort dostala. A poděkuje.', 'napad'); }, () => { of('thanks').classList.add('on'); return english(L, 'Thank you!'); }, () => wait(500)], () => { of('thanks').classList.remove('on'); st.met1 = 1; save(); start(); });
  }

  // ---- 2. Objednávky ----
  function serve(again) {
    const r = rounds(L, 1, 'served', ORDERS.length); const met = new Set(); let naming = false; const c = crate(L, { changed: (l) => { go.disabled = !l.length || naming; } }); const bay = h('div.mj-bay'); const go = h('button.btn.green', { onclick: () => { if (!L.locked) judge(); } }, 'Naložit ➜'); const ear = h('button.btn', { onclick: () => { if (!L.locked) { sfx.tap(); L.run++; english(L, order(ORDERS[r.k][1])); } } }, '👂 Ještě jednou'); const bar = h('div.mj-row', ear, go);
    room.replaceChildren(bay, c.shelf, bar, r.count, L.foot); let s = null; const arrive = (who, k) => { s = sailor({ boat: boat(...SAILS[k % 5]), who }); bay.replaceChildren(h('div.mj-port', s), c.box); };
    c.shelf.addEventListener('click', async (e) => { const g = e.target.closest('[data-g]')?.dataset.g; if (!naming || !g || L.locked) return; c.clear(); const run = ++L.run; if (g !== 'cake') met.add(g); c.shelf.querySelector(`[data-g=${g}]`).classList.add('met'); await english(L, GOODS[g][0]); if (met.size < 4 || !L.alive(run)) return; naming = false; c.shelf.querySelectorAll('.met').forEach((q) => q.classList.remove('met')); bar.hidden = false; deal(); });
    async function deal() { const [who, o] = ORDERS[r.k]; arrive(who, r.k); c.clear(); const run = ++L.run; L.tips(['Ťukni na ucho. Nejdřív zazní, kolik toho chce, potom co.', 'Zboží z bedny vrátíš ťuknutím.', () => [`Chce ${cz(o)}.`, c.shelf.querySelector(`[data-g=${o[0][1]}]`)]]); if (!await say(r.k ? r.k === 4 ? 'Pozor, sova chce dvě různé věci.' : 'Připlouvá další loď.' : 'Připlouvá loď. Poslechni si, co by chtěla, a dej to do bedny.', 'postoj') || !L.alive(run)) return; english(L, order(o)); }
    async function judge() {
      const o = ORDERS[r.k][1]; const run = ++L.run; L.locked = true; const groups = {}; for (const [i, g] of c.have.entries()) { groups[g] = (groups[g] || 0) + 1; c.box.children[i].classList.add('now'); await english(L, EN[groups[g]], 'postoj'); if (!L.alive(run)) return; c.box.children[i].classList.remove('now'); }
      if (!c.fits(o)) { L.write('Námořník bednu přepočítal a něco nesedí. Poslechni si ho ještě jednou.', 'premysli'); await english(L, `No, no. ${order(o)}`); if (L.alive(run)) L.locked = false; return; }
      sfx.ok(); s.classList.add('happy'); const more = r.won(); await english(L, 'Thank you! Goodbye!', 'napad'); await wait(500); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Obsloužila jsi pět lodí a každé jsi rozuměla.', 'napad');
    }
    const start = () => { if (r.k) return deal(); naming = true; bar.hidden = true; bay.replaceChildren(); L.tips(['Ťukni na každé zboží. Dort už znáš.', () => ['Tohle jsi ještě neslyšela.', [...c.shelf.children].find((q) => !met.has(q.dataset.g) && q.dataset.g !== 'cake')]]); say('Teď ty. Nejdřív si ťukni na zboží a poslechni si, jak se jmenuje.', 'postoj'); };
    if (st.met2 && !again) return start(); bar.hidden = true; arrive('🐼', 4);
    present([() => L.say('Panda si objednává.', 'postoj'), () => english(L, order([[2, 'cake']])), () => L.say('Chce dva dorty. Dám je do bedny.', 'premysli'), () => { c.put('cake'); sfx.pop(); return wait(600); }, () => { c.put('cake'); sfx.pop(); return wait(600); }, () => { s.classList.add('happy'); return english(L, 'Thank you!', 'napad'); }], () => { c.clear(); st.met2 = 1; save(); start(); });
  }

  // ---- 3. Bibi si objedná sama: co chce, to si vybere ----
  function ask(again) {
    const N = 3; const r = rounds(L, 2, 'asked', N); const c = crate(L, { changed: (l) => { ok.disabled = !l.length || l.length > 4; if (l.length > 4) L.write('Tolik toho neunesu. Vyber si nejvýš čtyři věci.', 'premysli'); } }); const desk = h('div.mj-desk'); const ok = h('button.btn.green', { disabled: true, onclick: () => { if (!L.locked) talk(); } }, 'Tohle chci ➜'); room.replaceChildren(c.box, c.shelf, desk, r.count, L.foot);
    const mine = () => { const m = new Map(); for (const g of c.have) m.set(g, (m.get(g) || 0) + 1); return [...m].map(([g, n]) => [n, g]); };
    const deal = () => { c.clear(); c.box.classList.remove('full'); desk.replaceChildren(ok); c.shelf.hidden = false; L.tips(['Vyber si z police, na co máš chuť.', () => ['Až budeš mít vybráno, ťukni sem.', ok]]); say(r.k ? 'Co by sis dala teď?' : 'Teď ty. Dneska obsluhuju já. Vyber si, co bys chtěla.', 'postoj'); };
    async function talk() {
      const o = mine(); const run = ++L.run; sfx.tap(); L.helping(null); c.shelf.hidden = true; L.locked = true; L.write('Objednávka zní takhle.', 'maluje'); await english(L, order(o)); if (!L.alive(run)) return; L.write('Řekni to nahlas.', 'premysli');
      desk.replaceChildren(speakUp(L, { en: order(o), async done() { const my = ++L.run; desk.replaceChildren(); c.box.classList.add('full'); sfx.ok(); await english(L, 'Here you are!', 'napad'); if (!L.alive(my)) return; L.write('Dostala jsi to. Co se teď říká?', 'premysli'); desk.replaceChildren(speakUp(L, { en: 'Thank you!', async done() { const q = ++L.run; desk.replaceChildren(); const more = r.won(); await english(L, 'You are welcome!', 'napad'); await wait(400); if (!L.alive(q)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Mám hotovo'); say('Objednala sis anglicky a poděkovala. To zvládneš i v cizině.', 'napad'); } })); } }));
    }
    if (st.met3 && !again) return deal(); desk.replaceChildren(); c.put('cake'); c.shelf.hidden = true;
    present([() => L.say('Já bych si dal dort. Řeknu si o něj.', 'postoj'), () => english(L, order([[1, 'cake']])), () => { c.box.classList.add('full'); sfx.ok(); return wait(700); }, () => english(L, 'Thank you!', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [when, serve, ask];
});
