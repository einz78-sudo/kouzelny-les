// Pracovní listy na A4: psaní, čtení a počítání podle učiva lesa, s postavičkami ze hry.
// Kreslí se na plátno v milimetrech (210 × 297), ukážou se v Rodičovském koutku a uloží jako PDF (js/pdf.js). Všechno vzniká v iPadu.
//
// Pravidla listů: jeden list = jedna věc. Nahoře průvodce předvede příklad, který už níž nepřijde.
// Obrázky a korálky pomáhají počítat, výsledky ke kontrole jsou dole za přehybem. Žádné body ani známky.
// Na papír jde jen to, co les učí. Výsledky se píšou číslicí, jak to prvňáček zná ze školy.
import { S } from './state.js';
import { shuffle } from './ui.js';
import { AREAS } from './data/curriculum.js';
import { GROUPS, LETTER_INFO, UPPER, wordsFor, sameAs, WORDS } from './data/letters.js';
import { SYL_PICS, PHONO } from './data/syllables.js';
import { CURSIVE } from './data/cursive.js';
import { composeWord } from './modules/writing.js';
import { charUrl } from './puppet.js';
import { pictures } from './words.js';
import { overview } from './overview.js';

const INK = '#2a2233'; const SOFT = '#8d8598'; const RED = '#ff9cc0'; const BLUE = '#8fbdf5'; const GOLD = '#ffd65a'; const GREEN = '#4f9e4a';
const FONT = 'ui-rounded, "SF Pro Rounded", Nunito, "Varela Round", system-ui, sans-serif';
const READ = '"Avenir Next", Nunito, system-ui, sans-serif'; // stejné písmo jako slova ve hře
const L = 15; const R = 195; const TOP = 62; const END = 262; // plocha na úkoly

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const pairs = (as, f) => as.flatMap((a) => f(a).map((b) => [a, b]));
const uniq = (list, key = String) => [...new Map(list.map((x) => [key(x), x])).values()];
// n úloh: nejdřív to, co se plete (focus), potom náhodně. Jedna navíc je příklad pro průvodce, ta se v úlohách neobjeví.
function choose(pool, n, focus = [], label = String) {
  const all = shuffle(uniq(pool, label)); const first = all.filter((x) => focus.includes(label(x)));
  const rest = all.filter((x) => !first.includes(x)); const sample = (rest.length ? rest : first).pop();
  return { sample, items: shuffle([...first, ...rest].slice(0, n)) };
}

// ---------- Kreslení ----------
const files = {};
function loaded(src) {
  return (files[src] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(`Chybí obrázek ${src.slice(0, 60)}`)); i.src = src; }));
}
class Page {
  constructor(px) {
    this.el = document.createElement('canvas'); this.el.width = px; this.el.height = Math.round((px * 297) / 210);
    const c = (this.c = this.el.getContext('2d')); c.fillStyle = '#fff'; c.fillRect(0, 0, this.el.width, this.el.height);
    c.scale(px / 210, px / 210); c.lineCap = 'round'; c.lineJoin = 'round';
  }
  text(t, x, y, size, { align = 'left', color = INK, weight = 700, font = FONT } = {}) {
    const c = this.c; c.font = `${weight} ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillStyle = color; c.fillText(t, x, y); return c.measureText(t).width;
  }
  // Text zalomený do šířky; vrátí y posledního řádku.
  wrap(t, x, y, w, size, o = {}) {
    const c = this.c; c.font = `${o.weight || 700} ${size}px ${o.font || FONT}`; let row = ''; const gap = size * 1.35;
    for (const word of t.split(' ')) { const next = row ? `${row} ${word}` : word; if (row && c.measureText(next).width > w) { this.text(row, x, y, size, o); y += gap; row = word; c.font = `${o.weight || 700} ${size}px ${o.font || FONT}`; } else row = next; }
    this.text(row, x, y, size, o); return y;
  }
  line(x1, y1, x2, y2, color = INK, w = 0.4, dash = []) { const c = this.c; c.strokeStyle = color; c.lineWidth = w; c.setLineDash(dash); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]); }
  box(x, y, w, h, { r = 3, fill = '', color = INK, lw = 0.5, dash = [] } = {}) { const c = this.c; c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (color) { c.strokeStyle = color; c.lineWidth = lw; c.setLineDash(dash); c.stroke(); c.setLineDash([]); } }
  dot(x, y, r, fill = INK, color = '', lw = 0.4) { const c = this.c; c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (color) { c.strokeStyle = color; c.lineWidth = lw; c.stroke(); } }
  async img(src, x, y, w, h) { const i = await loaded(src); const k = Math.min(w / i.naturalWidth, h / i.naturalHeight); const iw = i.naturalWidth * k; const ih = i.naturalHeight * k; this.c.drawImage(i, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih); }
  // Obrázek ke slovu (js/words.js), střed x, y
  async pic(e, x, y, size) { const els = pictures(e).filter((n) => n.src); const s = size / Math.max(1, els.length * 0.8); for (const [k, i] of els.entries()) await this.img(i.src, x + (k - els.length / 2) * s, y - s / 2, s, s); }
}

// Hlavička: průvodce, název a jedna krátká věta. Pod ní rámeček s předvedeným příkladem.
async function head(p, who, title, say, sample) {
  await p.img(charUrl(who, who === 'posypka' ? 'sedi' : 'stoji'), 12, 9, 27, 29);
  p.text(title, 44, 20, 9, { weight: 800 }); p.wrap(say, 44, 29, 150, 5.2, { weight: 600 });
  p.box(L, 40, 180, 17, { r: 4, fill: '#fff8e2', color: '#e3c77e' });
  p.text(who === 'posypka' ? 'Posypka ukazuje:' : 'Kumula ukazuje:', 19, 50, 4.2, { color: '#8a6a2a' });
  await sample(58, 48.5);
}
// Kontrola chyby: výsledky vzhůru nohama za přehybem. Dítě si list zkontroluje samo.
function check(p, answers) {
  p.line(L, 270, R, 270, SOFT, 0.3, [2, 2]);
  p.text(answers ? 'Tady papír přehni dozadu. Až skončíš, rozlož ho a porovnej.' : 'Až skončíš, ukaž obrázky někomu doma. Pozná, co bylo napsané?', 105, 275, 3.6, { align: 'center', color: SOFT, weight: 600 });
  if (answers) { const c = p.c; c.save(); c.translate(105, 280.5); c.rotate(Math.PI); let size = 4.2; c.font = `700 ${size}px ${FONT}`; const t = answers.join('    '); size *= Math.min(1, 172 / c.measureText(t).width); p.text(t, 0, 0, size, { align: 'center', color: INK }); c.restore(); }
  p.text('Kouzelný ostrov', R, 289, 3, { align: 'right', color: SOFT, weight: 600 });
}

const bead = (p, x, y, r, fill) => p.dot(x, y, r, fill, INK, 0.35);
// Korálky po pěti v řadě: a růžových, b modrých; gone = kolik posledních je přeškrtnutých
function beads(p, x, y, a, b = 0, { r = 2.6, gone = 0, per = 10 } = {}) {
  for (let k = 0; k < a + b; k++) {
    const col = k % per; const cx = x + r + col * r * 2.25 + (col >= 5 ? r * 0.9 : 0); const cy = y + r + Math.floor(k / per) * r * 2.4;
    bead(p, cx, cy, r, k < a ? RED : BLUE); if (k >= a + b - gone) p.line(cx - r, cy + r, cx + r, cy - r, INK, 0.6);
  }
}
const tenBar = (p, x, y, r = 2.6) => { p.line(x, y + r, x + r * 20.5, y + r, INK, 0.5); for (let k = 0; k < 10; k++) bead(p, x + r + k * r * 2.05, y + r, r, GOLD); };
// Příklad „8 + 5 = □“: 'o' je kolečko na znaménko, '_' políčko na zápis, vyplněné hodnotou z fill (u předvedeného příkladu)
function sumLine(p, parts, x, y, size = 8, fill = null) {
  let k = 0;
  for (const t of parts) {
    if (t === 'o') { const q = size * 0.62; p.dot(x + q, y - size * 0.36, q, '#fff', INK, 0.4); x += q * 2 + size * 0.3; } else if (t === '_') { const w = size * 1.5; p.box(x, y - size * 1.02, w, size * 1.32, { r: 1.5, fill: '#fff' }); if (fill) p.text(String(fill[k++]), x + w / 2, y, size, { align: 'center', color: GREEN }); x += w + size * 0.3; } else x += p.text(String(t), x, y, size) + size * 0.3;
  }
  return x;
}
const loop = (p, x, y, w, h) => { const c = p.c; c.strokeStyle = GREEN; c.lineWidth = 0.8; c.beginPath(); c.ellipse(x, y, w, h, 0, 0, 7); c.stroke(); };

// ---------- Psací písmo ----------
const U = 0.074; // milimetrů na jednotku písmene (js/data/cursive.js): střední pásmo 7,4 mm
const ROW = 21.5;
const yOf = (y0, u) => y0 + (u - 30) * U;
function ruled(p, y0, x1 = L, x2 = R) {
  for (const [u, c, w, d] of [[30, '#c3cfe6', 0.2, [1.2, 1.2]], [100, '#8fabdf', 0.3], [200, '#4f78cc', 0.45], [270, '#c3cfe6', 0.2, [1.2, 1.2]]]) p.line(x1, yOf(y0, u), x2, yOf(y0, u), c, w, d);
}
const widthOf = (t) => (CURSIVE[t] || composeWord(t)).w * U;
const svgPath = (d) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); return e; };
// mode: model = vzor se startem a šipkami, plain = vzor, trace = tečkovaně na obtažení, start = jen zelená tečka na začátku
function cursive(p, t, x, y0, mode) {
  const c = p.c; const G = CURSIVE[t] || composeWord(t);
  c.save(); c.translate(x, y0 - 30 * U); c.scale(U, U);
  const first = G.strokes[0].match(/M (-?[\d.]+) (-?[\d.]+)/);
  if (mode !== 'start') for (const s of G.strokes) {
    c.strokeStyle = mode === 'trace' ? '#9a93a8' : INK; c.fillStyle = c.strokeStyle; c.lineWidth = mode === 'trace' ? 7 : mode === 'model' ? 7 : 9; c.setLineDash(mode === 'trace' ? [0.1, 13] : []);
    if (typeof s === 'string') c.stroke(new Path2D(s)); else { c.beginPath(); c.arc(s.dot[0], s.dot[1], mode === 'trace' ? 5 : 7, 0, 7); c.fill(); }
  }
  c.setLineDash([]);
  if (mode === 'model') {
    const e = svgPath(G.strokes[0]); const len = e.getTotalLength();
    for (const q of len > 420 ? [0.12, 0.42, 0.72] : [0.16, 0.62]) { // šipky po směru tahu
      const a = e.getPointAtLength(len * q - 4); const b = e.getPointAtLength(len * q + 4); const ang = Math.atan2(b.y - a.y, b.x - a.x);
      c.save(); c.translate(b.x, b.y); c.rotate(ang); c.fillStyle = '#e8734a'; c.beginPath(); c.moveTo(12, 0); c.lineTo(-7, -9); c.lineTo(-7, 9); c.closePath(); c.fill(); c.restore();
    }
  }
  if (mode !== 'plain') { c.fillStyle = GREEN; c.beginPath(); c.arc(+first[1], +first[2], mode === 'model' ? 8 : 10, 0, 7); c.fill(); }
  c.restore();
}

// ---------- Co už dítě prošlo ----------
const done = (id) => !!S().nodes[id]?.stars;
const knownLetters = () => { const g = GROUPS.filter((_, k) => done(`r-intro-${k}`)).flat(); return g.length ? g : GROUPS[0]; };
const writtenLetters = () => { const l = [...AREAS.writing.nodes, ...AREAS.mill.nodes, ...AREAS.tower.nodes].filter((n) => n.type === 'write' && done(n.id)).flatMap((n) => n.letters); return l.length ? l : ['i', 'u', 'e', 'l']; };
const doneSyl = () => { const c = AREAS.library.nodes.filter((n) => n.type === 'syl' && done(n.id)).flatMap((n) => n.cons); return c.length ? c : ['m', 'l', 's', 'p', 't', 'v', 'n']; };

// ---------- Listy ----------
// make(focus) vylosuje zadání a vrátí funkci, která list nakreslí. focus = co se právě plete (popisky z přehledu).
// ready = kdy se list hodí: jakmile je v lese hotový tenhle úkol.
const DRAW_WORDS = ['pes', 'les', 'auto', 'nos', 'oko', 'dort', 'dům', 'had', 'sýr', 'myš', 'kolo', 'strom', 'balon', 'hrad', 'ryba', 'loď', 'míč', 'klíč', 'mrak', 'duha', 'houba', 'list', 'lev', 'stan', 'lampa', 'mapa', 'mísa', 'lama'];
const DRAW_TEXTS = ['Nakresli žluté slunce.', 'Nakresli dva míče.', 'Nakresli modrou rybu.', 'Nakresli dům a strom.', 'Nakresli tři houby.', 'Nakresli kočku na stole.', 'Nakresli červené jablko.', 'Nakresli loď na vodě.', 'Nakresli pět hvězd.', 'Nakresli psa a kost.', 'Nakresli zelenou žábu.', 'Nakresli auto na mostě.'];
const STORIES = {
  10: [['Věrka má 4 oříšky. Najde ještě 3. Kolik má oříšků?', 4, 3], ['V košíku je 8 hub. Kumula sní 2. Kolik hub zbyde?', 8, -2], ['Na větvi sedí 5 ptáků. Přiletí ještě 4. Kolik je tam ptáků?', 5, 4], ['Posypka má 6 sušenek. Sní 3. Kolik sušenek zbyde?', 6, -3], ['V rybníku plavou 2 kachny. Připlave ještě 6. Kolik je tam kachen?', 2, 6], ['Na stromě je 9 jablek. Spadne 5. Kolik jablek zůstane?', 9, -5], ['Na louce je 7 motýlů. Odletí 3. Kolik motýlů zůstane?', 7, -3], ['V domečku jsou 3 kočky. Přijdou ještě 3. Kolik je tam koček?', 3, 3]],
  20: [['Zajíc má 12 mrkví. Sní 2. Kolik mrkví zbyde?', 12, -2], ['Na louce je 9 motýlů. Přiletí ještě 4. Kolik je tam motýlů?', 9, 4], ['V knihovně je 15 knih. Posypka si 6 půjčí. Kolik knih zůstane?', 15, -6], ['Bára má 8 korálků. Dostane ještě 8. Kolik má korálků?', 8, 8], ['Vlak má 11 vagonů. Přidáme 3. Kolik má vagonů?', 11, 3], ['V krabici je 17 pastelek. Vezmeme si 5. Kolik pastelek zbyde?', 17, -5], ['V lese roste 7 hub. Do rána vyroste ještě 6. Kolik je tam hub?', 7, 6], ['Na poště je 13 dopisů. Vítr odnese 4. Kolik dopisů zůstane?', 13, -4]],
};
// Úlohy ve dvou sloupcích; draw(úloha, x, y)
async function grid(items, cols, y0, stepY, draw) { const w = 180 / cols; for (const [k, it] of items.entries()) await draw(it, L + (k % cols) * w, y0 + Math.floor(k / cols) * stepY, k); }
// Spojovačka: levý sloupec v pořadí, pravý zamíchaný tak, aby nic neleželo naproti sobě
function mixed(items) { let r = shuffle(items); for (let k = 0; k < 40 && r.some((x, i) => x === items[i]); k++) r = shuffle(items); return r; }
const join = (p, x1, x2, y1, y2) => { p.dot(x1, y1, 1, INK); p.dot(x2, y2, 1, INK); };

function sumSheet({ title, say, pool, focus, label, n = 8, sample, row, answer }) {
  const { sample: s, items } = choose(pool, n, focus, label);
  return async (p) => {
    await head(p, 'kumula', title, say, async (x, y) => sample(p, s, x, y));
    const step = (END - TOP) / Math.ceil(items.length / 2);
    await grid(items, 2, TOP + 6, step, async (it, x, y) => row(p, it, x, y));
    check(p, items.map(answer));
  };
}
const plus = ([a, b]) => `${a} + ${b}`; const minus = ([a, b]) => `${a} − ${b}`;

export const SHEETS = [
  { id: 'psaci-pismena', subject: 'Psaní', name: 'Psací písmena', about: 'Obtahování a psaní na linky.', ready: 'w-1',
    make(focus) {
      const known = writtenLetters(); const letters = [...new Set([...focus.filter((l) => CURSIVE[l]), ...shuffle(known)])].slice(0, 3);
      return async (p) => {
        await head(p, 'posypka', letters.every((l) => /\d/.test(l)) ? 'Psaní číslic' : 'Psací písmena', 'Začni u zelené tečky a jeď tužkou po směru šipky.', async (x, y) => { p.text('nejdřív písmenko obtáhni, potom ho zkus napsat samo.', x, y + 1.5, 4.6, { weight: 600 }); });
        letters.forEach((l, k) => { // vlevo velký vzor se šipkami, vedle obtahování, pod ním psaní zpaměti
          const w = widthOf(l) + 8; const y = 63 + k * (ROW * 3 + 4); const wide = 44; const c = p.c;
          c.save(); c.translate(L, y); c.scale(2, 2); ruled(p, 0, 0, wide / 2 - 1); cursive(p, l, (wide / 2 - 1 - widthOf(l)) / 2, 0, 'model'); c.restore();
          for (const r of [0, 1, 2]) {
            const y0 = y + r * ROW; const from = r < 2 ? L + wide + 3 : L; ruled(p, y0, from); let x = from + 3;
            for (let n = 0; x + w - 5 < R; n++, x += w) cursive(p, l, x, y0, r === 0 || (r === 1 && n < 2) ? 'trace' : 'start');
          }
        });
        p.text('Které písmenko se povedlo nejvíc? Namaluj k němu kytičku.', 105, 277, 4.4, { align: 'center', color: SOFT, weight: 600 }); p.text('Kouzelný ostrov', R, 289, 3, { align: 'right', color: SOFT, weight: 600 });
      };
    } },
  { id: 'psaci-slova', subject: 'Psaní', name: 'Psací slova', about: 'Přečti, obtáhni a napiš slovo na linky.', ready: 't-word-1',
    make(focus) {
      const known = new Set(done('mi-boss') || done('t-word-1') ? Object.keys(CURSIVE) : writtenLetters());
      const all = AREAS.tower.nodes.flatMap((n) => n.words || []).filter((w) => WORDS.some(([x]) => x === w)); const fit = all.filter((w) => [...w].every((c) => known.has(c)));
      const words = choose(fit.length >= 5 ? fit : all, 5, focus).items;
      return async (p) => {
        await head(p, 'posypka', 'Psací slova', 'Přečti slovo. Obtáhni ho a pak ho napiš na prázdné linky.', async (x, y) => { p.text('písmenka se drží za ruce, tečky a háčky až nakonec.', x, y + 1.5, 4.6, { weight: 600 }); });
        for (const [k, w] of words.entries()) {
          const y = 63 + k * (ROW * 2 - 1); await p.pic(WORDS.find(([x]) => x === w)[1], L + 10, y + 11, 19);
          ruled(p, y, 38); cursive(p, w, 42, y, 'plain'); cursive(p, w, 120, y, 'trace'); ruled(p, y + ROW - 1.5, 38); cursive(p, w, 42, y + ROW - 1.5, 'start'); cursive(p, w, 120, y + ROW - 1.5, 'start');
        }
        p.text('Porovnej svoje slovo se vzorem. Které se povedlo nejvíc?', 105, 281, 4.4, { align: 'center', color: SOFT, weight: 600 }); p.text('Kouzelný ostrov', R, 289, 3, { align: 'right', color: SOFT, weight: 600 });
      };
    } },

  { id: 'velka-mala', subject: 'Čtení', name: 'Velké a malé písmeno', about: 'Spojování velkých a malých písmen.', ready: 'r-pairs-0',
    make(focus) {
      const base = knownLetters(); const pool = base.length >= 8 ? base : GROUPS.slice(0, 2).flat();
      const { sample, items } = choose([...pool, ...focus.filter((l) => LETTER_INFO[l])], 7, focus); const right = mixed(items);
      return async (p) => {
        await head(p, 'posypka', 'Velké a malé písmeno', 'Najdi k velkému písmenu malé a spoj je čarou.', async (x, y) => { p.text(UPPER(sample), x + 4, y + 3.5, 10, { font: READ }); p.line(x + 17, y, x + 52, y, GREEN, 0.9); p.text(sample, x + 56, y + 3.5, 10, { font: READ }); });
        const step = (END - TOP - 4) / items.length;
        items.forEach((l, k) => { const y = TOP + 16 + k * step; p.text(UPPER(l), 52, y + 6, 18, { align: 'center', font: READ }); p.text(right[k], 158, y + 6, 18, { align: 'center', font: READ }); join(p, 68, 142, y, y); });
        check(p, items.map((l) => `${UPPER(l)} ${l}`));
      };
    } },
  { id: 'prvni-pismeno', subject: 'Čtení', name: 'Čím slovo začíná', about: 'První hláska podle obrázku.', ready: 'r-intro-1',
    make(focus) {
      const ALSO = { voda: 'k', les: 's', cesta: 's', 'táta': 'mp', 'dům': 'bch', 'zajíc': 'k', 'ústa': 'p', 'štěně': 'p', 'květina': 't', autobus: 'b', 'růže': 'k', pila: 'n', fotbal: 'mb', 'ementál': 's', 'ibišek': 'k', 'gauč': 'ps', 'řeka': 'pv' }; // obrázku se dá říct i jinak: tohle písmeno se nenabídne
      const start = (w, l) => w.startsWith(l) && !(l === 'c' && w.startsWith('ch'));
      const known = knownLetters().length >= 8 ? knownLetters() : GROUPS.slice(0, 3).flat();
      const pool = known.flatMap((l) => [[LETTER_INFO[l].word, LETTER_INFO[l].pic], LETTER_INFO[l].try].filter(([w]) => start(w, l)).slice(-1).map(([w, e]) => [l, w, e]));
      const { sample, items } = choose(pool, 8, focus, (x) => x[0]); const opts = ([l, w]) => shuffle([l, ...shuffle(known.filter((x) => x !== l && !['y', 'ě'].includes(x) && !ALSO[w]?.includes(x))).slice(0, 2)]);
      const rows = items.map((x) => [...x, opts(x)]); const so = opts(sample);
      return async (p) => {
        await head(p, 'posypka', 'Čím slovo začíná', 'Řekni nahlas, co je na obrázku. Zakroužkuj první písmenko.', async (x, y) => { await p.pic(sample[2], x + 8, y, 15); so.forEach((l, k) => { p.text(l, x + 36 + k * 22, y + 3, 10, { align: 'center', font: READ }); if (l === sample[0]) loop(p, x + 36 + k * 22, y, 7, 7); }); });
        await grid(rows, 2, TOP, 50, async ([, , e, o], x, y) => { await p.pic(e, x + 44, y + 16, 30); o.forEach((l, k) => p.text(l, x + 20 + k * 24, y + 43, 12, { align: 'center', font: READ })); });
        check(p, items.map(([l, w]) => `${w}: ${l}`));
      };
    } },
  { id: 'slova-obrazky', subject: 'Čtení', name: 'Slovo a obrázek', about: 'Přečíst slovo a spojit ho s obrázkem.', ready: 'r-read-1',
    make(focus) {
      const pool = wordsFor(knownLetters()); const { sample, items } = choose(uniq(shuffle(pool.length >= 7 ? pool : wordsFor(GROUPS.slice(0, 3).flat())), (x) => sameAs(x[0])), 6, focus, (x) => x[0]); const right = mixed(items);
      return async (p) => {
        await head(p, 'posypka', 'Slovo a obrázek', 'Přečti slovo a spoj ho se správným obrázkem.', async (x, y) => { const w = p.text(sample[0], x + 2, y + 3, 9, { font: READ }); p.line(x + w + 6, y, x + 60, y, GREEN, 0.9); await p.pic(sample[1], x + 72, y, 15); });
        const step = (END - TOP) / items.length;
        for (const [k, [w]] of items.entries()) { const y = TOP + 16 + k * step; p.text(w, 22, y + 5, 14, { font: READ }); await p.pic(right[k][1], 168, y, 27); join(p, 82, 146, y, y); }
        check(p, items.map((x) => `${x[0]}: ${right.indexOf(x) + 1}. obrázek`));
      };
    } },
  { id: 'slabiky', subject: 'Čtení', name: 'Slabika a obrázek', about: 'Kterou slabikou slovo začíná.', ready: 'l-sylpic-0',
    make(focus) {
      const cons = doneSyl(); const pool = Object.entries(SYL_PICS).filter(([s]) => cons.includes(s[0]) || focus.includes(s)).map(([s, [w, e]]) => [s, w, e]); const { sample, items } = choose(pool, 8, focus, (x) => x[0]);
      const opts = (s) => shuffle([s, ...shuffle(uniq(pool.map((x) => x[0])).filter((x) => x !== s && !(s === 'va' && x === 've') && (x[0] === s[0] || x[1] === s[1]))).slice(0, 2)]); const rows = items.map((x) => [...x, opts(x[0])]); const so = opts(sample[0]);
      return async (p) => {
        await head(p, 'posypka', 'Slabika a obrázek', 'Řekni slovo po slabikách. Zakroužkuj tu, kterou začíná.', async (x, y) => { await p.pic(sample[2], x + 8, y, 15); so.forEach((l, k) => { p.text(l, x + 38 + k * 28, y + 3, 9, { align: 'center', font: READ }); if (l === sample[0]) loop(p, x + 38 + k * 28, y, 10, 7); }); });
        await grid(rows, 2, TOP, 50, async ([, , e, o], x, y) => { await p.pic(e, x + 44, y + 16, 30); o.forEach((l, k) => p.text(l, x + 18 + k * 26, y + 43, 11, { align: 'center', font: READ })); });
        check(p, items.map(([s, w]) => `${w}: ${s}`));
      };
    } },
  { id: 'mekke', subject: 'Čtení', name: 'Slabiky dě, tě, ně a ú, ů', about: 'Která slabika ve slově chybí.', ready: 'l-phono-1',
    make(focus) {
      const sets = [1, 2, 3, 4].filter((k) => done(`l-phono-${k}`)); const { sample, items } = choose((sets.length ? sets : [1]).flatMap((k) => PHONO[k]).concat(Object.values(PHONO).flat().filter((x) => focus.includes(x[2]))), 6, focus, (x) => x[0]);
      const rows = items.map((x) => [x, shuffle([x[2], x[3]])]); const gap = ([w, , s]) => w.replace(s, '__');
      return async (p) => {
        await head(p, 'posypka', 'Která slabika chybí', 'Řekni slovo nahlas a zakroužkuj, co do něj patří.', async (x, y) => { await p.pic(sample[1], x + 8, y, 15); p.text(gap(sample), x + 22, y + 3, 9, { font: READ }); p.text(sample[2], x + 88, y + 3, 9, { align: 'center', font: READ }); p.text(sample[3], x + 116, y + 3, 9, { align: 'center', font: READ }); loop(p, x + 88, y, 9, 7); });
        const step = (END - TOP) / 6;
        for (const [k, [x, o]] of rows.entries()) { const y = TOP + 16 + k * step; await p.pic(x[1], 32, y, 27); p.text(gap(x), 54, y + 4, 13, { font: READ }); o.forEach((t, n) => p.text(t, 142 + n * 34, y + 4, 13, { align: 'center', font: READ })); }
        check(p, items.map(([w]) => w));
      };
    } },
  { id: 'nakresli', subject: 'Čtení', name: 'Přečti a nakresli', about: 'Čtení s porozuměním, bez obrázkové nápovědy.', ready: 'r-read-1',
    make() {
      const big = done('c-sent-1') || done('l-boss'); const known = new Set(wordsFor(knownLetters()).map(([w]) => w)); let pool = DRAW_WORDS.filter((w) => known.has(w)); if (pool.length < 7) pool = ['les', 'auto', 'oko', 'pes', 'mísa', 'list', 'nos', 'lev'];
      const { sample, items } = big ? choose(DRAW_TEXTS, 4) : choose(pool.filter((w) => WORDS.some(([x]) => x === w)), 6);
      return async (p) => {
        await head(p, 'posypka', 'Přečti a nakresli', big ? 'Přečti větu a udělej, co v ní stojí.' : 'Přečti slovo a nakresli ho do rámečku.', async (x, y) => { if (big) p.text('každé slovo si přečti v klidu, klidně dvakrát.', x, y + 1.5, 4.6, { weight: 600 }); else { p.text(sample, x + 2, y + 3, 9, { font: READ }); await p.pic(WORDS.find(([w]) => w === sample)[1], x + 60, y, 15); } });
        const rows = Math.ceil(items.length / 2); const step = (END + 4 - TOP) / rows;
        await grid(items, 2, TOP, step, async (t, x, y) => { if (big) p.wrap(t, x + 3, y + 7, 80, 6.6, { font: READ }); else p.text(t, x + 43, y + 9, 10, { align: 'center', font: READ }); const top = big ? 21 : 13; p.box(x + 1, y + top, 84, step - top - 4, { r: 5 }); });
        check(p, null);
      };
    } },

  { id: 'koralky', subject: 'Počítání', name: 'Korálky a čísla', about: 'Spočítat korálky a dokreslit je podle čísla.', ready: 'm-count-5',
    make(focus) {
      const big = done('b-teen'); const top = big ? 19 : done('m-count-10') ? 10 : 5; const pool = range(big ? 11 : 1, top);
      const { sample, items } = choose([...pool, ...focus.filter((n) => +n > 0 && +n <= 20).map(Number)], top === 5 ? 4 : 8, focus); const count = items.slice(0, items.length / 2); const paint = items.slice(items.length / 2);
      const show = (p, n, x, y, r) => { if (n > 10) { tenBar(p, x, y, r); beads(p, x, y + r * 3, n - 10, 0, { r }); } else beads(p, x, y, n, 0, { r, per: 5 }); };
      return async (p) => {
        await head(p, 'kumula', 'Korálky a čísla', 'Spočítej korálky a napiš číslo. Dole dokresli korálky podle čísla.', async (x, y) => { show(p, sample, x + 2, y - 6, 2.2); p.text('=', x + 62, y + 3, 9); p.box(x + 74, y - 6, 15, 12, { r: 2, fill: '#fff' }); p.text(String(sample), x + 81.5, y + 3.3, 9, { align: 'center', color: GREEN }); });
        const h = 97 / Math.ceil(count.length / 2);
        await grid(count, 2, TOP + 3, h, async (n, x, y) => { show(p, n, x + 2, y + 6, n > 10 ? 2.6 : 4); p.box(x + 62, y + 5, 18, 18, { r: 3 }); });
        p.line(L, 162, R, 162, SOFT, 0.3); const h2 = 97 / Math.ceil(paint.length / 2);
        await grid(paint, 2, 168, h2, async (n, x, y) => {
          p.text(String(n), x + 12, y + 16, 15, { align: 'center' }); const ten = n > 10; if (ten) tenBar(p, x + 26, y + 2, 2.6);
          const free = ten || n > 5 || top > 5 ? 10 : 5; for (let k = 0; k < free; k++) p.box(x + 26 + (k % 5) * 10.7, y + (ten ? 10 : 0) + Math.floor(k / 5) * 12, 9.6, 10.6, { r: 2, color: '#a9a2b5', lw: 0.35 });
        });
        check(p, count.map(String));
      };
    } },
  { id: 'porovnej', subject: 'Počítání', name: 'Větší, menší, rovná se', about: 'Znaménka <, > a = s korálky.', ready: 'm-compare-10',
    make() {
      const lo = done('b-compare') ? 5 : 1; const hi = lo === 5 ? 20 : 10; const nums = range(lo, hi); const same = shuffle(nums).slice(0, 2).map((n) => [n, n]);
      const { sample, items } = choose(pairs(nums, () => nums).filter(([a, b]) => a !== b), 8, [], (x) => x.join()); const list = shuffle([...items, ...same]); const sign = ([a, b]) => (a < b ? '<' : a > b ? '>' : '=');
      return async (p) => {
        await head(p, 'kumula', 'Větší, menší, rovná se', 'Porovnej čísla a napiš mezi ně znaménko <, > nebo =.', async (x, y) => { sumLine(p, [sample[0], '_', sample[1]], x + 4, y + 3, 9, [sign(sample)]); p.text('Otevřená strana kouká na větší číslo.', x + 54, y + 1.5, 4.4, { weight: 600 }); });
        await grid(list, 2, TOP + 6, 40, async ([a, b], x, y) => {
          if (hi === 10) { beads(p, x + 2, y, a, 0, { r: 2.4, per: 5 }); beads(p, x + 52, y, 0, b, { r: 2.4, per: 5 }); }
          p.text(String(a), x + 15, y + 25, 11, { align: 'center' }); p.box(x + 33, y + 14, 15, 15, { r: 3 }); p.text(String(b), x + 66, y + 25, 11, { align: 'center' });
        });
        check(p, list.map((x) => `${x[0]} ${sign(x)} ${x[1]}`));
      };
    } },
  { id: 'rozklad', subject: 'Počítání', name: 'Rozklad čísel', about: 'Z jakých dvou částí se číslo skládá.', ready: 'm-split-5',
    make(focus) {
      const n = parseInt(focus[0], 10) || (done('m-split-10') ? 10 : 5); const { sample, items } = choose(range(0, n), Math.min(8, n - 1));
      return async (p) => {
        const row = (x, y, a, fill) => { for (let k = 0; k < n; k++) { const cx = x + 3 + k * 6.6 + (k >= 5 ? 2 : 0); bead(p, cx, y, 2.9, k < a ? RED : fill ? BLUE : '#fff'); } sumLine(p, [n, '=', a, '+', '_'], x + (n > 5 ? 82 : 60), y + 3, 9, fill); };
        await head(p, 'kumula', `Rozklad čísla ${n}`, 'Růžové korálky už jsou. Vybarvi ostatní a napiš, kolik jich je.', async (x, y) => { row(x, y, sample, [n - sample]); });
        const step = (END - TOP) / items.length; items.forEach((a, k) => row(L + 14, TOP + 12 + k * step, a)); check(p, items.map((a) => `${n} = ${a} + ${n - a}`));
      };
    } },
  { id: 'plus-10', subject: 'Počítání', name: 'Sčítání do 10', about: 'Příklady s korálky.', ready: 'm-add-10',
    make: (focus) => sumSheet({ title: 'Sčítání do 10', say: 'Růžové a modré korálky dej dohromady. Kolik jich je?', focus, label: plus, pool: pairs(range(1, 9), (a) => range(1, 10 - a)), answer: ([a, b]) => `${a} + ${b} = ${a + b}`,
      sample: (p, [a, b], x, y) => { beads(p, x, y - 2.4, a, b, { r: 2.4 }); sumLine(p, [a, '+', b, '=', '_'], x + 66, y + 3, 9, [a + b]); }, row: (p, [a, b], x, y) => { beads(p, x + 4, y, a, b, { r: 3 }); sumLine(p, [a, '+', b, '=', '_'], x + 5, y + 21, 10); } }) },
  { id: 'minus-10', subject: 'Počítání', name: 'Odčítání do 10', about: 'Škrtání korálků.', ready: 'm-sub-10',
    make: (focus) => sumSheet({ title: 'Odčítání do 10', say: 'Přeškrtni tolik korálků, kolik jich ubude. Kolik zbylo?', focus, label: minus, pool: pairs(range(2, 10), (a) => range(1, a - 1)), answer: ([a, b]) => `${a} − ${b} = ${a - b}`,
      sample: (p, [a, b], x, y) => { beads(p, x, y - 2.4, a, 0, { r: 2.4, gone: b }); sumLine(p, [a, '−', b, '=', '_'], x + 66, y + 3, 9, [a - b]); }, row: (p, [a, b], x, y) => { beads(p, x + 4, y, a, 0, { r: 3 }); sumLine(p, [a, '−', b, '=', '_'], x + 5, y + 21, 10); } }) },
  { id: 'do-20', subject: 'Počítání', name: 'Počítání do 20', about: 'Desítka zůstává, počítá se jen se zbytkem.', ready: 'b-add',
    make(focus) {
      const label = ([a, b, op]) => `${a} ${op} ${b}`; const val = ([a, b, op]) => (op === '+' ? a + b : a - b); const all = (p, t, x, y, r) => { const [a, b, op] = t; tenBar(p, x, y, r); if (op === '+') beads(p, x, y + r * 2.6, a - 10, b, { r }); else beads(p, x, y + r * 2.6, a - 10, 0, { r }); };
      const pool = [...pairs(range(11, 18), (a) => range(1, 19 - a)).map(([a, b]) => [a, b, '+']), ...pairs(range(12, 19), (a) => range(1, a - 10)).map(([a, b]) => [a, b, '−'])];
      return sumSheet({ title: 'Počítání do 20', say: 'Zlatá desítka zůstává. Počítej jen s ostatními korálky.', focus, label, pool, answer: (t) => `${label(t)} = ${val(t)}`,
        sample: (p, t, x, y) => { all(p, t, x, y - 5, 2.1); if (t[2] === '−') for (let k = t[0] - 10 - t[1]; k < t[0] - 10; k++) { const cx = x + 2.1 + k * 4.725 + (k >= 5 ? 1.9 : 0); p.line(cx - 2.1, y + 4.6, cx + 2.1, y + 0.4, INK, 0.6); } sumLine(p, [t[0], t[2], t[1], '=', '_'], x + 58, y + 3, 9, [val(t)]); }, row: (p, t, x, y) => { all(p, t, x + 4, y, 2.8); sumLine(p, [t[0], t[2], t[1], '=', '_'], x + 5, y + 30, 10); } });
    } },
  { id: 'pres-10', subject: 'Počítání', name: 'Přes desítku: plus', about: 'Nejdřív doplnit desítku, potom přidat zbytek.', ready: 'b-cross',
    make(focus) {
      const frame = (p, a, b, x, y, s) => { for (let k = 0; k < 20; k++) { const c = k % 10; const cx = x + (c % 5) * s + (k >= 10 ? s * 5.8 : 0); const cy = y + Math.floor(c / 5) * s; p.box(cx, cy, s, s, { r: 0.3, color: '#a9a2b5', lw: 0.3 }); if (k < a) bead(p, cx + s / 2, cy + s / 2, s * 0.38, RED); else if (b && k < a + b) bead(p, cx + s / 2, cy + s / 2, s * 0.38, BLUE); } };
      return sumSheet({ title: 'Přes desítku: plus', say: 'Dokresli korálky: nejdřív do plné desítky, potom zbytek vedle.', focus, label: plus, n: 6, pool: pairs(range(5, 9), (a) => range(11 - a, 9)), answer: ([a, b]) => `${a} + ${b} = ${a + b}`,
        sample: (p, [a, b], x, y) => { frame(p, a, b, x, y - 6, 6); sumLine(p, [a, '+', b, '=', '_'], x + 74, y + 3, 8, [a + b]); }, row: (p, [a, b], x, y) => { frame(p, a, 0, x + 2, y, 7.2); sumLine(p, [a, '+', b, '=', '_'], x + 3, y + 28, 10); sumLine(p, [a, '+', '_', '+', '_', '=', '_'], x + 3, y + 45, 7.6); } });
    } },
  { id: 'pres-10-minus', subject: 'Počítání', name: 'Přes desítku: mínus', about: 'Nejdřív ubrat k desítce, potom zbytek.', ready: 'b-crosssub',
    make: (focus) => sumSheet({ title: 'Přes desítku: mínus', say: 'Škrtej od konce: nejdřív modré k desítce, potom z desítky.', focus, label: minus, n: 6, pool: pairs(range(11, 18), (a) => range(a - 9, 9)), answer: ([a, b]) => `${a} − ${b} = ${a - b}`,
      sample: (p, [a, b], x, y) => { beads(p, x, y - 5, 10, a - 10, { r: 2.2, gone: b }); sumLine(p, [a, '−', b, '=', '_'], x + 60, y + 3, 9, [a - b]); }, row: (p, [a, b], x, y) => { beads(p, x + 2, y, 10, a - 10, { r: 3 }); sumLine(p, [a, '−', b, '=', '_'], x + 3, y + 28, 10); sumLine(p, [a, '−', '_', '−', '_', '=', '_'], x + 3, y + 45, 7.6); } }) },
  { id: 'hodiny', subject: 'Počítání', name: 'Hodiny', about: 'Celé hodiny: přečíst a dokreslit.', ready: 'k-coins-1',
    make() {
      const [sample, ...items] = shuffle(range(1, 12)).slice(0, 9); // první polovina se čte, druhá kreslí
      const face = (p, t, x, y, r, hands) => {
        p.dot(x, y, r, '#fffaf0', INK, 0.6);
        for (let n = 1; n <= 12; n++) { const a = (n * Math.PI) / 6; p.text(String(n), x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8 + r * 0.09, r * 0.27, { align: 'center' }); }
        if (hands) { const a = (t * Math.PI) / 6; p.line(x, y, x, y - r * 0.62, INK, 0.9); p.line(x, y, x + Math.sin(a) * r * 0.42, y - Math.cos(a) * r * 0.42, '#d23c36', 1.6); }
        p.dot(x, y, r * 0.05, INK, INK, 0.2);
      };
      return async (p) => {
        await head(p, 'kumula', 'Hodiny', 'Napiš, kolik je hodin. Dole dokresli ručičky.', async (x, y) => { face(p, sample, x + 9, y - 1, 9, true); p.text(`${sample} h`, x + 26, y + 3, 9); });
        await grid(items, 4, TOP + 6, (END - TOP) / 2, async (t, x, y, k) => { face(p, t, x + 21, y + 24, 19, k < 4); if (k < 4) sumLine(p, ['_', 'h'], x + 10, y + 62, 11); else p.text(`${t} h`, x + 21, y + 60, 11, { align: 'center' }); });
        check(p, items.slice(0, 4).map((t) => `${t} h`));
      };
    } },
  { id: 'mince', subject: 'Počítání', name: 'Koruny', about: 'Kolik korun je v peněžence.', ready: 'b-boss',
    make() {
      const purse = (max) => { const coins = max > 10 ? [1, 2, 2, 5, 5, 10, 10] : [1, 1, 2, 2, 5, 5]; const out = shuffle(coins).slice(0, 2 + Math.floor(Math.random() * 3)).sort((a, b) => b - a); const total = out.reduce((a, b) => a + b, 0); return total > max ? purse(max) : { total, out }; };
      const max = done('k-boss') ? 20 : 10; const list = []; while (list.length < 7) { const x = purse(max); if (!list.some((y) => y.total === x.total)) list.push(x); } const [sample, ...items] = shuffle(list);
      const coins = (p, out, x, y, r) => out.reduce((cx, v) => { const q = r * (v >= 10 ? 1.1 : v === 5 ? 1.05 : v === 2 ? 0.95 : 0.88); p.dot(cx + q, y, q, v >= 10 ? '#ffe08a' : '#e6eaf2', INK, 0.45); p.text(String(v), cx + q, y + q * 0.28, q * 1.05, { align: 'center' }); p.text('Kč', cx + q, y + q * 0.75, q * 0.4, { align: 'center' }); return cx + q * 2 + 1.5; }, x);
      return async (p) => {
        await head(p, 'kumula', 'Koruny', 'Spočítej mince v peněžence. Začni od největší.', async (x, y) => { coins(p, sample.out, x, y, 5.4); sumLine(p, ['=', '_', 'Kč'], x + 84, y + 3, 8, [sample.total]); });
        await grid(items, 1, TOP + 2, (END - TOP) / 6, async (it, x, y) => { p.box(x + 1, y, 112, 26, { r: 7, color: '#c9a27a', lw: 0.7 }); coins(p, it.out, x + 7, y + 13, 7.6); sumLine(p, ['=', '_', 'Kč'], x + 120, y + 17, 11); });
        check(p, items.map((x) => `${x.total} Kč`));
      };
    } },
  { id: 'ulohy', subject: 'Počítání', name: 'Slovní úlohy', about: 'Přečíst příběh, nakreslit ho a spočítat.', ready: 'k-word-1',
    make() {
      const items = shuffle(STORIES[done('k-word-2') ? 20 : 10]).slice(0, 4);
      return async (p) => {
        await head(p, 'kumula', 'Slovní úlohy', 'Přečti příběh, nakresli si ho a napiš příklad.', async (x, y) => { p.text('Mám 3 mrkve a najdu 2.', x, y + 1.5, 4.6, { weight: 600 }); beads(p, x + 62, y - 2.4, 3, 2, { r: 2.4 }); sumLine(p, [3, '+', 2, '=', '_'], x + 94, y + 2.6, 7, [5]); });
        await grid(items, 1, TOP + 6, (END - TOP) / 4, async ([t], x, y, k) => { p.text(`${k + 1}.`, x, y, 6); p.wrap(t, x + 9, y, 168, 6, { font: READ }); p.box(x + 1, y + 13, 104, 27, { r: 4, color: '#a9a2b5', lw: 0.35 }); sumLine(p, ['_', 'o', '_', '=', '_'], x + 110, y + 29, 8.6); });
        check(p, items.map(([, a, b], k) => `${k + 1}. ${a} ${b > 0 ? '+' : '−'} ${Math.abs(b)} = ${a + b}`));
      };
    } },
];

// Hodí se teď = učivo listu už v lese proběhlo (nebo je les odemčený celý).
export const isReady = (sheet) => done(sheet.ready) || !!S().settings.unlockAll;
export const sheetById = (id) => SHEETS.find((s) => s.id === id);

// Listy na míru: z každého předmětu jeden, nejdřív co se plete, potom co dlouho odpočívalo, jinak něco z hotového.
export function suggest() {
  const o = overview(); const queue = [...o.plete, ...o.dlouho, ...o.roste].filter((x) => x.skill.sheet);
  return ['Psaní', 'Čtení', 'Počítání'].map((sub) => {
    const x = queue.find((q) => q.skill.subject === sub && (o.plete.includes(q) || isReady(sheetById(q.skill.sheet)))); if (x) return { sheet: sheetById(x.skill.sheet), focus: x.items };
    const all = SHEETS.filter((s) => s.subject === sub); const ready = all.filter(isReady); return { sheet: ready.length ? pickOne(ready) : all[0], focus: [] };
  });
}

// Vykreslí list; px = šířka v bodech (1654 = 200 bodů na palec)
export async function render(draw, px = 1654) { const p = new Page(px); await draw(p); return p.el; }
