// Zpěvník v altánu: lidové písničky na poslech i hraní podle not a Skladatelna s písničkami, které složila Bibi.
import { h } from './ui.js';
import { sfx, speak, stop } from './speech.js';
import { SONGS, LEVELS } from './data/songs.js';
import { musicPic } from './music-art.js';
import { pic } from './musickit.js';
import { preloadInstruments } from './instruments.js';
import { keys, staff, parse, follower } from './notes.js';
import { playPiece } from './band.js';
import { playSong } from './modules/songslesson.js';

const PIC = { buchty: '🧁', beranek: pic(musicPic('beranek')), ovcaci: '🌾', skakal: '🐕', honzik: '👦', kocka: '🐈', hvezdicka: '⭐', kuba: '🛏️', radost: '☀️', most: '🌉', svati: pic(musicPic('trubka')), rolnicky: '❄️', kankan: '👗', ukolebavka: '🌙', largo: '⛵' };
export function songbook({ me, has, locked, screen }) {
  preloadInstruments();
  const L = { run: 0, locked: false, alive: (run) => run === L.run && sheet.isConnected }; const body = h('div.mu-book'); const title = h('h2', 'Zpěvník'); let back = null;
  const sheet = h('div.ac-facts.mu-songs', h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); L.run++; stop(); if (back) back(); else sheet.remove(); } }, '⬅️'), title), body); screen.append(sheet);
  const card = (e, name, go) => h('button.mu-song', { onclick: () => { sfx.tap(); go(); } }, typeof e === 'string' ? h('span.emoji', e) : e, h('b', name));
  function list() {
    back = null; title.textContent = 'Zpěvník'; const own = me.songs || [];
    body.replaceChildren(...LEVELS.flatMap(([l, name]) => [h('h3.mu-level', name, h('i', '●'.repeat(l))), h('div.mu-shelf', ...SONGS.filter((s) => s.level === l).map((s) => card(PIC[s.id], s.name, () => (has('zpevnik') ? song(s) : locked('zpevnik')))))]), h('h3', 'Skladatelna'),
      own.length ? h('div.mu-shelf', ...own.map((p) => card(p.e, p.name, () => mine(p)))) : h('p', 'Tady budou písničky, které složíš v lekci Moje písnička.'));
  }
  // Společný list: řádky not, poslech a hraní podle not. Řádky, které se nevejdou, se otáčejí samy.
  function page(name, lines, listen, { m = 4, up = 0 } = {}) {
    L.run++; L.locked = false; back = list; title.textContent = name; const paper = h('div.mn-staff.song'); let k = 0; let free = false; const paint = (on = -1) => { paper.innerHTML = staff({ list: lines[k], step: lines[k].length > 6 ? 46 : 58, bars: m, up, color: true, on }); };
    const kb = keys(L, { letters: has('pismena'), hit: (n) => f.hit(n) }); const f = follower(kb, paint); const num = h('b.mu-line'); const label = () => { num.textContent = lines.length > 1 ? `${k + 1} / ${lines.length}` : ''; };
    const turn = () => { label(); f.start(lines[k].map(([n]) => n), () => { if (k + 1 < lines.length) { k++; turn(); } else { sfx.good?.(); speak('Zahrála jsi ji celou!', 'hranik'); k = 0; turn(); } }); };
    const go = h('button.btn.green', { onclick: async () => { if (free) { L.run++; end(); return; } free = true; go.textContent = 'Zastavit'; L.locked = true; f.stop(); const run = ++L.run; await listen(run, (line, i) => { k = line; label(); paint(i); }, (n, t) => kb.ring(n, t)); if (run === L.run) end(); } }, '▶ Poslechnout'); const end = () => { free = false; go.textContent = '▶ Poslechnout'; L.locked = false; k = 0; turn(); };
    body.replaceChildren(h('div.mu-page', h('div.mn-ctrl', go, num), paper, kb.el)); turn();
  }
  const song = (s) => page(s.name, s.lines.map(parse), (run, on, ring) => playSong(L, run, s, on, ring), s);
  // Vlastní písnička má řádky po osmi dobách a hraje se tak, jak si ji Bibi nastavila
  const mine = (p) => { const lines = []; for (let i = 0; i < p.list.length; i += 8) lines.push(p.list.slice(i, i + 8)); page(p.name, lines, (run, on) => playPiece(L, run, p, (i) => i >= 0 && on(Math.floor(i / 8), i % 8))); };
  list(); return { close: () => { L.run++; sheet.remove(); } };
}
