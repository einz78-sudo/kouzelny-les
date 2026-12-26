// Zpěvník v altánu: lidové písničky na poslech i hraní podle not a Skladatelna s písničkami, které složila Bibi.
import { h } from './ui.js';
import { sfx, speak, stop } from './speech.js';
import { SONGS, LEVELS } from './data/songs.js';
import { musicPic } from './music-art.js';
import { pic } from './musickit.js';
import { preloadInstruments } from './instruments.js';
import { keys, staff, parse, follower } from './notes.js';
import { drum, now, until } from './tones.js';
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
  // words = sloky; pod notami jsou slabiky, pod nimi drobně další řádek, aby se Bibi stihla připravit
  function page(name, lines, listen, { m = 4, up = 0, words = null, sing = null } = {}) {
    L.run++; L.locked = false; back = list; title.textContent = name; const paper = h('div.mn-staff.song'); let k = 0; let free = false; let verse = 0; const soon = h('div.mu-soon'); const paint = (on = -1) => { paper.innerHTML = staff({ list: lines[k], step: lines[k].length > 6 ? 46 : 58, bars: m, up, color: true, on, words: words?.[verse][k].split(' ') }); const ahead = words?.[verse][k + 1] ?? (words && free === 'zpev' ? words[verse + 1]?.[0] : null); soon.textContent = ahead ? ahead.replaceAll('- ', '').replaceAll(' -', '-') : ''; };
    const kb = keys(L, { letters: has('pismena'), hit: (n) => f.hit(n) }); const f = follower(kb, paint); const num = h('b.mu-line'); const label = () => { num.textContent = lines.length > 1 ? `${k + 1} / ${lines.length}` : ''; };
    const turn = () => { label(); f.start(lines[k].map(([n]) => n), () => { if (k + 1 < lines.length) { k++; turn(); } else { sfx.good?.(); speak('Zahrála jsi ji celou!', 'hranik'); k = 0; turn(); } }); };
    // Poslech a zpívání spouští stejné tlačítko, které je pak i zastaví
    const player = (what, label, act) => { const b = h('button.btn.green', { onclick: async () => { if (free === what) { L.run++; end(); return; } if (free) return; free = what; b.textContent = 'Zastavit'; others(b, true); L.locked = true; f.stop(); const run = ++L.run; await act(run, (line, i) => { k = line; num.textContent = lines.length > 1 ? `${k + 1} / ${lines.length}` : ''; paint(i); }, (n, t) => kb.ring(n, t)); if (run === L.run) end(); } }, label); b.label = label; return b; };
    const others = (b, yes) => buttons.forEach((q) => { if (q !== b) q.disabled = yes; }); const end = () => { free = false; verse = 0; stop(); buttons.forEach((q) => { q.textContent = q.label; q.disabled = false; }); guide.classList.remove('sings'); body.classList.remove('singing'); L.locked = false; k = 0; turn(); };
    const guide = h('img.mu-singer', { src: 'img/postavicky/hranik-stoji.webp', alt: 'Hraník' }); const buttons = [player('poslech', '▶ Poslechnout', listen)];
    if (words) buttons.push(player('zpev', '▶ Zpívat', async (run, on, ring) => {
      paint(); await speak(words.length > 1 ? 'Nadechni se a zpívej se mnou. Písnička má dvě sloky.' : 'Nadechni se a zpívej se mnou.', 'hranik'); if (!L.alive(run)) return; guide.classList.add('sings'); body.classList.add('singing');
      for (verse = 0; verse < words.length; verse++) { k = 0; paint(); if (!await countIn(run) || !await sing(run, on, ring)) return; } verse = 0;
    }));
    // Čtyři ťuknutí předem, ať všichni začnou spolu
    async function countIn(run) { const t0 = now() + 0.15; for (let i = 0; i < 4; i++) drum(t0 + i * 0.5, i ? 0.3 : 0.6); await until(t0 + 2); return L.alive(run); }
    body.replaceChildren(h('div.mu-page', h('div.mn-ctrl', ...(words ? [guide] : []), ...buttons, num), h('div.mu-text', paper, words ? soon : ''), kb.el)); turn();
  }
  const song = (s) => page(s.name, s.lines.map(parse), (run, on, ring) => playSong(L, run, s, on, ring), { m: s.m, up: s.up, words: s.text, sing: (run, on, ring) => playSong(L, run, { ...s, beat: s.beat * 1.25 }, on, ring) });
  // Vlastní písnička má řádky po osmi dobách a hraje se tak, jak si ji Bibi nastavila
  const mine = (p) => { const lines = []; for (let i = 0; i < p.list.length; i += 8) lines.push(p.list.slice(i, i + 8)); page(p.name, lines, (run, on) => playPiece(L, run, p, (i) => i >= 0 && on(Math.floor(i / 8), i % 8))); };
  list(); return { close: () => { L.run++; sheet.remove(); } };
}
