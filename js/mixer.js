// Hraníkův mix v altánu: čtyři řady dílků (rytmus, basa, akordy, melodie) hrají dokola ve stejném tempu, jako u pultu DJ.
// Volné mixování: ťuknutí dílek zapne, další ťuknutí ho vypne, změna naskočí vždycky na začátku taktu.
// Slož stejný mix: Hraník zahraje svůj a Bibi ho po sluchu složí ze stejných dílků. Nic se neboduje, porovnává se poslechem.
import { h, wait } from './ui.js';
import { save, personalize } from './state.js';
import { sfx, stop as hush, joinParts, speak } from './speech.js';
import { drum, now, until } from './tones.js';
import { chordAt, bass, play, chord, preloadInstruments } from './instruments.js';
import { musicPic } from './music-art.js';
import { pic } from './musickit.js';
import { cardPic, onsets, staff, SEMI } from './notes.js';
import { VOICE, TEMPO, hit } from './band.js';
import { WHO } from './modules/instrumentlesson.js';

const WAY = [0, 5, 7, 0]; // akordy, když nehraje melodie: C, F, G a zase C
const BEATS = [['krok', 'krok', 'krok', 'krok'], ['krok', 'beh', 'krok', 'beh']];
const TUNES = [[4, 4, 5, 4, 2, 4, 2, 0], [0, 2, 4, 5, 4, 2, 1, 0], [7, 6, 5, 4, 2, 4, 1, 0]]; // dvě první nahradí díly z lekce Moje písnička
const BASS = [[[0, 4]], [[0, 1], [1, 1], [2, 1], [3, 1]], [[0, 1.5], [1.5, 0.5], [2, 1], [3, 1]]];
const HARMONY = [[[0, 4]], [[1, 1], [3, 1]], [[0, 0.5], [0.5, 0.5], [1, 0.5], [1.5, 0.5], [2, 0.5], [2.5, 0.5], [3, 0.5], [3.5, 0.5]]]; // dlouhý, na druhou a čtvrtou dobu, rozložený
const ROWS = [['rytmus', 'Rytmus', 'Bubínek zní jinak. Poslouchej teď jen ten.'], ['basa', 'Basa', 'Hluboké tóny znějí jinak. Poslouchej teď jen ty.'], ['akordy', 'Akordy', 'Akordy znějí jinak. Poslouchej teď jen ty.'], ['melodie', 'Melodie', 'Melodie zní jinak. Poslouchej teď jen ji.']];
const COLOR = { rytmus: '#e8703f', basa: '#4f86cf', akordy: '#3f9a5f', melodie: '#a07ac2' };
// Obrázek dílku: kdy co zní a jak dlouho, čtyři doby vedle sebe
const strip = (hits, kind) => h('span.dj-strip', { html: `<svg viewBox="0 0 168 64">${[1, 2, 3].map((x) => `<path d="M${4 + x * 40} 6V58" stroke="#c9b6c4" stroke-width="2" stroke-dasharray="4 5"/>`).join('')}${hits.map(([t, d], i) => (kind === 'basa' ? [40] : hits.length > 4 ? [44 - [0, 1, 2, 1][i % 4] * 14] : [12, 28, 44]).map((y) => `<rect x="${6 + t * 40}" y="${y}" width="${d * 40 - 4}" height="${kind === 'basa' ? 15 : 11}" rx="6" fill="${COLOR[kind]}" stroke="#5b3a52" stroke-width="2"/>`).join('')).join('')}</svg>` });

export function mixer({ me, screen }) {
  preloadInstruments(); const mix = (me.mix ||= { rytmus: 0, basa: null, akordy: null, melodie: null, voice: 'xylofon', tempo: 1 });
  const own = me.moje || {}; const tunes = [own.a?.length === 8 ? own.a : TUNES[0], own.b?.length === 8 ? own.b : TUNES[1], TUNES[2]]; const mineBeat = me.band?.beat; const beats = [...BEATS, mineBeat?.length && mineBeat.some((c) => c !== 'krok') && String(mineBeat) !== String(BEATS[1]) ? mineBeat : ['dlouha', 'beh', 'krok']];
  let state = mix; let task = null; let loop = 0; let level = 0; let words = 0;

  // ---- Zvuk: takt po taktu, změna se projeví od dalšího ----
  function bar4(s, n, t, beat, solo) {
    const on = (r) => s[r] !== null && s[r] !== undefined && (!solo || solo === r); const tune = tunes[s.melodie ?? 0]; const half = n % 2 ? tune.slice(4) : tune.slice(0, 4);
    // Akord taktu: ten, do kterého patří nejvíc tónů melodie
    const root = s.melodie === null || s.melodie === undefined ? WAY[n % 4] : [0, 5, 7].map((k) => [k, half.filter((x) => chord(SEMI[x])[0] === chord(k)[0]).length + (chord(SEMI[half[0]])[0] === chord(k)[0] ? 0.5 : 0)]).sort((a, b) => b[1] - a[1])[0][0]; const ch = chord(root);
    if (on('rytmus')) onsets(beats[s.rytmus]).forEach(([b], i) => drum(t + b * beat, i ? 0.42 : 0.62));
    if (on('basa')) BASS[s.basa].forEach(([b, d], i) => bass(ch[0] - 12 + (s.basa === 1 && i === 2 ? 7 : 0), t + b * beat, d > 2 ? 1.15 : 1));
    if (on('akordy')) HARMONY[s.akordy].forEach(([b, d], i) => (s.akordy === 2 ? play('kytara', [ch[0], ch[1], ch[2], ch[1]][i % 4], t + b * beat, d * beat, 0.42) : chordAt(ch, t + b * beat, s.akordy ? 0.75 : 0.95)));
    if (on('melodie')) half.forEach((x, i) => hit(s.voice, x, t + i * beat, beat * 0.98, 1));
  }
  async function run(s, { bars = Infinity, solo } = {}) {
    const my = ++loop; hush(); let t = now() + 0.12; let n = 0; const alive = () => my === loop && sheet.isConnected && !document.hidden;
    while (alive() && n < bars) {
      const beat = TEMPO[s.tempo]; bar4(s, n, t, beat, solo); wrap.classList.remove('soon');
      for (let b = 0; b < 4; b++) { await until(t + b * beat); if (!alive()) break; dots.forEach((d, i) => d.classList.toggle('on', i === b)); if (!b) pads.forEach((p) => p.classList.toggle('plays', s === state && s[p.row] === p.i && (!solo || solo === p.row))); }
      t += 4 * beat; await until(t - 0.1); n++;
    }
    if (my !== loop) return false; quiet(); return sheet.isConnected;
  }
  function quiet() { loop++; which = null; dots.forEach((d) => d.classList.remove('on')); pads.forEach((p) => p.classList.remove('plays')); wrap.classList.remove('soon'); labels(); }
  let which = null; // kdo hraje: 'ja' = mix Bibi, 'on' = Hraníkův
  const start = (who, opt) => { which = who; labels(); return run(who === 'on' ? task.mix : state, opt); };

  // ---- Pult ----
  const dots = [0, 1, 2, 3].map(() => h('i')); const pads = [];
  const face = (row, i) => (row === 'rytmus' ? cardPic(beats[i]) : row === 'basa' ? strip(BASS[i], row) : row === 'akordy' ? strip(HARMONY[i], row) : h('span.dj-strip', { html: staff({ list: tunes[i].map((x) => [x, 1]), step: 40, color: true, clef: false }) }));
  const rows = Object.fromEntries(ROWS.map(([row, name]) => [row, h('div.dj-row', { style: `--c:${COLOR[row]}` }, h('b', name), ...[0, 1, 2].map((i) => { const p = h('button.dj-pad', { 'aria-label': `${name} ${i + 1}`, onclick: () => tap(row, i) }, face(row, i)); p.row = row; p.i = i; pads.push(p); return p; }))]));
  const wrap = h('div.dj-rows', ...Object.values(rows));
  function tap(row, i) {
    if (task?.busy) return; state[row] = state[row] === i ? null : i; if (state === mix) save(); paint(); sfx.tap();
    if (which === 'on') quiet(); if (which !== 'ja' && ROWS.some(([r]) => state[r] !== null && state[r] !== undefined)) start('ja'); else wrap.classList.add('soon');
    if (task) ask.disabled = !ready();
  }
  const paint = () => pads.forEach((p) => p.classList.toggle('on', state[p.row] === p.i));
  const knob = (label, key, items) => { const bs = items.map(([v, f, name]) => { const b = h('button', { 'aria-label': name, onclick: () => { sfx.pop(); mix[key] = v; save(); show(); } }, f); b.v = v; return b; }); const show = () => bs.forEach((b) => b.classList.toggle('on', mix[key] === b.v)); show(); return h('div.mn-knob', { style: `--n:${items.length}` }, h('b', label), ...bs); };
  const knobs = h('div.mn-ctrl.tight', knob('Nástroj', 'voice', Object.entries(VOICE).map(([k, n]) => [k, pic(WHO[k][1]), n])), knob('Tempo', 'tempo', ['🐌', '🐴', '🐰'].map((e, i) => [i, h('span.emoji', e), `Tempo ${i + 1}`])));

  // ---- Slož stejný mix ----
  const ready = () => task.rows.every((r) => state[r] !== null && state[r] !== undefined);
  const text = h('span'); let last = ''; const bubble = h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { if (last) { quiet(); speak(last, 'hranik'); } } }, '🔊'), text);
  async function say(t) { const my = ++words; last = t; text.textContent = personalize(joinParts(t)); await speak(t, 'hranik'); return my === words && sheet.isConnected; }
  const write = (t) => { words++; hush(); last = t; text.textContent = personalize(joinParts(t)); };
  const his = h('button.btn', { onclick: () => { if (!task || task.busy) return; if (which === 'on') return quiet(); start('on', { bars: 4 }); } }); const mine = h('button.btn.green', { onclick: () => { if (task?.busy) return; if (which === 'ja') return quiet(); if (!ROWS.some(([r]) => state[r] !== null && state[r] !== undefined)) return; start('ja'); } });
  const ask = h('button.btn.orange', { onclick: () => compare() }, 'Porovnat'); const more = h('button.btn.orange', { onclick: () => { sfx.tap(); deal(); } }, 'Další mix ➜');
  const swap = h('button.btn', { onclick: () => { sfx.tap(); quiet(); if (task) free(); else { level = Math.min(level, 2); deal(true); } } });
  function labels() { his.replaceChildren(which === 'on' ? 'Zastavit' : '👂 Hraníkův mix'); mine.replaceChildren(which === 'ja' ? 'Zastavit' : task ? '▶ Můj mix' : '▶ Zahrát'); swap.replaceChildren(task ? 'Volné mixování' : '👂 Slož stejný mix'); his.classList.toggle('now', which === 'on'); mine.classList.toggle('now', which === 'ja'); }
  function layout() { for (const [row] of ROWS) rows[row].hidden = !!task && !task.rows.includes(row); his.hidden = ask.hidden = !task; more.hidden = true; knobs.hidden = !!task; title.textContent = task ? 'Slož stejný mix' : 'Hraníkův mix'; labels(); paint(); }
  function free() { task = null; state = mix; layout(); write('Ťukej na dílky a poslouchej, jak se skládají dohromady.'); }
  // Napřed dvě řady, potom tři a nakonec všechny čtyři. Nový mix je pokaždé jiný.
  async function deal(first) {
    quiet(); const pick = [['rytmus', 'melodie'], ['rytmus', 'basa', 'melodie'], ['rytmus', 'basa', 'akordy', 'melodie']][level]; const old = task && String(Object.values(task.mix)); const voices = Object.keys(VOICE); let goal;
    do { goal = { voice: voices[Math.floor(Math.random() * voices.length)], tempo: 1 }; for (const r of pick) goal[r] = Math.floor(Math.random() * 3); } while (String(Object.values(goal)) === old);
    state = { voice: goal.voice, tempo: 1 }; for (const [r] of ROWS) { state[r] = null; goal[r] ??= null; } task = { mix: goal, rows: pick, miss: 0, busy: true }; layout(); ask.disabled = true;
    const my = task; const ok = first ? await say('Zahraju ti svůj mix. Slož ho z dílků tak, aby zněl stejně.') : await say('Poslouchej další mix.'); if (!ok || task !== my) return; my.busy = false; start('on', { bars: 4 });
  }
  async function compare() {
    if (!task || task.busy || !ready()) return; const my = task; quiet(); const off = my.rows.filter((r) => state[r] !== my.mix[r]);
    if (off.length) { // napřed jen poslech, potom i samotná řada, která zní jinak
      my.miss++; if (my.miss === 1) return void say('Ještě zní trochu jinak. Pusť si oba mixy po sobě a porovnej je.');
      my.busy = true; const [row, , t] = ROWS.find(([r]) => r === off[0]); rows[row].classList.add('look'); const ok = await say(t); if (task === my) my.busy = false; if (ok && task === my) await start('on', { bars: 2, solo: row }); rows[row].classList.remove('look'); return;
    }
    my.busy = true; if (!await say('Ano, hrajeme úplně stejně. Poslouchej.') || task !== my) return; start('ja', { bars: 2 }); level = Math.min(2, level + 1); more.hidden = false; ask.hidden = true; his.hidden = true; my.busy = false;
  }

  const title = h('h2', 'Hraníkův mix');
  const sheet = h('div.ac-facts.mu-songs.mu-mix', h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); close(); } }, '⬅️'), title, h('div.spacer'), swap), h('div.dj-body', h('div.dj-say', h('img', { src: 'img/postavicky/hranik-dela.webp', alt: '' }), bubble), h('div.dj-dots', ...dots), wrap), h('div.dj-go', knobs, h('div.mn-ctrl', his, mine, ask, more)));
  const close = () => { task = null; words++; loop++; hush(); sheet.remove(); };
  screen.append(sheet); layout(); wait(200).then(() => { if (sheet.isConnected && !task) say(me.mixed ? 'Ťukej na dílky a poslouchej, jak se skládají dohromady.' : 'Tohle je můj mix. V každé řadě si vyber jeden dílek a poslouchej, jak hrají spolu.'); me.mixed = 1; save(); });
  return { close };
}
