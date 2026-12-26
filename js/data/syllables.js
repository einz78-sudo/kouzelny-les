// Kouzelná knihovna: slabiky a slova pro 2. kapitolu čtení.
// Montessori: hláska + hláska = slabika (spojování na pohyblivé abecedě), slova barevně po slabikách,
// „kouzelná krabička“ (fonetická krabička s předměty) a kartičky s těžšími slabikami.

export const VOWELS = ['a', 'e', 'i', 'o', 'u'];

// Slabika → slovo s obrázkem, které tou slabikou začíná.
export const SYL_PICS = {
  ma: ['mapa', '🗺️'], me: ['med', '🍯'], mo: ['motýl', '🦋'], mu: ['muž', '👨'],
  la: ['lama', '🦙'], le: ['lev', '🦁'], li: ['liška', '🦊'], lo: ['loď', '⛵'], lu: ['luk', '🏹'],
  so: ['sova', '🦉'], su: ['sukně', '👗'], se: ['sedm', '7️⃣'],
  pa: ['panda', '🐼'], pe: ['pes', '🐕'], pi: ['pizza', '🍕'], po: ['pomeranč', '🍊'],
  ta: ['talíř', '🍽️'], te: ['telefon', '☎️'], tu: ['tulipán', '🌷'],
  va: ['vajíčko', '🥚'], ve: ['velryba', '🐳'], vi: ['vidlička', '🍴'], vo: ['voda', '💧'], vu: ['vulkán', '🌋'],
  ni: ['nit', '🧵'], no: ['nos', '👃'], nu: ['nudle', '🍜'],
  ka: ['kaktus', '🌵'], ki: ['kiwi', '🥝'], ko: ['koza', '🐐'], ku: ['kuře', '🐥'],
  de: ['deštník', '☂️'], di: ['divadlo', '🎭'], do: ['dort', '🎂'], du: ['duha', '🌈'],
  ra: ['raketa', '🚀'], ro: ['robot', '🤖'], ru: ['ruka', '✋'],
  ba: ['banán', '🍌'], be: ['beruška', '🐞'], bo: ['bota', '👢'], bu: ['buben', '🥁'],
  ha: ['had', '🐍'], he: ['helikoptéra', '🚁'], ho: ['houba', '🍄'], hu: ['husa', '🪿'],
  za: ['zajíc', '🐇'], ze: ['zebra', '🦓'], zu: ['zub', '🦷'],
  ci: ['citron', '🍋'], ce: ['cesta', '🛤️'],
  ja: ['jahoda', '🍓'], je: ['ježek', '🦔'],
};

// Dvouslabičná slova z otevřených slabik.
export const SYL_WORDS = [
  [['má', 'ma'], '👩'], [['tá', 'ta'], '👨'], [['la', 'ma'], '🦙'], [['mí', 'sa'], '🥣'], [['so', 'va'], '🦉'],
  [['ma', 'pa'], '🗺️'], [['lu', 'pa'], '🔍'], [['no', 'ta'], '🎵'], [['vo', 'da'], '💧'], [['pi', 'la'], '🪚'],
  [['se', 'no'], '🌾'], [['ko', 'za'], '🐐'], [['ko', 'lo'], '🚲'], [['ry', 'ba'], '🐟'], [['ru', 'ka'], '✋'],
  [['bo', 'ta'], '👢'], [['ba', 'ba'], '👵'], [['vá', 'za'], '🏺'], [['ku', 'ře'], '🐥'], [['no', 'ha'], '🦵'],
  [['du', 'ha'], '🌈'], [['hu', 'sa'], '🪿'], [['zu', 'by'], '🦷'], [['ce', 'sta'], '🛤️'],
];

// Dlouhá slova: 1 = tři slabiky, 2 = se shluky souhlásek.
export const LONG_WORDS = {
  1: [
    [['ja', 'ho', 'da'], '🍓'], [['ko', 'ru', 'na'], '👑'], [['ra', 'ke', 'ta'], '🚀'], [['ba', 'ná', 'ny'], '🍌'],
    [['te', 'le', 'fon'], '☎️'], [['me', 'lo', 'un'], '🍉'], [['po', 'me', 'ranč'], '🍊'], [['ve', 'ver', 'ka'], '🐿️'],
    [['ko', 'lo', 'běž', 'ka'], '🛴'], [['be', 'ruš', 'ka'], '🐞'], [['ži', 'ra', 'fa'], '🦒'], [['raj', 'če'], '🍅'],
  ],
  2: [
    [['kra', 'va'], '🐄'], [['stro', 'my'], '🌳'], [['kro', 'ko', 'dýl'], '🐊'], [['kvě', 'ti', 'na'], '🌷'], [['pla', 'ne', 'ta'], '🪐'],
    [['čo', 'ko', 'lá', 'da'], '🍫'], [['mo', 'tor', 'ka'], '🏍️'], [['le', 'tad', 'lo'], '✈️'], [['au', 'to', 'bus'], '🚌'],
    [['zmrz', 'li', 'na'], '🍦'], [['cho', 'bot', 'ni', 'ce'], '🐙'], [['slu', 'níč', 'ko'], '☀️'], [['prs', 'tý', 'nek'], '💍'],
  ],
};

// Další možnosti do nabídky, aby se nedalo hádat ze dvou.
export const PHONO_MORE = { 1: ['dě', 'tě', 'ně', 'de', 'te', 'ne'], 2: ['bě', 'pě', 'vě', 'mě'], 3: ['ni', 'di', 'ti', 'ny', 'dy', 'ty'] };
// Těžší slabiky: [slovo, obrázek, správně, špatně]. Ve slově se správná slabika nahradí okénkem.
export const PHONO = {
  1: [['děti', '🧒', 'dě', 'de'], ['dědeček', '👴', 'dě', 'de'], ['kotě', '🐱', 'tě', 'te'], ['štěně', '🐶', 'tě', 'te'], ['dýně', '🎃', 'ně', 'ne'], ['koně', '🐴', 'ně', 'ne']],
  2: [['běžec', '🏃', 'bě', 'bje'], ['oběd', '🍲', 'bě', 'bje'], ['pěna', '🫧', 'pě', 'pje'], ['pět', '🖐️', 'pě', 'pje'], ['květina', '🌷', 'vě', 'vje'], ['medvěd', '🐻', 'vě', 'vje'], ['měsíc', '🌙', 'mě', 'mje'], ['město', '🏙️', 'mě', 'mje']],
  3: [['nit', '🧵', 'ni', 'ny'], ['divadlo', '🎭', 'di', 'dy'], ['tiskárna', '🖨️', 'ti', 'ty']],
  4: [['dům', '🏠', 'ů', 'ú'], ['kůň', '🐴', 'ů', 'ú'], ['růže', '🌹', 'ů', 'ú'], ['ústa', '👄', 'ú', 'ů'], ['úsměv', '😊', 'ú', 'ů']],
};
