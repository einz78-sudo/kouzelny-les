// Kapela: melodie zahraná vybraným nástrojem, silou a tempem, s doprovodem. Používá ji lekce Moje písnička, zpěvník i volné hraní v altánu.
import { bar } from './tones.js';
import { play, pulse } from './instruments.js';
import { SEMI, playNotes } from './notes.js';

export const VOICE = { xylofon: 'Xylofon', fletna: 'Flétna', housle: 'Housle', trubka: 'Trubka' };
export const FORCE = [0.12, 0.42, 0.9]; export const TEMPO = [0.66, 0.44, 0.27]; // síla a sekundy na dobu
export const BACK = { nic: ['Bez doprovodu', 0], pochod: ['Pochod', 2], valcik: ['Valčík', 3] };
export function hit(voice, n, t, d = 0.5, force = 1) { if (voice === 'xylofon') bar(n, t, FORCE[force]); else play(voice, SEMI[n], t, Math.max(0.18, d), [0.35, 1.1, 2.2][force]); }
// piece = { list, voice, force, tempo, back }
export function playPiece(L, run, { list, voice = 'xylofon', force = 1, tempo = 1, back = 'nic', beat = TEMPO[tempo] }, on = () => {}) {
  let pos = 0; const m = BACK[back][1];
  return playNotes(L, run, list, { beat, tail: 0.8, on, hit: (n, t, d, i) => { hit(voice, n, t, d * 0.94, force); const len = list[i][1]; if (m) for (let b = Math.ceil(pos); b < pos + len; b++) pulse(m, b, SEMI[n], t + (b - pos) * beat, [0.4, 0.9, 1.3][force]); pos += len; } });
}
