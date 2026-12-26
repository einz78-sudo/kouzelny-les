// Nástroje v domečku, srubu, karavanu a táboře. Každý má vlastní zvuk i doprovod, všechno se počítá přímo v iPadu.
import { audio } from './speech.js';
import { SAMPLES } from './data/samples.js';

const HZ = (k) => 261.63 * 2 ** (k / 12); // k = půltóny od c1
let bus = null; let noiseBuf = null; const strings = {};
function out() {
  const c = audio(); if (!c) return null;
  if (!bus) {
    bus = c.createDynamicsCompressor(); bus.threshold.value = -16; bus.ratio.value = 4; bus.connect(c.destination);
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return c;
}
// Hlasitost jednoho tónu: náběh, držení a doznění.
function shape(c, t, dur, vol, attack, release) {
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol, Math.max(t + attack, t + dur)); g.gain.exponentialRampToValueAtTime(0.0008, Math.max(t + attack, t + dur) + release); return g;
}
function wave(c, type, hz, t, end, to, cents = 0) { const o = c.createOscillator(); o.type = type; o.frequency.value = hz; o.detune.value = cents; o.connect(to); o.start(t); o.stop(end); return o; }
function filter(c, type, hz, q, to) { const f = c.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; f.connect(to); return f; }

// Struna: krátký šum běhá dokola ve smyčce dlouhé jako jeden kmit a postupně měkne (Karplus a Strong).
function string(c, k) {
  if (strings[k]) return strings[k];
  const rate = c.sampleRate; const n = Math.max(2, Math.round(rate / HZ(k) - 0.5)); const len = Math.round(rate * 1.9); const b = c.createBuffer(1, len, rate); const d = b.getChannelData(0);
  let last = 0; for (let i = 0; i < n; i++) { last = 0.45 * last + 0.55 * (Math.random() * 2 - 1); d[i] = last; }
  for (let i = n; i < len; i++) d[i] = 0.9965 * 0.5 * (d[i - n] + d[i - n - (i > n ? 1 : 0)]);
  let top = 0; for (let i = 0; i < len; i++) top = Math.max(top, Math.abs(d[i])); for (let i = 0; i < len; i++) d[i] /= top;
  return (strings[k] = b);
}
function pluck(c, k, t, vol) {
  const s = c.createBufferSource(); s.buffer = string(c, k); const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.setValueAtTime(vol, t + 1.3); g.gain.linearRampToValueAtTime(0, t + 1.85);
  const body = filter(c, 'peaking', 210, 1.1, bus); body.gain.value = 5; s.connect(g).connect(body); s.start(t);
}
// Klavír: kladívko rozezní víc vyšších tónů najednou a ty vyšší dozní dřív.
function hammer(c, k, t, vol) { [1, 2, 3, 4, 5].forEach((m, i) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol / (1 + i * 1.7), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0006, t + 1.5 / (1 + i * 0.55)); g.connect(bus); wave(c, 'sine', HZ(k) * m * (1 + 0.0004 * m * m), t, t + 1.6, g); }); hiss(c, t, 0.02, 1800, vol * 0.5); }
// Harmonika: dva jazýčky naladěné maličko vedle sebe, tón drží, dokud se táhne měch.
function reed(c, k, t, dur, vol) { const g = shape(c, t, dur, vol, 0.045, 0.07); g.connect(bus); const f = filter(c, 'lowpass', 2300, 0.6, g); wave(c, 'sawtooth', HZ(k), t, t + dur + 0.2, f, -7); wave(c, 'sawtooth', HZ(k), t, t + dur + 0.2, f, 8); wave(c, 'square', HZ(k) / 2, t, t + dur + 0.2, filter(c, 'lowpass', 900, 0.4, g)); }
function hiss(c, t, dur, hz, vol, type = 'bandpass') { const s = c.createBufferSource(); s.buffer = noiseBuf; const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0006, t + dur); s.connect(filter(c, type, hz, 0.8, g)); g.connect(bus); s.start(t); s.stop(t + dur); }
function skin(c, t, hz, vol, dur = 0.32) { const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); g.connect(bus); const o = wave(c, 'sine', hz, t, t + dur, g); o.frequency.setValueAtTime(hz * 1.7, t); o.frequency.exponentialRampToValueAtTime(hz, t + 0.05); hiss(c, t, 0.035, 900, vol * 0.5); }
// Muzika z rádia: melodie na trubku, basa a bubínek, všechno jako z malého reproduktoru.
let speaker = null;
function brass(c, k, t, dur, vol) { speaker ||= filter(c, 'highpass', 260, 0.5, filter(c, 'lowpass', 3400, 0.7, bus)); const g = shape(c, t, dur * 0.85, vol, 0.03, 0.09); g.connect(speaker); const f = filter(c, 'lowpass', 700, 1, g); f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2600, t + 0.06); f.frequency.linearRampToValueAtTime(1500, t + dur); wave(c, 'sawtooth', HZ(k), t, t + dur + 0.2, f); wave(c, 'square', HZ(k), t, t + dur + 0.2, f, 5); }

// Akord, do kterého tón patří: C, F, nebo G.
const chord = (k) => { const p = ((k % 12) + 12) % 12; return [0, 4, 7].includes(p) ? [0, 4, 7] : [5, 9].includes(p) ? [5, 9, 12] : [-5, -1, 2]; };
const lead = {
  kytara: (c, k, t) => pluck(c, k, t, 0.34),
  harmonika: (c, k, t, d) => reed(c, k, t, d * 0.94, 0.075),
  radio: (c, k, t, d) => brass(c, k, t, d, 0.11),
  klavir: (c, k, t) => hammer(c, k, t, 0.2),
};
// Doprovod hraje na každou dobu: sudá je basa, lichá akord.
const backing = {
  kytara: (c, ch, t, n) => { if (n % 2) ch.forEach((k, i) => pluck(c, k, t + i * 0.022, 0.1)); else pluck(c, ch[0] - 12, t, 0.26); },
  harmonika: (c, ch, t, n, beat) => { if (n % 2) ch.forEach((k) => reed(c, k, t, beat * 0.4, 0.02)); else reed(c, ch[0] - 12, t, beat * 0.6, 0.055); },
  radio: (c, ch, t, n) => { if (n % 2) { hiss(c, t, 0.12, 1900, 0.16); ch.forEach((k) => pluck(c, k, t, 0.05)); } else { skin(c, t, 74, 0.3, 0.2); pluck(c, ch[0] - 12, t, 0.24); } hiss(c, t, 0.04, 7000, 0.05, 'highpass'); },
  klavir: (c, ch, t, n) => (n % 2 ? ch.slice(1).forEach((k) => hammer(c, k, t, 0.05)) : hammer(c, ch[0] - 12, t, 0.12)),
};
export const VOICES = Object.keys(lead);

// ---- Skutečné nástroje Hudební akademie: jeden soubor s tóny (js/data/samples.js), každý tón zahraje nejbližší nahrávka, jen o kousek výš nebo níž ----
// Než se soubor načte, hrají místo nich spočítané zvuky pod tím.
let real = null; let loading = null; let shift = 0;
export const preloadInstruments = () => (loading ||= (async () => {
  const c = out(); if (!c) return void (loading = null); const r = await fetch(new URL('../audio/hudba/nastroje.mp3', import.meta.url)); if (!r.ok) throw new Error(r.status); const raw = await r.arrayBuffer(); const b = await new Promise((ok, no) => c.decodeAudioData(raw, ok, no));
  // Prohlížeče nechávají na začátku mp3 různě dlouhé ticho navíc: ťuknutí v čase 0,05 s ukáže, o kolik je všechno posunuté
  const d = b.getChannelData(0); let i = 0; while (i < b.sampleRate * 0.18 && Math.abs(d[i]) < 0.3) i++; shift = i / b.sampleRate - 0.05; real = b;
})().catch(() => { loading = null; }));
const HELD = { housle: [0.5, 0.05], fletna: [0.42, 0.035], trubka: [0.6, 0.025] }; const FREE = { kytara: 0.62, klavir: 0.62 }; // hlasitost a náběh nástrojů, které tón drží, a hlasitost těch, co doznívají samy
function sampled(c, voice, k, t, d, v) {
  if (!real || !SAMPLES[voice]) return false; const at = voice === 'fletna' ? k + 12 : k; const [key, from, len] = SAMPLES[voice].reduce((a, b) => (Math.abs(b[0] - at) < Math.abs(a[0] - at) ? b : a));
  const s = c.createBufferSource(); s.buffer = real; const rate = 2 ** ((at - key) / 12); s.playbackRate.value = rate; const g = c.createGain(); s.connect(g).connect(bus); const held = HELD[voice]; const vol = (held ? held[0] : FREE[voice]) * v; const whole = len / rate;
  if (held) { const end = t + Math.min(d, whole - 0.3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + held[1]); g.gain.setValueAtTime(vol, Math.max(t + held[1], end)); g.gain.setTargetAtTime(0, Math.max(t + held[1], end), 0.055); s.start(t, from + shift); s.stop(end + 0.4); } else { g.gain.value = vol; s.start(t, from + shift, len - 0.02); }
  return true;
}

// Spočítané nástroje. Flétna je skoro čistý tón se šumem dechu, housle mají plný zvuk a chvějí se, trubka se otevírá s náběhem.
function shiver(c, os, t, dur, depth, rate = 5.4) { const v = c.createOscillator(); const g = c.createGain(); v.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depth, t + 0.28); v.connect(g); os.forEach((o) => g.connect(o.detune)); v.start(t); v.stop(t + dur + 0.3); }
Object.assign(lead, {
  fletna: (c, k, t, d, v = 1) => { const g = shape(c, t, d * 0.92, 0.1 * v, 0.05, 0.09); g.connect(bus); const hz = HZ(k + 12); const os = [[1, 1], [2, 0.16], [3, 0.05]].map(([m, a]) => { const q = c.createGain(); q.gain.value = a; q.connect(g); return wave(c, 'sine', hz * m, t, t + d + 0.3, q); }); shiver(c, os, t, d, 14); hiss(c, t, 0.09, hz * 1.5, 0.07 * v); hiss(c, t, Math.min(0.48, d), 2600, 0.014 * v); },
  housle: (c, k, t, d, v = 1) => { const g = shape(c, t, d * 0.95, 0.092 * v, 0.09, 0.12); g.connect(bus); const body = filter(c, 'peaking', 1100, 1.2, g); body.gain.value = 6; const low = filter(c, 'lowpass', 4200, 0.6, body); shiver(c, [wave(c, 'sawtooth', HZ(k), t, t + d + 0.3, low), wave(c, 'sawtooth', HZ(k), t, t + d + 0.3, low, 4)], t, d, 22, 5.9); hiss(c, t, 0.1, 3300, 0.02 * v); },
  trubka: (c, k, t, d, v = 1) => { const g = shape(c, t, d * 0.86, 0.14 * v, 0.035, 0.08); g.connect(bus); const f = filter(c, 'lowpass', 600, 1.4, g); f.frequency.setValueAtTime(600, t); f.frequency.linearRampToValueAtTime(3000, t + 0.07); f.frequency.linearRampToValueAtTime(1900, t + Math.max(0.1, d)); wave(c, 'sawtooth', HZ(k), t, t + d + 0.2, f); wave(c, 'sawtooth', HZ(k), t, t + d + 0.2, f, 5); },
});
// Jeden tón v přesný čas t (hodiny zvuku), d v sekundách, v = síla. Drnkací nástroje a klavír dozní samy.
export function play(voice, k, t, d = 0.5, v = 1) { const c = out(); if (!c) return; const at = t ?? c.currentTime; if (sampled(c, voice, k, at, d, v)) return; if (voice === 'kytara') pluck(c, k, at, 0.34 * v); else if (voice === 'klavir') hammer(c, k, at, 0.2 * v); else lead[voice](c, k, at, d, v); }
export function chordAt(list, t, v = 1) { const c = out(); if (c) list.forEach((k, i) => guitar(c, k, (t ?? c.currentTime) + i * 0.028, 0.2 * v)); }
// Kytara akademie; síla je stejná jako u spočítané struny
const guitar = (c, k, t, vol) => sampled(c, 'kytara', k, t, 0, vol * 2.4) || pluck(c, k, t, vol);
// Doprovod do taktu: na první dobu hluboký tón, na ostatní akord. m = kolik dob má takt, n = kolikátá doba to je, k = tón melodie, podle kterého se vybere akord.
export function pulse(m, n, k, t, v = 1) { const c = out(); if (!c) return; const ch = chord(k); if (n % m === 0) { guitar(c, ch[0] - 12, t, 0.48 * v); skin(c, t, 82, 0.3 * v, 0.24); } else ch.forEach((q) => guitar(c, q, t, 0.1 * v)); }
// Basa a jemný akord do mixu
export function bass(k, t, v = 1) { const c = out(); if (c) guitar(c, k, t, 0.4 * v); }
export { chord };

// Zahraje jeden tón písničky i s doprovodem na dobách, které pod ním proběhnou. pos = kolikátá doba písničky to je, beat v sekundách.
export function sound(voice, k, beats, pos, beat) {
  const c = out(); if (!c) return; const t = c.currentTime + 0.02;
  if (k !== null) lead[voice](c, k, t, beats * beat);
  if (k !== null) for (let n = Math.ceil(pos); n < pos + beats; n++) backing[voice](c, chord(k), t + (n - pos) * beat, n, beat);
}
// Jeden tón pro hraní prstem.
export function key(voice, k) { const c = out(); if (c) lead[voice](c, k, c.currentTime, 0.6); }
// Bubnování: D = dunivý úder doprostřed, t = lehký ke kraji, - = pomlka. Vrací délku v milisekundách.
export function drums(pattern, step = 0.19) {
  const c = out(); if (!c) return 0; const t0 = c.currentTime + 0.03;
  [...pattern].forEach((x, i) => { if (x === 'D') skin(c, t0 + i * step, 88, 0.55); else if (x === 't') skin(c, t0 + i * step, 205, 0.26, 0.14); });
  return pattern.length * step * 1000;
}
