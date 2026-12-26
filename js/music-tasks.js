// Nové úlohy pro opakování hudebních lekcí. Poprvé jsou úlohy pevné, jdou od lehkých k těžším. Když se Bibi k hotové části vrátí,
// dostane pokaždé jiné, aby musela znovu poslouchat a nepamatovala si jen odpovědi. Co předvádí Hraník, mezi nimi není.
import { shuffle } from './ui.js';
import { parse } from './notes.js';

const R = (n) => Math.floor(Math.random() * n); const pick = (l) => l[R(l.length)]; const some = (l, n) => shuffle(l).slice(0, n); const key = (x) => JSON.stringify(x); const up = (l) => [...l].sort((a, b) => a - b);
// Hotová část dostane nové úlohy, rozdělaná zůstane u svých
export const isOld = (L, part) => L.st.part > part;
export const fresh = (L, part, base, make) => (isOld(L, part) ? make(base) : base);
// Vyrobí po jedné úloze na každé číslo z how; neopakuje se a není mezi základními ani předvedenými (skip)
function many(how, gen, skip = []) { const seen = new Set(skip.map(key)); return how.map((x) => { let t = gen(x); for (let i = 0; i < 300 && seen.has(key(t)); i++) t = gen(x); seen.add(key(t)); return t; }); }
const other = (l) => { let s = shuffle(l); for (let i = 0; i < 30 && key(s) === key(l); i++) s = shuffle(l); return s; }; // jiné pořadí
const STONES = [0, 1, 2, 3, 4, 5, 6, 7]; const apart = (l) => up(l).every((n, i, a) => !i || n - a[i - 1] > 1);

// ---- Ticho a zvuky ----
const HEARD = ['sova', 'vcela', 'hodiny', 'kapky', 'zvonek', 'dvere', 'zaba', 'vitr'];
export const moreSounds = () => many([[1, 2], [1, 2], [2, 2], [2, 2], [3, 2]], ([a, b]) => { const l = some(HEARD, a + b); return [l.slice(0, a), l.slice(a)]; });
export const moreBoxes = (base) => { const loud = shuffle([0, 0, 0, 1, 1, 1]); return shuffle(base).map(([what], i) => [what, loud[i]]); };
export const moreHolds = (base) => [...shuffle([[2], [0.35]]), ...many([2, 3, 4], (n) => { let l; do l = Array.from({ length: n }, () => pick([0.35, 1.7])); while (new Set(l).size < 2); return l; }, base)];

// ---- Rytmus ----
export const moreWalks = (base) => other(base).map(([e, t, s]) => [e, t, s * pick([0.92, 1, 1.08])]);
export const moreEchoes = (base) => many([3, 3, 4, 4, 4], (n) => { let l; do l = Array.from({ length: n }, () => pick([[1], [0.5, 0.5]])); while (new Set(l.map(key)).size < 2); return l.flat(); }, base);

// ---- Vysoké a hluboké tóny ----
export const morePairs = (base) => many([3, 4, 4], (n) => { let l; do l = up(some(STONES, n)); while (n === 3 && !apart(l)); return l; }, base.map(up));
export const moreRows = (base) => many([3, 4, 5], (n) => { let l; do l = up(some(STONES, n)); while (n === 3 && !apart(l)); return l; }, base);
const three = () => { let l; do l = up(some(STONES, 3)); while (!apart(l)); return l; };
const SHAPE = { nahoru: () => three(), dolu: () => three().reverse(), rovne: () => { const n = 1 + R(6); return [n, n, n]; }, kopec: () => { const [a, b, c] = three(); return pick([[a, c, b], [b, c, a], [a, c, a]]); }, udoli: () => { const [a, b, c] = three(); return pick([[b, a, c], [c, a, b], [c, a, c]]); } };
export const moreWays = (base) => many([2, 3, 3, 3, 3, 3], (n) => { const [good, ...rest] = some(Object.keys(SHAPE), n).map((k) => SHAPE[k]()); return [good, rest]; }, base);

// ---- Jména tónů ----
export const moreFinds = (base) => many([3, 4, 5], (n) => up(some(STONES, n)), base);
export const moreLabels = (base) => [...many([3, 4], (n) => up(some(STONES, n)), base), STONES];
export const morePlays = () => some(['2 2 1 2 3 1', '0 1 2 3 4 4', '5 5 4 5 5 4', '3 3 2 2 1 1 0', '0 1 2 0', '4 4 2 4 4 2', '4 4 3 3 2 2 1', '3 3 3 3 2 2', '2 3 4', '0 4 2 0'].map((s) => s.split(' ').map(Number)), 4).sort((a, b) => a.length - b.length);

// ---- Noty pro rytmus ----
const BEAT = { krok: 1, beh: 1, pst: 1, dlouha: 2 };
export const morePairNotes = (base) => [shuffle(base[0]), some([['krok'], ['beh'], ['dlouha'], ['pst']], 3), some([['krok', 'krok'], ['krok', 'beh'], ['beh', 'krok'], ['beh', 'beh'], ['krok', 'pst'], ['beh', 'pst'], ['dlouha']], 4)];
// Takt: nezačíná tichem a zazní v něm aspoň tři údery
function measure(n) { for (;;) { const l = []; let t = 0; while (t < n) { const c = pick(['krok', 'krok', 'beh', 'dlouha', 'pst']); if (t + BEAT[c] <= n) { l.push(c); t += BEAT[c]; } } const hits = l.reduce((a, c) => a + { krok: 1, beh: 2, pst: 0, dlouha: 1 }[c], 0); if (l[0] !== 'pst' && hits >= 3 && new Set(l).size > 1 && l.filter((c) => c === 'pst').length < 2 && l.filter((c) => c === 'beh').length < 3) return l; } }
export const moreReads = (base) => many([4, 4, 4, 4], measure, [...base, ['krok', 'beh', 'dlouha']]);
export const moreWrites = (base) => many([4, 4, 4], measure, [...base, ['krok', 'krok', 'krok', 'pst']]);

// ---- Notová osnova ---- (Hraník předvádí v první části G, ve druhé D)
export const moreClimbs = (base) => many([3, 3, 4], (n) => some(STONES.filter((s) => s !== 4), n), base);
export const moreNotes = () => [3, 4, 5].map((n) => some(STONES.filter((s) => s !== 1), n));
const step = (d) => (l) => l.every((n, i) => !i || n === l[i - 1] + d);
export const moreDraws = (base) => [...some([
  { n: 5, say: 'Napiš melodii jako údolí. Začni vysoko, sjeď dolů a zase vyjdi nahoru.', ok: (l) => { const low = Math.min(...l); const at = l.indexOf(low); return l[0] > low && l.at(-1) > low && l.every((n, i) => !i || (i <= at ? n <= l[i - 1] : n >= l[i - 1])); }, miss: 'Údolí má nejnižší místo uprostřed. Podívej se, kudy noty vedou.', tip: 'Začni nahoře, uprostřed buď nejníž a skonči zase nahoře.' },
  { n: 5, say: 'Napiš melodii, která jde po schodech nahoru. Žádný schod nepřeskoč.', ok: step(1), miss: 'Každá další nota má být jen o jeden schod výš.', tip: 'Začni dole. Každou další notu dej o jeden schod výš.' },
  { n: 5, say: 'Napiš melodii, která začíná a končí stejným tónem. Uprostřed se může toulat.', ok: (l) => l[0] === l.at(-1) && new Set(l).size > 1, miss: 'Porovnej první a poslední notu. Leží stejně vysoko? A toulala se melodie?', tip: 'Poslední notu dej stejně vysoko jako první. Ostatní dej jinam.' },
  { n: 5, say: 'Napiš melodii, která skáče jako žabka. Každá nota má být aspoň o dva schody jinde.', ok: (l) => l.every((n, i) => !i || Math.abs(n - l[i - 1]) > 1), miss: 'Některé dvě noty jsou moc blízko u sebe. Najdeš je?', tip: 'Zkus střídat nízké a vysoké noty.' },
], 2), base[2]];

// ---- Písničky podle not ----
export const moreSongs = (base) => { const [a, b] = shuffle(['kocka', 'hvezdicka', 'buchty', 'beranek']); return [a, b, pick(['ovcaci', 'skakal'])].map((id, i) => [id, ...base[i].slice(1)]); };

// ---- Takt ----
export const moreHeavy = (base) => many([0, 1, 2], (i) => { const m = 2 + R(3); return [m, 8 + R(3), i < 2 ? 0 : 1 + R(m - 1)]; }, [...base, [4, 8, 0]]);
const DANCES = [[2, '0 2 4 2 5 4 2 0', 0.44], [2, '4 4 5 5 4 2 0:2', 0.42], [2, '0:2 4:2 3 2 1 0', 0.46], [2, '2 3 4 4 5 3 4:2', 0.43], [3, '0 2 4 5:2 4 2 4 2 0:3', 0.36], [3, '4 5 4 2:3 3 4 3 1:3', 0.37], [3, '7:2 5 4:2 2 3:2 1 0:3', 0.35], [3, '2:2 4 3:2 5 4:2 2 0:3', 0.36]];
export const moreDances = () => shuffle([2, 3].flatMap((m) => some(DANCES.filter((d) => d[0] === m), 3))).slice(0, 5);
const bar = (n) => { const l = []; let t = 0; while (t < n) { const c = pick(['krok', 'beh', 'dlouha', 'krok', 'pst']); if (t + BEAT[c] <= n) { l.push(c); t += BEAT[c]; } } return l; };
export const moreFills = (base) => many([2, 3, 4], (m) => { for (;;) { const l = [...bar(m), ...bar(m)]; const n = (c) => l.filter((x) => x === c).length; if (n('dlouha') && n('dlouha') < 3 && n('pst') < 2 && n('beh') < 3 && l.length < 8) return [m, l.sort()]; } }, base.map(([m, l]) => [m, [...l].sort()])).map(([m, l]) => [m, shuffle(l)]);

// ---- Potichu a nahlas ----
export const moreTunes = () => parse(pick(['4 4 5 4 2 4 2 0:2', '7 5 4 2 4 2 1 0:2', '0 1 2 4 2 1 0 0:2']));
export const moreGuesses = other;
const SCENES = [['🐌', 'Šnek leze po listu. Skoro ho není slyšet.', 0, 0], ['🐱', 'Kočka se protahuje a potichu přechází po zídce.', 0, 0], ['🐴', 'Kůň se řítí po louce a dupe kopyty.', 2, 2], ['🚂', 'Vlak uhání přes most, až to duní.', 2, 2], ['🐻', 'Medvěd se kolébá lesem a těžce dupe.', 2, 0], ['🐘', 'Slon jde pomalu k řece a země se třese.', 2, 0], ['🐭', 'Myška rychle cupitá, aby ji nikdo neslyšel.', 0, 2], ['🐰', 'Zajíček utíká trávou, rychle a tiše.', 0, 2]];
export const moreScenes = () => shuffle([[0, 0], [2, 2], [2, 0], [0, 2]].map(([v, t]) => pick(SCENES.filter((s) => s[2] === v && s[3] === t)))).map(([e, t, ...x], i) => [e, i ? t : `Teď ty. ${t} Jak to bude znít?`, ...x]);
export const moreHills = (base) => shuffle([
  { ...base[0], say: 'Vlak přijíždí z dálky až na nádraží. Nastav, jak bude sílit.', miss: 'Vlak má začít potichu a na nádraží být nejhlasitější.' },
  { ...base[1], say: 'Večer všechno usíná. Začni nahlas a postupně zeslabuj až do ticha.', miss: 'Na začátku je to nejsilnější a na konci nejslabší.' },
  { say: 'Hra na schovávanou: zašeptáš a kamarád zavolá. Dvakrát za sebou.', ok: (l) => l.join() === '0,2,0,2', miss: 'Šeptání je potichu, volání nahlas.', tip: 'Slabě, silně, slabě, silně.' },
]);

// ---- Veselá a smutná ---- v půltónech, veselá tercie je 4, smutná 3
const MOOD = [[0, 4, 7, 4, 0], [0, 2, 4, 5, 7], [7, 4, 2, 0, 4, 0], [7, 7, 4, 2, 0], [0, 4, 7, 9, 7], [4, 4, 2, 0, 7]];
export const moreMoods = () => some(MOOD, 3).map((p) => { const r = R(5); return [p.map((k) => k + r), p.map((k) => (k === 4 ? 3 : k) + r)]; });
const TURN = [[0, 2, null, 2, 0], [0, 2, null, 7, 0], [7, 2, null, 2, 0], [0, 7, null, 2, 0], [0, null, 7, 2, 0]];
export const moreTurns = (base) => { let aim = pick(['smutna', 'vesela']); return many([0, 1, 2], () => { const r = R(5); aim = aim === 'smutna' ? 'vesela' : 'smutna'; const [lies, right] = aim === 'smutna' ? [4, 3] : [3, 4]; return [pick(TURN).map((k) => (k === null ? null : k + r)), lies + r, right + r, r + 6, aim]; }, base); };
export const moreChords = other;

// ---- Hudební nástroje ---- (rodiny a xylofon předvádí Hraník)
export const moreCards = () => some(['fletna', 'housle', 'klavir', 'trubka', 'buben', 'kytara', 'triangl'], 5);
export const reorder = other;
export const MORE_LINES = { fletna: '4 5 4 2 5 4 4:2', housle: '2:4 3:2 2:2', trubka: '0 - 0 - 4 - 0:2' };

// ---- Moje písnička ---- otázky nekončí doma na C
export const moreAsks = () => some([[0, 1, 2, 4], [4, 4, 5, 4], [2, 2, 3, 4], [0, 4, 5, 4], [4, 2, 4, 6], [2, 4, 5, 6], [7, 5, 4, 4], [0, 2, 1, 4]], 2);
