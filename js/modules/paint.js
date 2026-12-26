// Malovací editor Kouzelné galerie: měkká tužka, pastelka, štětec, guma, krok zpět a vpřed, ukládá se sám.
// Obrázek má pořád stejnou velikost (W × H), ať je iPad na výšku, nebo na šířku.
// Tah se kreslí na průhlednou vrstvu nad papírem a teprve hotový se na papír otiskne. Díky tomu jde vrátit
// (schová se jen kousek papíru pod tahem) a dlaň, která se dotkla dřív než tužka, nic nepokazí.
import { h, show } from '../ui.js';
import { S, save } from '../state.js';
import { academy } from '../academy.js';
import { bowl, pots, mixColor } from '../bowl.js';
import { sfx, speak, stop } from '../speech.js';
import { nav } from '../nav.js';
import { draw, vol, line, box } from '../art.js';
import { shapeBoard, pale, pathOf, place } from '../shapes.js';
import { FACE_KINDS, partArt, partTile, stamp, around } from '../faces.js';
import { savePic, getPic } from '../pictures.js';
import { overpaint, putAway } from '../mixing.js';
import { copies, together, axes, mirrorIcon, POND } from '../mirror.js';
import { STAMPS, PRINTS, fade, printOn, printTile, stampStroke, stampIcon, dishArt } from '../prints.js';
import { CHALLENGES } from '../data/challenges.js';
import { Wash, flowing, waterSet, waterIcon } from '../watercolor.js';

export const W = 2048; export const H = 1536;
const PAPER = '#fffdf8';
export const COLORS = [
  ['#e8392f', 'červená'], ['#ff8a2b', 'oranžová'], ['#ffd428', 'žlutá'], ['#8ccf3f', 'světle zelená'], ['#2f9a4b', 'zelená'], ['#6fcdf2', 'světle modrá'],
  ['#3180e4', 'modrá'], ['#8a55cf', 'fialová'], ['#ff7eb0', 'růžová'], ['#f3bf94', 'tělová'], ['#8a5632', 'hnědá'], ['#2a2233', 'černá'],
];
// Teplá a studená sada: otevře ji lekce Teplé a studené barvy.
const SETS = {
  all: COLORS,
  warm: [['#8c2323', 'tmavě červená'], ['#e8392f', 'červená'], ['#ff6b4a', 'korálová'], ['#ff9a8a', 'lososová'], ['#ff8a2b', 'oranžová'], ['#ffb74d', 'meruňková'], ['#ffd428', 'žlutá'], ['#fff0a0', 'světle žlutá'], ['#d9a02e', 'okrová'], ['#b4532a', 'cihlová'], ['#7a4526', 'hnědá'], ['#f3bf94', 'tělová']],
  cold: [['#1f2f66', 'půlnoční modrá'], ['#2b4a9b', 'tmavě modrá'], ['#3180e4', 'modrá'], ['#6fcdf2', 'světle modrá'], ['#c8ecfb', 'ledová'], ['#3fc1c0', 'tyrkysová'], ['#1f7f86', 'petrolejová'], ['#4fae8f', 'modrozelená'], ['#b9e6d6', 'mátová'], ['#6d6fd0', 'modrofialová'], ['#b3aee8', 'levandulová'], ['#7f8ea8', 'šedomodrá']],
};
const SET_NEXT = { all: ['warm', 'Všechny barvy', 'warm'], warm: ['cold', 'Teplé barvy', 'slunce'], cold: ['all', 'Studené barvy', 'vlocka'] }; // co je po ťuknutí, jméno a obrázek
// Velikosti = poloměr stopy na papíře (W = 2048).
const GRAPHITE = '#3f3848'; // měkká tužka je vždy šedá, tmavne vrstvením
const TOOLS = {
  tuzka: { name: 'Měkká tužka', sizes: [5, 9, 15], after: 'hatch' }, // after = lekce, po které se nástroj objeví
  pastelka: { name: 'Pastelka', sizes: [6, 11, 19] },
  stetec: { name: 'Štětec', sizes: [12, 26, 54] },
  voda: { name: 'Vodovky', sizes: [18, 38, 74], after: 'water' }, // mokrá vrstva v js/watercolor.js, na papír se otiskne, až uschne
  tiskatko: { name: 'Tiskátka', sizes: [90, 150, 250], after: 'print' }, // js/prints.js, s každým otiskem na jedno namočení blednou
  guma: { name: 'Guma', sizes: [18, 42, 90] },
};
const STEPS = 30; const STEP_BYTES = 160e6; // kolik kroků zpět a kolik nejvýš zaberou v paměti
const SAVE_AFTER = 1500; // ms klidu, než se obrázek uloží

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, k) => a + (b - a) * k;

// Jak moc tužka leží: 0 = drží se jako při psaní, 1 = stínuje se bokem hrotu. Prst a myš jsou vždy 0.
export function flatness(e) {
  if (e.pointerType !== 'pen') return 0;
  let alt = e.altitudeAngle;
  if (typeof alt !== 'number') {
    const tx = Math.tan(((e.tiltX || 0) * Math.PI) / 180); const ty = Math.tan(((e.tiltY || 0) * Math.PI) / 180);
    alt = Math.atan2(1, Math.hypot(tx, ty));
  }
  return clamp((0.78 - alt) / 0.42);
}

// Zrno papíru: pastelka chytá jen na vyvýšených místech, proto prosvítá. Dlaždice drží na místě, takže se vrstvy skládají na sebe.
let grainTile = null; const patterns = new Map();
function grain(color) {
  if (patterns.has(color)) return patterns.get(color);
  const N = 256;
  if (!grainTile) {
    let v = Float32Array.from({ length: N * N }, () => Math.random());
    const at = (a, x, y) => a[((y + N) % N) * N + ((x + N) % N)];
    const soft = v.map((_, i) => { const x = i % N; const y = (i / N) | 0; let s = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) s += at(v, x + a, y + b); return s / 9; });
    const img = new ImageData(N, N);
    for (let i = 0; i < N * N; i++) img.data[i * 4 + 3] = 255 * clamp((soft[i] * 0.8 + v[i] * 0.2 - 0.31) / 0.2, 0.1, 1);
    grainTile = h('canvas', { width: N, height: N }); grainTile.getContext('2d').putImageData(img, 0, 0);
  }
  const c = h('canvas', { width: N, height: N }); const x = c.getContext('2d');
  x.drawImage(grainTile, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, N, N);
  const p = x.createPattern(c, 'repeat'); if (patterns.size > 40) patterns.clear(); // namíchaných barev může být hodně
  patterns.set(color, p); return p;
}

// Jeden tah. add() přidává body, stopa se klade po hladké křivce mezi nimi.
export class Stroke {
  constructor(ctx, tool, color, size) {
    if (tool === 'tuzka') color = GRAPHITE;
    Object.assign(this, { ctx, tool, color, size, speed: 0, len: 0, flat: 0, left: 0, box: [W, H, 0, 0], fresh: [W, H, 0, 0], width: size });
    if (tool === 'stetec') this.hairs = Array.from({ length: 9 }, (_, i) => ({ o: (i - 4) / 4.8 + (Math.random() - 0.5) * 0.14, light: Math.random() > 0.45, a: 0.08 + Math.random() * 0.12 }));
  }
  add(x, y, t, flat) {
    const p = { x, y, t, flat };
    if (!this.last) { this.first = this.last = this.mid = p; this.flat = flat; this.width = this.radius(); this.dab(x, y, this.width); return; }
    const d = Math.hypot(x - this.last.x, y - this.last.y); if (d < 1.2) return;
    const v = d / Math.max(4, t - this.last.t); // Pencil posílá body po 4 ms
    this.speed = mix(this.speed, v, v > this.speed ? 0.35 : 0.1); // zpomalení na konci tahu nemá udělat kuličku
    this.flat = mix(this.flat, flat, 0.3);
    const m = { x: (this.last.x + x) / 2, y: (this.last.y + y) / 2 };
    this.curve(this.mid, this.last, m); this.mid = m; this.last = p;
  }
  end() {
    if (!this.last) return;
    if (this.len < 2) this.dab(this.last.x, this.last.y, this.size); // ťuknutí = tečka
    else this.curve(this.mid, this.mid, this.last, this.tool === 'stetec' ? 0.7 : 1);
  }
  // Bez tlaku: pomalý tah je silnější, rychlý tenčí, položená tužka stopu rozšíří.
  radius(k = 1) {
    const fast = clamp(this.speed / 7);
    if (this.tool === 'guma') return this.size;
    if (this.tool === 'tuzka') return this.size * (1.1 - 0.35 * fast) * (1 + 3.4 * this.flat);
    if (this.tool === 'pastelka') return this.size * (1.12 - 0.4 * fast) * (1 + 4.5 * this.flat);
    return this.size * (1.2 - 0.62 * fast) * (1 + 0.5 * this.flat) * k * clamp(0.45 + this.len / (this.size * 5), 0.45, 1);
  }
  curve(a, c, b, endK = 1) {
    const L = Math.hypot(c.x - a.x, c.y - a.y) + Math.hypot(b.x - c.x, b.y - c.y); if (!L) return;
    const goal = this.radius(endK); const from = this.width; let px = a.x; let py = a.y;
    const n = Math.max(1, Math.ceil(L / Math.max(1.5, Math.min(from, goal) * 0.12)));
    for (let i = 1; i <= n; i++) {
      const t = i / n; const x = (1 - t) ** 2 * a.x + 2 * (1 - t) * t * c.x + t * t * b.x; const y = (1 - t) ** 2 * a.y + 2 * (1 - t) * t * c.y + t * t * b.y;
      const d = Math.hypot(x - px, y - py); this.len += d; this.left -= d; this.width = mix(from, goal, t);
      if (this.left <= 0) { this.dab(x, y, this.width); this.left = Math.max(1.5, this.width * (this.tool === 'pastelka' || this.tool === 'tuzka' ? 0.3 : 0.12)); }
      if (this.hairs && d) this.bristles(px, py, x, y, d);
      px = x; py = y;
    }
  }
  dab(x, y, r) {
    const c = this.ctx; const e = r * 1.1 + 3;
    for (const b of [this.box, this.fresh]) { b[0] = Math.min(b[0], x - e); b[1] = Math.min(b[1], y - e); b[2] = Math.max(b[2], x + e); b[3] = Math.max(b[3], y + e); }
    c.beginPath();
    if (this.tool === 'pastelka' || this.tool === 'tuzka') {
      c.globalAlpha = this.tool === 'tuzka' ? (0.085 - 0.025 * clamp(this.speed / 7)) * (1 - 0.55 * this.flat) : (0.5 - 0.16 * clamp(this.speed / 7)) * (1 - 0.72 * this.flat); c.fillStyle = grain(this.color);
      const j = r * 0.12; c.arc(x + (Math.random() - 0.5) * j, y + (Math.random() - 0.5) * j, r * (0.9 + Math.random() * 0.15), 0, 7);
    } else {
      c.globalAlpha = 1; c.fillStyle = this.tool === 'guma' ? PAPER : this.color; if (this.hairs) c.globalCompositeOperation = 'destination-over'; c.arc(x, y, r, 0, 7);
    }
    c.fill(); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (!this.hairs) this.width = r;
  }
  bristles(ax, ay, bx, by, d) { // stopy štětin
    const c = this.ctx; const nx = -(by - ay) / d; const ny = (bx - ax) / d; const r = this.width;
    this.nx = mix(this.nx ?? nx, nx, 0.2); this.ny = mix(this.ny ?? ny, ny, 0.2);
    c.globalCompositeOperation = 'source-atop'; c.lineWidth = Math.max(1, r * 0.09); c.lineCap = 'butt';
    for (const q of this.hairs) {
      const ox = this.nx * q.o * r; const oy = this.ny * q.o * r; const to = [bx + ox, by + oy];
      if (q.at) { c.globalAlpha = q.a; c.strokeStyle = q.light ? '#fff' : '#2b1a3a'; c.beginPath(); c.moveTo(...q.at); c.lineTo(...to); c.stroke(); }
      q.at = to;
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
}

export const ICON = {
  voda: (c) => waterIcon(c), tiskatko: (c) => stampIcon(c),
  tuzka: () => draw('0 0 100 100', () => `<g transform="rotate(38 50 50)">${vol('M36 -4H64V60L50 94L36 60Z', '#8d86a3', { w: 7 })}${vol('M36 60Q43 54 50 60Q57 54 64 60L50 94Z', '#f6d7a8', { w: 4 })}<path d="M42.5 78L50 95L57.5 78Q50 74 42.5 78Z" fill="#3f3848" stroke="#2a2233" stroke-width="3"/>${line('M50 0V54', '#fff', 3, 0.45)}</g>`),
  pastelka: (c) => draw('0 0 100 100', () => `<g transform="rotate(38 50 50)">${vol('M34 -4H66V62L50 94L34 62Z', c, { w: 7 })}${vol('M34 62Q42 56 50 62Q58 56 66 62L50 94Z', '#f6d7a8', { w: 4 })}<path d="M44.5 83L50 94L55.5 83Q50 80 44.5 83Z" fill="${c}" stroke="#2a2233" stroke-width="3"/>${line('M50 0V56', '#fff', 3, 0.45)}</g>`),
  stetec: (c) => draw('0 0 100 100', () => `<g transform="rotate(38 50 50)">${vol('M44 -14H56L58 40H42Z', '#c98a55', { w: 4 })}${vol('M38 38H62V56H38Z', '#c9d2de', { w: 4 })}${vol('M37 56H63Q72 76 50 100Q28 76 37 56Z', c, { w: 6 })}</g>`),
  guma: () => draw('0 0 100 100', () => `<g transform="rotate(-24 50 50)">${vol(box(10, 32, 80, 40, 9), '#ff9dbd', { w: 7 })}${vol(box(44, 32, 46, 40, 7), '#5c8fe6', { w: 6 })}</g>`),
};
const arrow = (flip) => draw('0 0 100 100', () => `<g${flip ? ' transform="translate(100 0) scale(-1 1)"' : ''}>${line('M26 42H60Q82 42 82 62T60 82H40', '#5b3a52', 13)}<path d="M36 16L8 42L36 68Z" fill="#5b3a52" stroke="#5b3a52" stroke-width="6" stroke-linejoin="round"/></g>`);

let mine = { tool: 'pastelka', color: COLORS[6][0], size: 1, set: 'all', stamp: 'list', turn: 0 }; // co měla Bibi naposledy v ruce

// id = rozdělaný obrázek, page = omalovánka pro nový: jméno z js/gallery.js (PAGES), nebo obrysy z fotky { lines, photo }
// open = s čím se přichází z lekce: true otevře míchací paletu, 'warm' nebo 'cold' vybere sadu barev
export async function paintScreen(id = null, page = null, open = false) {
  stop(); const want = open && typeof open === 'object' ? open : {}; if (open === want) open = false; // ze skicáku a z výzev: { tool, size, set, mixer, guide, idea, challenge }
  const old = id ? await getPic(id).catch(() => null) : null;
  if (SETS[open] && academy().done.warm) { mine.set = open; mine.color = SETS[open][open === 'warm' ? 1 : 2][0]; if (mine.tool !== 'stetec') mine.tool = 'pastelka'; }
  const pic = old ? { ...old } : { id: `o${Date.now()}`, made: Date.now(), ...(page?.lines ? page : { page }) }; if (want.challenge) pic.challenge = want.challenge; const quest = CHALLENGES.find((c) => c.id === pic.challenge); // výzva spojí dvě techniky (js/challenges.js)

  const paper = h('canvas.pt-base', { width: W, height: H }); const wet = h('canvas.pt-wet', { width: W, height: H });
  const base = paper.getContext('2d'); const live = wet.getContext('2d'); 
  // Pastelka: wet je jen stopa, mixed je papír celý přetřený vybranou barvou (už smíchanou s tím, co je pod ní) a shown ukazuje mixed tam, kde je stopa.
  const shown = h('canvas.pt-wet', { width: W, height: H }); const show2 = shown.getContext('2d'); const mixed = h('canvas', { width: W, height: H }); const mix2 = mixed.getContext('2d'); let mixedFor = '';
  let blank = !old; let worn = null; // blank = papír je ještě čistý, worn = kousek papíru změněný od posledního přepočtu (true = celý)
  function prepare() {
    if (mine.tool !== 'pastelka' || !mixed.width || (mixedFor === mine.color && !worn)) return;
    if (blank) { mix2.fillStyle = mine.color; mix2.fillRect(0, 0, W, H); } else overpaint(paper, mix2, mine.color, mixedFor === mine.color && worn !== true ? worn : undefined);
    mixedFor = mine.color; worn = null;
  }
  function wear(areas) { // areas = [[x, y, šířka, výška], …], bez nich se změnil celý papír
    blank = false; if (!areas || worn === true) { worn = true; return; } const all = worn ? [...areas, worn] : areas;
    const x = Math.min(...all.map((a) => a[0])); const y = Math.min(...all.map((a) => a[1])); worn = [x, y, Math.max(...all.map((a) => a[0] + a[2])) - x, Math.max(...all.map((a) => a[1] + a[3])) - y]; if (worn[2] * worn[3] > W * H * 0.6) worn = true;
  }
  function reveal() {
    if (stroke?.tool !== 'pastelka') return; for (const s of stroke.list) uncover(s);
  }
  function uncover(s) {
    const [x1, y1, x2, y2] = s.fresh; const x = Math.max(0, Math.floor(x1)); const y = Math.max(0, Math.floor(y1)); const w = Math.min(W, Math.ceil(x2)) - x; const ht = Math.min(H, Math.ceil(y2)) - y;
    s.fresh = [W, H, 0, 0]; if (w <= 0 || ht <= 0) return;
    show2.save(); show2.beginPath(); show2.rect(x, y, w, ht); show2.clip(); show2.clearRect(x, y, w, ht); show2.drawImage(wet, x, y, w, ht, x, y, w, ht);
    show2.globalCompositeOperation = 'source-in'; show2.drawImage(mixed, x, y, w, ht, x, y, w, ht); show2.restore();
  }
  // Obrysy omalovánky leží navrch, takže je nejde zamalovat ani vygumovat.
  const ownLines = pic.lines ? URL.createObjectURL(pic.lines) : '';
  const outline = pic.page || ownLines ? h('img.pt-lines', { src: ownLines || `img/omalovanky/${pic.page}.webp`, alt: '', draggable: 'false' }) : null;
  base.fillStyle = PAPER; base.fillRect(0, 0, W, H);
  const sheet = h('div.pt-sheet', paper, wet, shown, outline); const desk = h('div.pt-desk', sheet);

  // ---- Nástroje ----
  const btn = (label, html, onclick, cls = '') => h(`button.pt-btn${cls}`, { 'aria-label': label, title: label, html, onclick });
  const learned = academy().done; const kinds = Object.keys(TOOLS).filter((t) => !TOOLS[t].after || learned[TOOLS[t].after]); if (open === 'tuzka' && learned.hatch) mine.tool = 'tuzka'; if (open === 'voda' && learned.water) mine.tool = 'voda'; if (open === 'tiskatko' && learned.print) mine.tool = 'tiskatko'; if (want.tool) mine.tool = want.tool; if (want.size != null) mine.size = want.size; if (!kinds.includes(mine.tool)) mine.tool = 'pastelka';
  if (want.set && learned.warm) { mine.set = want.set; mine.color = SETS[want.set][1][0]; }
  const tools = kinds.map((t) => btn(TOOLS[t].name, '', () => { mine.tool = t; sfx.tap(); paintUi(); }, '.pt-tool'));
  const sizes = [0, 1, 2].map((n) => btn(['Tenká', 'Střední', 'Silná'][n], '<i></i>', () => { mine.size = n; sfx.tap(); paintUi(); }, '.pt-size'));
  const inks = COLORS.map((_, k) => h('button.pt-ink', { onclick: () => { mine.color = SETS[mine.set][k][0]; water?.set.pick(mine.color); if (!inked()) mine.tool = lastInk; sfx.tap(); paintUi(); } }));
  // ---- Pomocné tvary: otevře je lekce Kreslení z tvarů. Leží nad papírem, do obrázku se neotisknou. ----
  const helps = !!learned.shapes; let guide = null; let guideB = null; let guideBar = null;
  function guideMode(mode) { // edit = tvary se skládají, draw = kreslí se podle nich, off = schované
    pic.guideOff = mode === 'off'; guide.el.className = `shb pt-guide ${mode}`; guideBar.hidden = mode !== 'edit'; guideB.classList.toggle('on', mode === 'edit'); if (mode !== 'edit') guide.select(null);
  }
  if (helps) {
    pic.guide ||= []; if (open === 'tvary' && !pic.guide.length) for (const s of academy().shapes?.made || []) pic.guide.push({ ...s, x: W / 2 + (s.x - 240) * 3.5, y: H / 2 + (s.y - 200) * 3.5, w: s.w * 3.5, h: s.h * 3.5 }); // skládačka z lekce
    guide = shapeBoard({ w: W, h: H, size: 420, items: pic.guide, art: (s) => pale(s, 9), onChange: () => { guideMoved = true; } }); sheet.append(guide.el);
    guideB = btn('Pomocné tvary', draw('-50 -50 100 100', () => place({ x: -14, y: 14 }, vol(pathOf({ k: 'kruh', w: 56, h: 56 }), '#8fc4ee', { w: 5, ink: '#5b3a52' })) + place({ x: 16, y: -12 }, vol(pathOf({ k: 'troj', w: 58, h: 52 }), '#ffd45e', { w: 5, ink: '#5b3a52' }))), () => { sfx.tap(); stick(); guideMode(guideBar.hidden ? 'edit' : 'draw'); });
    const go = (label, mode) => h(`button.btn${mode === 'draw' ? '.green' : ''}`, { onclick: () => { sfx.tap(); guideMode(mode); } }, label);
    guideBar = h('div.pt-guidebar', guide.tiles, guide.acts, h('div.pt-guidego', go('Kreslit podle nich', 'draw'), go('Schovat', 'off'))); desk.append(guideBar);
  }
  let guideMoved = false;
  // ---- Oči, obočí a pusy: otevře je lekce Obličeje a nálady. Dokud se nepřilepí, dají se posouvat; přilepené jsou součástí obrázku. ----
  const facing = !!learned.faces; let faces = null; let faceB = null; let faceBar = null;
  function faceMode(on) { faces.el.hidden = faceBar.hidden = !on; faceB.classList.toggle('on', on); if (on && helps) guideMode(pic.guide.length && !pic.guideOff ? 'draw' : 'off'); if (!on) faces.select(null); }
  function stick() { // otiskne díly na papír jako jeden krok
    if (!facing || faces.el.hidden) return; const list = pic.faces.splice(0); faceMode(false); if (!list.length) return;
    water?.dry(); const [x, y, w, ht] = around(list, W, H); keepUndo(cut(x, y, w, ht)); for (const s of list) stamp(base, s); changed([[x, y, w, ht]]); paintUi();
  }
  if (facing) {
    pic.faces ||= []; faces = shapeBoard({ w: W, h: H, size: 520, items: pic.faces, art: partArt, kinds: FACE_KINDS, tile: partTile, onChange: () => { dirty++; clearTimeout(timer); timer = setTimeout(store, SAVE_AFTER); } }); faces.el.classList.add('pt-guide', 'pt-faces'); sheet.append(faces.el);
    faceB = btn('Oči, obočí a pusy', draw('-50 -50 100 100', () => vol('M-40 0a40 40 0 1 1 80 0a40 40 0 1 1 -80 0Z', '#ffd45e', { w: 6, ink: '#5b3a52' }) + partArt({ k: 'oci-kulate', x: 0, y: -8, w: 62 }) + partArt({ k: 'pusa-nahoru', x: 0, y: 18, w: 34 })), () => { sfx.tap(); if (faces.el.hidden) faceMode(true); else stick(); });
    faceBar = h('div.pt-guidebar.pt-facebar', faces.tiles, faces.acts, h('div.pt-guidego', h('button.btn.green', { onclick: () => { sfx.pop(); stick(); } }, 'Přilepit na obrázek'))); desk.append(faceBar); faceMode(false);
  }
  // ---- Vodovky: mokrá vrstva leží nad papírem. Každý tah jde vrátit, i když už vrstva uschla. ----
  let water = null; const SNAPS = 12;
  if (learned.water) {
    const wash = new Wash(W, H); wash.canvas.className = 'pt-water'; wash.soak = 1.9; wash.flow = 0.13; sheet.insertBefore(wash.canvas, outline); let sun = false;
    const set = waterSet({ color: mine.color, sun: () => { if (wash.wet) { sun = true; sheet.classList.add('sunny'); } } }); const bar = h('div.pt-wash', set.drop, set.cup, set.load, set.light); desk.append(bar);
    const calm = () => { sun = false; sheet.classList.remove('sunny'); };
    water = {
      wash, set, bar, snaps: [], calm,
      run: flowing(wash, { alive: () => screen.isConnected && wash.canvas.width > 0, held: () => stroke?.tool === 'voda', sunny: () => sun, onDry: () => { calm(); if (!stroke) water.dry(); } }),
      show() { wash.render(); if (wash.wet) water.run(); },
      // Otiskne vrstvu na papír jako jeden kousek; snaps = stavy před jednotlivými tahy
      dry() {
        calm(); if (wash.empty) return; const [x1, y1, x2, y2] = wash.area(); const x = Math.max(0, Math.floor(x1)); const y = Math.max(0, Math.floor(y1)); const w = Math.min(W, Math.ceil(x2)) - x; const ht = Math.min(H, Math.ceil(y2)) - y;
        for (const u of undos) delete u.water; keepUndo({ ...cut(x, y, w, ht), water: { snaps: water.snaps, last: wash.copy() } }); wash.bake(base, W, H); water.snaps = []; wash.clear(); changed([[x, y, w, ht]]); paintUi();
      },
    };
  }
  // ---- Tiskátka: otevře je lekce Otisky. Jedno si Bibi složí z tvarů. ----
  let stamps = null;
  if (learned.print) {
    let load = 0; const me = academy(); const ownStamp = () => me.stamp || [];
    const tiles = h('div.shb-tiles', ...[...STAMPS, 'vlastni'].map((k) => h('button.shb-tile', { 'aria-label': k === 'vlastni' ? 'Moje tiskátko' : PRINTS[k].name, title: k === 'vlastni' ? 'Moje tiskátko' : PRINTS[k].name, 'data-k': k, onclick: () => { sfx.tap(); if (k === 'vlastni' && (mine.stamp === k || !ownStamp().length)) return compose(); mine.stamp = k; stamps.dip(); } })));
    const mark = h('span.wt-load', { 'aria-hidden': 'true' }); const dish = btn('Namočit do barvy', '', () => { sfx.tap(); stamps.dip(); }); const turn = btn('Otočit tiskátko', draw('-50 -50 100 100', () => line('M30 -8A32 32 0 1 0 26 20', '#5b3a52', 11) + '<path d="M12 -8H46L32 -38Z" fill="#5b3a52" transform="rotate(12 30 -20)"/>'), () => { sfx.tap(); mine.turn = (mine.turn + 45) % 360; stamps.face(); });
    const bar = h('div.pt-prints', tiles, h('div.pt-printgo', dish, mark, turn)); desk.append(bar);
    stamps = {
      bar, dip() { load = 0; stamps.face(); }, used() { load++; stamps.face(); },
      face() { if (mine.stamp === 'vlastni' && !ownStamp().length) mine.stamp = 'list'; for (const b of tiles.children) { const k = b.dataset.k; b.innerHTML = `<span style="transform:rotate(${mine.turn}deg)">${printTile(k, mine.color, ownStamp())}</span>`; b.classList.toggle('on', k === mine.stamp); } dish.innerHTML = dishArt(mine.color); dish.classList.toggle('tip', load > 4); mark.style.setProperty('--c', mine.color); mark.style.setProperty('--o', fade(load)); },
      item: () => ({ k: mine.stamp, c: mine.color, w: TOOLS.tiskatko.sizes[mine.size] * 2, r: mine.turn, load, own: mine.stamp === 'vlastni' ? ownStamp() : null }),
    };
    function compose() { // tiskátko z tvarů; to dosavadní jde upravit
      const items = ownStamp().map((s) => ({ ...s })); const use = h('button.btn.green', { onclick: () => { me.stamp = items; save(); mine.stamp = 'vlastni'; sfx.pop(); panel.remove(); stamps.dip(); } }, 'Hotové tiskátko');
      const b = shapeBoard({ w: 300, h: 300, size: 90, items, max: 14, art: (s) => place(s, `<path d="${pathOf(s)}" fill="${mine.color}" stroke="#fffdf8" stroke-width="5" stroke-linejoin="round"/>`), onChange: () => { use.disabled = !items.length; } }); use.disabled = !items.length;
      const panel = h('div.pt-pal', { onclick: (e) => { if (e.target === panel) panel.remove(); } }, h('div.pt-palbox.pt-make', h('button.icon-btn.pt-palx', { 'aria-label': 'Zavřít', onclick: () => { sfx.tap(); panel.remove(); } }, '✕'), h('b', 'Moje tiskátko'), h('div.pt-makepic', b.el), b.tiles, b.acts, use)); screen.append(panel);
    }
  }
  // ---- Kouzelné zrcadlo: otevře ho lekce Souměrnost. Ťuknutím se mění počet stejných dílů. ----
  const mirroring = !!learned.mirror; let folds = 1; const lines = h('div.pt-axes', { 'aria-hidden': 'true' }); const FOLDS = quest?.pond ? [1, POND, 2, 4, 6] : [1, 2, 4, 6];
  function mirrorMode(n) { folds = n; const name = n === POND ? 'Kouzelné zrcadlo, vodní hladina' : n > 1 ? `Kouzelné zrcadlo, ${n === 6 ? 'šest stejných dílů' : n === 4 ? 'čtyři stejné díly' : 'dva stejné díly'}` : 'Kouzelné zrcadlo'; mirrorB.innerHTML = mirrorIcon(n); mirrorB.title = name; mirrorB.setAttribute('aria-label', name); mirrorB.classList.toggle('on', n !== 1); lines.innerHTML = n !== 1 ? axes(n, W, H, 9) : ''; if (water) water.wash.maps = n !== 1 ? copies(n, W / 2, H / 2) : null; }
  const mirrorB = mirroring ? btn('Kouzelné zrcadlo', '', () => { sfx.tap(); if (!stroke) mirrorMode(FOLDS[(FOLDS.indexOf(folds) + 1) % FOLDS.length]); }) : null;
  if (mirroring) { sheet.append(lines); mirrorMode(open === 'zrcadlo' ? 6 : want.mirror || 1); }
  const undoB = btn('Krok zpět', arrow(false), () => step(undos, redos)); const redoB = btn('Krok vpřed', arrow(true), () => step(redos, undos));
  const done = btn(want.challenge ? 'Mám hotovo' : 'Pověsit obrázek do galerie', '🖼️', () => close(), '.pt-done');
  // ---- Míchací paleta: otevře se, až Bibi dokončí lekci Míchání barev; bílá a černá přibudou s lekcí Světlejší a tmavší ----
  const known = learned.mix; const own = () => !Object.values(SETS).flat().some(([c]) => c === mine.color);
  const setB = learned.warm ? h('button.pt-ink.pt-set', { onclick: () => { mine.set = SET_NEXT[mine.set][0]; sfx.tap(); paintUi(); } }, h('img', { alt: '', draggable: 'false' })) : null; if (!setB) mine.set = 'all';
  const palB = known ? h('button.pt-ink.pt-palb', { 'aria-label': 'Míchací paleta', title: 'Míchací paleta', onclick: () => { sfx.tap(); mixer(); } }) : null;
  function mixer() {
    if (screen.querySelector('.pt-pal')) return; const s = S(); s.mixes ||= [];
    const take = (c) => { mine.color = c; water?.set.pick(c); if (!inked()) mine.tool = lastInk; s.mixes = [c, ...s.mixes.filter((q) => q !== c)].slice(0, 6); save(); sfx.tap(); panel.remove(); paintUi(); };
    const use = h('button.btn.green', { disabled: true, onclick: () => take(mixColor(b.count())) }, h('i.pt-drop'), 'Malovat touto barvou');
    const b = bowl({ onChange: (n) => { const any = Object.values(n).some(Boolean); use.disabled = wash.disabled = !any; use.style.setProperty('--c', any ? mixColor(n) : 'transparent'); }, onFull: () => sfx.pop() });
    const wash = h('button.mx-wash', { disabled: true, onclick: () => { sfx.pop(); b.wash(); } }, '💧 Umýt');
    const panel = h('div.pt-pal', { onclick: (e) => { if (e.target === panel) panel.remove(); } }, h('div.pt-palbox', h('button.icon-btn.pt-palx', { 'aria-label': 'Zavřít', onclick: () => { sfx.tap(); panel.remove(); } }, '✕'),
      h('div.mx-bowl', b.el, wash), pots(b, learned.shade ? ['r', 'y', 'b', 'w', 'k'] : ['r', 'y', 'b']).el,
      s.mixes.length ? h('div.pt-mine', ...s.mixes.map((c) => h('button.pt-ink', { 'aria-label': 'Moje barva', style: `--c:${c}`, onclick: () => take(c) }))) : null, use));
    screen.append(panel);
  }
  // ---- Výzva: obě techniky svítí, nápověda přidává po troškách ----
  const lit = quest ? quest.light.map((k) => ({ sady: setB, obliceje: faceB, zrcadlo: mirrorB, tvary: guideB, paleta: palB })[k] || tools[kinds.indexOf(k)]).filter(Boolean) : []; let tips = 0; for (const b of lit) b.classList.add('lit');
  const askB = quest ? btn('Nápověda', '💡', () => { sfx.tap(); if (tips === 1) for (const b of lit) { b.classList.remove('tip'); void b.offsetWidth; b.classList.add('tip'); } tell(quest.tips[tips]); tips = Math.min(tips + 1, quest.tips.length - 1); }, '.pt-ask') : null;
  function tell(t) { screen.querySelector('.pt-idea')?.remove(); const tip = h('button.pt-idea', { onclick: () => tip.remove() }, h('img', { src: 'img/postavicky/muchomurka-napad.webp', alt: '' }), h('span', t)); screen.append(tip); setTimeout(() => tip.remove(), 9000); sheet.addEventListener('pointerdown', () => tip.remove(), { once: true }); speak(t, 'muchomurka'); }
  const inked = () => mine.tool === 'pastelka' || mine.tool === 'stetec' || mine.tool === 'voda' || mine.tool === 'tiskatko'; // tužka a guma svou barvu nemění
  let lastInk = inked() ? mine.tool : 'pastelka';
  function paintUi() {
    if (inked()) lastInk = mine.tool;
    kinds.forEach((t, k) => { tools[k].innerHTML = ICON[t](mine.color).replaceAll('#2a2233', '#5b3a52'); tools[k].classList.toggle('on', t === mine.tool); });
    sizes.forEach((b, n) => { b.classList.toggle('on', n === mine.size); b.style.setProperty('--d', `${[22, 42, 68][n]}%`); b.style.setProperty('--c', mine.tool === 'guma' ? '#fff' : inked() ? mine.color : GRAPHITE); });
    inks.forEach((b, k) => { const [c, name] = SETS[mine.set][k]; b.style.setProperty('--c', c); b.title = name; b.setAttribute('aria-label', name); b.classList.toggle('on', c === mine.color && inked()); });
    if (setB) { const [, name, img] = SET_NEXT[mine.set]; setB.firstChild.src = `img/technika/${img}.webp`; setB.title = name; setB.setAttribute('aria-label', name); }
    if (palB) { palB.classList.toggle('on', own() && inked()); palB.style.setProperty('--c', own() ? mine.color : '#fffdf8'); }
    setTimeout(prepare, 60); if (stamps) { screen.classList.toggle('stamping', mine.tool === 'tiskatko'); stamps.face(); } if (water) screen.classList.toggle('washing', mine.tool === 'voda'); if (water || stamps) fit(); undoB.disabled = !undos.length && !water?.snaps.length; redoB.disabled = !redos.length;
  }

  // ---- Krok zpět a vpřed: schovává se jen kousek papíru, který tah změnil ----
  const undos = []; const redos = [];
  const cut = (x, y, w, ht) => ({ parts: [{ x, y, img: base.getImageData(x, y, w, ht) }] });
  const put = (p) => { for (const q of p.parts) base.putImageData(q.img, q.x, q.y); }; const again = (p) => ({ parts: p.parts.map((q) => cut(q.x, q.y, q.img.width, q.img.height).parts[0]) }); const weight = (p) => p.parts.reduce((a, q) => a + q.img.data.length, 0);
  const inside = ([x1, y1, x2, y2]) => { const x = Math.max(0, Math.floor(x1)); const y = Math.max(0, Math.floor(y1)); return [x, y, Math.min(W, Math.ceil(x2)) - x, Math.min(H, Math.ceil(y2)) - y]; };
  function step(from, to) {
    if (stroke) return; if (facing && !faces.el.hidden) { pic.faces.length = 0; faceMode(false); dirty++; } const wash = water?.wash; const back = from === undos;
    if (back && water?.snaps.length) { redos.push({ wash: wash.copy() }); wash.load(water.snaps.pop()); water.show(); sfx.pop(); dirty++; paintUi(); return; } // vrátí poslední mokrý tah
    const p = from.pop(); if (!p) return;
    if (p.wash) { water.snaps.push(wash.empty ? null : wash.copy()); wash.load(p.wash); water.show(); sfx.pop(); paintUi(); return; }
    if (wash && !wash.empty) { wash.clear(); wash.render(); }
    if (back && p.water) { put(p); water.snaps = p.water.snaps; redos.push({ wash: p.water.last }); wash.load(water.snaps.pop()); water.show(); sfx.pop(); changed(); paintUi(); return; } // vrstva už uschla: papír se vrátí a zůstanou dřívější tahy
    to.push(again(p)); put(p);
    sfx.pop(); changed(p.parts.map((q) => [q.x, q.y, q.img.width, q.img.height])); paintUi();
  }
  function keepUndo(u) {
    undos.push(u); redos.length = 0; let sum = 0; for (let i = undos.length - 1; i >= 0; i--) { sum += weight(undos[i]); if (sum > STEP_BYTES && i < undos.length - 1) { undos.splice(0, i + 1); break; } }
    if (undos.length > STEPS) undos.shift();
  }
  // Tiskátko na mokrém papíře: otisk se rozpije ve vodě a vrací se jako mokrý tah. Vrátí false, když je pod ním sucho.
  function printWet() {
    if (!water?.wash.wet) return false; const { wash, snaps } = water; const { item, maps, at } = stroke; if (!maps.some((m) => wash.wetAt(...m(...at), item.w * 0.35) > 0.3)) return false;
    snaps.push(wash.copy()); if (snaps.length > SNAPS) snaps.shift();
    const c = h('canvas', { width: wash.gw, height: wash.gh }); const x = c.getContext('2d'); x.scale(wash.k, wash.k); for (const m of maps) printOn(x, { ...item, x: at[0], y: at[1] }, m); wash.print(c, item.c); c.width = 0;
    redos.length = 0; dirty++; stamps.used(); sfx.pop(); stroke = pointer = null; live.clearRect(0, 0, W, H); water.run(); paintUi(); return true;
  }
  function commit() {
    if (stroke.tool === 'tiskatko') { if (printWet()) return; water?.dry(); }
    if (stroke.tool === 'voda') { stroke = pointer = null; redos.length = 0; dirty++; water.run(); paintUi(); return; }
    // V zrcadle je tahů víc. Když se jejich kousky překrývají moc, schová se radši jeden společný; otiskují se naráz, ať se nic nenatře dvakrát.
    let areas = stroke.list.map((s) => inside(s.box)).filter(([, , w, ht]) => w > 0 && ht > 0);
    if (areas.length > 1) { const all = [Math.min(...areas.map((a) => a[0])), Math.min(...areas.map((a) => a[1])), Math.max(...areas.map((a) => a[0] + a[2])), Math.max(...areas.map((a) => a[1] + a[3]))]; const one = [all[0], all[1], all[2] - all[0], all[3] - all[1]]; if (areas.reduce((a, [, , w, ht]) => a + w * ht, 0) >= one[2] * one[3]) areas = [one]; }
    if (areas.length) {
      keepUndo({ parts: areas.map((a) => cut(...a).parts[0]) });
      base.save(); base.beginPath(); for (const a of areas) base.rect(...a); base.clip(); base.drawImage(stroke.tool === 'pastelka' ? shown : wet, 0, 0); base.restore();
      changed(areas);
    }
    if (stroke.tool === 'tiskatko') { stamps.used(); sfx.pop(); }
    drop(); paintUi();
  }
  function drop() { if (stroke?.tool === 'voda') { water.wash.load(water.snaps.pop()); water.show(); } stroke = null; pointer = null; live.clearRect(0, 0, W, H); show2.clearRect(0, 0, W, H); if (water && !water.wash.wet && !water.wash.empty) water.dry(); }

  // ---- Tužka, prst, dlaň ----
  let stroke = null; let pointer = null; let penSeen = false; let penAt = 0; let touchEnd = 0;
  let frame = null;
  const add = (e) => { stroke.add(((e.clientX - frame.left) / frame.width) * W, ((e.clientY - frame.top) / frame.height) * H, e.timeStamp, flatness(e)); };
  sheet.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const pen = e.pointerType === 'pen';
    if (pen) {
      if (stroke && pointer.type === 'touch') drop(); // dlaň se položila dřív než tužka
      else if (!penSeen && !stroke && e.timeStamp - touchEnd < 600 && (undos.length || water?.snaps.length)) step(undos, []);
      penSeen = true;
    } else if (e.pointerType === 'touch' && penSeen && S().settings.penOnly) return; // dlaň opřená o papír
    if (stroke || (e.pointerType === 'mouse' && e.button)) return;
    pointer = { id: e.pointerId, type: e.pointerType }; try { sheet.setPointerCapture(e.pointerId); } catch (err) { /* tužka už je pryč */ }
    frame = sheet.getBoundingClientRect(); clearTimeout(timer);
    if (mine.tool === 'voda') { // mokrý tah: body jdou rovnou do vodové vrstvy
      const { wash, set, snaps } = water; water.calm(); snaps.push(wash.empty ? null : wash.copy()); if (snaps.length > SNAPS) snaps.shift(); wash.begin(set.S.clean ? null : mine.color, TOOLS.voda.sizes[mine.size], set.S.dip);
      stroke = { tool: 'voda', add: (x, y, t, flat) => wash.add(x, y, flat), end() {} }; add(e); water.run(); return;
    }
    if (mine.tool !== 'tiskatko') water?.dry(); // jiný nástroj maluje až na suché, tiskátko si vybere podle místa, kam dopadne
    wet.style.visibility = mine.tool === 'pastelka' ? 'hidden' : ''; prepare();
    const maps = folds !== 1 ? copies(folds, W / 2, H / 2) : [(...q) => q]; stroke = mine.tool === 'tiskatko' ? stampStroke(live, stamps.item(), maps) : together(() => new Stroke(live, mine.tool, mine.color, TOOLS[mine.tool].sizes[mine.size]), maps); add(e); reveal();
  });
  sheet.addEventListener('pointermove', (e) => {
    if (!stroke || e.pointerId !== pointer.id) return;
    const all = e.getCoalescedEvents?.() || []; for (const q of all.length ? all : [e]) add(q); reveal();
  });
  const lift = (e) => {
    if (!stroke || e.pointerId !== pointer.id) return;
    if (pointer.type === 'pen') penAt = Date.now(); else touchEnd = e.timeStamp;
    if (e.type === 'pointercancel' && pointer.type === 'touch') { drop(); return; }
    stroke.end(); reveal(); commit();
  };
  for (const t of ['pointerup', 'pointercancel']) sheet.addEventListener(t, lift);
  // Safari by jinak posouvalo stránku nebo otevřelo lupu.
  for (const t of ['touchstart', 'touchmove']) sheet.addEventListener(t, (e) => e.preventDefault(), { passive: false });

  // ---- Ukládání ----
  let timer = 0; let dirty = 0; let saved = 0; let queue = Promise.resolve();
  const note = h('div.pt-note'); // ukáže se, jen když se obrázek nevejde
  function changed(areas) { dirty++; wear(areas); setTimeout(prepare, 60); clearTimeout(timer); timer = setTimeout(store, SAVE_AFTER); }
  const blobOf = (cv, ...a) => new Promise((res) => { cv.toBlob(res, ...a); });
  function store() {
    clearTimeout(timer);
    queue = queue.then(async () => {
      if (saved === dirty) return true; const now = dirty;
      const small = h('canvas', { width: 640, height: 480 }); const c = small.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(paper, 0, 0, 640, 480);
      if (outline?.naturalWidth) { c.globalCompositeOperation = 'multiply'; c.drawImage(outline, 0, 0, 640, 480); }
      const [blob, thumb] = await Promise.all([blobOf(paper, 'image/png'), blobOf(small, 'image/jpeg', 0.86)]);
      if (!blob || !thumb) throw new Error('Obrázek se nepovedlo převést');
      await savePic(Object.assign(pic, { blob, thumb, at: Date.now() }));
      saved = now; note.textContent = ''; navigator.storage?.persist?.().catch(() => {}); return true;
    }).catch(() => { note.textContent = 'Obrázek se nepovedlo uložit. Zavolej někoho dospělého.'; return false; });
    return queue;
  }
  const hidden = () => { if (document.visibilityState === 'hidden') { if (!stroke) water?.dry(); store(); } };
  document.addEventListener('visibilitychange', hidden);
  let closing = false;
  async function close() {
    if (closing) return; closing = true; if (stroke) commit(); water?.dry(); stick(); sfx.tap();
    if (guideMoved && old) dirty++; const touched = dirty > 0; const ok = await store();
    if (!ok && !note.dataset.seen) { note.dataset.seen = 1; closing = false; return; } // podruhé už pustí ven i bez uložení
    document.removeEventListener('visibilitychange', hidden); ro.disconnect();
    for (const cv of [paper, wet, shown, mixed, ...(water ? [water.wash.canvas] : [])]) cv.width = cv.height = 0; putAway(); if (ownLines) URL.revokeObjectURL(ownLines); // Safari jinak paměť pláten drží
    if (want.challenge) { if (touched && ok || old) nav.challengeDone(pic.challenge, pic.id); else nav.challenges(); return; }
    nav.gallery(touched && ok ? pic.id : null);
  }

  const screen = h('div.screen.ptscr',
    h(`div.pt-bar.pt-left${['', '.four', '.five', '.five.six', '.five.six.seven', '.five.six.seven.eight', '.five.six.seven.eight.nine'][Math.max(0, kinds.length + helps + facing + mirroring - 3)]}`, done, askB || h('div.pt-gap'), ...tools, guideB, faceB, mirrorB, h('div.pt-gap'), ...sizes, h('div.pt-gap'), undoB, redoB),
    desk, h(`div.pt-bar.pt-right${known ? '.more' : ''}${setB ? '.sets' : ''}`, palB, setB, ...inks), note);
  // Dlaň při malování nesmí omylem zmáčknout tlačítko na kraji.
  screen.addEventListener('click', (e) => { if (e.isTrusted && e.pointerType !== 'pen' && ((stroke && pointer.type === 'pen') || Date.now() - penAt < 250)) { e.stopPropagation(); e.preventDefault(); } }, true);
  const fit = () => { const k = Math.min((desk.clientWidth - 8) / W, (desk.clientHeight - 8 - (screen.classList.contains('washing') ? water.bar.offsetHeight + 10 : screen.classList.contains('stamping') ? stamps.bar.offsetHeight + 10 : 0)) / H); sheet.style.width = `${Math.floor(W * k)}px`; sheet.style.height = `${Math.floor(H * k)}px`; };
  const ro = new ResizeObserver(fit); ro.observe(desk);
  paintUi(); show(screen); fit(); if (helps) guideMode(pic.guide.length && !pic.guideOff ? 'draw' : 'off'); if (open === 'tvary' && helps && !pic.guide.length) guideMode('edit'); if ((open === true || want.mixer) && known) mixer(); if (want.guide && helps) guideMode('edit'); if (facing && (open === 'obliceje' || want.faces || pic.faces.length)) faceMode(true);
  if (want.idea) tell(want.idea);
  if (!old && ownLines) outline.decode().then(() => { if (!closing) changed(); }, () => {}); // omalovánka z fotky se uloží hned, ať o ni Bibi nepřijde
  if (old) { const url = URL.createObjectURL(old.blob); const img = new Image(); sheet.classList.add('loading'); img.onload = () => { base.drawImage(img, 0, 0, W, H); wear(); sheet.classList.remove('loading'); URL.revokeObjectURL(url); }; img.src = url; }
}
