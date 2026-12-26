// Lekce Noty pro rytmus: kartičky z lekce Rytmus dostanou skutečné noty, Bibi podle nich hraje a zapíše, co slyší.
// Délku ukazují stužky: dlouhá nota má dvakrát delší stužku než krok. Podle nich se dá všechno zkontrolovat.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { drum, now, lag, until } from '../tones.js';
import { play as tone, preloadInstruments } from '../instruments.js';
import { fresh, isOld, morePairNotes, moreReads, moreWrites } from '../music-tasks.js';
import { lesson, sparing, rounds, slots, measures, pic, quiet } from '../musickit.js';
import { CARD, cardPic, ribbon, onsets, beats, sameRhythm } from '../notes.js';

const BEAT = 0.68;
// Co která značka znamená: Hraník to vysvětlí na začátku a potom je to pořád po ruce pod tlačítkem.
const MEAN = { krok: ['1 doba', 'Krok je plná hlavička s nožičkou. Zní jednu dobu.'], beh: ['2 rychlé v 1 době', 'Běh jsou dvě spojené noty. Zazní dvakrát rychle za sebou.'], dlouha: ['2 doby', 'Dlouhá nota má prázdnou hlavičku. Zní dvě doby, jako dva kroky.'], pst: ['1 doba ticha', 'Tahle vlnka je ticho. Jednu dobu nic nehraje.'] };
const PAIR1 = [[['beh'], ['dlouha'], ['pst']], [['dlouha'], ['krok'], ['beh']], [['krok', 'beh'], ['beh', 'krok'], ['krok', 'pst'], ['dlouha']]]; // první kolo podle stužek, další podle sluchu
const DEMO = ['krok', 'beh', 'dlouha']; const READ1 = [['krok', 'krok', 'dlouha'], ['beh', 'krok', 'beh', 'krok'], ['dlouha', 'beh', 'krok'], ['krok', 'pst', 'beh', 'krok']];
const WRITE_DEMO = ['krok', 'krok', 'krok', 'pst']; const WRITE1 = [['krok', 'dlouha', 'krok'], ['beh', 'krok', 'dlouha'], ['krok', 'pst', 'beh', 'krok']];

export const notesLesson = () => partsLesson(lesson({
  id: 'noty', names: ['Kartičky a noty', 'Zahraj noty', 'Napiš, co slyšíš'], state: { matched: 0, read: 0, wrote: 0 },
  learned: 'Lekce je hotová. V altánu si teď napíšeš rytmus, který hraje pořád dokola.', again: 'Podle tvaru noty poznáš, jak dlouho zní.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L); preloadInstruments();
  const blow = (list, at = now() + 0.05) => { for (const [t, d] of onsets(list)) tone('trubka', 7, at + t * BEAT, d * BEAT * 0.92, 1.5); return beats(list) * BEAT; };

  const legend = (tap) => { const by = Object.fromEntries(Object.entries(MEAN).map(([c, [short]]) => [c, h('button.mn-mean', { 'aria-label': `${CARD[c].name}: ${short}`, onclick: () => tap(c) }, cardPic(c), h('b', CARD[c].name), ribbon(c, 2), h('span', short))])); return { by, el: h('div.mn-legend', ...Object.values(by)) }; };
  const light = (g, c) => { for (const [k, q] of Object.entries(g.by)) q.classList.toggle('on', k === c); };
  const book = h('button.btn.mn-book', { onclick: () => {
    if (L.locked || L.screen.querySelector('.mn-over')) return; sfx.tap(); let t = 0; const g = legend((c) => { light(g, c); clearTimeout(t); t = setTimeout(() => light(g), blow([c]) * 1000); });
    const over = h('div.mn-over', { onclick: (e) => { if (e.target === over) over.remove(); } }, h('div.mn-sheet2', h('h2', 'Co znamená která nota'), g.el, h('button.btn.green', { onclick: () => { sfx.tap(); over.remove(); } }, 'Rozumím'))); L.screen.append(over);
  } }, '📖 ', h('span', 'Co znamená která nota')); book.setAttribute('aria-label', 'Co znamená která nota'); L.foot.append(book);

  // ---- 1. Jak dlouho nota zní ----
  function match(again) {
    const PAIR = fresh(L, 0, PAIR1, morePairNotes); const r = rounds(L, 0, 'matched', PAIR.length); const top = h('div.mn-pairs'); const bank = h('div.mu-bank.mn-notes', { 'data-spot': 'bank' }); room.replaceChildren(top, bank, r.count, L.foot); let b = null; let boxes = []; let open = false; let set = [];
    const note = (list) => h('button.mn-note', { 'data-c': list.join(), 'aria-label': list.map((c) => CARD[c].name).join(', '), style: `--d:${Math.min(1.5, list.length)}` }, cardPic(list), ribbon(list, 2));
    function lay(want, loose, ear) {
      open = false; set = want; const spots = want.map((_, i) => h('div.mn-spot.big', { 'data-spot': i }));
      boxes = want.map((list) => { const q = h(`button.mn-sound${ear ? '.ear' : ''}`, { 'aria-label': 'Poslechnout', onclick: () => { if (!L.locked) hear(q, list); } }, ear ? h('span', '👂') : null, ribbon(list, 2)); return q; });
      top.replaceChildren(...want.map((_, i) => h('div.mu-pair', boxes[i], spots[i]))); const own = loose.map(note); bank.replaceChildren(...own); top.parentNode.classList.remove('mn-told'); b = slots(L, { spots, bank, settled, tap: (el) => blow(el.dataset.c.split(',')) }); own.forEach(b.add); return { spots, own };
    }
    function hear(q, list) { q.classList.add('on'); setTimeout(() => q.classList.remove('on'), blow(list) * 1000); }
    async function settled(on, at) {
      L.hideNext(); const run = ++L.run; if (at != null) { hear(boxes[at], set[at]); await wait(beats(set[at]) * BEAT * 1000 + 250); if (!L.alive(run)) return; } if (!b.full()) return; open = true; room.classList.add('mn-told');
      if (!set.every((l, i) => l.join() === on[i].dataset.c)) return void say('Podívej se na stužky pod notami. Která není stejná jako nahoře? Přetáhni ji na jiné místo.', 'premysli');
      L.locked = true; const more = r.won(); await say('Ano, zní stejně dlouho.', 'napad'); await wait(500); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Dlouhá nota má prázdnou hlavičku. Vejdou se do ní dva kroky.', 'postoj');
    }
    const deal = () => { room.classList.remove('mn-told'); const s = shuffle(PAIR[r.k]); let o = shuffle(s); if (o.join() === s.join()) o = o.reverse(); const own = lay(s, o, r.k > 0).own; L.tips(['Poslouchej, jak dlouho to zní a kolikrát se to ozve.', 'Prázdná hlavička je dlouhá nota. Dvě spojené noty jsou běh.', () => ['Tahle dvojice patří k sobě.', own.find((q) => q.dataset.c === s[0].join()), boxes[0]]]); say(['Teď ty. Dej každou notu pod stejně dlouhou stužku.', 'Teď stužky nevidíš. Ťukni na ucho a najdi notu, která zní stejně.', 'A teď po dvou notách.'][r.k], 'postoj'); };
    if (st.met1 && !again) return deal();
    const g = legend(() => {}); const parts = [...room.children]; let demo = null; room.replaceChildren(g.el, L.foot);
    present([() => L.say('Krok, běh a ticho znáš z rytmu. Takhle je píšou hudebníci.', 'postoj'),
      ...Object.keys(MEAN).flatMap((c) => [() => { light(g, c); return L.say(MEAN[c][1], c === 'dlouha' ? 'napad' : 'postoj'); }, () => wait(blow([c]) * 1000 + 350)]),
      () => { room.replaceChildren(...parts); demo = lay([['krok']], [['krok']]); room.classList.add('mn-told'); return L.say('Ke stužce patří nota, která zní stejně dlouho.', 'maluje'); },
      () => { hear(boxes[0], ['krok']); return wait(1000); }, () => { demo.spots[0].append(demo.own[0]); sfx.pop(); return wait(700); }], () => { room.replaceChildren(...parts); st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Čtení rytmu z not. Bibi ho zahraje bez ukázky, poslech je jen na pomoc. ----
  function read(again) {
    const READ = fresh(L, 1, READ1, moreReads); const old = isOld(L, 1); const r = rounds(L, 1, 'read', READ.length); const row = h('div.mn-read'); const mine = h('div.mu-beats.mine', { 'aria-label': 'Tvůj rytmus' }); let taps = []; let timer = 0; let list = [];
    const btn = h('button.mu-drum', { 'aria-label': 'Bubínek' }, pic('img/hudba/buben.webp')); const flash = () => { btn.classList.remove('hit'); void btn.offsetWidth; btn.classList.add('hit'); };
    const lay = (l) => { list = l; taps = []; clearTimeout(timer); mine.replaceChildren(); row.replaceChildren(...l.map((c) => h('span.mn-note.flat', { style: `--d:${CARD[c].d}` }, cardPic(c)))); };
    const dots = (ts) => mine.replaceChildren(...ts.map((t) => h('i', { style: `left:calc(${(t / beats(list)) * 100}% + 12px)` })));
    const hit = () => { if (L.locked) return; drum(); flash(); const want = onsets(list).map(([t]) => t); if (taps.length >= want.length) taps = []; taps.push(now()); clearTimeout(timer); dots(taps.map((t) => Math.min(beats(list) - 0.3, (t - taps[0]) / BEAT + want[0]))); if (taps.length === want.length) { L.run++; timer = setTimeout(judge, 650); } else timer = setTimeout(() => { if (room.isConnected && !L.locked && taps.length) { taps = []; say('Ještě tam nějaké noty zbyly. Zkus to od začátku.', 'premysli'); } }, 3500); };
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(); }); btn.addEventListener('keydown', (e) => { if (e.key === ' ' && !e.repeat) hit(); });
    async function beat(run) { const from = now() + 0.15; let t = 0; for (const [i, c] of list.entries()) { CARD[c].hits.forEach(([a]) => drum(from + (t + a) * BEAT)); await until(from + t * BEAT + lag()); if (!L.alive(run)) return false; [...row.children].forEach((q, k) => q.classList.toggle('now', k === i)); if (CARD[c].hits.length) flash(); t += CARD[c].d; } await until(from + t * BEAT); [...row.children].forEach((q) => q.classList.remove('now')); return L.alive(run); }
    async function judge() {
      if (!room.isConnected || L.locked) return; const want = onsets(list).map(([t]) => t); const unit = (taps.at(-1) - taps[0]) / (want.at(-1) - want[0]); dots(taps.map((t) => (t - taps[0]) / unit + want[0]));
      if (!sameRhythm(taps, want)) { taps = []; return void say('Tečky jsou tvoje údery. Patří na začátek každé noty. Zkus to znovu.', 'premysli'); }
      L.locked = true; const run = ++L.run; const more = r.won(); await say('Zahrála jsi přesně to, co je napsané.', 'napad'); await wait(400); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Umíš číst rytmus. A pamatuj, i ticho má svou značku.', 'postoj');
    }
    const help = h('button.btn.mu-more', { onclick: async () => { if (L.locked) return; clearTimeout(timer); taps = []; mine.replaceChildren(); const run = ++L.run; await beat(run); } }, '👂 Poslechnout');
    room.replaceChildren(h('div.mn-sheet', row, mine), btn, help, r.count, L.foot);
    const deal = () => { lay(READ[r.k]); L.tips(['Krok je jeden úder, běh jsou dva rychlé za sebou.', 'U dlouhé noty a u ticha počkej, než ťukneš dál.', () => ['Poslechni si, jak to má znít.', help]]); say(old && r.k ? (READ[r.k].includes('pst') ? 'Pozor na ticho. Tam neťukej.' : 'A tenhle rytmus?') : ['Teď ty. Zaťukej na bubínek, co je napsané. U dlouhé noty počkej.', 'Tady jsou dva běhy.', 'Tahle začíná dlouhou notou.', 'Pozor na ticho. Tam neťukej.'][r.k], 'postoj'); };
    if (st.met2 && !again) return deal();
    lay(DEMO); present([() => L.say('Přečtu tyhle noty na bubínek. Krok, běh a dlouhá.', 'maluje'), () => beat(L.run), () => wait(300), () => beat(L.run)], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Zápis podle sluchu ----
  function write(again) {
    const WRITE = fresh(L, 2, WRITE1, moreWrites); const r = rounds(L, 2, 'wrote', WRITE.length); const taste = (c) => blow([c]); let busy = false;
    const m = measures(L, { boxes: 1, beats: 4, items: ['krok', 'beh', 'dlouha', 'pst'], copies: true, taste, changed });
    const ear = h('button.mu-ear.small', { 'aria-label': 'Poslechnout rytmus', onclick: () => { if (!L.locked) hear(); } }, h('span', '👂')); room.replaceChildren(ear, h('div.mn-bars', ...m.box), m.bank, r.count, L.foot);
    async function sing(list, run, show) { const from = now() + 0.1; blow(list, from); let t = 0; for (const [i, c] of list.entries()) { await until(from + t * BEAT + lag()); if (!L.alive(run)) return false; if (show) m.lit(i); t += CARD[c].d; } await until(from + t * BEAT + 0.2); m.lit(-1); return L.alive(run); }
    async function hear() { const run = ++L.run; ear.classList.add('on'); await quiet(250); await sing(WRITE[r.k], run); ear.classList.remove('on'); }
    async function changed() {
      L.run++; if (!m.full() || busy) return; const run = ++L.run; const list = m.list()[0]; busy = true; L.locked = true; await wait(350); const ok = L.alive(run) && await sing(list, run, true); busy = false; if (!ok) return;
      if (JSON.stringify(onsets(list)) !== JSON.stringify(onsets(WRITE[r.k]))) { await say('Takhle zní, co jsi napsala. Teď zahraju svůj rytmus.', 'premysli'); if (!L.alive(run)) return; ear.classList.add('on'); const k = await sing(WRITE[r.k], run); ear.classList.remove('on'); if (!k) return; L.locked = false; return void say('Kde se liší? Dej správnou notu na tu, kterou chceš vyměnit.', 'postoj'); }
      const more = r.won(); await say('Zní to úplně stejně.', 'napad'); await wait(400); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Napsala jsi hudbu, kterou jsi slyšela. Tak pracují skladatelé.', 'napad');
    }
    async function deal() { m.clear(); L.tips(['Kolik úderů jsi slyšela? Byl některý dlouhý?', 'Najdi nejdřív první notu a pak další.', () => ['Začíná to takhle.', m.bank.querySelector(`[data-c=${WRITE[r.k][0]}]`)]]); const run = L.run; await say(r.k ? 'Poslouchej další rytmus a napiš ho.' : 'Teď ty. Poslouchej a napiš rytmus. Čtyři doby se vejdou přesně.', 'postoj'); if (L.alive(run)) hear(); }
    if (st.met3 && !again) return deal();
    const put = (c) => () => { m.box[0].append(m.make(c)); sfx.pop(); return wait(450); };
    present([() => L.say('Zahraju rytmus a potom ho napíšu.', 'postoj'), () => sing(WRITE_DEMO, L.run), ...WRITE_DEMO.map(put), () => sing(WRITE_DEMO, L.run, true), () => L.say('Je to ono.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [match, read, write];
});
