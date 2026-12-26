// Celá 1. třída: tři kapitoly lesa (podzim, zima, jaro), v každé čtení, psaní a počítání,
// na konci Letní slavnost. Pořadí uzlů = cesta. Uzel se odemkne, když je hotový předchozí.
// Část lesa další kapitoly se otevře, když hráčka porazí strážce stejného předmětu v kapitole předchozí
// (montessori: každé dítě postupuje vlastním tempem, ve čtení může být dál než v počtech).
import { GROUPS } from './letters.js';
import { PETS } from './pets.js';

const rescue = (id) => { const p = PETS.find((x) => x.node === id); return { id, type: 'rescue', pet: p.id, icon: p.e, name: `Zachraň: ${p.name}` }; };
const upTo = (g) => GROUPS.slice(0, g + 1).flat();

// ---------- 1. kapitola: Podzimní les ----------
const READING_RESCUES = { 0: 'r-rescue-0', 2: 'r-rescue-2', 5: 'r-rescue-5', 6: 'r-rescue-6' };
const READING_ACTS = [3, 5, 7]; // za kterými skupinkami písmen je „přečti a udělej“
function readingNodes() {
  const n = [];
  GROUPS.forEach((grp, g) => {
    const label = grp.join(' ');
    n.push({ id: `r-intro-${g}`, type: 'intro', icon: grp[0], name: `Nová písmenka: ${label}`, letters: grp, known: upTo(g) });
    n.push({ id: `r-pairs-${g}`, type: 'pairs', icon: `${grp[0].toUpperCase()}${grp[0]}`, name: 'Velké a malé', letters: grp, known: upTo(g) });
    if (g >= 1) n.push({ id: `r-read-${g}`, type: 'read', icon: '👀', name: 'Přečti a ukaž', letters: grp, known: upTo(g) });
    if (g >= 1) n.push({ id: `r-build-${g}`, type: 'build', icon: '🧩', name: 'Pohyblivá abeceda', letters: grp, known: upTo(g) });
    if (READING_ACTS.includes(g)) n.push({ id: `r-act-${g}`, type: 'act', icon: '👉', name: 'Přečti a udělej', letters: grp, known: upTo(g) });
    if (READING_RESCUES[g]) n.push({ ...rescue(READING_RESCUES[g]), letters: grp, known: upTo(g) });
    if (g === 3) n.push({ id: 'r-boss-1', type: 'boss', boss: 'skritek', icon: '🧝', name: 'Popletený skřítek', known: upTo(g) });
    if (g === 7) n.push({ id: 'r-boss-2', type: 'boss', boss: 'zmatlik', icon: '🧙', name: 'Kouzelník Zmatlík', known: upTo(g) });
  });
  return n;
}

// ---------- 2. kapitola: Zimní les ----------
// Kouzelná knihovna: slabiky, slova, těžší slabiky (dě, tě, ně, bě, pě, vě, mě, di, ti, ni, ů).
const SYL_SETS = [['m', 'l', 's'], ['p', 't', 'v', 'n'], ['k', 'd', 'r', 'b'], ['h', 'z', 'c', 'j']];
function libraryNodes() {
  const n = [];
  SYL_SETS.forEach((cons, g) => {
    n.push({ id: `l-syl-${g}`, type: 'syl', icon: `${cons[0]}a`, name: `Slabiky ${cons.map((c) => c + 'a').join(' ')}`, cons, known: SYL_SETS.slice(0, g + 1).flat() });
    n.push({ id: `l-sylpic-${g}`, type: 'sylpic', icon: '🖼️', name: 'Slabika a obrázek', cons, known: SYL_SETS.slice(0, g + 1).flat() });
    n.push({ id: `l-sylbuild-${g}`, type: 'sylbuild', icon: '🧱', name: 'Slož slovo ze slabik', known: SYL_SETS.slice(0, g + 1).flat() });
    if (g === 1) n.push({ ...rescue('l-rescue-1'), kinds: ['syl', 'sylpic', 'sylbuild'], known: SYL_SETS.slice(0, 2).flat() });
  });
  n.push({ id: 'l-long-1', type: 'long', icon: '📜', name: 'Dlouhá slova', level: 1 });
  n.push({ id: 'l-obj-1', type: 'objbox', icon: '📦', name: 'Kouzelná krabička' });
  n.push({ id: 'l-potion-1', type: 'potion', icon: '🧪', name: 'Vaření lektvaru', level: 1 });
  n.push({ ...rescue('l-rescue-2'), kinds: ['sylbuild', 'long', 'objbox'] });
  n.push({ id: 'l-phono-1', type: 'phono', icon: 'dě', name: 'dě tě ně', set: 1 });
  n.push({ id: 'l-phono-2', type: 'phono', icon: 'bě', name: 'bě pě vě mě', set: 2, optional: true });
  n.push({ id: 'l-phono-3', type: 'phono', icon: 'di', name: 'di ti ni', set: 3 });
  n.push({ id: 'l-phono-4', type: 'phono', icon: 'ů', name: 'ů a ú', set: 4, optional: true });
  n.push({ id: 'l-long-2', type: 'long', icon: '📚', name: 'Ještě delší slova', level: 2 });
  n.push({ id: 'l-potion-2', type: 'potion', icon: '🧪', name: 'Těžší lektvary', level: 2 });
  n.push({ id: 'l-boss', type: 'boss', boss: 'prehazal', icon: '🧙', name: 'Trpaslík Přeházal', kinds: ['sylbuild', 'phono', 'long', 'objbox'] });
  return n;
}

// Psací mlýn: zbytek malých psacích písmen a písmena s čárkou, háčkem a kroužkem.
const MILL = [['c', 's', 'r'], ['v', 'y', 'j'], ['d', 'g', 'p'], ['b', 'h', 'k'], ['f', 'z'], ['á', 'é', 'í', 'ó', 'ú', 'ů', 'ý'], ['č', 'ě', 'ň', 'ř', 'š', 'ž', 'ď', 'ť']];
function millNodes() {
  const n = [];
  MILL.forEach((ls, g) => {
    n.push({ id: `mi-${g}`, type: 'write', icon: ls[0], name: g === 5 ? 'Písmena s čárkou' : g === 6 ? 'Písmena s háčkem' : `Psací ${ls.join(' ')}`, letters: ls });
    if (g === 1) n.push({ ...rescue('mi-rescue-1'), letters: MILL.slice(0, 2).flat() });
    if (g === 4) n.push({ ...rescue('mi-rescue-2'), letters: MILL.slice(2, 5).flat() });
  });
  n.push({ id: 'mi-boss', type: 'boss', boss: 'mlsalek', icon: '🐭', name: 'Myšák Mlsálek', letters: MILL.flat() });
  return n;
}

// Most přes desítku: čísla do 20 (zlaté korálky a desítková tyčinka), přechod přes desítku.
function bridgeNodes() {
  return [
    { id: 'b-teen', type: 'teen', icon: '11', name: 'Desítka a jednotky' },
    { id: 'b-teenbuild', type: 'teenbuild', icon: '🟡', name: 'Postav číslo' },
    { id: 'b-line', type: 'line', icon: '📏', name: 'Číselná řada do 20' },
    { ...rescue('b-rescue-1'), kinds: ['teen', 'teenbuild', 'line'] },
    { id: 'b-compare', type: 'compare20', icon: '<>', name: 'Porovnej do 20' },
    { id: 'b-add', type: 'add20', icon: '+', name: 'Sčítání do 20' },
    { id: 'b-sub', type: 'sub20', icon: '−', name: 'Odčítání do 20' },
    { id: 'b-make10', type: 'make10', icon: '🔟', name: 'Doplň do desítky' },
    { id: 'b-planks-1', type: 'planks', icon: '🪵', name: 'Postav most', level: 1 },
    { ...rescue('b-rescue-2'), kinds: ['add20', 'sub20', 'make10'] },
    { id: 'b-cross', type: 'cross', icon: '🌉', name: 'Přes desítku: plus', optional: true },
    { id: 'b-crosssub', type: 'crosssub', icon: '🌉', name: 'Přes desítku: mínus', optional: true },
    { id: 'b-planks-2', type: 'planks', icon: '🪵', name: 'Most přes širokou řeku', level: 2, optional: true },
    { id: 'b-boss', type: 'boss', boss: 'mostnik', icon: '🧌', name: 'Trol Mostník', kinds: ['teen', 'compare20', 'add20', 'sub20', 'cross', 'crosssub'] },
  ];
}

// ---------- 3. kapitola: Jarní les ----------
// Pohádkový hrad: věty, příkazové kartičky (montessori), pořadí slov, krátké příběhy s porozuměním.
function castleNodes() {
  return [
    { id: 'c-sent-1', type: 'sentence', icon: '💬', name: 'Přečti větu', level: 1 },
    { id: 'c-cmd-1', type: 'command', icon: '👉', name: 'Kouzelné příkazy', level: 1 },
    { id: 'c-order-1', type: 'order', icon: '🔀', name: 'Slož větu', level: 1 },
    { id: 'c-tale-1', type: 'tale', icon: '🪄', name: 'Vlastní pohádka', level: 1 },
    { ...rescue('c-rescue-1'), kinds: ['sentence', 'command', 'order'] },
    { id: 'c-sent-2', type: 'sentence', icon: '💬', name: 'Delší věty', level: 2 },
    { id: 'c-cmd-2', type: 'command', icon: '👉', name: 'Těžší příkazy', level: 2 },
    { id: 'c-story-1', type: 'story', icon: '📖', name: 'Pohádka 1', story: 0 },
    { id: 'c-story-2', type: 'story', icon: '📖', name: 'Pohádka 2', story: 1 },
    { ...rescue('c-rescue-2'), kinds: ['sentence', 'order', 'storyq'] },
    { id: 'c-story-3', type: 'story', icon: '📖', name: 'Pohádka 3', story: 2 },
    { id: 'c-story-4', type: 'story', icon: '📖', name: 'Pohádka 4', story: 3 },
    { id: 'c-story-5', type: 'story', icon: '📖', name: 'Pohádka 5', story: 4 },
    { id: 'c-story-6', type: 'story', icon: '📖', name: 'Pohádka 6', story: 5 },
    { id: 'c-tale-2', type: 'tale', icon: '🪄', name: 'Vlastní pohádka 2', level: 2 },
    { id: 'c-story-7', type: 'story', icon: '📖', name: 'Pohádka 7', story: 6 },
    { id: 'c-story-8', type: 'story', icon: '📖', name: 'Pohádka 8', story: 7 },
    { id: 'c-boss', type: 'boss', boss: 'drak', icon: '🐲', name: 'Drak Zapomněnec', kinds: ['sentence', 'order', 'storyq', 'command'] },
  ];
}

// Poštovní věž: spojování písmen do slov, opis a diktát se sebekontrolou.
// Velká psací písmena po skupinkách podle podobného tvaru.
const caps = (k, ...letters) => ({ id: `t-cap-${k}`, type: 'write', icon: letters[0], name: `Velká psací ${letters.join(' ')}`, letters });
function towerNodes() {
  return [
    { id: 't-word-1', type: 'word', icon: '✍️', name: 'Spoj písmenka', words: ['máma', 'lev', 'les', 'oko', 'pes'] },
    { id: 't-word-2', type: 'word', icon: '✍️', name: 'Krátká slova', words: ['sova', 'ryba', 'koza', 'voda', 'nos'] },
    caps(1, 'O', 'C', 'E'),
    { id: 't-copy-1', type: 'copy', icon: '📝', name: 'Opiš slovo', words: ['dům', 'kolo', 'vlak', 'auto', 'med'] },
    caps(2, 'A', 'N', 'M'),
    { ...rescue('t-rescue-1'), words: ['máma', 'les', 'ryba', 'koza', 'dům', 'kolo'] },
    caps(3, 'U', 'V', 'Y'),
    { id: 't-word-3', type: 'word', icon: '✍️', name: 'Slova s háčkem', words: ['myš', 'žába', 'čepice', 'řeka', 'šnek'] },
    caps(4, 'L', 'S', 'Z'),
    { id: 't-names', type: 'copy', icon: '📝', name: 'Jména kamarádů', words: ['Leo', 'Líza', 'Sofie', 'Zuzka', 'Míša'] },
    { id: 't-dict-1', type: 'dictate', icon: '👂', name: 'Diktát', words: ['máma', 'táta', 'pes', 'les', 'oko'] },
    caps(5, 'I', 'J', 'G'),
    { id: 't-copy-2', type: 'copy', icon: '📝', name: 'Opiš slovo 2', words: ['jahoda', 'kniha', 'strom', 'tygr', 'slon'] },
    { ...rescue('t-rescue-2'), words: ['myš', 'žába', 'kniha', 'strom', 'slon', 'táta'] },
    caps(6, 'P', 'B', 'R'),
    { id: 't-dict-2', type: 'dictate', icon: '👂', name: 'Diktát 2', words: ['ryba', 'sova', 'vlak', 'dům', 'kůň'] },
    caps(7, 'T', 'F', 'D'),
    caps(8, 'H', 'K'),
    { id: 't-dict-3', type: 'dictate', icon: '💌', name: 'Dopis pro Posypku', words: ['ahoj', 'máma', 'kočka', 'pusinka', 'les'] },
    { id: 't-boss', type: 'boss', boss: 'ficak', icon: '🌬️', name: 'Vítr Fičák', words: ['les', 'pes', 'oko', 'sova', 'ryba', 'dům', 'myš', 'kolo', 'vlak'], letters: ['O', 'C', 'E', 'A', 'N', 'M', 'U', 'V', 'Y', 'L', 'S', 'Z', 'I', 'J', 'G', 'P', 'B', 'R', 'T', 'F', 'D', 'H', 'K'] },
  ];
}

// Hodinářství: celé hodiny, slovní úlohy, tvary. Dřív tu bylo tržiště s mincemi, ty teď učí přístav.
// Id části i úkolů zůstala (market, k-coins-1, k-pay-…), jsou v uloženém postupu.
function marketNodes() {
  return [
    { id: 'k-coins-1', type: 'clock', icon: '🕐', name: 'Kolik je hodin' },
    { id: 'k-pay-1', type: 'setclock', icon: '🔄', name: 'Natoč hodiny' },
    { id: 'k-shapes', type: 'shapes', icon: '🔺', name: 'Tvary', level: 1 },
    { ...rescue('k-rescue-1'), kinds: ['clock', 'setclock', 'shapes'] },
    { id: 'k-pay-2', type: 'later', icon: '⏩', name: 'Kolik bude za chvíli' },
    { id: 'k-word-1', type: 'wordprob', icon: '🧮', name: 'Slovní úlohy', level: 1 },
    { id: 'k-word-2', type: 'wordprob', icon: '🧮', name: 'Slovní úlohy 2', level: 2 },
    { ...rescue('k-rescue-2'), kinds: ['later', 'wordprob', 'shapes'] },
    { id: 'k-shapes-2', type: 'shapes', icon: '🟦', name: 'Tvary kolem nás', level: 2 },
    { id: 'k-boss', type: 'boss', boss: 'straka', icon: '🐦‍⬛', name: 'Straka Blyštivka', kinds: ['clock', 'setclock', 'later', 'wordprob', 'shapes'] },
  ];
}

// optional = učivo navíc (často až 2. třída): k poslednímu strážci se projde i bez něj a strážce se na něj zeptá, jen když ho dítě zkusilo.
// kind = jaký typ úloh (čtení, psaní, počítání) – podle něj se vybírá průvodce a úlohy pro strážce.
// needs = část lesa, jejíhož strážce musí hráčka porazit, aby se tahle část otevřela.
export const AREAS = {
  reading: { id: 'reading', chapter: 1, kind: 'reading', name: 'Světlinka písmen', subject: 'Čtení', guide: 'posypka', nodes: readingNodes() },
  writing: { id: 'writing', chapter: 1, kind: 'writing', name: 'Potůček psaní', subject: 'Psaní', guide: 'posypka',
    nodes: [
      { id: 'w-1', type: 'write', icon: 'i', name: 'Psací i u', letters: ['i', 'u'] },
      { id: 'w-2', type: 'write', icon: 'e', name: 'Psací e l', letters: ['e', 'l'] },
      { ...rescue('w-rescue-1'), letters: ['i', 'u', 'e', 'l'] },
      { id: 'w-num-1', type: 'write', icon: '1', name: 'Číslice 1 2 3', letters: ['1', '2', '3'] },
      { id: 'w-3', type: 'write', icon: 't', name: 'Psací t o', letters: ['t', 'o'] },
      { id: 'w-num-2', type: 'write', icon: '4', name: 'Číslice 4 5 6', letters: ['4', '5', '6'] },
      { id: 'w-4', type: 'write', icon: 'a', name: 'Psací a m n', letters: ['a', 'm', 'n'] },
      { ...rescue('w-rescue-2'), letters: ['t', 'o', 'a', 'm', 'n'] },
      { id: 'w-num-3', type: 'write', icon: '7', name: 'Číslice 7 8', letters: ['7', '8'] },
      { id: 'w-num-4', type: 'write', icon: '9', name: 'Číslice 9 0', letters: ['9', '0'] },
      { id: 'w-boss-1', type: 'boss', boss: 'chobotnicka', icon: '🦦', name: 'Vydra Kaňka', letters: ['i', 'u', 'e', 'l', 't', 'o', 'a', 'm', 'n', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] },
    ] },
  math: { id: 'math', chapter: 1, kind: 'math', name: 'Houbový kopec čísel', subject: 'Počítání', guide: 'kumula',
    nodes: [
      { id: 'm-count-5', type: 'count', icon: '5', name: 'Korálky do 5', max: 5 },
      { id: 'm-collect-5', type: 'collect', icon: '🍄', name: 'Nasbírej houby', max: 5 },
      { ...rescue('m-rescue-1'), max: 5, kinds: ['count', 'collect'] },
      { id: 'm-more-5', type: 'more', icon: '⚖️', name: 'Kde je víc?', max: 5 },
      { id: 'm-count-10', type: 'count', icon: '10', name: 'Korálky do 10', max: 10 },
      { id: 'm-split-5', type: 'split', icon: '✂️', name: 'Rozlož pětku', total: 5 },
      { id: 'm-split-67', type: 'split', icon: '✂️', name: 'Rozlož 6 a 7', total: [6, 7] },
      { id: 'm-compare-10', type: 'compare', icon: '<>', name: 'Větší, menší, rovná se', max: 10 },
      { id: 'm-split-89', type: 'split', icon: '✂️', name: 'Rozlož 8 a 9', total: [8, 9] },
      { id: 'm-add-10', type: 'add', icon: '+', name: 'Sčítání do 10', max: 10 },
      { id: 'm-sub-10', type: 'sub', icon: '−', name: 'Odčítání do 10', max: 10 },
      { ...rescue('m-rescue-3'), max: 10, kinds: ['compare', 'add', 'sub'] },
      { id: 'm-split-10', type: 'split', icon: '🔟', name: 'Rozlož desítku', total: 10 },
      { id: 'm-boss-1', type: 'boss', boss: 'brucoun', icon: '🐻', name: 'Medvěd Bručoun', max: 10 },
    ] },
  library: { id: 'library', chapter: 2, kind: 'reading', needs: 'reading', name: 'Kouzelná knihovna', subject: 'Čtení', guide: 'posypka', nodes: libraryNodes() },
  mill: { id: 'mill', chapter: 2, kind: 'writing', needs: 'writing', name: 'Psací mlýn', subject: 'Psaní', guide: 'posypka', nodes: millNodes() },
  bridge: { id: 'bridge', chapter: 2, kind: 'math', needs: 'math', name: 'Most přes desítku', subject: 'Počítání', guide: 'kumula', nodes: bridgeNodes() },
  castle: { id: 'castle', chapter: 3, kind: 'reading', needs: 'library', name: 'Pohádkový hrad', subject: 'Čtení', guide: 'posypka', nodes: castleNodes() },
  tower: { id: 'tower', chapter: 3, kind: 'writing', needs: 'mill', name: 'Poštovní věž', subject: 'Psaní', guide: 'posypka', nodes: towerNodes() },
  market: { id: 'market', chapter: 3, kind: 'math', needs: 'bridge', name: 'Hodinářství', subject: 'Počítání', guide: 'kumula', nodes: marketNodes() },
};
for (const a of Object.values(AREAS)) for (const n of a.nodes) n.area = a.id;

export const CHAPTERS = [
  { id: 1, name: 'Podzimní les', short: 'Podzim', icon: '🍂', season: 'autumn', areas: ['reading', 'writing', 'math'] },
  { id: 2, name: 'Zimní les', short: 'Zima', icon: '❄️', season: 'winter', areas: ['library', 'mill', 'bridge'] },
  { id: 3, name: 'Jarní les', short: 'Jaro', icon: '🌸', season: 'spring', areas: ['castle', 'tower', 'market'] },
];

// Poslední strážce části lesa (toho je potřeba porazit, aby se otevřela navazující část).
export const lastBoss = (areaId) => [...AREAS[areaId].nodes].reverse().find((n) => n.type === 'boss');

export const BOSSES = {
  skritek: { name: 'Popletený skřítek', face: '🧝', hp: 6, intro: 'Hihi! Já jsem Popletený skřítek a zamíchal jsem všechna písmenka. Rozmotáš je?', friend: 'Popletený skřítek se směje a chce být tvůj kamarád!' },
  zmatlik: { name: 'Kouzelník Zmatlík', face: '🧙', hp: 8, intro: 'Abrakadabra! Kouzelník Zmatlík začaroval slova. Odčaruješ je?', friend: 'Kouzelník Zmatlík ti děkuje a přidává se do lesa!' },
  chobotnicka: { name: 'Vydra Kaňka', face: '🦦', hp: 5, intro: 'Šplouch! Já jsem vydra Kaňka a packou jsem rozmazala písmenka v potůčku. Napíšeš je znovu?', friend: 'Vydra Kaňka si od tebe nechala napsat dopis a je tvoje kamarádka!' },
  brucoun: { name: 'Medvěd Bručoun', face: '🐻', hp: 7, intro: 'Brum brum! Medvěd Bručoun snědl med a poplete se mu každé číslo. Pomůžeš mu?', friend: 'Medvěd Bručoun tě objímá a je tvůj kamarád!' },
  prehazal: { name: 'Trpaslík Přeházal', face: '🧙', hp: 8, intro: 'Brr, to je zima! Já jsem trpaslík Přeházal a přeházel jsem slabiky ve všech knížkách. Dáš je do pořádku?', friend: 'Trpaslík Přeházal slíbil, že už bude knížky jen číst. Je tvůj kamarád!' },
  mlsalek: { name: 'Myšák Mlsálek', face: '🐭', hp: 7, intro: 'Pí pí! Myšák Mlsálek ve mlýně snědl písmenka z pytlů s moukou. Napíšeš je znovu?', friend: 'Myšák Mlsálek ti upekl rohlíček a je tvůj kamarád!' },
  mostnik: { name: 'Trol Mostník', face: '🧌', hp: 8, intro: 'Hrrr! Přes můj most pustím jen toho, kdo umí počítat do dvaceti!', friend: 'Trol Mostník se usmál a pustí tě přes most kdykoliv. Je tvůj kamarád!' },
  drak: { name: 'Drak Zapomněnec', face: '🐲', hp: 8, intro: 'Uáá! Já jsem drak Zapomněnec a zapomněl jsem, jak končí všechny pohádky. Přečteš mi je?', friend: 'Drak Zapomněnec si teď pohádky pamatuje a je tvůj kamarád!' },
  ficak: { name: 'Vítr Fičák', face: '🌬️', hp: 6, intro: 'Fíí! Vítr Fičák rozfoukal dopisy na poště. Napíšeš je znovu?', friend: 'Vítr Fičák teď nosí tvoje dopisy do celého lesa. Je tvůj kamarád!' },
  straka: { name: 'Straka Blyštivka', face: '🐦‍⬛', hp: 8, intro: 'Krá krá! Straka Blyštivka sbírá všechno, co se blyští, i ručičky z hodin! Umíš je spravit?', friend: 'Straka Blyštivka vrátila všechny ručičky a je tvoje kamarádka!' },
};

export const BADGES = [
  { id: 'first', e: '🌱', name: 'První krůček' },
  { id: 'perfect', e: '⭐', name: 'Bez chybičky' },
  { id: 'boss-skritek', e: '🧝', name: 'Kamarádka skřítka' },
  { id: 'boss-zmatlik', e: '🧙', name: 'Odčarovala slova' },
  { id: 'boss-chobotnicka', e: '🦦', name: 'Písařka z potůčku' },
  { id: 'boss-brucoun', e: '🐻', name: 'Medvědí počtářka' },
  { id: 'boss-prehazal', e: '🧙', name: 'Pořádek v knížkách' },
  { id: 'boss-mlsalek', e: '🐭', name: 'Mlynářka písmen' },
  { id: 'boss-mostnik', e: '🧌', name: 'Přes desítku' },
  { id: 'boss-drak', e: '🐲', name: 'Čtenářka pohádek' },
  { id: 'boss-ficak', e: '🌬️', name: 'Poštovní písařka' },
  { id: 'boss-straka', e: '🐦‍⬛', name: 'Šikovná hodinářka' },
  { id: 'days3', e: '📅', name: '3 dny v lese' },
  { id: 'days10', e: '🗓️', name: '10 dní v lese' },
  { id: 'letters', e: '🔤', name: 'Všechna písmenka' },
  { id: 'house', e: '🏡', name: 'Útulný domeček' },
  { id: 'festival', e: '🎉', name: 'Prvňáček z Kouzelného lesa' },
];

// Kolik věcí se do pokoje vejde, aby v něm zůstalo místo na hraní; ostatní čekají v krabici a dají se vyměnit.
// first = co zůstane venku, když je věcí moc (v tomhle pořadí).
// Věci se stejným místem: vyndaná vystřídá tu, která tam stojí (když ji dítě samo nepřestavělo).
export const TURNS = [['stojan', 'klavir', 'zidlicka'], ['vlacek', 'kocicka'], ['stromecek', 'kreslo']];
export const ROOM = {
  dum: { max: 9, first: ['postel', 'gauc', 'divadlo', 'stojan', 'radio', 'akvarium', 'vlacek', 'medvidek', 'lampicka', 'dort', 'klavir', 'lucerna', 'bublifuk', 'kostky', 'kocicka', 'zidlicka', 'muffin', 'susenky'] },
  srub: { max: 9, first: ['krb', 'palanda', 'stromecek', 'kreslo', 'kakao', 'svicka', 'sova', 'snezitko', 'kytara', 'darek', 'pernicek'] },
  karavan: { max: 9, first: ['volant', 'hamaka', 'limonada', 'tulipany', 'dalekohled', 'zabka', 'harmonika', 'drak', 'lampion', 'palacinky'] },
  tabor: { max: 8, first: ['ohnik', 'stanek', 'lodka', 'klada', 'udice', 'burty', 'svetylka', 'buben'] },
};

// Věci do srubu v Zimním lese. Stejná pravidla jako u domečku, jiný pokoj (img/les/pokoj-srub.webp).
export const CABIN_ITEMS = [
  { id: 'krb', e: '🔥', name: 'Krb', kind: 'floor', x: 428, y: 528, size: 400 },
  { id: 'palanda', e: '🛏️', name: 'Palanda', kind: 'floor', x: 846, y: 592, size: 312 },
  { id: 'kreslo', e: '🪑', name: 'Křeslo', kind: 'floor', x: 628, y: 590, size: 250 },
  { id: 'stromecek', e: '🎄', name: 'Stromeček', kind: 'floor', x: 628, y: 560, size: 262 },
  { id: 'kakao', e: '☕', name: 'Kakao', kind: 'small', x: 92, y: 445, size: 62 },
  { id: 'kytara', e: '🎸', name: 'Kytara', kind: 'wall', x: 596, y: 214, size: 120 },
  { id: 'darek', e: '🎁', name: 'Dárek', kind: 'small', x: 700, y: 612, size: 66 },
  { id: 'snezitko', e: '🔮', name: 'Sněžítko', kind: 'small', x: 850, y: 186, size: 64 },
  { id: 'pernicek', e: '🍪', name: 'Perníček', kind: 'small', x: 186, y: 433, size: 54 },
  { id: 'svicka', e: '🕯️', name: 'Svíčka', kind: 'small', x: 276, y: 414, size: 66 },
  { id: 'sova', e: '🦉', name: 'Sova', kind: 'small', x: 742, y: 186, size: 80 },
];

// Věci do karavanu v Jarním lese (scenes.js: vanSvg). Schválně jich je málo, ať je na podlaze místo.
export const VAN_ITEMS = [
  { id: 'volant', e: '🚐', name: 'Volant', kind: 'floor', x: 245, y: 622, size: 293, fixed: true },
  { id: 'hamaka', e: '🛌', name: 'Síť', kind: 'floor', x: 806, y: 596, size: 300 },
  { id: 'palacinky', e: '🥞', name: 'Palačinky', kind: 'small', x: 500, y: 366, size: 58 },
  { id: 'limonada', e: '🥤', name: 'Limonáda', kind: 'small', x: 432, y: 366, size: 56 },
  { id: 'tulipany', e: '🌷', name: 'Tulipány', kind: 'small', x: 566, y: 366, size: 78 },
  { id: 'harmonika', e: '🪗', name: 'Harmonika', kind: 'small', x: 104, y: 632, size: 84 },
  { id: 'lampion', e: '🏮', name: 'Lampion', kind: 'wall', x: 226, y: 118, size: 92 },
  { id: 'dalekohled', e: '🔭', name: 'Dalekohled', kind: 'small', x: 756, y: 164, size: 78 },
  { id: 'zabka', e: '🐸', name: 'Žabka', kind: 'small', x: 822, y: 164, size: 60 },
  { id: 'drak', e: '🪁', name: 'Drak', kind: 'wall', x: 934, y: 170, size: 116 },
];

// Věci do letního tábořiště (scenes.js: campSvg). Otevře se s Letní slavností.
export const CAMP_ITEMS = [
  { id: 'ohnik', e: '🔥', name: 'Oheň', kind: 'floor', x: 520, y: 590, size: 132 },
  { id: 'stanek', e: '⛺', name: 'Stan', kind: 'floor', x: 186, y: 566, size: 316 },
  { id: 'lodka', e: '🛶', name: 'Loďka', kind: 'floor', x: 490, y: 440, size: 190 },
  { id: 'klada', e: '🪵', name: 'Kláda', kind: 'floor', x: 796, y: 626, size: 186 },
  { id: 'burty', e: '🌭', name: 'Buřty', kind: 'small', x: 834, y: 480, size: 56 },
  { id: 'buben', e: '🥁', name: 'Buben', kind: 'small', x: 930, y: 584, size: 80 },
  { id: 'udice', e: '🎣', name: 'Udice', kind: 'floor', x: 690, y: 508, size: 140 },
  { id: 'svetylka', e: '🏮', name: 'Světýlka', kind: 'wall', x: 480, y: 20, size: 300 },
];

// Věci do domečku. Vyrábějí se v dílně (modules/workshop.js).
// kind: wall = na zeď, floor = velký kus na podlahu, small = na nábytek nebo na zem.
// x, y = výchozí místo v pokoji 1000 × 640 (y = spodek věci, u věcí na zeď střed), size = výška.
export const ITEMS = [
  { id: 'medvidek', e: '🧸', name: 'Medvídek', kind: 'small', x: 172, y: 376, size: 66 },
  { id: 'susenky', e: '🍪', name: 'Sušenky', kind: 'small', x: 153, y: 450, size: 56 },
  { id: 'lucerna', e: '🏮', name: 'Lucernička', kind: 'wall', x: 760, y: 170, size: 60 },
  { id: 'zidlicka', e: '🪑', name: 'Židlička', kind: 'floor', x: 312, y: 552, size: 146 },
  { id: 'gauc', e: '🛋️', name: 'Gauč', kind: 'floor', x: 168, y: 632, size: 250 },
  { id: 'dort', e: '🎂', name: 'Dort', kind: 'small', x: 968, y: 186, size: 64 },
  { id: 'muffin', e: '🧁', name: 'Muffin pro Posypku', kind: 'small', x: 126, y: 378, size: 46 },
  { id: 'akvarium', e: '🐠', name: 'Akvárium', kind: 'small', x: 560, y: 401, size: 78 },
  { id: 'stojan', e: '🎨', name: 'Malířský stojan', kind: 'floor', x: 300, y: 548, size: 196 },
  { id: 'klavir', e: '🎹', name: 'Klavír', kind: 'floor', x: 300, y: 536, size: 188 },
  { id: 'postel', e: '🛏️', name: 'Postel s nebesy', kind: 'floor', x: 850, y: 634, size: 300 },
  { id: 'radio', e: '📻', name: 'Rádio', kind: 'small', x: 78, y: 204, size: 80 },
  { id: 'bublifuk', e: '🫧', name: 'Bublifuk', kind: 'small', x: 796, y: 286, size: 60 },
  { id: 'lampicka', e: '🔮', name: 'Lampička', kind: 'small', x: 738, y: 286, size: 64 },
  { id: 'divadlo', e: '🎭', name: 'Divadlo', kind: 'small', x: 458, y: 401, size: 118 },
  { id: 'kostky', e: '🧱', name: 'Kostky', kind: 'small', x: 150, y: 298, size: 66 },
  { id: 'vlacek', e: '🚂', name: 'Vláček', kind: 'small', x: 548, y: 633, size: 76 },
  { id: 'kocicka', e: '🐱', name: 'Kočička', kind: 'small', x: 548, y: 633, size: 64 },
  // Starší věci jen na ozdobu. Nově se nevyrábějí; kdo je má, najde je v krabici a může si je vyndat.
  { id: 'kyticka', e: '🌸', name: 'Kytička', kind: 'small', x: 502, y: 401, size: 60, old: true },
  { id: 'kvetinac', e: '🪴', name: 'Květináč', kind: 'small', x: 78, y: 204, size: 64, old: true },
  { id: 'obrazek', e: '🖼️', name: 'Obrázek', kind: 'wall', x: 270, y: 300, size: 90, old: true },
  { id: 'balonky', e: '🎈', name: 'Balónky', kind: 'wall', x: 700, y: 190, size: 90, old: true },
  { id: 'kniha', e: '📚', name: 'Knížky', kind: 'small', x: 150, y: 298, size: 58, old: true },
  { id: 'masle', e: '🎀', name: 'Mašle', kind: 'wall', x: 300, y: 170, size: 56, old: true },
  { id: 'drahokam', e: '💎', name: 'Drahokam pro Kumulu', kind: 'small', x: 757, y: 286, size: 50, old: true },
  { id: 'jednorozec', e: '🦄', name: 'Plyšový jednorožec', kind: 'small', x: 968, y: 186, size: 72, old: true },
  { id: 'duha', e: '🌈', name: 'Duha na zeď', kind: 'wall', x: 240, y: 170, size: 90, old: true },
];

