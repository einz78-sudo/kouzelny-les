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
export const bar = (i, at = now(), vol = 0.5) => pitch([0, 2, 4, 5, 7, 9, 11, 12][i], at, vol);
// Kámen o výšce k půltónů od c1, i s těmi mezi kameny
export function pitch(k, at = now(), vol = 0.5) { const f = 261.63 * 2 ** (k / 12); wave(f, at, 1.3, vol); wave(f * 2, at, 0.7, vol * 0.16 * (1 - k / 16)); wave(f * 3.98, at, 0.32, vol * 0.24); wave(f * 9.2, at, 0.07, vol * 0.12); noise(at, 0.03, vol * 0.16, 'bandpass', 2400); return 1; }
export function drum(at = now(), vol = 0.8) { wave(190, at, 0.32, vol, 'sine', 0.003, 92); wave(420, at, 0.12, vol * 0.55, 'triangle', 0.002, 260); noise(at, 0.08, vol * 1.1, 'bandpass', 1000, 0.8); return 0.3; }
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
  sova: (t) => { for (const [k, d] of [[0, 0.55], [0.8, 0.22], [1.08, 0.75]]) { wave(392, t + k, d, 0.42, 'sine', 0.09, 360); wave(784, t + k, d, 0.2, 'sine', 0.09, 720); wave(1176, t + k, d, 0.07, 'sine', 0.09, 1080); noise(t + k, d, 0.12, 'bandpass', 800, 3, 0.08); } return 2; },
  vcela: (t) => { const c = bus(); if (!c) return 1; const g = c.createGain(); g.connect(out); const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; f.connect(g); const o = c.createOscillator(); o.type = 'sawtooth'; const v = c.createOscillator(); const w = c.createGain(); v.frequency.value = 23; w.gain.value = 14; v.connect(w).connect(o.frequency); o.frequency.setValueAtTime(205, t); o.frequency.linearRampToValueAtTime(250, t + 1); o.frequency.linearRampToValueAtTime(190, t + 2.1); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.2, t + 0.9); g.gain.linearRampToValueAtTime(0.0001, t + 2.1); o.connect(f); for (const q of [o, v]) { q.start(t); q.stop(t + 2.2); } return 2.2; },
  hodiny: (t) => { for (let k = 0; k < 6; k++) { noise(t + k * 0.42, 0.05, 3.4, 'bandpass', k % 2 ? 1500 : 2300, 4); wave(k % 2 ? 900 : 1250, t + k * 0.42, 0.09, 0.7); } return 2.4; },
  kapky: (t) => { [0, 0.38, 0.62, 1.15, 1.5, 1.7].forEach((k, i) => wave(480 + (i % 3) * 130, t + k, 0.1, 0.36, 'sine', 0.004, 1350 + (i % 3) * 300)); return 1.9; },
  zvonek: (t) => { for (const [k, f] of [[0, 1], [0.55, 0.8]]) for (const [m, d, v] of [[1, 1.7, 0.3], [2.76, 0.9, 0.13], [5.4, 0.4, 0.07]]) wave(988 * f * m, t + k, d, v); return 2; },
  dvere: (t) => { for (const k of [0, 0.28, 0.56]) { wave(230, t + k, 0.12, 0.5, 'sine', 0.002, 150); wave(620, t + k, 0.09, 0.8, 'triangle', 0.002, 430); noise(t + k, 0.05, 1.9, 'bandpass', 1100, 1.4); } return 0.9; },
  zaba: (t) => { for (const s of [0, 0.75]) for (let k = 0; k < 9; k++) { noise(t + s + k * 0.032, 0.03, 4 + 1.6 * Math.sin(k / 2.6), 'bandpass', 700 + k * 45, 5); wave(720 + k * 40, t + s + k * 0.032, 0.03, 0.55, 'sawtooth', 0.003); } return 1.3; },
  vitr: (t) => { noise(t, 2.4, 1.2, 'bandpass', 320, 1.6, 0.9, 900); return 2.4; },
};
// Pššt: zvuk se počítá, protože hlas iPadu tohle slovo hláskuje
export function hush(at = now() + 0.05) { noise(at, 0.03, 0.5, 'highpass', 900); noise(at + 0.05, 0.75, 0.9, 'bandpass', 3400, 0.9, 0.08); noise(at + 0.1, 0.6, 0.5, 'bandpass', 5200, 1.2, 0.08); noise(at + 0.86, 0.04, 0.7, 'highpass', 2800); return 0.9; }

// Krabičky: v každé je něco jiného a zazní potichu, nebo nahlas. Čísla srovnávají různé věci na stejnou hlasitost.
const INSIDE = {
  pisek: (t, v) => noise(t, 0.17, v * 0.72, 'highpass', 3200, 0.7, 0.05),
  ryze: (t, v) => { for (let j = 0; j < 5; j++) noise(t + j * 0.022 + Math.random() * 0.008, 0.03, v * 2.2, 'bandpass', 2600, 2); },
  mince: (t, v) => { [[2150, 0], [3380, 0.012], [2620, 0.05], [4300, 0.07]].forEach(([f, d]) => wave(f, t + d, 0.16, v * 0.3, 'sine', 0.002)); },
  voda: (t, v) => { [[420, 0], [610, 0.07]].forEach(([f, d]) => wave(f, t + d, 0.1, v * 0.8, 'sine', 0.008, f * 2.3)); },
  kulicky: (t, v) => { [[980, 0], [1240, 0.045], [860, 0.085]].forEach(([f, d]) => { wave(f, t + d, 0.05, v * 0.7, 'triangle', 0.001); noise(t + d, 0.012, v * 0.7, 'bandpass', 2600, 1); }); },
  rolnicky: (t, v) => { [[3900, 0], [4650, 0.03], [5300, 0.06], [4200, 0.09]].forEach(([f, d]) => wave(f, t + d, 0.22, v * 0.3, 'sine', 0.002)); },
  knofliky: (t, v) => { [0, 0.035, 0.08].forEach((d, i) => { noise(t + d, 0.03, v * 4, 'bandpass', 900 + i * 260, 3); wave(520 + i * 90, t + d, 0.05, v * 0.9, 'triangle', 0.001); }); },
};
export function shake(what, isLoud, at = now() + 0.02) { for (let k = 0; k < 4; k++) INSIDE[what](at + k * 0.24, isLoud ? 1 : 0.19); return 1.1; }
