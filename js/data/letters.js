// Písmena pro čtení: malá tiskací, ve skupinkách (montessori: malé skupinky, ne pořadí slabikáře).
// Dítě zná velká tiskací, takže se učí malá a jejich párování s velkými.

// sound = co hlas u písmene řekne. Montessori učí hlásky (m), ne názvy písmen (em), aby se daly spojit do slova.
// word = příklad, který ukáže Posypka. try = jiné slovo s tou hláskou, které pak hledá dítě samo.
// Jen y a ě mají název: samy znějí stejně jako i a e.
export const LETTER_INFO = {
  a: { word: 'auto', pic: '🚗', sound: 'a', try: ['autobus', '🚌'] },
  m: { word: 'myš', pic: '🐭', sound: 'm', try: ['medvěd', '🐻'] },
  l: { word: 'lev', pic: '🦁', sound: 'l', try: ['les', '🌲'] },
  o: { word: 'oko', pic: '👁️', sound: 'o', try: ['opice', '🐒'] },
  s: { word: 'slunce', pic: '☀️', sound: 's', try: ['sova', '🦉'] },
  e: { word: 'ementál', pic: '🧀', sound: 'e', try: ['med', '🍯'] },
  t: { word: 'tygr', pic: '🐯', sound: 't', try: ['táta', '👨'] },
  i: { word: 'ibišek', pic: '🌺', sound: 'i', try: ['kiwi', '🥝'] },
  u: { word: 'ucho', pic: '👂', sound: 'u', try: ['ústa', '👄'] },
  p: { word: 'pes', pic: '🐕', sound: 'p', try: ['pila', '🪚'] },
  v: { word: 'vlak', pic: '🚂', sound: 'v', try: ['voda', '💧'] },
  n: { word: 'nos', pic: '👃', sound: 'n', try: ['nota', '🎵'] },
  k: { word: 'kočka', pic: '🐈', sound: 'k', try: ['kniha', '📖'] },
  d: { word: 'dort', pic: '🎂', sound: 'd', try: ['dům', '🏠'] },
  j: { word: 'jahoda', pic: '🍓', sound: 'j', try: ['ježek', '🦔'] },
  r: { word: 'ryba', pic: '🐟', sound: 'r', try: ['růže', '🌹'] },
  b: { word: 'banán', pic: '🍌', sound: 'b', try: ['bota', '👢'] },
  h: { word: 'had', pic: '🐍', sound: 'h', try: ['husa', '🪿'] },
  z: { word: 'zebra', pic: '🦓', sound: 'z', try: ['zajíc', '🐇'] },
  c: { word: 'citron', pic: '🍋', sound: 'c', try: ['cesta', '🛤️'] },
  y: { word: 'myš', pic: '🐭', sound: 'ypsilon', try: ['sýr', '🧀'] },
  f: { word: 'fotbal', pic: '⚽', sound: 'f', try: ['žirafa', '🦒'] },
  g: { word: 'gorila', pic: '🦍', sound: 'g', try: ['gauč', '🛋️'] },
  ch: { word: 'chobotnice', pic: '🐙', sound: 'ch', try: ['ucho', '👂'] },
  'š': { word: 'šnek', pic: '🐌', sound: 'š', try: ['štěně', '🐶'] },
  'ž': { word: 'žába', pic: '🐸', sound: 'ž', try: ['žirafa', '🦒'] },
  'č': { word: 'čepice', pic: '🧢', sound: 'č', try: ['čokoláda', '🍫'] },
  'ř': { word: 'řeka', pic: '🏞️', sound: 'ř', try: ['kuře', '🐥'] },
  'ě': { word: 'měsíc', pic: '🌙', sound: 'e s háčkem', try: ['květina', '🌷'] },
  'ď': { word: 'loď', pic: '⛵', sound: 'ď', try: ['zeď', '🧱'] },
  'ť': { word: 'chuť', pic: '😋', sound: 'ť', try: ['síť', '🥅'] },
  'ň': { word: 'kůň', pic: '🐴', sound: 'ň', try: ['oheň', '🔥'] },
};

export const UPPER = (l) => (l === 'ch' ? 'Ch' : l.toUpperCase());

export const GROUPS = [
  ['a', 'm', 'l', 'o'],
  ['s', 'e', 't', 'i'],
  ['u', 'p', 'v', 'n'],
  ['k', 'd', 'j', 'r'],
  ['b', 'h', 'z', 'c'],
  ['y', 'f', 'g', 'ch'],
  ['š', 'ž', 'č', 'ř'],
  ['ě', 'ď', 'ť', 'ň'],
];

// Slova s obrázkem pro čtení a pohyblivou abecedu (malými písmeny).
export const WORDS = [
  ['máma', '👩'], ['táta', '👨'], ['lama', '🦙'], ['les', '🌲'], ['list', '🍃'], ['mísa', '🥣'],
  ['auto', '🚗'], ['oko', '👁️'], ['nos', '👃'], ['pes', '🐕'], ['lev', '🦁'], ['sova', '🦉'],
  ['mapa', '🗺️'], ['nota', '🎵'], ['lampa', '💡'], ['ucho', '👂'], ['vlak', '🚂'], ['kolo', '🚲'],
  ['dort', '🎂'], ['dům', '🏠'], ['led', '🧊'], ['med', '🍯'], ['ryba', '🐟'], ['rak', '🦞'],
  ['kost', '🦴'], ['koza', '🐐'], ['had', '🐍'], ['zebra', '🦓'], ['banán', '🍌'], ['citron', '🍋'],
  ['myš', '🐭'], ['sýr', '🧀'], ['kočka', '🐈'], ['žába', '🐸'], ['šnek', '🐌'], ['loď', '⛵'],
  ['kůň', '🐴'], ['slon', '🐘'], ['tygr', '🐯'], ['opice', '🐒'], ['liška', '🦊'], ['vlk', '🐺'],
  ['strom', '🌳'], ['mrak', '☁️'], ['sníh', '❄️'], ['oheň', '🔥'], ['voda', '💧'], ['míč', '⚽'],
  ['balon', '🎈'], ['dárek', '🎁'], ['klíč', '🔑'], ['kniha', '📖'], ['srdce', '❤️'], ['koruna', '👑'],
  ['jahoda', '🍓'], ['meloun', '🍉'], ['mrkev', '🥕'], ['vejce', '🥚'], ['hrad', '🏰'], ['panda', '🐼'],
  ['tele', '🐮'], ['motýl', '🦋'], ['ježek', '🦔'], ['včela', '🐝'], ['medvěd', '🐻'], ['dýně', '🎃'],
  ['pila', '🪚'], ['lupa', '🔍'], ['seno', '🌾'], ['nit', '🧵'], ['luk', '🏹'], ['ruka', '✋'], ['váza', '🏺'],
  ['noha', '🦵'], ['bota', '👢'], ['houba', '🍄'], ['duha', '🌈'], ['husa', '🪿'], ['zub', '🦷'], ['buben', '🥁'],
  ['robot', '🤖'], ['zajíc', '🐇'], ['raketa', '🚀'], ['stan', '⛺'], ['drak', '🐲'], ['cesta', '🛤️'],
  ['gorila', '🦍'], ['telefon', '☎️'], ['gauč', '🛋️'], ['žirafa', '🦒'], ['růže', '🌹'], ['kuře', '🐥'],
  ['řeka', '🏞️'], ['talíř', '🍽️'], ['čepice', '🧢'], ['měsíc', '🌙'], ['město', '🏙️'], ['pěna', '🫧'],
  ['květina', '🌷'], ['sukně', '👗'], ['síť', '🥅'], ['chuť', '😋'], ['zeď', '🧱'],
];

// Přečti a udělej: kdo a co dělá. Kombinace můžou být i legrační, aby se nedalo hádat podle toho, co dává smysl.
const WHO = ['pes', 'lev', 'lama', 'sova', 'tele', 'koza', 'had', 'opice', 'zebra', 'ryba', 'motýl', 'tygr', 'drak', 'žába', 'liška', 'myš', 'ježek', 'zajíc', 'kuře', 'medvěd', 'kůň'];
export const DOES = { 'spí': '💤', 'letí': '🎈', 'jí': '🍎', 'jede': '🛴', 'volá': '☎️', 'pije': '🥛', kope: '⚽', hraje: '🥁', 'čte': '📖' };
const LONG = { 'á': 'a', 'é': 'e', 'í': 'i', 'ó': 'o', 'ú': 'u', 'ů': 'u', 'ý': 'y' };

// Rozdělí slovo na písmena (ch je jedno písmeno).
export function tokenize(word) {
  const out = [];
  for (let i = 0; i < word.length; i++) {
    if (word[i] === 'c' && word[i + 1] === 'h') { out.push('ch'); i++; } else out.push(word[i]);
  }
  return out;
}

// Základní písmeno (dlouhé samohlásky se počítají jako krátké, protože čárka je jen „natahování“).
export const base = (t) => LONG[t] || t;

// Obtížnost slova: 1 = hlásky se střídají (lama, pes), 2 = dvě souhlásky u sebe (vlak) nebo delší slovo (jahoda), 3 = ostatní (strom, medvěd).
export function levelOf(word) {
  const toks = tokenize(word).map(base); let pairs = 0; let run = 0; let longest = 0;
  for (const t of toks) { run = 'aeiouyě'.includes(t) ? 0 : run + 1; if (run > 1) pairs++; longest = Math.max(longest, run); }
  if (!pairs && toks.length <= 5) return 1;
  return longest <= 2 && (pairs ? pairs === 1 && toks.length <= 5 : toks.length <= 7) ? 2 : 3;
}
// Nejtěžší slovo, které se při tomhle počtu známých písmen objeví: první čtyři skupinky 1, další dvě 2, pak všechna.
const hardest = (known) => (known.length <= GROUPS.slice(0, 4).flat().length ? 1 : known.length <= GROUPS.slice(0, 6).flat().length ? 2 : 3);

export function wordsFor(known) {
  const set = new Set(known); const max = hardest(known);
  return WORDS.filter(([w]) => levelOf(w) <= max && tokenize(w).every((t) => set.has(base(t))));
}
// Obrázky, na které sedí i jiné slovo (růže je taky květina): spolu v nabídce nebudou.
const ALIKE = [['květina', 'růže'], ['les', 'strom'], ['medvěd', 'panda'], ['opice', 'gorila'], ['míč', 'balon'], ['voda', 'řeka'], ['led', 'sníh']];
export const othersFor = (words, w) => words.filter(([x]) => x !== w && !ALIKE.some((p) => p.includes(x) && p.includes(w)));
export const sameAs = (w) => ALIKE.find((p) => p.includes(w))?.[0] || w; // slova ze stejné dvojice mají stejný klíč
// Dvojice pro „přečti a udělej“: [text, obrázek zvířátka, co dělá]
export function actionsFor(known) {
  const set = new Set(known); const can = (w) => tokenize(w).every((t) => set.has(base(t)));
  const who = wordsFor(known).filter(([w]) => WHO.includes(w)); const does = Object.keys(DOES).filter(can);
  return who.flatMap(([w, pic]) => does.map((d) => [`${w} ${d}`, pic, d]));
}
// Slova, ve kterých je aspoň jedno z právě probíraných písmen.
export const withLetters = (words, letters) => words.filter(([w]) => tokenize(w).some((t) => letters.includes(base(t))));

export const ALL_LETTERS = GROUPS.flat();
