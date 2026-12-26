// Lekce Moje písnička: otázka a odpověď, stavba z opakovaných dílů a nakonec nástroj, síla, tempo, doprovod a jméno.
// Písnička se uloží do Skladatelny v altánu (music().songs).
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { loudness } from '../music-art.js';
import { fresh, moreAsks } from '../music-tasks.js';
import { lesson, sparing, rounds, carrier, pic } from '../musickit.js';
import { pad, staff, playNotes } from '../notes.js';
import { VOICE, BACK, playPiece } from '../band.js';
import { preloadInstruments } from '../instruments.js';
import { WHO } from './instrumentlesson.js';

const ASK_DEMO = [[0, 2, 4, 1], [4, 2, 1, 0]]; const ASK1 = [[2, 3, 4, 4], [4, 5, 4, 1]];
export const TITLES = [['☀️', 'Sluníčková'], ['🌧️', 'Dešťová'], ['🐻', 'Medvědí'], ['🦋', 'Motýlí'], ['⭐', 'Hvězdná'], ['🚂', 'Vláčková']];
export const MAX = 12; // kolik písniček se vejde do Skladatelny

export const mySongLesson = () => partsLesson(lesson({
  id: 'moje', names: ['Otázka a odpověď', 'Postav písničku', 'Zahraj ji po svém'], state: { asked: 0, built: 0, finished: 0, a: null, b: null, order: [] },
  learned: 'Jsi skladatelka! Tvoje písnička je ve Skladatelně v altánu a otevřel se ti i Mix.', again: 'Další písnička je hotová a uložená ve Skladatelně.',
}), (L) => {
  const { me, st, room, present, offer } = L; const say = sparing(L); preloadInstruments(); const notes = (l) => l.map((n) => [n, 1]);
  // Díl má osm not, poslední je dlouhá, aby melodie dozněla
  const block = (k) => (k === 'A' ? st.a : st.b).map((n, i) => [n, i === 7 ? 2 : 1]);

  // ---- 1. Hraník se notami ptá, Bibi odpovídá a vrací melodii domů na tón C ----
  function answer(again) {
    const ASK = fresh(L, 0, ASK1, moreAsks); const r = rounds(L, 0, 'asked', ASK.length); const place = h('div.mn-wide'); let p = null; const btn = h('button.btn.green.mu-more', { onclick: () => { if (!L.locked && p.full()) test(); } }, '▶ Zahrát'); room.replaceChildren(place, btn, r.count, L.foot); if (!st.a || !st.b) { r.k = 0; r.count.set(0); }
    const lay = (q) => { p = pad(L, { cols: 8, step: 58, open: (c) => c > 3, set: () => { btn.disabled = !p.full(); }, draw: () => ({ bars: 4 }) }); q.forEach((n, i) => { p.list[i] = [n, 1]; }); p.paint(); place.replaceChildren(p.el); btn.disabled = true; };
    async function test() {
      const run = ++L.run; L.locked = true; if (!await playNotes(L, run, p.list, { beat: 0.44, on: (i) => p.paint({ on: i }) })) return; const l = p.list.map(([n]) => n);
      if (l[7] % 7) { L.locked = false; return void say('Melodie zůstala viset ve vzduchu. Zkus ji na konci vrátit domů, na tón C.', 'premysli'); }
      st[r.k ? 'b' : 'a'] = l; save(); const more = r.won(); await say('Slyšíš? Melodie došla domů.', 'napad'); await wait(400); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Máš dva díly. V hudbě se střídají otázky a odpovědi jako při povídání.', 'postoj');
    }
    const deal = () => { lay(ASK[r.k]); L.tips(['Ťukni na prázdné místo na osnově a nota se objeví.', 'Noty můžeš posouvat prstem nahoru a dolů.', 'Poslední notu dej dolů na malou linku. Tam je C.']); say(r.k ? 'Tohle je jiná otázka. Jak odpovíš?' : 'Teď ty. Napiš na prázdná místa odpověď. Skončit má na tónu C.', 'postoj'); };
    if (st.met1 && !again) return deal();
    lay(ASK_DEMO[0]); present([() => L.say('Tahle melodie se ptá. Slyšíš, že ještě nekončí?', 'postoj'), () => playNotes(L, L.run, notes(ASK_DEMO[0]), { beat: 0.46, on: (i) => p.paint({ on: i }) }), () => { ASK_DEMO[1].forEach((n, i) => { p.list[4 + i] = [n, 1]; }); p.paint(); sfx.pop(); return wait(600); }, () => L.say('A tohle je odpověď.', 'maluje'), () => playNotes(L, L.run, notes(ASK_DEMO[1]), { beat: 0.46, on: (i) => p.paint({ on: i < 0 ? -1 : 4 + i }) }), () => L.say('Skončila na tónu C. Tam je melodie doma.', 'napad')], () => { st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Čtyři místa, dva díly: opakování dělá z melodie písničku ----
  function build(again) {
    const r = rounds(L, 1, 'built', 2); let order = []; let first = ''; const row = h('div.mu-slots.song'); const face = (k) => h('span.mn-part', { 'data-k': k, html: `<b>${k === 'A' ? 1 : 2}</b>${staff({ list: notes(k === 'A' ? st.a : st.b), step: 26, color: true, clef: false })}` });
    const paint = () => { row.replaceChildren(...[0, 1, 2, 3].map((i) => h(`button.mu-slot${order[i] ? '.full' : ''}`, { 'data-spot': i, 'aria-label': `Místo ${i + 1}` }, order[i] ? face(order[i]) : null))); btn.disabled = [0, 1, 2, 3].some((i) => !order[i]); };
    const btn = h('button.btn.green.mu-more', { onclick: () => { if (!L.locked) test(); } }, '▶ Zahrát'); const taste = (k) => playNotes(L, ++L.run, block(k), { beat: 0.3 });
    const carry = carrier(L, { tap: (el, dragged) => { if (!dragged) taste(el.dataset.k); }, drop: (el, s) => { L.run++; order[+s.dataset.spot] = el.dataset.k; sfx.pop(); paint(); } }); const bank = h('div.mu-bank', ...['A', 'B'].map((k) => carry.add(h('button.mn-block', { 'data-k': k, 'aria-label': `Díl ${k === 'A' ? 1 : 2}` }, face(k))))); room.replaceChildren(row, bank, btn, r.count, L.foot);
    // Všechny díly hrají jako jedna melodie, bez mezery mezi nimi
    async function sing(run) { const cells = [...row.children]; const lit = (i) => cells.forEach((s, q) => s.classList.toggle('now', q === i)); const tune = order.flatMap((k, i) => (k ? block(k).map((n) => [...n, i]) : [])); const ok = await playNotes(L, run, tune, { beat: 0.36, on: (i) => lit(i < 0 ? -1 : tune[i][2]) }); return ok; }
    async function test() {
      const run = ++L.run; L.locked = true; carry.clear(); if (!await sing(run)) return; L.locked = false; const key = order.join(''); if (new Set(order).size < 2) return void say('Tady se jeden díl pořád opakuje. Zkus použít oba.', 'premysli'); if (r.k === 1 && key === first) return void say('Tohle pořadí už známe. Zkus nějaké díly prohodit.', 'premysli');
      first ||= key; st.order = [...order]; save(); if (r.k < 2) { const more = r.won(); if (more) return void say('Hezké! Teď zkus jiné pořadí a poslouchej, které se ti líbí víc.', 'napad'); } offer('Další část ➜'); say('Uloží se to, co jsi zahrála naposledy. Můžeš ještě přehazovat, nebo jít dál.', 'postoj');
    }
    const deal = () => { order = []; paint(); L.tips(['Ťukni na díl a poslechni si ho.', 'Přetáhni díl nahoru na prázdné místo. Každý můžeš použít víckrát.', 'Zkus třeba dvakrát první, pak druhý a zase první.']); say('Teď ty. Slož písničku ze čtyř míst. Něco zopakuj, ať si ji každý zapamatuje.', 'postoj'); };
    if (st.met2 && !again) return deal();
    order = ['A', 'B']; paint(); present([() => L.say('Máš dva díly, první a druhý.', 'postoj'), () => sing(L.run), () => L.say('V písničkách se části opakují. Díky tomu si je pamatujeme.', 'napad')], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Nástroj, síla, tempo, doprovod a jméno. Nic se nehodnotí, vybírá si Bibi. ----
  function finish() {
    const r = rounds(L, 2, 'finished', 1); const list = (st.order.length === 4 ? st.order : ['A', 'B', 'A', 'B']).flatMap(block); const piece = { list, voice: 'xylofon', force: 1, tempo: 1, back: 'nic' }; let title = null; let heard = false; let playing = false;
    const knob = (label, key, items) => { const bs = items.map(([v, face, name]) => { const b = h('button', { 'aria-label': name, onclick: () => { if (L.locked) return; sfx.pop(); piece[key] = v; bs.forEach((q) => q.classList.toggle('on', q === b)); if (playing) listen(); } }, face); b.classList.toggle('on', piece[key] === v); return b; }); return h('div.mn-knob', { style: `--n:${items.length}` }, h('b', label), ...bs); };
    const btn = h('button.btn.green.mu-more', { onclick: () => { if (playing) { L.run++; stop(); } else listen(); } }, '▶ Zahrát'); const stop = () => { playing = false; btn.lastChild.textContent = '▶ Zahrát'; };
    async function listen() { const run = ++L.run; playing = true; btn.lastChild.textContent = 'Zastavit'; const ok = await playPiece(L, run, piece); if (L.run === run) stop(); if (!ok) return; heard = true; ready(); }
    const names = h('div.mn-names', ...TITLES.map(([e, t], i) => h('button', { 'aria-label': `${t} písnička`, onclick: () => { sfx.pop(); title = i; [...names.children].forEach((b, k) => b.classList.toggle('on', k === i)); L.say(`${t} písnička.`, 'napad'); ready(); } }, h('span.emoji', e))));
    function ready() { if (title === null) return void say('A jak se bude jmenovat? Vyber obrázek.', 'premysli'); if (!heard) return; offer('Uložit písničku', () => { L.run++; const songs = (me.songs ||= []); songs.push({ e: TITLES[title][0], name: `${TITLES[title][1]} písnička`, ...piece }); if (songs.length > MAX) songs.shift(); r.won(); save(); L.finish(); }); }
    room.replaceChildren(h('div.mn-ctrl.tight', knob('Nástroj', 'voice', Object.entries(VOICE).map(([k, n]) => [k, pic(WHO[k][1]), n])), knob('Doprovod', 'back', [['nic', h('span', '–'), BACK.nic[0]], ['pochod', h('span', '1 2'), 'Pochod'], ['valcik', h('span', '1 2 3'), 'Valčík']]), knob('Síla', 'force', [0, 1, 2].map((i) => [i, pic(loudness(i + 1)), `Síla ${i + 1}`])), knob('Tempo', 'tempo', ['🐌', '🐴', '🐰'].map((e, i) => [i, h('span.emoji', e), `Tempo ${i + 1}`]))), names, btn, r.count, L.foot);
    say('Teď vybírej sama. Který nástroj zahraje, jak silně a jak rychle?', 'postoj');
  }
  return [answer, build, finish];
});
