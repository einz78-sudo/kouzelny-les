// Kapela v altánu: zásuvka pod pódiem s nástrojem, silou, tempem, doprovodem a akordy. Co ještě neotevřela lekce, má zámek.
// Nastavení si altán pamatuje v music().band, doprovod hraje dokola, dokud ho Bibi nevypne nebo neodejde.
import { h, wait } from './ui.js';
import { save } from './state.js';
import { sfx } from './speech.js';
import { drum, now, until } from './tones.js';
import { chordAt, pulse } from './instruments.js';
import { loudness, musicPic } from './music-art.js';
import { pic, measures } from './musickit.js';
import { CARD, onsets } from './notes.js';
import { VOICE, TEMPO, hit } from './band.js';
import { WHO } from './modules/instrumentlesson.js';

const CHORDS = [['C', [0, 4, 7]], ['F', [5, 9, 12]], ['G', [7, 11, 14]], ['a', [9, 12, 16]]]; const NAMES = { a: 'a moll' };
const WAY = [0, 5, 2, 0]; // kudy jde doprovod: akordy C, F, G a zase C

// me = uložený postup, has(co) = otevřela to už lekce, locked(co) = Hraník řekne, kde to Bibi získá, screen = kde altán žije
export function bandstand({ me, has, locked, screen, onChange = () => {} }) {
  const b = (me.band ||= { voice: 'xylofon', force: 1, tempo: 1, back: 'nic', beat: ['krok', 'krok', 'beh', 'krok'] }); b.back = 'nic'; let loop = 0;
  const knob = (label, key, what, items) => {
    const bs = items.map(([v, face, name, need = what]) => { const open = v === items[0][0] && key !== 'force' && key !== 'tempo' ? true : has(need); const q = h(`button${open ? '' : '.later'}`, { 'aria-label': name, onclick: () => { if (!open) return void locked(need); sfx.pop(); b[key] = v; save(); paint(); onChange(key); if (key === 'back') start(); } }, face, open ? null : h('i.mu-lock', '🔒')); q.v = v; return q; });
    const paint = () => bs.forEach((q) => q.classList.toggle('on', b[key] === q.v)); paint(); return h('div.mn-knob', { style: `--n:${items.length}` }, h('b', label), ...bs);
  };
  const chords = h('div.mn-knob', { style: '--n:4' }, h('b', 'Akordy'), ...CHORDS.map(([n, ks]) => { const open = has('akordy'); const q = h(`button.mu-chord${open ? '' : '.later'}`, { 'aria-label': `Akord ${NAMES[n] || n}` }, h('span', n), open ? null : h('i.mu-lock', '🔒')); q.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!open) return void locked('akordy'); chordAt(ks.map((k) => k - 12), undefined, [0.6, 1.2, 2][b.force]); q.classList.remove('hit'); void q.offsetWidth; q.classList.add('hit'); }); return q; }));

  // ---- Doprovod dokola ----
  async function start() {
    const my = ++loop; if (b.back === 'nic') return; let t = now() + 0.1; let n = 0; const v = [0.45, 0.8, 1.15][b.force];
    while (my === loop && screen().isConnected && !document.hidden) {
      const beat = TEMPO[b.tempo]; if (b.back === 'muj') { for (const [at] of onsets(b.beat)) drum(t + at * beat, 0.6 * v); t += 4 * beat; } else { const m = b.back === 'pochod' ? 2 : 3; for (let i = 0; i < m; i++) pulse(m, i, WAY[n % WAY.length], t + i * beat, v); t += m * beat; n++; }
      await until(t - 0.12);
    }
    if (my === loop) stop();
  }
  function stop() { loop++; if (b.back !== 'nic') { b.back = 'nic'; back.replaceWith(back = backKnob()); } }
  const backKnob = () => knob('Doprovod', 'back', 'doprovod', [['nic', h('span', '–'), 'Bez doprovodu'], ['muj', pic(musicPic('rytmus')), 'Můj rytmus', 'smycka'], ['pochod', h('span', '1 2'), 'Pochod'], ['valcik', h('span', '1 2 3'), 'Valčík']]); let back = backKnob();

  // ---- Můj rytmus: čtyři doby z not ----
  function edit() {
    if (!has('smycka')) return locked('smycka'); if (screen().querySelector('.mu-sheet')) return; stop(); const L = { screen: screen(), locked: false, write: () => {}, room: null }; let m = null;
    const sheet = L.room = h('div.mu-sheet'); const close = () => { L.tidy?.(); if (m.full()) { [b.beat] = m.list(); save(); } sheet.remove(); };
    m = measures(L, { boxes: 1, beats: 4, items: ['krok', 'beh', 'dlouha', 'pst'], copies: true, taste: (c) => CARD[c].hits.forEach(([t]) => drum(now() + 0.02 + t * TEMPO[b.tempo], 0.7)), changed: () => { if (m.full()) { [b.beat] = m.list(); save(); } go.disabled = !m.full(); } });
    m.box[0].append(...b.beat.map((c) => m.make(c))); let run = 0;
    const go = h('button.btn.green', { onclick: async () => { const my = ++run; const list = m.list()[0]; const beat = TEMPO[b.tempo]; const t0 = now() + 0.1; onsets(list).forEach(([t]) => drum(t0 + t * beat, 0.8)); let t = 0; for (const [i, c] of list.entries()) { await until(t0 + t * beat); if (my !== run || !sheet.isConnected) return; m.lit(i); t += CARD[c].d; } await wait(beat * 900); m.lit(-1); } }, '▶ Zahrát');
    sheet.append(h('b', 'Můj rytmus'), h('div.mn-bars', ...m.box), m.bank, h('div.mn-ctrl', go, h('button.btn', { onclick: () => { sfx.tap(); close(); } }, 'Hotovo'))); screen().append(sheet);
  }
  const el = h('div.mu-band', { hidden: true },
    h('div.mn-ctrl.tight', knob('Nástroj', 'voice', 'hlasy', Object.entries(VOICE).map(([k, n]) => [k, pic(WHO[k][1]), n])), chords, knob('Síla', 'force', 'ovladani', [0, 1, 2].map((i) => [i, pic(loudness(i + 1)), `Síla ${i + 1}`])), knob('Tempo', 'tempo', 'ovladani', ['🐌', '🐴', '🐰'].map((e, i) => [i, h('span.emoji', e), `Tempo ${i + 1}`])), back,
      h('button.btn.mu-edit', { onclick: () => { sfx.tap(); edit(); } }, '🎼 Můj rytmus')));
  return { el, stop, sound: (i) => { hit(b.voice, i, now(), 0.55, b.force); return b.voice; } };
}
