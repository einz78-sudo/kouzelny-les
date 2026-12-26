// Předčítání. Dočasně hlas iPadu (Web Speech API, čeština).
// Až budou hotové předem nahrané AI hlasy, stačí je dát do složky audio/ a zapsat do audio/manifest.json
// ve tvaru { "posypka|Text věty": "soubor.mp3" } – hra je pak přehraje místo hlasu iPadu.
import { S, personalize, voiced } from './state.js';
import { listRecs } from './rec.js';

const VOICES = 'kouzelny-les-hlasy-2'; // uložené nahrávky, stejné jméno jako v sw.js
let manifest = {};
let voices = []; let english = []; // české a anglické hlasy zařízení
const own = {}; // hlásky namluvené doma: písmeno -> adresa nahrávky
let hush = null; // umlčí nahrávku, která právě hraje

const VOICE_STYLE = {
  posypka: { pitch: 1.1, rate: 0.95 },
  kumula: { pitch: 0.95, rate: 0.95 },
  muchomurka: { pitch: 1.25, rate: 0.95 }, // hlas Pipinka, iPad čte jen to, co nemá nahrávku
  claudie: { pitch: 1.2, rate: 0.97 }, // průvodkyně přístavem, hlas Nikol
  hranik: { pitch: 1.12, rate: 0.95 }, // průvodce hudbou, hlas Adam
  zahradnice: { pitch: 1.15, rate: 0.93 }, // průvodkyně zahradou, nahraná (Anet)
  hvezdar: { pitch: 0.92, rate: 0.92 }, // průvodce hvězdárnou, nahraný (Vojta)
  namornice: { pitch: 1.08, rate: 0.96 }, // průvodkyně majákem, nahraná (Kristýna)
  english: { pitch: 1.05, rate: 0.82 }, // anglická slova říká anglický hlas iPadu
  narrator: { pitch: 1.0, rate: 0.95 },
};

// Hlásky, které někdo namluvil v rodičovském koutku, mají přednost před Posypčinými.
export const OWN = 'hlaska:';
export async function loadOwn() {
  for (const l of Object.keys(own)) { URL.revokeObjectURL(own[l]); delete own[l]; }
  const recs = await listRecs().catch(() => []);
  for (const r of recs) { const l = r.word.startsWith(OWN) && r.word.slice(OWN.length); if (l && !own[l]) own[l] = URL.createObjectURL(r.blob); }
}

export async function initSpeech() {
  loadOwn();
  try {
    const r = await fetch('audio/manifest.json');
    if (r.ok) manifest = await r.json();
    setTimeout(saveVoices, 8000);
    navigator.serviceWorker?.addEventListener('controllerchange', () => setTimeout(saveVoices, 3000)); // při prvním spuštění se hra ukládá až po chvíli
  } catch (e) { /* bez nahrávek */ }
  const load = () => { const all = window.speechSynthesis?.getVoices() || []; const by = (l) => all.filter((v) => v.lang?.toLowerCase().startsWith(l)); voices = by('cs'); english = by('en'); };
  load();
  window.speechSynthesis?.addEventListener?.('voiceschanged', load);
}

// Na pozadí uloží všechny nahrávky do iPadu, aby hra mluvila i bez internetu (asi 40 MB, jen jednou).
let saving = false;
async function saveVoices() {
  if (saving || FAST || !('caches' in window) || !navigator.serviceWorker?.controller) return;
  saving = true;
  try {
    const cache = await caches.open(VOICES); let failed = 0;
    const have = new Set((await cache.keys()).map((r) => r.url));
    const list = [...new Set(Object.values(manifest))].map((f) => new URL(`audio/${f}`, location.href).href).filter((u) => !have.has(u));
    const lane = async () => {
      while (list.length && failed < 5) {
        const url = list.shift();
        try {
          const r = await fetch(url, { priority: 'low' });
          if (r.status === 200) await cache.put(url, r);
        } catch (e) { failed++; } // jeden výpadek nevadí, bez internetu se zkusí příště
      }
    };
    await Promise.all([lane(), lane(), lane()]);
  } catch (e) { /* málo místa: zkusí se příště */ }
  saving = false;
}

export function czechVoices() { return voices; }

function pickVoice() {
  const want = S().settings.voice;
  if (want) { const v = voices.find((x) => x.voiceURI === want); if (v) return v; }
  return voices.find((v) => /premium|enhanced|vylepš/i.test(v.name)) || voices.find((v) => /zuzana/i.test(v.name)) || voices[0] || null;
}

let seq = 0;
export function stop() {
  seq++;
  hush?.();
  window.speechSynthesis?.cancel();
}

const FAST = location.search.includes('test');
// Text může být i pole kousků, např. ['Slož slovo', 'lama']. Každý kousek má vlastní nahrávku,
// takže stačí namluvit každé slovo jednou místo všech kombinací. Když nějaký kousek chybí, přečte vše hlas iPadu.
export const joinParts = (t) => (Array.isArray(t) ? t.join(' ').replace(/ ([.,!?])/g, '$1') : t);

// Sběr vět pro generování nahrávek (jen při ?collect)
const COLLECT = location.search.includes('collect');
if (COLLECT) window.__phrases = new Set();

// Zvířátka na Paloučku mluví Posypčiným hlasem.
function fileFor(text, who) { const v = who === 'narrator' ? 'posypka' : who; const f = manifest[`${v}|${text}`]; return own[text.slice(0, -1)] || (f ? `audio/${f}` : null); }

// Věty složené za běhu: když text nemá vlastní nahrávku, zkusí se složit z nahraných vět (co nejdelší kus napřed).
// Když některá věta chybí, vrátí text celý a přečte ho hlas iPadu, aby se uprostřed neměnil hlas.
export function sentences(text, who, has = fileFor) {
  if (has(text, who)) return [text];
  const all = text.match(/[^.!?…]+[.!?…]+[“"]?(?=\s|$)/g)?.map((q) => q.trim()); if (!all || all.length < 2 || all.join(' ') !== text) return [text];
  const out = [];
  for (let i = 0; i < all.length;) { let j = all.length; while (j > i && !has(all.slice(i, j).join(' '), who)) j--; if (j === i) return [text]; out.push(all.slice(i, j).join(' ')); i = j; }
  return out;
}

// Nahrávky v paměti: napřed z uložených v iPadu (bez zdržení přes service worker), jinak z webu.
const KEEP = 150;
const clips = new Map(); // soubor -> příslib adresy v paměti
function clip(file) {
  if (file.startsWith('blob:')) return Promise.resolve(file);
  let p = clips.get(file);
  if (p) { clips.delete(file); clips.set(file, p); return p; } // naposledy použité na konec
  p = (async () => {
    const url = new URL(file, location.href).href;
    const saved = await (async () => (await caches.open(VOICES)).match(url))().catch(() => null);
    const r = saved || await fetch(url);
    if (!r.ok) throw new Error(`${r.status} ${file}`);
    return URL.createObjectURL(await r.blob());
  })();
  clips.set(file, p);
  p.catch(() => clips.delete(file));
  if (clips.size > KEEP) { const [old, q] = clips.entries().next().value; clips.delete(old); q.then((u) => URL.revokeObjectURL(u), () => {}); }
  return p;
}

// Jeden přehrávač pro všechno. iPad dovolí zvuk jen po ťuknutí, ale přehrávač, který už jednou při ťuknutí hrál,
// smí hrát kdykoli. Proto si ho první ťuknutí odemkne tichem a nahrávka se pak může načítat bez spěchu.
const player = new Audio();
const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
let unlocked = false;
addEventListener('click', () => {
  if (unlocked) return; unlocked = true;
  player.src = SILENCE;
  player.play().catch((e) => { if (e.name === 'NotAllowedError') unlocked = false; });
}, true);

// Hra na konec nahrávky čeká, proto musí skončit vždycky: dohráním, chybou, umlčením, nebo když se zvuk zasekne.
const START_MS = 3000; // déle se na začátek zvuku nečeká, hra jde dál bez něj
function playFile(file, rate = 1) {
  return new Promise((res) => {
    const a = player; let timer = 0; let over = false;
    const end = () => {
      if (over) return; over = true;
      clearTimeout(timer);
      if (hush === end) hush = null;
      a.onended = a.onerror = a.onplaying = null; a.pause();
      res();
    };
    hush = end;
    timer = setTimeout(end, START_MS);
    clip(file).then((url) => {
      if (over) return;
      a.src = url; a.playbackRate = rate;
      a.onended = () => { if (a.ended) end(); }; // opožděná událost předchozí nahrávky se nepočítá
      a.onerror = end;
      a.onplaying = () => { clearTimeout(timer); timer = setTimeout(end, ((Number.isFinite(a.duration) ? a.duration : 12) - a.currentTime) * 1000 / rate + 1500); };
      a.play().catch(end);
    }).catch(end);
  });
}

// Cizí jména čte český hlas po písmenkách, proto dostane jejich výslovnost. Na displeji zůstává správný pravopis.
// Každé nové cizí jméno v textech patří i sem, v tom pádu, ve kterém ve větě je. Totéž platí při generování nahrávek.
const SAID = { Claudi: 'Klaudi', 'Claude Monet': 'Klód Mone', 'Pablo Picasso': 'Pablo Pikaso', 'Leonardo da Vinci': 'Leonardo da Vinči', 'Albrecht Dürer': 'Albrecht Dýrer', Rembrandt: 'Rembrant', 'John Cage': 'Džon Kejdž', 'Maurice Ravel': 'Moris Ravel', 'Pšt': 'Pššt', 'Guido z Arezza': 'Gvido z Areca', Beethoven: 'Bétovn', 'Johann Strauss': 'Johan Štraus', Mozart: 'Mocart', crescendo: 'krešendo' };
const TON = { C: 'cé', D: 'dé', E: 'é', F: 'ef', G: 'gé', A: 'á', H: 'há' }; // jména tónů, aby je hlas nečetl jako spojky a předložky
export const said = (t) => Object.entries(SAID).reduce((s, [name, how]) => s.replaceAll(name, how), t).replace(/([Tt]ón[a-zů]*) ([CDEFGAH])(?![\p{L}])/gu, (_, a, b) => `${a} ${TON[b]}`);

// Vrátí true, když se věta dořekla, a false, když ji něco přerušilo. slow = kousek, který se řekne pomalu.
export async function speak(text, who = 'narrator', slow) {
  stop();
  text = Array.isArray(text) ? text.map(voiced) : voiced(text); slow = voiced(slow);
  const parts = (Array.isArray(text) ? text : [text]).flatMap((p) => sentences(p, who));
  if (COLLECT) parts.forEach((p) => window.__phrases.add(`${who}|${p}`));
  if (FAST) return true;
  const my = seq;
  const files = parts.map((p) => fileFor(p, who));
  if (files.every(Boolean)) {
    for (const f of files) clip(f).catch(() => {}); // celou větu načíst naráz, ať mezi kousky není mezera
    for (const [k, f] of files.entries()) { if (seq !== my) break; await playFile(f, parts[k] === slow ? 0.75 : 1); }
    return seq === my;
  }
  await tts(personalize(joinParts(text)), who);
  return seq === my;
}

// Anglická věta (maják): vždycky zvlášť, nikdy uprostřed české. Vrací totéž co speak.
export async function speakEnglish(text) {
  stop(); if (FAST) return true;
  const my = seq; await tts(personalize(text), 'english');
  return seq === my;
}
const englishVoice = () => { const gb = english.filter((v) => /en.gb/i.test(v.lang)); const at = (l) => l.find((v) => /premium|enhanced|vylepš/i.test(v.name)) || l.find((v) => /serena|kate|daniel|samantha/i.test(v.name)); return at(gb) || gb[0] || at(english) || english[0] || null; };

// Vyprávění: pomaleji než pokyny a po každé větě oddech. Celý příběh čte jeden hlas: když některá věta nemá nahrávku, čte všechno hlas iPadu.
// onPart(k) = právě se čte k-tá věta, onPart(-1) = konec. Vrátí true, když se příběh dočetl.
// Nahrávky ve složce pohadky/ jsou klidné už od namluvení, zpomalují se jen ty starší.
const TELL = { rate: 0.8, voice: 0.75, gap: 750 };
const tellRate = (f) => (f.includes('/pohadky/') ? 1 : TELL.rate);
// gap = oddech mezi kousky; krátký je pro větu složenou z několika nahrávek (vlastní pohádka), hlas iPadu ji pak čte najednou.
export async function tell(parts, who = 'posypka', onPart = () => {}, gap = TELL.gap) {
  stop(); parts = parts.map(voiced);
  if (COLLECT) parts.forEach((p) => window.__phrases.add(`${who}|${p}`));
  if (FAST) return true;
  const my = seq; const files = parts.map((p) => fileFor(p, who)); const recorded = files.every(Boolean);
  if (!recorded && gap < TELL.gap) parts = [joinParts(parts)];
  if (recorded) for (const f of files) clip(f).catch(() => {});
  for (const [k, p] of parts.entries()) {
    if (k) await new Promise((r) => { setTimeout(r, gap); });
    if (seq !== my) break;
    onPart(k);
    if (recorded) await playFile(files[k], tellRate(files[k])); else await tts(personalize(p), who, TELL.voice);
    if (seq !== my) break;
  }
  onPart(-1);
  return seq === my;
}

function tts(text, who, rate) {
  const synth = window.speechSynthesis;
  if (!synth) return Promise.resolve();
  return new Promise((res) => {
    const u = new SpeechSynthesisUtterance(who === 'english' ? text : said(text));
    u.lang = who === 'english' ? 'en-GB' : 'cs-CZ';
    const v = who === 'english' ? englishVoice() : pickVoice();
    if (v) u.voice = v;
    const st = VOICE_STYLE[who] || VOICE_STYLE.narrator;
    u.pitch = st.pitch; u.rate = rate || st.rate;
    let done = false;
    const end = () => { if (!done) { done = true; if (hush === end) hush = null; res(); } };
    hush = end;
    u.onend = end; u.onerror = end;
    setTimeout(end, 1500 + text.length * (rate ? 170 : 120));
    synth.speak(u);
  });
}

// Krátké zvukové efekty bez souborů (Web Audio).
let ctx = null;
function ac() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) ctx = new C(); }
  if (ctx && ctx.state !== 'running') ctx.resume();
  return ctx;
}
export const audio = ac; // společný zvukový výstup pro js/tones.js a js/instruments.js
function tone(freq, start, dur, type = 'sine', vol = 0.18) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(); const g = c.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, c.currentTime + start);
  g.gain.linearRampToValueAtTime(vol, c.currentTime + start + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + start + dur);
  o.connect(g).connect(c.destination);
  o.start(c.currentTime + start); o.stop(c.currentTime + start + dur + 0.05);
}
export const note = tone;
// Nahrané zvuky (jídlo, pití) v audio/zvuky. Hrají zvlášť, takže se smí překrývat navzájem i s řečí.
const sounds = {};
export async function playSound(name, rate = 1, vol = 1) {
  const c = ac(); if (!c || FAST) return;
  try {
    const buf = await (sounds[name] ||= fetch(`audio/zvuky/${name}.mp3`).then((r) => { if (!r.ok) throw new Error(`${r.status} ${name}`); return r.arrayBuffer(); }).then((b) => c.decodeAudioData(b)));
    const s = c.createBufferSource(); const g = c.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(c.destination); s.start();
  } catch { delete sounds[name]; } // bez zvuku se hraje dál
}
export const sfx = {
  tap: () => tone(660, 0, 0.08, 'triangle', 0.12),
  ok: () => { tone(784, 0, 0.12, 'triangle'); tone(1046, 0.1, 0.18, 'triangle'); },
  oops: () => { tone(330, 0, 0.14, 'sine', 0.12); tone(294, 0.12, 0.18, 'sine', 0.12); },
  win: () => [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, i * 0.11, 0.25, 'triangle')),
  pop: () => tone(900, 0, 0.06, 'square', 0.06),
  unlock: () => ac(),
};
