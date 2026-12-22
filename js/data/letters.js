// Písmena pro čtení: malá tiskací, ve skupinkách (montessori: malé skupinky, ne pořadí slabikáře).
// Dítě zná velká tiskací, takže se učí malá a jejich párování s velkými.

// sound = co hlas u písmene řekne. Montessori učí hlásky (m), ne názvy písmen (em), aby se daly spojit do slova.
// Jen y a ě mají název: samy znějí stejně jako i a e.
export const LETTER_INFO = {
  a: { word: 'auto', pic: '🚗', sound: 'a' },
  m: { word: 'myš', pic: '🐭', sound: 'm' },
  l: { word: 'lev', pic: '🦁', sound: 'l' },
  o: { word: 'oko', pic: '👁️', sound: 'o' },
  s: { word: 'slunce', pic: '☀️', sound: 's' },
  e: { word: 'ementál', pic: '🧀', sound: 'e' },
  t: { word: 'tygr', pic: '🐯', sound: 't' },
  i: { word: 'ibišek', pic: '🌺', sound: 'i' },
  u: { word: 'ucho', pic: '👂', sound: 'u' },
  p: { word: 'pes', pic: '🐕', sound: 'p' },
  v: { word: 'vlak', pic: '🚂', sound: 'v' },
  n: { word: 'nos', pic: '👃', sound: 'n' },
  k: { word: 'kočka', pic: '🐈', sound: 'k' },
  d: { word: 'dort', pic: '🎂', sound: 'd' },
  j: { word: 'jahoda', pic: '🍓', sound: 'j' },
  r: { word: 'ryba', pic: '🐟', sound: 'r' },
  b: { word: 'banán', pic: '🍌', sound: 'b' },
  h: { word: 'had', pic: '🐍', sound: 'h' },
  z: { word: 'zebra', pic: '🦓', sound: 'z' },
  c: { word: 'citron', pic: '🍋', sound: 'c' },
  y: { word: 'myš', pic: '🐭', sound: 'ypsilon' },
  f: { word: 'fotbal', pic: '⚽', sound: 'f' },
  g: { word: 'gorila', pic: '🦍', sound: 'g' },
  ch: { word: 'chobotnice', pic: '🐙', sound: 'ch' },
  'š': { word: 'šnek', pic: '🐌', sound: 'š' },
  'ž': { word: 'žába', pic: '🐸', sound: 'ž' },
  'č': { word: 'čepice', pic: '🧢', sound: 'č' },
  'ř': { word: 'řeka', pic: '🏞️', sound: 'ř' },
  'ě': { word: 'měsíc', pic: '🌙', sound: 'e s háčkem' },
  'ď': { word: 'loď', pic: '⛵', sound: 'ď' },
  'ť': { word: 'chuť', pic: '😋', sound: 'ť' },
  'ň': { word: 'kůň', pic: '🐴', sound: 'ň' },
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
];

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

export function wordsFor(known) {
  const set = new Set(known);
  return WORDS.filter(([w]) => tokenize(w).every((t) => set.has(base(t))));
}

export const ALL_LETTERS = GROUPS.flat();
