// Ilustrované scény: kouzelný les (mapa), pozadí cvičení, palouček a pokoj v domečku.
// Krajina je nehybný obrázek (still), nad ní leží jen to, co se hýbe nebo na co se ťuká.
import { draw, still, vol, lin, line, at, el, box, shadow, glow } from './art.js';
import { picUrl } from './pics.js';
import { iconAt, iconUrl } from './icons.js';

const INK = '#2a2233';
const FONT = 'font-family="ui-rounded, system-ui, sans-serif"';

const door = (x, y, w, h, c = '#8a5732') => vol(`M${x - w / 2} ${y}V${y - h * 0.6}Q${x} ${y - h * 1.35} ${x + w / 2} ${y - h * 0.6}V${y}Z`, c, { w: 6, tex: line([-0.2, 0.2].map((k) => `M${x + w * k} ${y}V${y - h}`).join(''), '#54301b', 3, 0.7) }) + `<circle cx="${x + w * 0.3}" cy="${y - h * 0.4}" r="4.5" fill="#ffd84d" stroke="${INK}" stroke-width="2.5"/>`;

export function cottageArt(x, y) { // Domeček
  return shadow(x + 12, y + 8, 158, 24, 0.5) + vol(box(x + 62, y - 236, 34, 80, 5), '#c97b62', { w: 7, tex: line(`M${x + 62} ${y - 212}h34M${x + 62} ${y - 190}h34M${x + 78} ${y - 212}v22`, '#7d3c33', 3, 0.6) }) + '' +
    vol(`M${x - 118} ${y - 134}H${x + 118}V${y - 6}Q${x + 118} ${y + 6} ${x + 104} ${y + 6}H${x - 104}Q${x - 118} ${y + 6} ${x - 118} ${y - 6}Z`, '#fff0d8', { w: 17, tex: line(`M${x - 118} ${y - 14}h236`, '#c98a55', 16, 0.55) }) + vol(`M${x - 156} ${y - 122}Q${x - 70} ${y - 186} ${x} ${y - 258}Q${x + 70} ${y - 186} ${x + 156} ${y - 122}Q${x + 60} ${y - 134} ${x} ${y - 128}Q${x - 60} ${y - 134} ${x - 156} ${y - 122}Z`, '#ff74ac', { w: 17, tex: line([0, 1, 2, 3, 4].map((k) => Array.from({ length: 11 }, (_, i) => `M${x - 154 + i * 30 + (k % 2) * 15} ${y - 236 + k * 23}q14 14 28 0`).join('')).join(''), '#c22f74', 4, 0.55) }) +
    vol(`M${x} ${y - 170}c-28-18-24-38-10-38c6 0 9 5 10 8c2-4 5-8 11-8c14 0 17 21-11 38Z`, '#fff6e6', { w: 4, sw: 4 }) + door(x, y + 6, 54, 78, '#a86a3d') +
    [-74, 74].map((d) => glow(x + d, y - 72, 60, '#ffe48a', 0.55) + `<path d="${box(x + d - 25, y - 96, 50, 48, 8)}" fill="${lin('#fff8cf', '#ffcf5a')}" stroke="${INK}" stroke-width="5"/>` + line(`M${x + d - 25} ${y - 72}h50M${x + d} ${y - 96}v48`, INK, 4) + vol(box(x + d - 31, y - 46, 62, 14, 4), '#b87848', { w: 3, sw: 4 }) + [-18, 0, 18].map((k, i) => `<circle cx="${x + d + k}" cy="${y - 52}" r="8" fill="${['#ff7eb6', '#ffd84d', '#c7a6ff'][i]}" stroke="${INK}" stroke-width="3"/><circle cx="${x + d + k - 2}" cy="${y - 55}" r="2.2" fill="#fff"/>`).join('')).join('');
}

// Co se na mapě hýbe, je samostatný obrázek nad ní (.forest-air): prohlížeč pak nepřekresluje celou mapu.
const sprite = (src, x, y, w, cls, style = '') => `<img class="${cls}" alt="" draggable="false" src="${src}" style="left:${x / 16}%;top:${y / 10}%;width:${w / 16}%;${style}">`;
let puffUrl = '';
const smoke = (x, y) => sprite(puffUrl ||= still(draw('0 0 70 120', () => [[27, 98, 13], [39, 70, 17], [25, 36, 21]].map(([a, b, r], i) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#fff" opacity="${0.75 - i * 0.2}"/>`).join(''), 'width="140" height="240"')), x - 27, y - 98, 70, 'smoke');

// ---------- místa v lese (souřadnice ve scéně 1600 × 1000) ----------
// Podzimní mapa je malovaný obrázek (img/les/mapa-podzim.webp) a domky na ní stojí jinde.
// x, y = střed místa u země, lx, ly = cedule, w, h = kam se dá ťuknout, me = kde stojí hráčka, who = [kdo, x, y, velikost].
const AUTUMN = {
  reading: { x: 262, y: 662, lx: 250, ly: 712, w: 400, h: 370, me: [462, 905], who: ['posypka', 440, 684, 114] },
  writing: { x: 640, y: 402, lx: 560, ly: 448, w: 470, h: 300, me: [770, 520] },
  math: { x: 1254, y: 590, lx: 1226, ly: 624, w: 520, h: 380, me: [1036, 672], who: ['kumula', 976, 566, 126] },
  house: { x: 640, y: 905, lx: 640, ly: 938, w: 390, h: 330, me: [400, 900] },
  meadow: { x: 1376, y: 925, lx: 1236, ly: 944, w: 420, h: 270, me: [1100, 960] },
};
// Zimní mapa (img/les/mapa-zima.webp). wheel = mlýnské kolo [x, y, průměr], py = kde na Paloučku stojí zvířátka (sněhulák zůstane vidět).
const WINTER = {
  library: { x: 318, y: 640, lx: 340, ly: 712, w: 440, h: 370, me: [560, 800], who: ['posypka', 520, 676, 114] },
  mill: { x: 790, y: 420, lx: 780, ly: 474, w: 400, h: 320, me: [600, 712], wheel: [984, 356, 118] },
  bridge: { x: 1240, y: 560, lx: 1300, ly: 612, w: 440, h: 260, me: [1130, 720], who: ['kumula', 1010, 566, 120] },
  house: { x: 780, y: 905, lx: 800, ly: 944, w: 390, h: 330, me: [560, 930], smoke: [844, 590] },
  meadow: { x: 1270, y: 925, lx: 1270, ly: 952, w: 440, h: 280, me: [1040, 962], py: -122 },
};
// Jarní mapa (img/les/mapa-jaro-hodiny.webp)
const SPRING = {
  castle: { x: 305, y: 640, lx: 300, ly: 702, w: 440, h: 440, me: [590, 700], who: ['posypka', 520, 726, 114] },
  tower: { x: 775, y: 410, lx: 775, ly: 462, w: 280, h: 370, me: [640, 524] },
  market: { x: 1370, y: 640, lx: 1330, ly: 380, w: 400, h: 250, me: [1040, 640], who: ['kumula', 1130, 652, 120] },
  house: { x: 780, y: 905, lx: 780, ly: 948, w: 350, h: 250, me: [520, 905] },
  meadow: { x: 1270, y: 930, lx: 1270, ly: 956, w: 440, h: 250, me: [1010, 965], py: -132 },
};
const PAINTED_MAP = { autumn: 'mapa-podzim', winter: 'mapa-zima', spring: 'mapa-jaro-hodiny' };
export const placesOf = (season) => ({ autumn: AUTUMN, winter: WINTER, spring: SPRING }[season] || AUTUMN);

// Co v kterém ročním období padá a poletuje.
const FALL = { autumn: ['podzim', 'zvadlylist'], winter: ['zima', 'zima'], spring: ['jaro', 'motyl'] };

function sign(x, y, t, s) { const w = Math.max(t.length * 17, s.length * 12) + 56; return vol(box(x - w / 2, y - 32, w, s ? 72 : 52, 22), '#f3cf94', { w: 7, tex: line(`M${x - w / 2} ${y - 14}q${w / 2} 10 ${w} 0M${x - w / 2} ${y + 14}q${w / 2} -8 ${w} 2M${x - w / 2} ${y + 30}h${w}`, '#c08a4c', 2.6, 0.45) }) + `<text x="${x}" y="${y + 2}" text-anchor="middle" font-size="28" font-weight="800" fill="#3a2214">${t}</text>` + (s ? `<text x="${x}" y="${y + 28}" text-anchor="middle" font-size="19" font-weight="700" fill="#6b4422">${s}</text>` : ''); }
// Mlha nad budoucí částí lesa
const fog = (x, y, title) => `<g class="fog">${[[-170, -20, 170], [150, -40, 180], [0, -120, 190], [-60, 10, 180], [80, 20, 170], [0, -50, 210]].map(([dx, dy, r]) => glow(x + dx, y + dy - 40, r, '#f4f6ff', 0.9)).join('')}
  ${vol(el(x, y - 112, 42), '#fff6e0', { w: 7 })}${iconAt('zamek', x, y - 112, 56)}
  <text x="${x}" y="${y - 32}" text-anchor="middle" font-size="22" font-weight="800" fill="#4a4358">Otevře se po strážci</text>
  <text x="${x}" y="${y}" text-anchor="middle" font-size="26" font-weight="900" fill="#2a2233">${title}</text></g>`;
const hit = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h}" width="${w}" height="${h}" fill="#fff" fill-opacity="0"/>`;

// Praporek z plánu dne (js/plan-strip.js) u cedule: číslo v pořadí, hotové má fajfku, to na řadě svítí.
// Praporek na řadě je největší, poskakuje a rozbíhají se od něj kruhy; ostatní se jen vlní, aby oči táhl jediný.
const planFlag = (x, y, { n, did, now }) => at(x - (now ? 140 : 128), y - (now ? 42 : 30), now ? 1.5 : did ? 1.05 : 1.2,
  (now ? `<g class="flag-glow">${glow(30, -50, 84, '#ffe25a', 0.65)}</g>` + ['', ' late'].map((c) => `<ellipse class="flag-ring${c}" cx="0" cy="14" rx="62" ry="22" fill="none" stroke="#fff6b8" stroke-width="7"/>`).join('') : '') +
  `<g class="flag-pole${now ? ' now' : ''}">` + line('M0 14V-88', INK, 11) + line('M0 12V-86', '#c98f62', 5) +
  `<g class="flag-cloth">${vol('M2-88Q30-100 58-86Q68-82 80-86L70-60L80-34Q66-30 56-34Q30-46 2-36Z', did ? '#6bb56e' : now ? '#ffcf3a' : '#ff8bbd', { w: 6, sw: 4.5 })}` + (did ? line('M24-62l10 12l20-24', '#fff', 8) : `<text x="36" y="-46" text-anchor="middle" font-size="40" font-weight="900" fill="${INK}" ${FONT}>${n}</text>`) + '</g></g>');

// places: [{ id, title, sub, locked, lockText }]
export function forestHtml({ season = 'autumn', places, pets, friends, napping = {}, flags = {} }) {
  const P = placesOf(season), H = P.house, M = P.meadow;
  const mine = pets.slice(-4);
  const flag = (id) => (flags[id] ? planFlag(P[id].lx, P[id].ly, flags[id]) : '');
  const live = draw('0 0 1600 1000', () =>
    `<g class="place" data-go="house">${hit(H.x, H.y + 20, H.w || 310, H.h || 290)}${sign(H.lx, H.ly, { winter: 'Srub', spring: 'Karavan' }[season] || 'Domeček', '')}${flag('house')}${napping.house ? iconAt('spi', H.x + 110, H.y - 150, 84) : ''}</g>` +
    `<g class="place" data-go="meadow">${hit(M.x, M.y + 40, M.w || 330, M.h || 150)}${mine.length ? '' : iconAt('tlapka', M.x, M.y - 110, 58)}${sign(M.lx, M.ly, 'Palouček', '')}${flag('meadow')}${napping.meadow ? iconAt('spi', M.x + 128, M.y - 126, 84) : ''}</g>` +
    places.map((pl) => { const { x, y, lx, ly } = P[pl.id]; return `<g class="place" ${pl.locked ? `data-locked="${pl.id}"` : `data-go="${pl.id}"`}>${hit(x, y + 60, P[pl.id].w || 400, P[pl.id].h || 300)}${pl.locked ? fog(x, y, pl.lockText) : ''}${sign(lx, ly, pl.title, pl.sub)}${flag(pl.id)}</g>`; }).join('') +
    friends.map(([e, x, y]) => shadow(x, y + 8, 40, 10) + `<image href="${picUrl('boss', e)}" x="${x - 54}" y="${y - 98}" width="108" height="108" class="critter"/>`).join('') +
    '', 'class="forest-live" preserveAspectRatio="xMidYMid slice"');
  const air = (H.smoke ? smoke(...H.smoke) : season === 'autumn' ? smoke(H.x + 82, H.y - 310) : '') +
    places.filter((pl) => P[pl.id].wheel && !pl.locked).map((pl) => { const [x, y, d] = P[pl.id].wheel; return sprite('img/veci/kolo.webp', x - d / 2, y - d / 2, d, 'wheel'); }).join('') +
    mine.map((e, k) => sprite(picUrl('pet', e), M.x - 142 + k * 66, M.y + (M.py ?? -196) + (k % 2) * (M.py ? 14 : 44), 86, 'critter', `animation-delay:${k * 0.5}s`)).join('') +
    Array.from({ length: 14 }, (_, i) => sprite(iconUrl(FALL[season][i % 2]), (i * 211) % 1600, -60, 34 + (i % 3) * 9, 'falling', `animation-delay:${(i * 0.9) % 9}s;animation-duration:${9 + (i % 5)}s`)).join('');
  return `<div class="forest ${season}"><img class="forest-bg" alt="" draggable="false" src="img/les/${PAINTED_MAP[season]}.webp">${live}<div class="forest-air">${air}</div><div class="forest-folk"></div></div>`;
}
// Kdo stojí na mapě: [kdo, x, y nohou, velikost]. Kreslí se nad mapou jako pohyblivé postavičky (js/screens.js).
export function forestFolk(season, places, lastArea) {
  const P = placesOf(season); const here = P[lastArea] || P.house;
  const guides = places.filter((p) => !p.locked).map(({ id }) => P[id].who).filter(Boolean);
  return [...guides, ['holka', ...here.me, 158]];
}

// ---------------- Pozadí cvičení: každé místo na mapě má vlastní krajinu ----------------
// Místa s vlastním malovaným pozadím img/les/<místo>.webp, na výšku <místo>-vyska.webp.
export const VIEW = { reading: 1, writing: 1, math: 1, library: 1, mill: 1, bridge: 1, castle: 1, tower: 1, market: 1 };
export const backdrop = (area, tall = false) => `img/les/${area === 'market' ? 'hodinar' : area}${tall ? '-vyska' : ''}.webp`;

// ---------------- Palouček: pět míst vedle sebe, posouvá se prstem ----------------
// Šířky míst ve scéně vysoké 640, obrázky img/les/paloucek-*.webp (tools/krajiny.py). Zvířátko bydlí tam, kam patří, a má kolem sebe volno (spots: x v místě, y nohou).
export const MEADOW = [
  { id: 'stran', icon: '☀️', name: 'Slunečná stráň', w: 1200, spots: { leo: [230, 560], gabinka: [470, 470], zuzka: [700, 575], paja: [950, 480] } },
  { id: 'louka', icon: '🌼', name: 'Louka', w: 1500, spots: { pepik: [170, 570], olinka: [430, 480], cipik: [630, 575], emil: [900, 440], kuba: [1110, 565], bara: [1330, 430] } },
  { id: 'rybnik', icon: '💧', name: 'Rybník', w: 1150, spots: { aja: [330, 408], risa: [610, 425], zofka: [975, 575] } },
  { id: 'lesik', icon: '🌲', name: 'Lesík', w: 1400, spots: { fanynka: [140, 560], sofie: [330, 384], verka: [620, 565], dobik: [900, 470], jenik: [1180, 560] } },
  { id: 'zima', icon: '❄️', name: 'Zimní koutek', w: 950, spots: { tonda: [370, 505], misa: [650, 575] } },
];
// Kde se Palouček otevře podle toho, ze které části lesa se do něj jde
export const MEADOW_AT = { autumn: 'lesik', winter: 'zima', spring: 'louka' };
export const MEADOW_OVER = 130; // o kolik obrázek každého dalšího místa přesahuje doleva a prolíná se s předchozím
MEADOW.reduce((x, p) => { p.x = x; return x + p.w; }, 0);
export const MEADOW_W = MEADOW.reduce((n, p) => n + p.w, 0);

// ---------------- Pokoj v domečku ----------------
export const WALLS = {
  ruzova: { name: 'Růžová s puntíky', base: '#ffe1ee', dot: '#ffb3d1', shape: 'dot' },
  modra: { name: 'Modrá s hvězdičkami', base: '#dfeaff', dot: '#9fbcf5', shape: 'star' },
  zelena: { name: 'Zelená s lístky', base: '#e4f7dc', dot: '#9fd68f', shape: 'leaf' },
  zluta: { name: 'Žlutá s proužky', base: '#fff4cc', dot: '#ffe08a', shape: 'stripe' },
};

// Pokoj má souřadnice 1000 × 640. Podlaha je od y = 500.
// Plochy nábytku, na které se dají pokládat věci: [x od, x do, y horní hrany].
// Plocha = [odkud, kam, výška vlevo, výška vpravo]. Šikmé hrany nábytku v perspektivě mají výšky dvě, rovné jednu.
export const SURFACES = [
  [44, 112, 204], [107, 199, 295, 302], [107, 199, 381, 371], [107, 199, 462, 437], // knihovna: vršek (jen rovná část) a 3 police
  [394, 608, 401],                                                                  // komoda pod oknem
  [682, 830, 286],                                                                  // police na zdi
  [936, 1000, 186],                                                                 // skříň nahoře, kde je hrana rovná
];
// Kde byly tytéž plochy v dřívějším kresleném pokoji: podle nich se převezme, co kam dítě postavilo.
const OLD_SURFACES = [[50, 220, 150], [50, 220, 240], [50, 220, 330], [50, 220, 420], [390, 610, 360], [665, 835, 380], [680, 820, 228], [872, 978, 130]];
export function fromOldRoom([x, y], kind) {
  if (kind === 'wall') return [x, y];
  const k = OLD_SURFACES.findIndex(([a, b, t]) => Math.abs(y - t) < 2 && x > a - 2 && x < b + 2);
  if (k < 0) return [x, Math.max(y, 530)];
  const [a, b] = OLD_SURFACES[k]; const [c, d, t, u = t] = SURFACES[k < 5 ? k : k - 1]; // stůl (k = 5) už v pokoji není, věci z něj jdou na komodu
  const part = (x - a) / (b - a); return [Math.round(c + part * (d - c)), Math.round(t + part * (u - t))];
}
export const FLOOR = [470, 630];

export function roomSvg(wallId = 'ruzova') {
  const w = WALLS[wallId] || WALLS.ruzova;
  const shape = {
    dot: `<circle cx="20" cy="20" r="7" fill="${w.dot}"/><circle cx="18" cy="18" r="2.4" fill="#fff" opacity=".6"/>`,
    star: `<path d="M20 8 l4 9 l10 1 l-8 7 l3 10 l-9 -5 l-9 5 l3 -10 l-8 -7 l10 -1z" fill="${w.dot}"/>`,
    leaf: `<path d="M12 28 Q12 10 30 10 Q30 28 12 28Z" fill="${w.dot}"/><path d="M14 26L27 13" stroke="#fff" stroke-width="1.6" opacity=".7"/>`,
    stripe: `<rect x="0" y="0" width="14" height="40" fill="${w.dot}"/>`,
  }[w.shape];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 640" class="room-bg" preserveAspectRatio="none"><defs><pattern id="wp" width="40" height="40" patternUnits="userSpaceOnUse">${shape}</pattern><mask id="wm" style="mask-type:alpha"><image href="img/les/pokoj-domecek-steny.webp" width="1000" height="640" preserveAspectRatio="none"/></mask></defs>
  <image href="img/les/pokoj-domecek.webp" width="1000" height="640" preserveAspectRatio="none"/><g mask="url(#wm)" style="mix-blend-mode:multiply"><rect width="1000" height="640" fill="${w.base}"/><rect width="1000" height="640" fill="url(#wp)" opacity=".75"/></g></svg>`;
}

// ---------------- Srub (Zimní les) ----------------
export const CABIN_SURFACES = [
  [36, 140, 449, 442], [140, 328, 442, 404], // skříňka pod oknem jde šikmo dozadu
  [690, 892, 186],                                  // police na zdi nad palandou
];
export const cabinSvg = () => '<img class="room-bg" alt="" draggable="false" src="img/les/pokoj-srub.webp">';
export const VAN_SURFACES = [
  [384, 616, 366], // výklopný stolek pod oknem
  [714, 853, 164], // police na zdi
];
// Stěna karavanu má místo oken díry, za nimi jede krajina: stejné díly vedle sebe na sebe navazují (css .land).
export const vanSvg = () => `<div class="outside"><div class="land">${'<img src="img/les/karavan-krajina.webp" alt="" draggable="false">'.repeat(4)}</div></div><img class="room-bg" alt="" draggable="false" src="img/les/pokoj-karavan.webp">`;

// ---------------- Letní tábořiště ----------------
export const CAMP_SURFACES = [[790, 878, 480]]; // pařez
export const campSvg = () => '<img class="room-bg" alt="" draggable="false" src="img/les/pokoj-tabor.webp">';
