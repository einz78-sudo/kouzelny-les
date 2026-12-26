// Lekce Písničky podle not: tři písničky po řádcích. Nejdřív barevné noty a písmena, potom jen barvy, nakonec černé noty jako v opravdovém zpěvníku.
// Hraje se vlastním tempem. Jiný kámen jen zazní, po třech omylech ten správný zasvítí.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { partsLesson } from '../parts.js';
import { bar } from '../tones.js';
import { play, pulse, preloadInstruments } from '../instruments.js';
import { SONGS } from '../data/songs.js';
import { MUSIC } from '../music.js';
import { moreSongs } from '../music-tasks.js';
import { lesson, sparing, rounds } from '../musickit.js';
import { keys, staff, parse, follower, playNotes, SEMI } from '../notes.js';

const song = (id) => SONGS.find((s) => s.id === id);
const PART1 = [['ovcaci', { color: true }, true, 'line1'], ['skakal', { color: true }, false, 'line2'], ['radost', {}, false, 'line3']]; // písnička, vzhled not, písmena na kamenech, kde je uložený postup
// Celá písnička i s doprovodem v jedné časové ose, takže mezi takty ani řádky není mezera. Melodii pod kameny drží flétna, aby tóny splývaly.
// on(řádek, nota) ukazuje, co se právě hraje
export async function playSong(L, run, s, on, hit = (n, t) => bar(n, t)) {
  const all = s.lines.flatMap((l, k) => parse(l).map((n, i) => [...n, k, i])); let pos = 0; const up = s.up || 0; const beat = s.beat;
  return playNotes(L, run, all, { beat, tail: 0.8, on: (i) => i >= 0 && on(all[i][2], all[i][3]), hit: (n, t, d) => { hit(n, t); play('fletna', SEMI[n], t, d, 0.42); }, each: (n, t, len) => {
    for (let b = Math.ceil(pos); b < pos + len; b++) if (b >= up) { const at = t + (b - pos) * beat; pulse(s.m === 3 ? 3 : 2, b - up, toneAt(all, b), at, 0.8); }
    pos += len;
  } });
}
// Tón, který zní v dobu b (v pomlce ten poslední před ní), podle něj se vybírá akord
function toneAt(all, b) { let t = 0; let k = 0; for (const [n, d] of all) { if (t > b) break; if (n !== null) k = SEMI[n]; t += d; } return k; }

// Hotová lekce nabídne při opakování jiné písničky
export const songsLesson = () => { const old = !!MUSIC.me().done.pisnicky; const PART = old ? moreSongs(PART1) : PART1; return partsLesson(lesson({
  id: 'pisnicky', names: PART.map(([id]) => song(id).name), state: { line1: 0, line2: 0, line3: 0 },
  learned: 'Lekce je hotová. V altánu najdeš zpěvník se všemi písničkami.', again: 'Noty se čtou zleva doprava jako slova.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L); preloadInstruments();
  const part = (at) => (again) => {
    const [id, look, letters, key] = PART[at]; const s = song(id); const lines = s.lines.map(parse); const r = rounds(L, at, key, lines.length); const sheet = h('div.mn-staff.song'); let list = [];
    const paint = (on = -1) => { sheet.innerHTML = staff({ list, step: list.length > 6 ? 46 : 58, bars: s.m, up: s.up, on, ...look }); };
    const kb = keys(L, { letters, hit: (n) => f.hit(n) }); const f = follower(kb, paint, () => say('Pomůžu ti. Tenhle kámen svítí.', 'postoj')); room.replaceChildren(sheet, kb.el, r.count, L.foot);
    async function done() {
      const run = ++L.run; L.locked = true; paint(); const more = r.won(); await wait(500); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); }
      if (!await say('Máš všechny řádky. Teď si písničku poslechni celou.', 'maluje') || !L.alive(run)) return;
      if (!await playSong(L, run, s, (k, i) => { list = lines[k]; paint(i); }, (n, t) => kb.ring(n, t))) return; offer(at === 2 ? 'Mám hotovo' : 'Další písnička ➜'); say(['Přečetla jsi celou písničku.', 'I bez písmen!', old ? 'Zahrála jsi to z opravdových černých not.' : 'Tohle napsal pan Beethoven. A ty jsi to zahrála z opravdových černých not.'][at], 'napad');
    }
    function deal() { list = lines[r.k]; f.start(list.map(([n]) => n), done); L.tips(['Žlutá ukazuje, která nota je na řadě.', at < 2 ? 'Nota má stejnou barvu jako její kámen.' : 'Na první lince odspodu je E. Od ní počítej schody.', () => ['Teď tenhle kámen.', kb.by[f.next]]]); say(r.k ? 'Další řádek.' : ['Teď ty. Zahraj, co je v notách. U prázdné hlavičky chvilku počkej.', `${s.name}. Písmena už nepotřebuješ, stačí barvy a noty.`, 'Tyhle noty jsou černé, jako mají velcí hudebníci. Když si nebudeš jistá, počítej schody.'][at], 'postoj'); }
    if (at || (st.met1 && !again)) return deal();
    list = parse(song('kuba').lines[1]); paint(); present([() => L.say('Noty se čtou zleva doprava, jako slova. Poslouchej a dívej se.', 'postoj'), () => playNotes(L, L.run, list, { beat: 0.62, on: paint, hit: (n, t) => kb.ring(n, t) })], () => { st.met1 = 1; save(); deal(); });
  };
  return PART.map((_, i) => part(i));
}); };
