// Lekce Písničky podle not: tři písničky po řádcích. Nejdřív barevné noty a písmena, potom jen barvy, nakonec černé noty jako v opravdovém zpěvníku.
// Hraje se vlastním tempem. Jiný kámen jen zazní, po třech omylech ten správný zasvítí.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { partsLesson } from '../parts.js';
import { bar } from '../tones.js';
import { pulse } from '../instruments.js';
import { SONGS } from '../data/songs.js';
import { lesson, sparing, rounds } from '../musickit.js';
import { keys, staff, parse, follower, playNotes, SEMI } from '../notes.js';

const song = (id) => SONGS.find((s) => s.id === id);
const PART = [['ovcaci', { color: true }, true, 'line1'], ['skakal', { color: true }, false, 'line2'], ['radost', {}, false, 'line3']]; // písnička, vzhled not, písmena na kamenech, kde je uložený postup
// Celá písnička i s doprovodem; on(řádek, nota) ukazuje, co se právě hraje
export async function playSong(L, run, s, on, hit = (n, t) => bar(n, t)) {
  let pos = 0; for (const [k, l] of s.lines.entries()) { const list = parse(l); if (!await playNotes(L, run, list, { beat: s.beat, tail: 0, on: (i) => i >= 0 && on(k, i), hit: (n, t, d, i) => { hit(n, t); const [, len] = list[i]; for (let b = Math.ceil(pos); b < pos + len; b++) pulse(2, b, SEMI[n], t + (b - pos) * s.beat, 0.8); pos += len; } })) return false; } await wait(700); return L.alive(run);
}

export const songsLesson = () => partsLesson(lesson({
  id: 'pisnicky', names: PART.map(([id]) => song(id).name), state: { line1: 0, line2: 0, line3: 0 },
  learned: 'Lekce je hotová. V altánu najdeš zpěvník se všemi písničkami.', again: 'Noty se čtou zleva doprava jako slova.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);
  const part = (at) => (again) => {
    const [id, look, letters, key] = PART[at]; const s = song(id); const lines = s.lines.map(parse); const r = rounds(L, at, key, lines.length); const sheet = h('div.mn-staff.song'); let list = [];
    const paint = (on = -1) => { sheet.innerHTML = staff({ list, step: list.length > 6 ? 46 : 58, bars: s.m, on, ...look }); };
    const kb = keys(L, { letters, hit: (n) => f.hit(n) }); const f = follower(kb, paint, () => say('Pomůžu ti. Tenhle kámen svítí.', 'postoj')); room.replaceChildren(sheet, kb.el, r.count, L.foot);
    async function done() {
      const run = ++L.run; L.locked = true; paint(); const more = r.won(); await wait(500); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); }
      if (!await say('Máš všechny řádky. Teď si písničku poslechni celou.', 'maluje') || !L.alive(run)) return;
      if (!await playSong(L, run, s, (k, i) => { list = lines[k]; paint(i); }, (n, t) => kb.ring(n, t))) return; offer(at === 2 ? 'Mám hotovo' : 'Další písnička ➜'); say(['Přečetla jsi celou písničku.', 'I bez písmen!', 'Tohle napsal pan Beethoven. A ty jsi to zahrála z opravdových černých not.'][at], 'napad');
    }
    function deal() { list = lines[r.k]; f.start(list.map(([n]) => n), done); L.tips(['Žlutá ukazuje, která nota je na řadě.', at < 2 ? 'Nota má stejnou barvu jako její kámen.' : 'Na první lince odspodu je E. Od ní počítej schody.', () => ['Teď tenhle kámen.', kb.by[f.next]]]); say(r.k ? 'Další řádek.' : ['Teď ty. Zahraj, co je v notách. Barva i písmeno ti poradí. Kde má nota prázdnou hlavičku, chvilku počkej.', 'Skákal pes. Písmena už nepotřebuješ, stačí barvy a noty.', 'Tyhle noty jsou černé, jako mají velcí hudebníci. Když si nebudeš jistá, počítej schody.'][at], 'postoj'); }
    if (at || (st.met1 && !again)) return deal();
    list = parse(song('kuba').lines[1]); paint(); present([() => L.say('Noty se čtou zleva doprava, jako slova. Poslouchej a dívej se.', 'postoj'), () => playNotes(L, L.run, list, { beat: 0.62, on: paint, hit: (n, t) => kb.ring(n, t) })], () => { st.met1 = 1; save(); deal(); });
  };
  return PART.map((_, i) => part(i));
});
