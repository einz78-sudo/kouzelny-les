// Kouzelný ostrov: jeden obrázek a místa na něm. Když přijde nový obrázek ostrova, mění se jen tento soubor.
// Souřadnice jsou v mapě 1600 × 1200 (poměr 4 : 3) bez ohledu na skutečnou velikost obrázku. Nové rozměření: tools/ostrov-mrizka.js.
export const MAP = {
  src: 'img/ostrov.webp', size: [1600, 1200],
  safe: [20, 50, 1560, 1110], // [x, y, šířka, výška] část, která musí být vždy vidět; zbytek je moře a smí se oříznout
  sea: '#86d2de', // barva moře na okraji obrázku, pokračuje za ním do krajů displeje
};

// sign = střed cedule, hit = [x, y, šířka, výška] plocha na ťuknutí, go = kam se jde (js/nav.js), bez go je místo v mlze.
// folk = kdo tu bydlí: [postavička, x, y chodidel, výška]; fog = [x, y, poloměr] chomáče mlhy.
export const PLACES = [
  { id: 'observatory', sign: [716, 196], hit: [520, 60, 390, 300], fog: [[590, 262, 120], [716, 170, 150], [836, 262, 122], [716, 286, 140]] },
  { id: 'lighthouse', sign: [1262, 236], hit: [1090, 90, 350, 300], fog: [[1180, 262, 118], [1268, 172, 140], [1356, 266, 118], [1268, 306, 122]] },
  { id: 'harbour', sign: [800, 1010], hit: [560, 880, 480, 240], fog: [[640, 1010, 120], [760, 960, 136], [880, 1050, 130], [968, 996, 118]] },
  { id: 'map', go: 'map', title: 'Kouzelný les', sub: 'čtení, psaní, počítání', sign: [340, 838], hit: [110, 330, 480, 550], folk: [['posypka', 236, 776, 122], ['kumula', 468, 780, 130]] },
  { id: 'gallery', go: 'gallery', title: 'Kouzelná galerie', sub: 'malování a kreslení', sign: [1250, 890], hit: [1010, 420, 480, 520], folk: [['postoj', 1440, 846, 168]] },
];
export const PLAN = { at: [800, 560], scale: 0.74 }; // tabule na náměstíčku: střed a zvětšení kartiček

// Co se na ostrově hýbe a svítí
export const SMOKE = [[408, 512, 1]]; // komín: [x, y, velikost]
export const WINDOWS = [[276, 654, 44, 40], [403, 654, 44, 40], [1178, 748, 52, 42], [1322, 748, 52, 42]]; // okna: [x, y, šířka, výška]
export const LAMPS = [[640, 599], [960, 599]]; // lucerničky na náměstíčku
export const BEAM = [1268, 142]; // světlo majáku, večer prosvítá mlhou
export const WAVES = [[120, 250], [330, 120], [1000, 96], [1500, 330], [1530, 640], [1450, 1010], [1180, 1130], [420, 1120], [120, 1000], [60, 620]]; // vlnky v moři
