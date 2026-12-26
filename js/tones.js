// Zvuky hudebního altánu. Xylofon, triangl a bubínek se počítají přímo v iPadu (Web Audio): tón zazní hned a ladí přesně. Ostatní nástroje hraje js/instruments.js.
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

// Skutečné nahrávky do lekce Ticho a zvuky, sestříhá je tools/zvuky.py. Číslo = délka v sekundách.
const CLIPS = { sova: 3.8, kocka: 0.9, vcela: 2.4, hodiny: 2.95, kapky: 2.8, zvonek: 1.6, dvere: 0.9, zaba: 1.8, vitr: 3.4, pisek: 1.2, kostky: 1.3, mince: 1.4, voda: 1.3, retizek: 1.5, tamburina: 1.3, knofliky: 1.3 };
const FILE = { hodiny: 'tikani' }; // jméno souboru, když se liší od zvuku
const loaded = {}; let last = null;
const load = (name) => (loaded[name] ||= (async () => { const r = await fetch(new URL(`../audio/hudba/${FILE[name] || name}.mp3`, import.meta.url)); if (!r.ok) throw new Error(r.status); const b = await r.arrayBuffer(); return await new Promise((ok, no) => bus().decodeAudioData(b, ok, no)); })().catch(() => { delete loaded[name]; return null; }));
export const preload = () => { if (bus()) return Promise.all(Object.keys(CLIPS).map(load)); }; // na začátku lekce, ať pak každý zvuk zazní hned
// Přehraje nahrávku a vrátí, za jak dlouho dozní (v sekundách). Nová nahrávka předchozí ztiší, ať se nepřekrývají.
export async function clip(name, vol = 1) {
  const c = bus(); if (!c) return CLIPS[name]; quietClip(); const mine = last = {}; const b = await load(name); if (!b || last !== mine) return b ? 0 : CLIPS[name];
  const s = c.createBufferSource(); const g = c.createGain(); g.gain.value = vol; s.buffer = b; s.connect(g).connect(out); s.start(); last = { s, g }; return CLIPS[name];
}
export function quietClip() { if (last?.s) { const t = out.context.currentTime; last.g.gain.setTargetAtTime(0.0001, t, 0.03); last.s.stop(t + 0.2); } last = null; }
export const shake = (what, isLoud) => clip(what, isLoud ? 1 : 0.13); // krabička potichu, nebo nahlas
