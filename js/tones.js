// Zvuky hudebního altánu. Všechno se počítá přímo v iPadu (Web Audio), nejsou to nahrávky: tón zazní hned a ladí přesně.
// at = čas v hodinách zvuku (now()), vol = hlasitost 0 až 1. Každý zvuk vrací, jak dlouho zní (v sekundách).
import { audio } from './speech.js';

let out = null; let hiss = null;
function bus() {
  const c = audio(); if (!c) return null;
  if (!out || out.context !== c) {
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* starší iPad */ } // hraje, i když má iPad ztlumené zvuky oznámení
    out = c.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; out.connect(c.destination);
    hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return c;
}
export const now = () => bus()?.currentTime ?? performance.now() / 1000;
export const lag = () => { const c = bus(); return Math.min(0.3, (c?.outputLatency || c?.baseLatency || 0)); }; // o kolik později je zvuk slyšet
export const until = (t) => new Promise((ok) => setTimeout(ok, Math.max(0, (t - now()) * 1000)));

// Obálka: rychlý náběh a dozvuk
function env(c, at, vol, dur, rise = 0.004) { const g = c.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), at + rise); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); g.connect(out); return g; }
function wave(freq, at, dur, vol, type = 'sine', rise, slide) { const c = bus(); if (!c) return; const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, at); if (slide) o.frequency.exponentialRampToValueAtTime(slide, at + dur * 0.8); o.connect(env(c, at, vol, dur, rise)); o.start(at); o.stop(at + dur + 0.03); }
function noise(at, dur, vol, type, freq, q = 1, rise, to) { const c = bus(); if (!c) return; const s = c.createBufferSource(); s.buffer = hiss; s.loop = true; const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, at); if (to) f.frequency.linearRampToValueAtTime(to, at + dur * 0.5); f.Q.value = q; s.connect(f).connect(env(c, at, vol, dur, rise)); s.start(at, Math.random()); s.stop(at + dur + 0.03); }

// Osm kamenů xylofonu: C dur od c1 do c2
export const NOTES = [['C', 261.63], ['D', 293.66], ['E', 329.63], ['F', 349.23], ['G', 392], ['A', 440], ['H', 493.88], ['C', 523.25]].map(([name, freq], i) => ({ i, name, freq }));
export function bar(i, at = now(), vol = 0.5) { const f = NOTES[i].freq; wave(f, at, 1.3, vol); wave(f * 3.98, at, 0.32, vol * 0.24); wave(f * 9.2, at, 0.07, vol * 0.12); noise(at, 0.03, vol * 0.16, 'bandpass', 2400); return 1; }
export function drum(at = now(), vol = 0.8) { wave(190, at, 0.32, vol, 'sine', 0.003, 92); wave(310, at, 0.09, vol * 0.3, 'triangle', 0.002, 200); noise(at, 0.07, vol * 0.3, 'lowpass', 1500); return 0.3; }
export function triangle(at = now(), vol = 0.3) { for (const [m, d, v] of [[1, 2.4, 0.5], [2.41, 2.9, 0.8], [3.9, 2.1, 0.55], [5.36, 1.4, 0.35], [7.1, 0.8, 0.2]]) wave(1180 * m, at, d, vol * v, 'sine', 0.002); return 2; }

// Trubka drží tón, dokud se nepustí: stop() ho ukončí.
export function horn(freq = 349.23, vol = 0.24) {
  const c = bus(); if (!c) return { stop() {} }; const t = c.currentTime; const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.05); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(500, t); f.frequency.linearRampToValueAtTime(1500, t + 0.12);
  const os = [1, 1.003].map((k) => { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq * k; o.connect(f); o.start(t); return o; }); f.connect(g).connect(out); let over = false;
  return { stop() { if (over) return; over = true; const e = c.currentTime; g.gain.cancelScheduledValues(e); g.gain.setTargetAtTime(0.0001, e, 0.035); os.forEach((o) => o.stop(e + 0.3)); } };
}

// Zvuky kolem nás pro lekci Ticho a zvuky
export const SOUNDS = {
  kukacka: (t) => { for (const k of [0, 1.1]) { wave(698, t + k, 0.3, 0.3, 'sine', 0.03); wave(1396, t + k, 0.24, 0.05, 'sine', 0.03); wave(587, t + k + 0.36, 0.46, 0.3, 'sine', 0.03); wave(1174, t + k + 0.36, 0.3, 0.05, 'sine', 0.03); } return 2; },
  sova: (t) => { for (const [k, d] of [[0, 0.55], [0.8, 0.22], [1.08, 0.75]]) { wave(350, t + k, d, 0.4, 'sine', 0.09, 325); noise(t + k, d, 0.05, 'bandpass', 420, 3, 0.08); } return 2; },
  vcela: (t) => { const c = bus(); if (!c) return 1; const g = c.createGain(); g.connect(out); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; f.connect(g); const o = c.createOscillator(); o.type = 'sawtooth'; const v = c.createOscillator(); const w = c.createGain(); v.frequency.value = 23; w.gain.value = 14; v.connect(w).connect(o.frequency); o.frequency.setValueAtTime(205, t); o.frequency.linearRampToValueAtTime(250, t + 1); o.frequency.linearRampToValueAtTime(190, t + 2.1); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.9); g.gain.linearRampToValueAtTime(0.0001, t + 2.1); o.connect(f); for (const q of [o, v]) { q.start(t); q.stop(t + 2.2); } return 2.2; },
  hodiny: (t) => { for (let k = 0; k < 6; k++) { noise(t + k * 0.42, 0.04, 1.6, 'bandpass', k % 2 ? 1500 : 2300, 6); wave(k % 2 ? 900 : 1250, t + k * 0.42, 0.05, 0.25); } return 2.4; },
  kapky: (t) => { [0, 0.38, 0.62, 1.15, 1.5, 1.7].forEach((k, i) => wave(480 + (i % 3) * 130, t + k, 0.1, 0.36, 'sine', 0.004, 1350 + (i % 3) * 300)); return 1.9; },
  zvonek: (t) => { for (const [k, f] of [[0, 1], [0.55, 0.8]]) for (const [m, d, v] of [[1, 1.7, 0.3], [2.76, 0.9, 0.13], [5.4, 0.4, 0.07]]) wave(988 * f * m, t + k, d, v); return 2; },
  dvere: (t) => { for (const k of [0, 0.28, 0.56]) { wave(230, t + k, 0.1, 0.6, 'sine', 0.002, 150); noise(t + k, 0.05, 0.5, 'bandpass', 700, 2); } return 0.9; },
  zaba: (t) => { for (const s of [0, 0.75]) for (let k = 0; k < 9; k++) noise(t + s + k * 0.032, 0.03, 2 + Math.sin(k / 2.6), 'bandpass', 620 + k * 38, 7); return 1.3; },
  vitr: (t) => { noise(t, 2.4, 1.2, 'bandpass', 320, 1.6, 0.9, 900); return 2.4; },
};
// Krabička se zrníčky: level 0 (skoro neslyšná) až 1 (rachotí)
export function shake(level, at = now()) { for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) noise(at + k * 0.2 + j * 0.017 + Math.random() * 0.008, 0.045, (0.05 + level * 0.8) * (1 - j * 0.13), 'bandpass', 2300 + level * 700, 1.4); return 0.9; }
