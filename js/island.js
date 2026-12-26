// Kouzelný ostrov: jeden obrázek a místa na něm. Když přijde nový obrázek ostrova, mění se jen tento soubor.
// Souřadnice jsou v mapě 1600 × 1200 (poměr 4 : 3) bez ohledu na skutečnou velikost obrázku. Nové rozměření: tools/ostrov-mrizka.js.
import { GUIDES } from './guides.js';

export const MAP = {
  src: 'img/ostrov.webp', size: [1600, 1200],
  safe: [40, 46, 1520, 1084], // [x, y, šířka, výška] část, která musí být vždy vidět; zbytek je moře a smí se oříznout
  sea: '#90c4c7', // barva moře na okraji obrázku, pokračuje za ním do krajů displeje
};

// sign = střed cedule, hit = [x, y, šířka, výška] plocha na ťuknutí, go = kam se jde (js/nav.js), místo v mlze go nemá.
// folk = kdo tu bydlí: [postavička, x, y chodidel, výška]; fog = [x, y, poloměr] chomáče mlhy.
export const PLACES = [
  { id: 'gazebo', go: 'music', title: 'Zpívající altán', sub: 'tóny, rytmus a noty', sign: [470, 470], hit: [296, 170, 384, 350], folk: [['hranik', 690, 440, 118]] },
  { id: 'observatory', go: 'sky', title: 'Měsíční hvězdárna', sub: 'vesmír a pokusy', sign: [914, 350], hit: [760, 90, 330, 310], folk: [[GUIDES.observatory.who, 1030, 312, 122]] },
  { id: 'harbour', go: 'harbour', title: 'Duhový přístav', sub: 'mince a obchůdek', folk: [['claudie', 846, 1010, 120]], sign: [664, 936], hit: [430, 820, 480, 300] },
  { id: 'garden', go: 'garden', title: 'Šeptající zahrada', sub: 'rostliny, tělo, pocity', sign: [1156, 1010], hit: [920, 740, 480, 320], folk: [[GUIDES.garden.who, 918, 906, 156]] },
  { id: 'lighthouse', go: 'lighthouse', title: 'Tajemný maják', sub: 'svět a angličtina', sign: [1280, 356], hit: [1100, 40, 330, 360], folk: [[GUIDES.lighthouse.who, 1372, 316, 116]] },
  { id: 'map', go: 'map', title: 'Kouzelný les', sub: 'čtení, psaní, počítání', sign: [350, 806], hit: [100, 518, 580, 334], folk: [['posypka', 512, 758, 112], ['kumula', 614, 748, 120]] },
  { id: 'gallery', go: 'gallery', title: 'Začarovaná galerie', sub: 'malování a kreslení', sign: [1268, 700], hit: [990, 410, 500, 340], folk: [['postoj', 1062, 672, 156]] },
];
// Cesta z náměstíčka k místu, po ní vedou stopy výpravy
export const ROADS = {
  gazebo: [[716, 560], [645, 476], [596, 427]], observatory: [[822, 500], [828, 430], [885, 300]], lighthouse: [[900, 535], [969, 504], [1082, 434], [1236, 325]], gallery: [[930, 604], [1025, 589], [1130, 612], [1240, 622]],
  garden: [[850, 690], [898, 730], [960, 772], [1040, 800]], harbour: [[772, 694], [743, 758], [701, 860]], map: [[690, 612], [631, 631], [560, 668], [460, 712]],
};
export const PLAN = { at: [801, 534], scale: 0.78 }; // tabule na náměstíčku: střed a zvětšení kartiček

// Jak vypadá místo, které je v mlze (co v ní je a kdy se zvedne, říká js/guides.js)
export const MIST = {
  gallery: { sign: [1300, 560], hit: [1010, 400, 480, 330], fog: [[1250, 470, 122], [1385, 480, 112], [1180, 610, 116], [1330, 620, 126], [1290, 540, 120]] },
  gazebo: { sign: [500, 330], hit: [330, 160, 370, 330], fog: [[440, 280, 118], [560, 270, 118], [470, 400, 116], [600, 390, 112], [510, 330, 122]] },
  harbour: { sign: [664, 936], hit: [430, 820, 480, 300], fog: [[556, 900, 112], [680, 876, 116], [806, 926, 116], [620, 1006, 118]] },
  observatory: { sign: [924, 206], hit: [760, 90, 320, 230], fog: [[832, 238, 104], [924, 170, 116], [1024, 236, 108], [924, 256, 100]] },
  lighthouse: { sign: [1258, 222], hit: [1130, 50, 270, 310], fog: [[1208, 280, 98], [1258, 146, 108], [1312, 280, 100], [1258, 214, 112]] },
  garden: { sign: [1156, 872], hit: [920, 770, 480, 250], fog: [[1030, 886, 116], [1140, 820, 112], [1270, 858, 124], [1160, 946, 116]] },
};
export const places = (ready) => PLACES.map((s) => (ready(s.id) ? s : { id: s.id, ...MIST[s.id] }));

// Co se na ostrově hýbe a svítí
export const SMOKE = [[334, 540, 0.8]]; // komín: [x, y, velikost]
export const WINDOWS = [[322, 676, 26, 28], [383, 682, 18, 26], [446, 664, 16, 27], [414, 617, 14, 22], [1320, 566, 24, 32], [1264, 569, 14, 14]]; // okna: [x, y, šířka, výška]
export const LAMPS = []; // lucerny [x, y]; na tomhle obrázku žádné nejsou
export const BEAM = [1259, 128]; // světlo majáku, večer prosvítá mlhou
export const WAVES = [[120, 270], [560, 80], [1080, 56], [1480, 190], [1556, 440], [1550, 850], [1290, 1150], [820, 1160], [240, 1080], [52, 980]]; // vlnky v moři
