// Písmena pro čtení: malá tiskací, ve skupinkách (montessori: malé skupinky, ne pořadí slabikáře).
// Dítě zná velká tiskací, takže se učí malá a jejich párování s velkými.

// sound = jak písmeno vysloví hlas. Hlas iPadu neumí plynule protáhnout hlásky (mmm, lll),
// proto zatím používá názvy písmen. Až budou nahrané hlasy, vrátí se sem hlásky.
export const LETTER_INFO = {
  a: { word: 'auto', pic: '🚗', sound: 'a' },
  m: { word: 'myš', pic: '🐭', sound: 'em' },
  l: { word: 'lev', pic: '🦁', sound: 'el' },
  o: { word: 'oko', pic: '👁️', sound: 'o' },
  s: { word: 'slunce', pic: '☀️', sound: 'es' },
  e: { word: 'ementál', pic: '🧀', sound: 'e' },
  t: { word: 'tygr', pic: '🐯', sound: 'té' },
  i: { word: 'ibišek', pic: '🌺', sound: 'i' },
  u: { word: 'ucho', pic: '👂', sound: 'u' },
  p: { word: 'pes', pic: '🐕', sound: 'pé' },
  v: { word: 'vlak', pic: '🚂', sound: 'vé' },
  n: { word: 'nos', pic: '👃', sound: 'en' },
  k: { word: 'kočka', pic: '🐈', sound: 'ká' },
  d: { word: 'dort', pic: '🎂', sound: 'dé' },
  j: { word: 'jahoda', pic: '🍓', sound: 'jé' },
  r: { word: 'ryba', pic: '🐟', sound: 'er' },
  b: { word: 'banán', pic: '🍌', sound: 'bé' },
  h: { word: 'had', pic: '🐍', sound: 'há' },
  z: { word: 'zebra', pic: '🦓', sound: 'zet' },
  c: { word: 'citron', pic: '🍋', sound: 'cé' },
  y: { word: 'myš', pic: '🐭', sound: 'ypsilon' },
  f: { word: 'fotbal', pic: '⚽', sound: 'ef' },
  g: { word: 'gorila', pic: '🦍', sound: 'gé' },
  ch: { word: 'chobotnice', pic: '🐙', sound: 'chá' },
  'š': { word: 'šnek', pic: '🐌', sound: 'eš' },
  'ž': { word: 'žába', pic: '🐸', sound: 'žet' },
  'č': { word: 'čepice', pic: '🧢', sound: 'čé' },
  'ř': { word: 'řeka', pic: '🏞️', sound: 'eř' },
  'ě': { word: 'měsíc', pic: '🌙', sound: 'e s háčkem' },
  'ď': { word: 'loď', pic: '⛵', sound: 'ďé' },
  'ť': { word: 'chuť', pic: '😋', sound: 'ťé' },
  'ň': { word: 'kůň', pic: '🐴', sound: 'eň' },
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
