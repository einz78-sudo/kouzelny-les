// Noty hudebních lekcí: značky not, notová osnova, řada kamenů na hraní a přehrávání podle not.
// Tón je číslo kamene 0 až 7 (C až horní C), délka je v dobách. Melodie = [[tón, délka], …], tón null = pomlka.
import { h } from './ui.js';
import { bar, pitch, now, until, NOTES } from './tones.js';
import { stone } from './xylophone.js';
import { COLORS } from './music-art.js';

const INK = '#5b3a52';
export const SEMI = [0, 2, 4, 5, 7, 9, 11, 12]; // kameny v půltónech od c1
export const parse = (s) => s.trim().split(/\s+/).map((x) => { const [n, d] = x.split(':'); return [n === '-' ? null : +n, +(d || 1)]; });

// ---- Značky not. (x, y) je střed hlavičky, d délka v dobách, down = nožička dolů, sq = pevná výška konce nožičky pro trámec ----
function sign(x, y, d, c, { s = 1, top, down } = {}) {
  const dir = down ? -1 : 1; const sx = x + 8.6 * s * dir; const end = top ?? y - 46 * s * dir; const open = d >= 2;
  const head = `<ellipse cx="${x}" cy="${y}" rx="${10 * s}" ry="${7.4 * s}" transform="rotate(-20 ${x} ${y})" fill="${open ? '#fffdf8' : c}" stroke="${open ? c : INK}" stroke-width="${(open ? 4 : 1.6) * s}"/>`;
  return `${d < 4 ? `<path d="M${sx} ${y - 2 * s * dir}V${end}" stroke="${INK}" stroke-width="${3 * s}" stroke-linecap="round"/>` : ''}${head}${d === 3 || d === 1.5 ? `<circle cx="${x + 18 * s}" cy="${y - 3 * s}" r="${2.8 * s}" fill="${INK}"/>` : ''}`;
}
const beam = (x1, x2, y, s = 1) => `<path d="M${x1} ${y}H${x2}" stroke="${INK}" stroke-width="${8 * s}"/>`;
const rest = (x, y, s = 1) => `<path d="M${x - 5 * s} ${y - 24 * s}L${x + 7 * s} ${y - 8 * s}Q${x - 6 * s} ${y + 1 * s} ${x + 7 * s} ${y + 12 * s}Q${x - 10 * s} ${y + 6 * s} ${x + 1 * s} ${y + 24 * s}" fill="none" stroke="${INK}" stroke-width="${5 * s}" stroke-linecap="round" stroke-linejoin="round"/>`;

// Kartičky rytmu. hits = kdy v ní co zazní a jak dlouho, d = kolik dob zabere.
export const CARD = {
  krok: { name: 'Krok', d: 1, hits: [[0, 1]], svg: () => sign(48, 72, 1, INK, { s: 1.15 }) },
  beh: { name: 'Běh', d: 1, hits: [[0, 0.5], [0.5, 0.5]], svg: () => sign(28, 74, 0.5, INK, { top: 24 }) + sign(68, 74, 0.5, INK, { top: 24 }) + beam(35, 78, 26) },
  pst: { name: 'Ticho', d: 1, hits: [], svg: () => rest(50, 50, 1.4) },
  dlouha: { name: 'Dlouhá', d: 2, hits: [[0, 2]], svg: () => sign(48, 72, 2, INK, { s: 1.15 }) },
};
const wide = (list) => list.reduce((a, c) => a + CARD[c].d, 0);
// Obrázek jedné nebo více kartiček vedle sebe
export function cardPic(list) { const l = [].concat(list); let x = 0; return h('span.mn-pic', { html: `<svg viewBox="0 0 ${l.length * 100} 100">${l.map((c) => { const g = `<g transform="translate(${x} 0)">${CARD[c].svg()}</g>`; x += 100; return g; }).join('')}</svg>` }); }
// Stužka ukazuje, jak dlouho co zní
export function ribbon(list, total) { let t = 0; const el = h('span.mn-ribbon'); for (const c of [].concat(list)) { for (const [a, d] of CARD[c].hits) el.append(h('i', { style: `left:${((t + a) / total) * 100}%;width:calc(${(d / total) * 100}% - 5px)` })); t += CARD[c].d; } return el; }
export const onsets = (list) => { let t = 0; const out = []; for (const c of list) { for (const [a, d] of CARD[c].hits) out.push([t + a, d]); t += CARD[c].d; } return out; };
export const beats = wide;

// ---- Notová osnova. Linky jsou po 14, spodní (E) má y = 96, každý kámen je o půl mezery výš. ----
const Y = (n) => 96 - (n - 2) * 7;
const CLEF = `<path d="M27 118Q19 121 18 113Q20 106 26 110M27 118Q34 116 32 104L25 40Q22 24 32 18Q40 26 32 40L16 60Q4 76 14 90Q26 100 38 90Q44 76 32 72Q20 72 20 82" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const LEFT = 52;
// list = [[tón, délka, {color, dim}]…], step = šířka jednoho sloupce, bars = kolik dob má takt (kreslí taktové čáry), words = slabiky pod notami
export function staff({ list = [], cols = list.length, step = 40, color = false, bars = 0, up = 0, on = -1, clef = true, words = null } = {}) {
  const left = clef ? LEFT : 14; const w = left + cols * step + 10; const X = (i) => left + (i + 0.5) * step; let out = ''; let t = up ? bars - up : 0; // up = kolik dob má předtaktí
  for (let i = 0; i < list.length; i++) {
    const it = list[i]; if (!it) continue; const [n, d] = it; const x = X(i); const c = color || it[2]?.color ? COLORS[n] : INK;
    if (i === on) out += `<rect x="${x - step / 2 + 2}" y="14" width="${step - 4}" height="108" rx="10" fill="#ffd84d" opacity=".5"/>`;
    if (n === null) out += rest(x, 68); else {
      if (n === 0) out += `<path d="M${x - 17} 110H${x + 17}" stroke="${INK}" stroke-width="2.4"/>`;
      const nx = list[i + 1]; if (d === 0.5 && nx && nx[1] === 0.5 && !it.beamed) { const top = Math.min(Y(n), Y(nx[0])) - 40; nx.beamed = top; out += sign(x, Y(n), d, c, { top }) + beam(x + 8, X(i + 1) + 10, top + 3); } else { out += sign(x, Y(n), d, c, { top: it.beamed }); if (d === 0.5 && !it.beamed) out += `<path d="M${x + 9} ${Y(n) - 46}q2 13 11 18q6 6 1 15" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`; delete it.beamed; }
    }
    t += d; if (bars && t % bars === 0 && i < list.length - 1) out += `<path d="M${x + step / 2} 40V96" stroke="${INK}" stroke-width="2.4"/>`;
  }
  if (words) words.forEach((s, i) => { out += `<text x="${X(i)}" y="147" text-anchor="middle" font-size="17" font-weight="800" fill="${i === on ? '#c2410c' : INK}">${s}</text>`; });
  return `<svg viewBox="0 0 ${w} ${words ? 156 : 130}">${[40, 54, 68, 82, 96].map((y) => `<path d="M6 ${y}H${w - 6}" stroke="${INK}" stroke-width="2" opacity=".6"/>`).join('')}${clef ? CLEF : ''}${bars ? `<path d="M${w - 6} 40V96" stroke="${INK}" stroke-width="5"/>` : ''}${out}</svg>`;
}

// Osnova, na kterou Bibi píše prstem: každý sloupec drží jednu notu, při posouvání nahoru a dolů zní.
// set(sloupec, tón) se zavolá po zvednutí prstu. open(sloupec) = smí se do sloupce psát?
export function pad(L, { cols, step = 60, set, open = () => true, draw }) {
  const el = h('div.mn-staff.pad', { role: 'group', 'aria-label': 'Notová osnova' }); const list = Array(cols).fill(null); let now0 = null;
  el.style.setProperty('--r', (LEFT + cols * step + 10) / 130);
  const paint = (o = {}) => { el.innerHTML = staff({ list, cols, step, color: true, ...(draw ? draw() : {}), ...o }); };
  const find = (e) => { const svg = el.firstChild.getBoundingClientRect(); const k = (LEFT + cols * step + 10) / svg.width; const x = (e.clientX - svg.left) * k; const y = (e.clientY - svg.top) * k; return [Math.floor((x - LEFT) / step), Math.max(0, Math.min(7, Math.round((96 - y) / 7) + 2))]; };
  const put = (c, n) => { if (list[c]?.[0] === n) return; list[c] = [n, 1]; bar(n); paint(); };
  const move = (e) => { if (now0 && e.pointerId === now0.id && !L.locked) put(now0.c, find(e)[1]); };
  const up = (e) => { if (!now0 || (e.pointerId !== undefined && e.pointerId !== now0.id)) return; const { c } = now0; now0 = null; for (const [k, f] of W) removeEventListener(k, f, true); if (!L.locked && list[c]) set?.(c, list[c][0]); };
  const W = [['pointermove', move], ['pointerup', up], ['pointercancel', up], ['blur', up]];
  el.addEventListener('pointerdown', (e) => { if (L.locked || now0) return; e.preventDefault(); const [c, n] = find(e); if (c < 0 || c >= cols || !open(c)) return; now0 = { id: e.pointerId, c }; try { el.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } for (const [k, f] of W) addEventListener(k, f, true); if (list[c]?.[0] === n) bar(n); put(c, n); });
  paint(); return { el, list, paint, full: () => list.every(Boolean) };
}

// ---- Řada kamenů na hraní ----
// letters = písmena na kamenech, which = které kameny, hit(tón) po každém úderu
export function keys(L, { which = [0, 1, 2, 3, 4, 5, 6, 7], letters = false, hit = () => {} } = {}) {
  const by = {}; const el = h('div.mn-keys', ...which.map((n) => {
    const s = by[n] = stone(n); s.append(h('b.mn-letter', NOTES[n].name)); s.classList.toggle('named', letters); const go = () => { if (L.locked) return; s.ring(); hit(n, s); };
    s.addEventListener('pointerdown', (e) => { e.preventDefault(); go(); }); s.addEventListener('click', (e) => { if (e.detail === 0) go(); }); return s;
  }));
  return { el, by, ring: (n, at) => by[n]?.ring(at), name: (yes, n) => (n == null ? Object.values(by) : [by[n]]).forEach((s) => s.classList.toggle('named', yes)), glow: (n) => Object.entries(by).forEach(([k, s]) => s.classList.toggle('glow', +k === n)) };
}

// ---- Přehrávání: on(pořadí) při každém tónu, hit = čím hrát. Vrátí false, když ho něco přerušilo. ----
export async function playNotes(L, run, list, { beat = 0.5, on = () => {}, hit = (n, t) => bar(n, t), each, tail = 0.5 } = {}) { // each se volá i u pomlky, třeba kvůli doprovodu
  let t = now() + 0.12;
  for (const [i, [n, d]] of list.entries()) { if (n !== null) hit(n, t, d * beat, i); each?.(n, t, d); await until(t); if (!L.alive(run)) return false; on(i, n); t += d * beat; }
  await until(t + tail); if (!L.alive(run)) return false; on(-1, null); return true;
}

// Hraní podle not nebo písmen: čeká na správný kámen, jiný jen zazní. Po třech omylech správný kámen zasvítí.
export function follower(kb, mark, help = () => {}) {
  let list = []; let i = 0; let miss = 0; let done = null; const skip = (k) => { while (k < list.length && list[k] === null) k++; return k; }; // pomlka se nehraje
  return {
    start(l, fn) { list = l; i = skip(0); miss = 0; done = fn; kb.glow(null); mark(i); }, stop() { done = null; kb.glow(null); }, get next() { return list[i]; },
    hit(n) { if (!done) return; if (n === list[i]) { miss = 0; kb.glow(null); i = skip(i + 1); mark(i); if (i === list.length) { const f = done; done = null; f(); } } else if (++miss >= 3) { kb.glow(list[i]); help(list[i]); } },
  };
}
// Kámen o výšce k půltónů: ty mezi barevnými kameny nemají barvu. Délka odpovídá výšce.
export function halfStone(k) {
  const i = SEMI.indexOf(k); const img = h('img', { src: `img/hudba/kamen-${i < 0 ? 0 : i + 1}.webp`, alt: '', draggable: 'false' }); const el = h('button.mu-stone', { 'data-k': k, 'aria-label': 'Kámen', style: `--k:${1 - k * 0.044}` }, img);
  el.ring = (at) => { pitch(k, at); el.classList.remove('rung'); void el.offsetWidth; el.classList.add('rung'); }; return el;
}
// Vyťukaný rytmus: porovnává se poměr mezer, ne rychlost. times = údery v sekundách, want = začátky v dobách
export function sameRhythm(times, want) {
  if (times.length !== want.length) return false; const a = want.slice(1).map((t, i) => t - want[i]); const b = times.slice(1).map((t, i) => t - times[i]); const unit = b.reduce((x, y) => x + y, 0) / a.reduce((x, y) => x + y, 0);
  return a.every((w, i) => Math.abs(b[i] / unit - w) < 0.18 + w * 0.12);
}
