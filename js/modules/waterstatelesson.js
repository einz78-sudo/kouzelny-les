// Lekce Led, voda, pára: uzavřená sklenice v mrazáku, v pokoji a na vařiči, příběhy vody a třídění. Sklenice (glass) je i ve volném hraní.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx, note } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, slots, carrier } from '../musickit.js';
import { skyPic } from '../sky-art.js';
import { lesson, face } from '../skyschool.js';

const HEAT = [['❄️', 'Mrazák', 0], ['🏠', 'Pokoj', 2], ['🔥', 'Vařič', 4]]; const NAMES = ['led', 'led taje', 'voda', 'voda se vaří', 'pára'];
// Sklenice se mění po krocích 0 led, 1 taje, 2 voda, 3 vaří se, 4 pára podle toho, kam ji Bibi postaví. changed(krok, klid) = kde je a jestli už se nemění
export function glass({ changed = () => {}, allowed = () => true, pace = 1300 } = {}) {
  let s = 0; let to = 0; let run = 0; const pics = [0, 1, 2, 3, 4].map((k) => h('img', { src: skyPic(`voda${k}`), alt: '', draggable: 'false' })); const tag = h('b.hv-tag'); const jar = h('div.hv-jar', ...pics);
  const keys = HEAT.map(([e, t, goal], i) => h(`button.btn.hv-heat.h${i}`, { onclick: () => { if (!allowed()) return; sfx.tap(); turn(goal); } }, h('span.emoji', e), t)); const el = h('div.hv-kitchen', h('div.hv-shelf', jar, tag), h('div.hv-row', ...keys));
  const look = () => { pics.forEach((p, k) => p.classList.toggle('on', k === s)); tag.textContent = NAMES[s]; el.dataset.heat = to; keys.forEach((b, i) => b.classList.toggle('on', HEAT[i][2] === to)); };
  async function turn(goal) { to = goal; const my = ++run; look(); if (s === to) return changed(s, true); while (s !== to) { await wait(pace); if (my !== run || !el.isConnected) return; s += Math.sign(to - s); look(); note(s < 2 ? 900 : s > 2 ? 420 : 640, 0, 0.18, 'sine', 0.1); changed(s, s === to); } }
  return { el, keys, turn, set(k) { run++; s = to = k; look(); }, step: () => s };
}
const GOALS = [[2, 0, 'Ve sklenici je voda. Udělej z ní led.'], [2, 4, 'A teď udělej z vody páru.'], [4, 2, 'Je tam jen pára. Dokážeš z ní udělat zase vodu?'], [4, 0, 'Poslední úkol: z páry až led. Kudy to půjde?']];
const TALES = [['tani0', 'tani1', 'tani2', 'tani3'], ['voda0', 'voda2', 'voda3', 'voda4'], ['kolobeh0', 'kolobeh1', 'kolobeh2', 'kolobeh3']];
const KINDS = { led: ['Led a sníh', 'voda0'], voda: ['Voda', 'voda2'], para: ['Pára', 'voda4'] };
const REAL = [['⛄', 'led', 'Sněhulák'], [skyPic('hrnec'), 'para', 'Hrnec na plotně'], ['🌧️', 'voda', 'Déšť'], [skyPic('rampouch'), 'led', 'Rampouch'], ['🏞️', 'voda', 'Řeka'], [skyPic('hrnek'), 'para', 'Horký čaj']];

export const waterStateLesson = () => partsLesson(lesson({
  id: 'voda', names: ['Mrazák a vařič', 'Příběhy vody', 'Kde to najdeš?'], state: { goals: 0, tales: 0, real: 0 },
  learned: 'Lekce je hotová. Sklenice s vodou na tebe čeká v laboratoři.', again: 'Led, voda i pára jsou pořád voda. Jen podle toho, jestli je jí zima, nebo horko.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  // ---- 1. Měnit vodu teplem a zimou ----
  function change(again) {
    const r = rounds(L, 0, 'goals', GOALS.length); let want = null; let tried = 0;
    const g = glass({ allowed: () => !L.locked, changed(s, calm) { if (want === null || L.locked) return; if (calm && s === want) return void hit(); if (calm) { tried++; if (tried > 1) say('Tohle ještě není ono. Potřebuje sklenice teplo, nebo zimu?', 'premysli'); } } });
    room.replaceChildren(g.el, r.count, L.foot);
    async function hit() { L.locked = true; L.helping(null); sfx.ok(); const run = ++L.run; const more = r.won(); await say(['Voda zmrzla na led.', 'Voda se vypařila. Je z ní pára.', 'Pára vychladla a na skle jsou zase kapky vody.', 'Pára, voda, led. Je to pořád ta samá voda.'][r.k - 1], 'napad'); await wait(600); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Sklenice byla celou dobu zavřená. Nic nepřibylo a nic se neztratilo.', 'postoj'); }
    const deal = () => { const [from, to, t] = GOALS[r.k]; want = null; g.set(from); want = to; tried = 0; say(t, 'postoj'); L.tips(['Kam sklenici postavíš: do zimy, do pokoje, nebo na teplo?', 'Zima dělá z vody led, horko dělá z vody páru.', () => ['Zkus tohle místo.', g.keys[to / 2]]]); };
    if (st.met1 && !again) return deal(); g.set(0);
    present([() => L.say('Ve sklenici je led. Postavím ji do teplého pokoje.', 'maluje'), async () => { await g.turn(2); return wait(500); }, () => L.say('Led roztál a je z něj voda. U vařiče musí být vždycky dospělý, tady ho můžeš zkoušet sama.', 'napad')], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Seřadit obrázky, jak šly za sebou ----
  function tales(again) {
    const r = rounds(L, 1, 'tales', TALES.length); const row = h('div.hv-line'); const bank = h('div.mu-bank.hv-tray', { 'data-spot': 'bank' }); room.replaceChildren(row, bank, r.count, L.foot);
    const card = (id) => h('button.hv-pict', { 'data-id': id, 'aria-label': 'Obrázek' }, h('img', { src: skyPic(id), alt: '', draggable: 'false' }));
    function lay(list, loose) { const spots = list.map((_, i) => h('div.hv-slot', { 'data-spot': i }, h('i', i + 1))); row.replaceChildren(...spots); const own = loose.map(card); bank.replaceChildren(...own); return { spots, own }; }
    function deal() {
      const list = TALES[r.k]; let mix = shuffle(list); if (mix.join() === list.join()) mix = mix.reverse(); const { spots, own } = lay(list, mix);
      const s = slots(L, { spots, bank, tap: () => sfx.pop(), async settled(on) {
        sfx.pop(); if (!s.full()) return; const run = ++L.run; const off = list.map((id, i) => on[i].dataset.id !== id); spots.forEach((q, i) => q.classList.toggle('off', off[i])); if (off.some(Boolean)) { say('Projdi si příběh od začátku. Co se muselo stát dřív?', 'premysli'); await wait(1600); spots.forEach((q) => q.classList.remove('off')); return; }
        L.locked = true; L.helping(null); sfx.ok(); const more = r.won(); await say(['Sněhulák pomalu roztál.', 'Z ledu voda a z vody pára.', 'Slunce vodu ohřeje, pára vystoupá, udělá mrak a z mraku prší. A zase znovu.'][r.k - 1], 'napad'); await wait(700); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜');
      } }); own.forEach(s.add); say(['Co se dělo se sněhulákem? Seřaď obrázky od začátku.', 'Teď je ve sklenici led a stojí na vařiči. Seřaď, co se stalo.', 'Tohle se děje venku pořád dokola. Začni sluncem nad rybníkem.'][r.k], 'postoj'); L.tips(['Který obrázek byl první?', 'Podívej se, čeho ubývá a čeho přibývá.', () => ['Na začátek patří tenhle.', own.find((c) => c.dataset.id === list[0])]]);
    }
    if (st.met2 && !again) return deal(); const { spots, own } = lay(['voda2', 'voda0'], ['voda0', 'voda2']);
    present([() => L.say('Sklenice s vodou stála přes noc v mrazáku. Co bylo první?', 'premysli'), () => { spots[0].append(own[1]); sfx.pop(); return wait(700); }, () => { spots[1].append(own[0]); sfx.pop(); return wait(500); }, () => L.say('Nejdřív voda, potom led.', 'napad')], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Led, voda a pára kolem nás ----
  function real(again) {
    const r = rounds(L, 2, 'real', 1); const bank = h('div.mu-one', { 'data-spot': 'bank' }); let queue = []; let open = false; const baskets = Object.entries(KINDS).map(([k, [t, p]]) => h('div.mu-basket.mn-fam', { 'data-spot': k }, h('b', t), h('img', { src: skyPic(p), alt: '' }), h('div.mu-in'))); room.replaceChildren(h('div.mu-baskets', ...baskets), bank, r.count, L.foot);
    const item = ([p, k, name]) => h('button.mn-item', { 'data-k': k, 'aria-label': name }, face(p)); const of = (k) => baskets.find((b) => b.dataset.spot === k).querySelector('.mu-in');
    const carry = carrier(L, { tap: () => sfx.pop(), drop(el, s) { if (s === bank || el.closest('[data-spot]') === s) return; s.querySelector('.mu-in').append(el); el.classList.remove('off'); sfx.pop(); if (!bank.children.length) { if (queue.length) hand(); else check(); } } }); const hand = () => bank.append(carry.add(item(queue.shift())));
    async function check() {
      const run = ++L.run; const off = [...room.querySelectorAll('.mn-item')].filter((e) => e.dataset.k !== e.closest('[data-spot]').dataset.spot); off.forEach((e) => e.classList.add('off')); if (off.length) { if (!open) { open = true; L.tips(['Je to tvrdé a studené, teče to, nebo to stoupá nahoru?', () => ['Tahle věc patří jinam.', off[0]]]); } return void say('Něco sem nepatří. Je to studené a tvrdé, teče to, nebo to stoupá nahoru?', 'premysli'); }
      L.locked = true; L.helping(null); sfx.ok(); r.won(); await say('Voda umí být tvrdá jako led, téct jako řeka i stoupat jako pára.', 'napad'); if (L.alive(run)) offer('Hotovo ➜');
    }
    const deal = () => { queue = [...REAL]; open = false; baskets.forEach((b) => b.querySelector('.mu-in').replaceChildren()); bank.replaceChildren(); hand(); say('Kam patří tohle? Přetáhni obrázek do košíku.', 'postoj'); L.tips(['Je to tvrdé a studené, teče to, nebo to stoupá nahoru?']); };
    if (st.met3 && !again) return deal(); const ice = item(['🧊', 'led', 'Kostka ledu']); bank.replaceChildren(ice);
    present([() => L.say('Vodu potkáváš všude, jen pokaždé vypadá jinak.', 'postoj'), () => { of('led').append(ice); sfx.pop(); return wait(400); }, () => L.say('Kostka z mrazáku je led.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [change, tales, real];
});
