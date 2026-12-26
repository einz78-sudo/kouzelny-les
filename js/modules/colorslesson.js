// Lekce Barvy a čísla anglicky: barvy světel, čísla do deseti a celé signály („dvě modrá světla“). Maják signál nahlas přepočítá, takže omyl je slyšet.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { lesson, sparing, rounds, listen, english } from '../lightkit.js';
import { EN, lampFace, lampRow, tower } from '../lamps.js';

const COLORS = { red: 'Červená', blue: 'Modrá', green: 'Zelená', yellow: 'Žlutá', orange: 'Oranžová' }; const ITEMS = Object.fromEntries(Object.entries(COLORS).map(([k, cz]) => [k, { en: k, cz, get face() { return lampFace(k); } }]));
const TIMES = ['', 'jednou', 'dvakrát', 'třikrát', 'čtyřikrát', 'pětkrát'];
const NUMS = [2, 5, 3, 7, 10, 8]; // čtyři předvádí průvodkyně
const SIGNALS = [[[2, 'red']], [[4, 'green']], [[1, 'yellow']], [[5, 'blue']], [[1, 'red'], [2, 'blue']]]; // tři oranžová předvádí průvodkyně
const phrase = (s) => `${s.map(([n, c]) => `${EN[n]} ${c} ${n > 1 ? 'lights' : 'light'}`).join(' and ')}, please.`;

export const colorsLesson = () => partsLesson(lesson({
  id: 'barvy', names: ['Barvy světel', 'Počítáme do deseti', 'Signály pro lodě'], state: { colors: 0, nums: 0, signals: 0 },
  learned: 'Lekce je hotová. Maják teď umí svítit barevně. Vyzkoušej to na ochozu.', again: 'Barevná světla vidí lodě i v noci.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  function colors(again) { // nad kartičkami stojí maják a svítí barvou, na kterou Bibi ťukla
    const t = tower(); listen(L, { part: 0, key: 'colors', items: ITEMS, again, tasted: (c) => t.beam(c),
      decks: [{ cards: ['red', 'blue', 'green', 'yellow', 'orange'], order: ['blue', 'red', 'yellow', 'green', 'blue', 'yellow', 'red'] }],
      demo: { show: ['green', 'orange'], steps: ({ hear }) => [() => L.say('Maják umí svítit barevně. Oranžová se anglicky řekne takhle.', 'postoj'), hear('orange'), () => L.say('Poslouchej ještě jednou.', 'premysli'), hear('orange')] },
      start: 'Teď ty. Ťukni na každé světlo a poslechni si jeho barvu.', quiz: 'Teď řeknu jednu barvu. Najdeš ji?', end: 'Barvy světel už znáš.' });
    const ear = room.querySelector('.mu-ear'); const box = h('div.mj-withear'); ear.replaceWith(box); box.append(ear, t);
  }

  // Vyslání signálu: maják blikne za každou lampu a anglicky počítá
  async function send(t, row, run) { const lit = row.lit(); let n = 0; let last = null; for (const [c, i] of lit) { if (c !== last) { n = 0; last = c; } n++; row.lamps[i].classList.add('blink'); t.beam(c); await english(L, EN[n]); t.beam(null); row.lamps[i].classList.remove('blink'); if (!L.alive(run)) return false; await wait(160); } return L.alive(run); }

  // ---- 2. Čísla: nejdřív počítání s lampami, potom rozsvítit tolik, kolik zazní ----
  function numbers(again) {
    const r = rounds(L, 1, 'nums', NUMS.length); const t = tower(); let count = 0; let training = false; const row = lampRow(10, { color: () => 'yellow', locked: () => L.locked, changed: () => { if (!training) { go.disabled = !row.lit().length; return; } } });
    const go = h('button.btn.green', { onclick: () => { if (!L.locked) judge(); } }, 'Vyslat ➜'); const ear = h('button.btn', { onclick: () => { if (!L.locked) { sfx.tap(); L.run++; english(L, EN[NUMS[r.k]]); } } }, '👂 Ještě jednou'); const bar = h('div.mj-row', ear, go);
    row.lamps.forEach((b, i) => b.addEventListener('click', async () => { if (!training || L.locked) return; if (i !== count) { row.set(row.list.map((_, k) => (k < count ? 'yellow' : null))); return void L.write('Rozsvěcej lampy popořadě, zleva doprava.', 'premysli'); } count++; row.set(row.list.map((_, k) => (k < count ? 'yellow' : null))); const run = ++L.run; await english(L, EN[count]); if (count < 10 || !L.alive(run)) return; training = false; row.clear(); bar.hidden = false; await say('Umíš počítat do deseti. Teď řeknu jedno číslo.', 'napad'); if (L.alive(run)) ask(); }));
    room.replaceChildren(t, row.el, bar, r.count, L.foot);
    async function ask() { row.clear(); go.disabled = true; bar.hidden = false; const n = NUMS[r.k]; L.tips(['Ťukni na ucho a poslechni si číslo ještě jednou.', 'Počítej si potichu od jedné a rozsvěcej přitom lampy.', () => [`Rozsviť ${n === 2 ? 'dvě' : n} ${n < 5 ? 'lampy' : 'lamp'}.`, ...row.lamps.slice(0, n)]]); const run = ++L.run; if (!await say(r.k ? 'Kolik lamp teď?' : 'Rozsviť tolik lamp, kolik uslyšíš.', 'premysli') || !L.alive(run)) return; english(L, EN[n]); }
    async function judge() {
      const run = ++L.run; L.locked = true; if (!await send(t, row, run)) return; const got = row.lit().length; const n = NUMS[r.k];
      if (got !== n) { L.write('Maják přepočítal lampy. Bylo to tohle číslo?', 'premysli'); await wait(700); if (!L.alive(run)) return; await english(L, EN[n]); if (L.alive(run)) L.locked = false; return; }
      sfx.ok(); const more = r.won(); L.write('Přesně tolik!', 'napad'); await wait(1100); if (!L.alive(run)) return; if (more) { L.locked = false; return ask(); } offer('Další část ➜'); say('Počítat do deseti anglicky už umíš. Zkus tak doma spočítat schody.', 'postoj');
    }
    const train = () => { if (r.k) return ask(); bar.hidden = true; training = true; count = 0; row.clear(); L.tips(['Ťukej na lampy popořadě a počítej se mnou.', () => ['Teď tahle.', row.lamps[count]]]); say('Teď ty. Rozsvěcej lampy jednu po druhé a počítej se mnou.', 'postoj'); };
    if (st.met2 && !again) return train(); bar.hidden = true;
    present([() => L.say('Lampy se dají anglicky spočítat. Rozsvítím čtyři.', 'postoj'), () => { row.set(['yellow', 'yellow', 'yellow', 'yellow']); return wait(600); }, () => send(t, row, L.run), () => wait(500)], () => { st.met2 = 1; save(); train(); });
  }

  // ---- 3. Barva i počet dohromady ----
  function signals(again) {
    const r = rounds(L, 2, 'signals', SIGNALS.length); const t = tower(); let ink = 'red'; const row = lampRow(6, { color: () => ink, locked: () => L.locked, changed: () => { go.disabled = !row.lit().length; } });
    const inks = h('div.mj-inks', ...Object.keys(COLORS).map((c) => { const b = h('button.mj-pickcol', { 'data-c': c, 'aria-label': COLORS[c], onclick: () => { if (L.locked) return; ink = c; mark(); sfx.tap(); } }, lampFace(c)); return b; })); const mark = () => [...inks.children].forEach((b) => b.classList.toggle('on', b.dataset.c === ink));
    const go = h('button.btn.green', { onclick: () => { if (!L.locked) judge(); } }, 'Vyslat ➜'); const ear = h('button.btn', { onclick: () => { if (!L.locked) { sfx.tap(); L.run++; english(L, phrase(SIGNALS[r.k])); } } }, '👂 Ještě jednou'); room.replaceChildren(t, inks, row.el, h('div.mj-row', ear, go), r.count, L.foot); mark();
    async function ask() { row.clear(); go.disabled = true; const s = SIGNALS[r.k]; L.tips(['Poslouchej: nejdřív zazní počet, potom barva.', 'Vyber si barvu nahoře a pak ťukej na lampy.', () => [`Loď chce: ${s.map(([n, c]) => `${TIMES[n]} ${COLORS[c].toLowerCase()}`).join(' a ')}.`, inks.querySelector(`[data-c=${s[0][1]}]`)]]); const run = ++L.run; if (!await say(['Teď ty. Loď si řekne o světla. Vyber barvu a rozsviť lampy.', 'Další loď prosí o signál.', 'A další.', 'Poslouchej dobře.', 'Pozor, tahle loď chce dvě barvy.'][r.k], 'postoj') || !L.alive(run)) return; english(L, phrase(s)); }
    async function judge() {
      const run = ++L.run; L.locked = true; const lit = row.lit(); if (!await send(t, row, run)) return; const s = SIGNALS[r.k]; const good = s.every(([n, c]) => lit.filter(([q]) => q === c).length === n) && lit.length === s.reduce((a, [n]) => a + n, 0);
      if (!good) { L.write('Loď se zlobí jen trošku. Poslechni si ji ještě jednou.', 'premysli'); await wait(500); if (!L.alive(run)) return; await english(L, phrase(s)); if (L.alive(run)) L.locked = false; return; }
      sfx.ok(); const more = r.won(); await english(L, 'Thank you!', 'napad'); await wait(500); if (!L.alive(run)) return; if (more) { L.locked = false; return ask(); } offer('Mám hotovo'); say('Rozuměla jsi celé anglické větě. Lodě ti děkují.', 'napad');
    }
    if (st.met3 && !again) return ask();
    present([() => L.say('Lodě posílají prosby. Poslouchej.', 'postoj'), () => english(L, phrase([[3, 'orange']])), () => L.say('Chce tři oranžová světla.', 'premysli'), () => { ink = 'orange'; mark(); return wait(500); }, ...[1, 2, 3].map((n) => () => { row.set(Array(6).fill(null).map((_, i) => (i < n ? 'orange' : null))); sfx.pop(); return wait(450); }), () => send(t, row, L.run), () => english(L, 'Thank you!', 'napad')], () => { ink = 'red'; mark(); st.met3 = 1; save(); ask(); });
  }
  return [colors, numbers, signals];
});
