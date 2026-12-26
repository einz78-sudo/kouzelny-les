// Lekce Čtyři roční období: co kam patří, období stále dokola a co se do okna zatoulalo. Okno (seasonWindow) je i ve volném hraní.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, slots, carrier } from '../musickit.js';
import { skyPic, SEASONS } from '../sky-art.js';
import { lesson, face, percent } from '../skyschool.js';

const NAME = Object.fromEntries(SEASONS);
export const seasonPane = (k, ...more) => h(`div.hv-season.${k}`, { 'data-season': k }, h('img', { src: skyPic(k), alt: NAME[k], draggable: 'false' }), ...more);
const SORT = [['🌷', 'jaro', 'Tulipán'], ['🏖️', 'leto', 'Pláž'], ['🎃', 'podzim', 'Dýně'], [skyPic('rukavice'), 'zima', 'Rukavice'], ['🐥', 'jaro', 'Kuřátko'], [skyPic('drak'), 'podzim', 'Papírový drak'], ['🍦', 'leto', 'Zmrzlina'], ['⛄', 'zima', 'Sněhulák']];
const RING = [['jaro', 'leto', 'podzim', 'zima'], ['podzim', 'zima', 'jaro', 'leto']]; const MONTHS = [['leden', 'zima'], ['duben', 'jaro'], ['červenec', 'leto'], ['říjen', 'podzim']];
// Co se do okna zatoulalo: [období, co tam patří, co ne, proč]
const ODD = [['leto', ['☀️', '🍓', '🌻'], '❄️', 'Sníh v létě roztaje.'], ['zima', ['🧊', '❄️', '⛄'], '🦋', 'Motýla v zimě venku nepotkáš.'], ['podzim', ['🌰', '🍄', '🍎'], '🌷', 'Tulipány kvetou na jaře.'], ['jaro', ['🌸', '🐝', '🐥'], '🎃', 'Dýně dozrávají na podzim.']]; const AT = [[24, 34], [78, 30], [26, 78], [76, 76]];

export const seasonLesson = () => partsLesson(lesson({
  id: 'obdobi', names: ['Co kam patří', 'Pořád dokola', 'Co se sem zatoulalo?'], state: { sorted: 0, rings: 0, odd: 0 },
  learned: 'Lekce je hotová. Ve hvězdárně teď máš okno, za kterým můžeš měnit roční období.', again: 'Jaro, léto, podzim, zima. A pak zase jaro.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L); const thing = ([p, k, name]) => h('button.mn-item', { 'data-k': k, 'aria-label': name }, face(p));

  // ---- 1. Věci do čtyř oken ----
  function sort(again) {
    const r = rounds(L, 0, 'sorted', 1); const bank = h('div.mu-one', { 'data-spot': 'bank' }); let queue = []; const panes = SEASONS.map(([k, t]) => { const p = seasonPane(k, h('b', t), h('div.mu-in')); p.dataset.spot = k; return p; }); room.replaceChildren(h('div.hv-panes', ...panes), bank, r.count, L.foot);
    const carry = carrier(L, { tap: () => sfx.pop(), drop(el, s) { if (s === bank || el.closest('[data-spot]') === s) return; s.querySelector('.mu-in').append(el); el.classList.remove('off'); sfx.pop(); if (!bank.children.length) { if (queue.length) hand(); else check(); } } }); const hand = () => bank.append(carry.add(thing(queue.shift())));
    async function check() { const run = ++L.run; const off = [...room.querySelectorAll('.mn-item')].filter((e) => e.dataset.k !== e.closest('[data-spot]').dataset.spot); off.forEach((e) => e.classList.add('off')); if (off.length) return void say('Něco je u jiného okna. Je venku teplo, nebo zima, když tohle potkáš?', 'premysli'); L.locked = true; L.helping(null); sfx.ok(); r.won(); await say('Každé období má svoje věci.', 'napad'); if (L.alive(run)) offer('Další část ➜'); }
    const deal = () => { queue = [...SORT]; panes.forEach((p) => p.querySelector('.mu-in').replaceChildren()); bank.replaceChildren(); hand(); say('Kdy tohle potkáš? Přetáhni obrázek k oknu.', 'postoj'); L.tips(['Je venku teplo, nebo zima, když tohle potkáš?', 'Podívej se na stromy v oknech. Na jaře kvetou, na podzim jim padá listí.']); };
    if (st.met1 && !again) return deal(); const nut = thing(['🌰', 'podzim', 'Oříšek']); bank.replaceChildren(nut);
    present([() => L.say('Ve všech oknech je tentýž strom, pokaždé v jiném období.', 'maluje'), () => L.say('Oříšky sbíráme, když padá listí.', 'premysli'), () => { panes[2].querySelector('.mu-in').append(nut); sfx.pop(); return wait(600); }, () => L.say('Oříšek patří k podzimu.', 'napad')], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Kolečko období, nakonec měsíce ----
  function ring(again) {
    const n = RING.length + 1; const r = rounds(L, 1, 'rings', n); const wheel = h('div.hv-wheel'); const bank = h('div.mu-bank.hv-tray', { 'data-spot': 'bank' }); room.replaceChildren(wheel, bank, r.count, L.foot);
    const pict = (k) => h('button.hv-pict', { 'data-k': k, 'aria-label': NAME[k] }, h('img', { src: skyPic(k), alt: '', draggable: 'false' }), h('b', NAME[k]));
    function deal() {
      const months = r.k === RING.length; const list = months ? MONTHS.map(([, k]) => k) : RING[r.k]; const spots = list.map((k, i) => { const s = h(`div.hv-slot${months ? '.month' : ''}`, { 'data-spot': i }); if (months) s.append(h('img', { src: skyPic(k), alt: NAME[k] })); return s; }); let own; let from = 0;
      if (months) { own = MONTHS.map(([m, k]) => h('button.hv-word', { 'data-k': k, 'aria-label': m }, m)); bank.replaceChildren(...shuffle(own)); } else { from = 1; own = list.slice(1).map(pict); spots[0].append(pict(list[0])); spots[0].classList.add('given'); delete spots[0].dataset.spot; bank.replaceChildren(...shuffle(own)); }
      wheel.replaceChildren(...spots.flatMap((s, i) => (i ? [h('span.hv-arrow', '➜'), s] : [s])), ...(months ? [] : [h('span.hv-arrow.loop', '🔁')])); if (months) wheel.querySelectorAll('.hv-arrow').forEach((e) => e.remove());
      const s = slots(L, { spots: spots.slice(from), bank, tap: () => sfx.pop(), async settled() {
        sfx.pop(); const inside = spots.map((q) => q.querySelector('button')); if (inside.some((q) => !q)) return; const run = ++L.run; const off = list.map((k, i) => inside[i].dataset.k !== k); spots.forEach((q, i) => q.classList.toggle('off', off[i])); if (off.some(Boolean)) { say(months ? 'Některý měsíc je u jiného stromu. Kdy máš narozeniny a kdy jsou Vánoce?' : 'Co přijde, když jedno období skončí? Zkus to prohodit.', 'premysli'); await wait(1600); spots.forEach((q) => q.classList.remove('off')); return; }
        L.locked = true; L.helping(null); sfx.ok(); const more = r.won(); await say(['Jaro, léto, podzim, zima. A pak zase jaro!', 'Období jdou pořád stejně, ať začneš kdekoli.', 'I měsíce už mají svůj strom.'][r.k - 1], 'napad'); await wait(700); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜');
      } }); if (from) spots.slice(1).forEach((q, i) => { q.dataset.spot = i; }); own.forEach(s.add); say([`Začíná jaro. Co přijde po něm?`, 'Teď začínáme podzimem. Jak to půjde dál?', 'Přečti si jména měsíců a dej každý ke stromu.'][r.k], 'postoj'); L.tips([months ? 'V lednu bývá sníh a v červenci prázdniny.' : 'Podívej se na strom. Má květy, jablka, barevné listí, nebo nic?', () => ['Tenhle patří na první volné místo.', own.find((c) => c.parentNode === bank && c.dataset.k === list.find((k, i) => !spots[i].querySelector('button'))) || own[0]]]);
    }
    if (st.met2 && !again) return deal(); const s = [h('div.hv-slot', pict('zima')), h('div.hv-slot')]; wheel.replaceChildren(s[0], h('span.hv-arrow', '➜'), s[1]); const spring = pict('jaro'); bank.replaceChildren(spring);
    present([() => L.say('Teď je zima. Sníh roztaje a na stromě se objeví květy.', 'premysli'), () => { s[1].append(spring); sfx.pop(); return wait(600); }, () => L.say('Po zimě přijde jaro.', 'napad')], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Jedna věc v okně nemá co dělat ----
  function odd(again) {
    const r = rounds(L, 2, 'odd', ODD.length); const pane = h('div.hv-solo.sq'); room.replaceChildren(pane, r.count, L.foot);
    const lay = (k, items, tap) => { const p = seasonPane(k); items.forEach((e, i) => { const b = h('button.hv-stray', { 'data-e': e, 'aria-label': 'Obrázek', style: `left:${percent(AT[i][0])};top:${percent(AT[i][1])}`, onclick: () => tap(e, b) }, face(e)); p.append(b); }); pane.replaceChildren(p); return p; };
    function deal() {
      const [k, good, bad, why] = ODD[r.k]; const p = lay(k, shuffle([...good, bad]), async (e, b) => {
        if (L.locked) return; const run = ++L.run; sfx.pop(); if (e !== bad) { b.classList.remove('nudge'); void b.offsetWidth; b.classList.add('nudge'); return void say('Tohle sem patří. Hledej dál.', 'premysli'); }
        L.locked = true; L.helping(null); b.classList.add('away'); sfx.ok(); const more = r.won(); await say(why, 'napad'); await wait(600); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Hotovo ➜');
      }); say(r.k ? 'A co nepatří sem?' : 'V okně je léto. Jedna věc se sem zatoulala. Která?', 'postoj'); L.tips(['Podívej se nejdřív na strom. Které je období?', () => ['Tohle sem nepatří.', p.querySelector(`[data-e="${bad}"]`)]]);
    }
    if (st.met3 && !again) return deal(); const p = lay('jaro', ['🌺', skyPic('rukavice')], () => {});
    present([() => L.say('Za oknem je jaro. Ale něco mi tu nesedí.', 'premysli'), () => { p.querySelectorAll('.hv-stray')[1].classList.add('away'); sfx.pop(); return wait(700); }, () => L.say('Teplé rukavice patří k zimě.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [sort, ring, odd];
});
