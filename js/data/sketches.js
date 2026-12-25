// Muchomůrčin skicák. level = 1 až 3 štětečky, idea = jiný námět pro Bibi (nikdy ne stejný obrázek).
// Krok: kit = co má Muchomůrka v ruce (KIT v js/sketchbook.js), size = 0 tenká, 1 střední, 2 silná, say = co řekne, draw = tahy, guide = pomocné tvary (null je schová), ms = jak dlouho maluje.
// Poloměry stop jsou stejné jako v editoru: pastelka 6, 11, 19; štětec 12, 26, 54; guma 18, 42, 90; tužka 5, 9, 15.
import { ring, rect } from '../brushwork.js';
import { rim } from '../shapes.js';

const grass = (y) => ({ stroke, fill, rnd, j }) => { fill('stetec', 'svetlezelena', 54, rect(20, y, 2008, 1516 - y), { turn: 0.03, gap: 70 }); for (let x = 60; x < 2008; x += 75 + rnd() * 50) stroke('pastelka', 'zelena', 11, [[x, y + 50 + rnd() * 60], [x + j(18), y - 25 + j(20)]]); };
const dot = (P, tool, color, size, x, y) => P.stroke(tool, color, size, [[x, y], [x + 3, y + 4]], { shake: 1 });
const both = (f) => { for (const d of [-1, 1]) f(d, (p) => p.map(([x, y]) => [1024 + d * x, y])); };

const CAP = [...ring(1024, 760, 620, 560, -1.57, 1.57), [1300, 830], [1024, 850], [740, 830], [404, 760]];
const STEM = [[860, 760], [1190, 760], [1160, 1000], [1260, 1300], [800, 1300], [890, 1000], [860, 760]];
const WING = [[50, 700], [180, 380], [470, 210], [720, 300], [730, 560], [520, 760], [50, 800], [50, 700]]; const TAIL = [[50, 830], [470, 830], [620, 1010], [520, 1260], [300, 1290], [130, 1080], [50, 830]];
const SCOOPS = [[830, 640, 'ruzova', 'cervena'], [1220, 640, 'svetlezelena', 'zelena'], [1024, 370, 'svetlemodra', 'modra']]; const CONE = [[700, 800], [1350, 800], [1024, 1440], [700, 800]];
const SNAIL = [[380, 1200], [520, 1090], [1500, 1090], [1560, 820], [1660, 740], [1780, 800], [1790, 960], [1690, 1200], [380, 1200]];
const HEDGE = [[200, 985], [330, 860], [500, 740], [760, 640], [1100, 620], [1440, 740], [1620, 980], [1600, 1180], [1400, 1250], [700, 1250], [420, 1160], [200, 985]]; const quills = (P, rx, ry, n, c, w) => { for (let i = 0; i < n; i++) { const a = -2.35 + (i / (n - 1)) * 2.3; P.print('list', c, 1080 + Math.cos(a) * rx, 1090 + Math.sin(a) * ry, w, (a * 180) / Math.PI + 90, i % 2); } };
const cloud = (x, y) => [...ring(x - 110, y, 95, 80, 3.6, 6.6), ...ring(x, y - 70, 120, 100, -1.2, 1.2), ...ring(x + 120, y, 95, 80, -0.3, 2.8)];
const s = (k, x, y, w, h = w, r = 0) => ({ k, x, y, w, h, r });
const BOT = { body: s('obd', 1024, 900, 560, 500), head: s('obd', 1024, 450, 420, 300), arms: [s('obd', 640, 870, 130, 420, 16), s('obd', 1408, 870, 130, 420, -16)], legs: [s('obd', 890, 1290, 150, 240), s('obd', 1158, 1290, 150, 240)], hat: s('troj', 1024, 220, 130, 120), eyes: [s('kruh', 930, 430, 96), s('kruh', 1118, 430, 96)] };
const BOTS = [BOT.body, BOT.head, ...BOT.arms, ...BOT.legs, BOT.hat, ...BOT.eyes]; const ROCK = [[1420, 1010], [1500, 760], [1610, 640], [1720, 660], [1830, 470], [2020, 420], [2020, 1010], [1420, 1010]];
const POPPY = [[560, 560, 270, 800], [1120, 380, 300, 1010], [1580, 720, 250, 1230]]; const spiral = (x, y, r) => Array.from({ length: 60 }, (_, i) => { const a = i * 0.42; const q = (r * (i + 4)) / 64; return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86]; });
const DROPS = [[300, 1010, 1.1, 'svetlemodra', 'modra'], [800, 860, 1.05, 'cervena', 'hneda'], [1270, 1060, 0.95, 'svetlezelena', 'zelena'], [1720, 880, 1.15, 'ruzova', 'fialova']]; const tear = (x, y, k) => [[x, y - 480 * k], ...ring(x, y, 230 * k, 235 * k, 0.75, 5.53), [x, y - 480 * k]];
const SAIL = [[640, 560], [640, 890], [410, 890], [640, 560]]; const HULL = [[380, 950], [860, 950], [780, 1060], [470, 1060], [380, 950]];

// ---- Hruška s jablkem, noční les, drak a zimní vesnice ----
const PEAR = [[700, 300], [790, 330], [830, 500], [930, 700], [1000, 900], [960, 1120], [820, 1230], [580, 1230], [440, 1120], [400, 900], [470, 700], [570, 500], [610, 330], [700, 300]]; const APPLE = ring(1390, 930, 330, 300);
const spruce = (x, y, k) => [[x, y - 620 * k], [x + 130 * k, y - 400 * k], [x + 70 * k, y - 400 * k], [x + 200 * k, y - 190 * k], [x + 110 * k, y - 190 * k], [x + 270 * k, y], [x - 270 * k, y], [x - 110 * k, y - 190 * k], [x - 200 * k, y - 190 * k], [x - 70 * k, y - 400 * k], [x - 130 * k, y - 400 * k], [x, y - 620 * k]];
const DRAGON = { body: s('oval', 1080, 960, 760, 500), head: s('oval', 480, 560, 420, 320), wing: s('troj', 1200, 560, 520, 460, 12), legs: [s('obd', 880, 1260, 130, 220), s('obd', 1290, 1260, 130, 220)] }; const DRAGONS = [DRAGON.wing, DRAGON.body, DRAGON.head, ...DRAGON.legs];
const NECK = [[560, 660], [680, 620], [900, 820], [800, 1010], [560, 660]]; const TAIL2 = [[1400, 850], [1640, 960], [1850, 760], [1900, 820], [1700, 1120], [1400, 1120], [1400, 850]];
const HOUSES = [[330, 860, 420, 330, '#e8392f'], [860, 780, 380, 400, '#ffb74d'], [1370, 880, 440, 320, '#ff9a8a']]; const roof = ([x, y, w]) => [[x - 60, y + 20], [x + w / 2, y - 260], [x + w + 60, y + 20], [x - 60, y + 20]];

export const SKETCHES = [
  { id: 'duha', name: 'Duha', level: 1, idea: 'Zkus třeba pruhovaný balón.', steps: [
    { kit: 'stetec', size: 2, say: 'Vezmu silný štětec a namaluju duhu, barvu po barvě.', ms: 6500, draw: (P) => ['cervena', 'oranzova', 'zluta', 'svetlezelena', 'svetlemodra', 'fialova'].forEach((c, i) => P.stroke('stetec', c, 54, ring(1024, 1180, 820 - i * 92, 800 - i * 92, -1.5, 1.5), { shake: 9 })) },
    { kit: 'stetec', size: 2, say: 'Dolů přidám louku.', draw: grass(1190) },
    { kit: 'guma', size: 1, say: 'Gumou uvolním místo pro mráčky.', draw: (P) => { for (const [x, y] of [[250, 1090], [1790, 1100]]) P.fill('guma', 'cerna', 42, cloud(x, y), { gap: 50, miss: 0 }); } },
    { kit: 'pastelka', size: 1, say: 'A mráčky nakreslím pastelkou.', draw: (P) => { for (const [x, y] of [[250, 1090], [1790, 1100]]) { const p = cloud(x, y); P.fill('pastelka', 'svetlemodra', 19, p, { gap: 46 }); P.stroke('pastelka', 'modra', 11, [...p, p[0]]); } } },
  ] },
  { id: 'motyl', name: 'Motýl', level: 1, idea: 'Zkus třeba kouzelné listy s barevným okrajem.', steps: [
    { kit: 'pastelka', size: 2, say: 'Silnou pastelkou nakreslím okraje křídel.', draw: (P) => both((d, m) => { P.stroke('pastelka', 'cervena', 19, m(WING)); P.stroke('pastelka', 'fialova', 19, m(TAIL)); }) },
    { kit: 'pastelka', size: 2, say: 'Křídla vybarvím. Čáry vedu pořád jedním směrem.', ms: 6000, draw: (P) => both((d, m) => { P.fill('pastelka', 'oranzova', 19, m(WING), { turn: d * 0.6, gap: 26 }); P.fill('pastelka', 'ruzova', 19, m(TAIL), { turn: d * -0.5, gap: 26 }); }) },
    { kit: 'stetec', size: 1, say: 'Štětcem přidám skvrny a tělíčko. Štětec barvu pod sebou zakryje.', draw: (P) => { both((d, m) => { P.fill('stetec', 'zluta', 26, m(ring(480, 480, 120)), { gap: 34 }); P.fill('stetec', 'svetlemodra', 26, m(ring(380, 1040, 90)), { gap: 34 }); }); P.fill('stetec', 'hneda', 26, ring(1024, 830, 62, 380), { turn: 0.1, gap: 34 }); P.fill('stetec', 'hneda', 26, ring(1024, 500, 84), { gap: 34 }); } },
    { kit: 'pastelka', size: 1, say: 'Nakonec tykadla střední pastelkou.', ms: 1800, draw: (P) => both((d, m) => P.stroke('pastelka', 'cerna', 11, m([[15, 480], [60, 330], [170, 230], [215, 260]]))) },
  ] },
  { id: 'houba', name: 'Houba', level: 1, idea: 'Zkus třeba berušku a puntíky jí vygumuj.', steps: [
    { kit: 'stetec', size: 2, say: 'Začnu trávou.', draw: grass(1290) },
    { kit: 'pastelka', size: 2, say: 'Nohu houby vybarvím pastelkou.', draw: (P) => { P.fill('pastelka', 'telova', 19, STEM); P.stroke('pastelka', 'hneda', 11, STEM); } },
    { kit: 'stetec', size: 2, say: 'Klobouk namaluju silným štětcem.', draw: (P) => { P.fill('stetec', 'cervena', 54, CAP, { turn: 0.08, gap: 68 }); P.stroke('pastelka', 'hneda', 11, [...CAP, CAP[0]]); } },
    { kit: 'guma', size: 1, say: 'Puntíky vygumuju. Guma umí i kreslit!', draw: (P) => { for (const [x, y, r] of [[700, 560, 72], [1000, 390, 84], [1300, 560, 78], [1010, 660, 60], [1490, 690, 44], [560, 710, 42]]) P.stroke('guma', 'cerna', 42, ring(x, y, r * 0.45), { shake: 3 }); for (const d of [-1, 1]) dot(P, 'stetec', 'cerna', 14, 1024 + d * 58, 960); P.stroke('pastelka', 'cerna', 11, ring(1024, 983, 62, 52, 1.9, 4.4), { shake: 2 }); } },
  ] },
  { id: 'zmrzlina', name: 'Zmrzlina', level: 1, idea: 'Zkus třeba narozeninový dort.', steps: [
    { kit: 'pastelka', size: 2, say: 'Kornout vybarvím pastelkou a přidám mřížku.', draw: (P) => { P.fill('pastelka', 'oranzova', 19, CONE, { gap: 27 }); P.stroke('pastelka', 'hneda', 11, CONE); for (let i = 1; i < 5; i++) for (const d of [-1, 1]) P.stroke('pastelka', 'hneda', 11, [[1025 + d * (325 - i * 110), 805], [1025 + d * (165 - i * 85), 1110 - Math.max(0, i - 3) * 90]]); } },
    { kit: 'stetec', size: 2, say: 'Kopečky namaluju silným štětcem.', draw: (P) => { for (const [x, y, c] of SCOOPS) P.fill('stetec', c, 54, ring(x, y, 235, 220), { gap: 64 }); } },
    { kit: 'pastelka', size: 1, say: 'Pastelkou je obtáhnu, ať jsou kulaté.', draw: (P) => { for (const [x, y, , l] of SCOOPS) P.stroke('pastelka', l, 11, ring(x, y, 235, 220)); } },
    { kit: 'stetec', size: 0, say: 'Tenkým štětcem nahoru nasypu barevné posypky a navrch dám třešničku.', draw: (P) => { ['zluta', 'fialova', 'zluta', 'cervena', 'fialova', 'zluta', 'oranzova', 'cervena', 'zluta'].forEach((c, i) => { const x = [740, 900, 1130, 1310, 1010, 930, 1130, 800, 1240][i]; const y = [600, 720, 610, 700, 300, 420, 430, 700, 560][i]; P.stroke('stetec', c, 12, [[x, y], [x + 40, y + 28 * (i % 2 ? 1 : -1)]]); }); P.fill('stetec', 'cervena', 26, ring(1040, 130, 62), { gap: 32 }); } },
  ] },
  { id: 'snek', name: 'Šnek', level: 2, idea: 'Zkus třeba velrybu a vystínuj jí bříško.', steps: [
    { kit: 'stetec', size: 2, say: 'Šnek poleze po trávě.', draw: grass(1215) },
    { kit: 'pastelka', size: 2, say: 'Tělíčko vybarvím světlou pastelkou.', draw: (P) => { P.fill('pastelka', 'telova', 19, [[380, 1200], [520, 1090], [1500, 1090], [1690, 1200], [380, 1200]], { gap: 27, turn: 0 }); P.fill('pastelka', 'telova', 19, [[1500, 1200], [1560, 820], [1660, 740], [1780, 800], [1790, 960], [1690, 1200]], { gap: 27 }); P.stroke('pastelka', 'hneda', 11, SNAIL); } },
    { kit: 'pastelka', size: 2, say: 'Ulitu udělám žlutou.', draw: (P) => P.fill('pastelka', 'zluta', 19, ring(960, 740, 420, 400), { gap: 27 }) },
    { kit: 'vrstvy', size: 2, say: 'A teď přes žlutou červená pastelka. Kde se potkají, barva se změní.', draw: (P) => P.fill('pastelka', 'cervena', 19, ring(960, 740, 420, 400), { gap: 40, turn: 0.9 }) },
    { kit: 'bok', size: 1, say: 'Pastelku položím na bok a dole ulitu jemně ztmavím.', draw: (P) => { for (const r of [370, 330]) P.stroke('pastelka', 'hneda', 11, ring(960, 740, r, r * 0.95, 1.7, 4.2), { flat: 0.8 }); } },
    { kit: 'stetec', size: 1, say: 'Spirálu namaluju jedním tahem štětce.', draw: (P) => P.stroke('stetec', 'fialova', 26, Array.from({ length: 90 }, (_, i) => { const a = i * 0.21; const r = 20 + i * 4.5; return [960 + Math.cos(a) * r, 740 + Math.sin(a) * r * 0.95]; }), { shake: 6 }) },
    { kit: 'pastelka', size: 1, say: 'Zbývají tykadla, oči a úsměv.', ms: 2500, draw: (P) => { P.stroke('pastelka', 'hneda', 11, [[1640, 750], [1600, 580]]); P.stroke('pastelka', 'hneda', 11, [[1740, 760], [1780, 590]]); dot(P, 'stetec', 'cerna', 26, 1598, 570); dot(P, 'stetec', 'cerna', 26, 1783, 578); P.stroke('pastelka', 'cervena', 11, ring(1700, 900, 60, 46, 2, 4), { shake: 2 }); } },
  ] },
  { id: 'strom', name: 'Jabloň', level: 2, idea: 'Zkus třeba keř plný borůvek.', steps: [
    { kit: 'stetec', size: 2, say: 'Nejdřív louka.', draw: grass(1210) },
    { kit: 'stetec', size: 2, say: 'Kmen maluju shora dolů, stopy štětce vypadají jako kůra.', draw: (P) => P.fill('stetec', 'hneda', 54, [[900, 800], [1130, 800], [1120, 1100], [1200, 1330], [830, 1330], [920, 1100], [900, 800]], { turn: 1.45, gap: 60 }) },
    { kit: 'stetec', size: 2, say: 'Koruna je tmavě zelená.', draw: (P) => { for (const [x, y, r] of [[720, 640, 290], [1330, 640, 290], [1024, 420, 330], [1024, 720, 270]]) P.fill('stetec', 'zelena', 54, ring(x, y, r, r * 0.88), { turn: P.rnd() - 0.5, gap: 70 }); } },
    { kit: 'stetec', size: 1, say: 'Světlejší lístky přidám krátkými tahy.', draw: (P) => { for (let i = 0; i < 26; i++) { const a = P.rnd() * 6.3; const r = Math.sqrt(P.rnd()); P.stroke('stetec', 'svetlezelena', 26, ring(1024 + Math.cos(a) * r * 500, 560 + Math.sin(a) * r * 330, 34, 26, 0, 2.6), { shake: 4 }); } } },
    { kit: 'stetec', size: 1, say: 'Jablíčka až nakonec, aby nebyla schovaná.', draw: (P) => { for (const [x, y] of [[640, 560], [860, 740], [980, 360], [1200, 560], [1420, 700], [1300, 380], [1010, 610]]) { P.fill('stetec', 'cervena', 26, ring(x, y, 62), { gap: 30 }); P.stroke('pastelka', 'hneda', 11, [[x, y - 50], [x + 14, y - 92]]); } } },
    { kit: 'bok', size: 2, say: 'Položenou pastelkou udělám pod stromem stín.', ms: 2500, draw: (P) => { P.stroke('pastelka', 'zelena', 19, [[640, 1375], [1420, 1365], [1500, 1410], [700, 1425]], { flat: 0.6 }); } },
  ] },
  { id: 'robot', name: 'Robot', level: 2, idea: 'Zkus z tvarů postavit třeba raketu.', steps: [
    { kit: 'tvary', say: 'Nejdřív si na papír položím pomocné tvary.', ms: 1500, guide: BOTS },
    { kit: 'pastelka', size: 1, say: 'Podle nich nakreslím obrysy.', ms: 6000, draw: (P) => { for (const q of BOTS) P.stroke('pastelka', 'modra', 11, rim(q, 32)); } },
    { kit: 'tvary', say: 'Tvary schovám a robot zůstane.', ms: 1200, guide: null },
    { kit: 'pastelka', size: 2, say: 'Tělo a hlavu vybarvím silnou pastelkou.', ms: 5000, draw: (P) => { P.fill('pastelka', 'svetlemodra', 19, rim(BOT.body, 32), { gap: 27 }); P.fill('pastelka', 'svetlemodra', 19, rim(BOT.head, 32), { gap: 27, turn: 0.5 }); } },
    { kit: 'stetec', size: 1, say: 'Ruce a nohy namaluju štětcem.', draw: (P) => { for (const q of [...BOT.arms, ...BOT.legs]) P.fill('stetec', 'oranzova', 26, rim(q, 32), { gap: 40, turn: 0.2 }); P.fill('stetec', 'cervena', 26, rim(BOT.hat, 32), { gap: 34, turn: 0 }); } },
    { kit: 'stetec', size: 1, say: 'Tečkami přidám knoflíky a oči.', ms: 2500, draw: (P) => { for (const q of BOT.eyes) { P.fill('stetec', 'zluta', 26, ring(q.x, q.y, 50), { gap: 30 }); dot(P, 'stetec', 'cerna', 12, q.x, q.y); } ['cervena', 'zluta', 'zelena'].forEach((c, i) => dot(P, 'stetec', c, 54, 870 + i * 154, 850)); } },
    { kit: 'pastelka', size: 0, say: 'Pusu nakreslím tenkou pastelkou.', ms: 1800, draw: (P) => { P.stroke('pastelka', 'cerna', 6, [[920, 540], [1130, 540]]); for (let x = 940; x < 1130; x += 42) P.stroke('pastelka', 'cerna', 6, [[x, 522], [x, 558]]); } },
  ] },
  { id: 'ovoce', name: 'Hruška a jablko', level: 2, idea: 'Zkus vystínovat třeba klubíčko vlny.', steps: [
    { kit: 'pastelka', size: 1, say: 'Nakreslím obrysy hrušky a jablka.', draw: (P) => { P.stroke('pastelka', 'hneda', 11, PEAR); P.stroke('pastelka', 'hneda', 11, APPLE); P.stroke('pastelka', 'hneda', 11, [[700, 300], [720, 230], [770, 180]]); P.stroke('pastelka', 'hneda', 11, [[1390, 660], [1400, 580], [1450, 520]]); } },
    { kit: 'pastelka', size: 2, say: 'Hrušku vybarvím žlutou a jablko červenou.', ms: 5000, draw: (P) => { P.fill('pastelka', 'zluta', 19, PEAR, { gap: 26 }); P.fill('pastelka', 'cervena', 19, APPLE, { gap: 26 }); } },
    { kit: 'vrstvy', size: 2, say: 'Přes hrušku přidám trochu zelené.', draw: (P) => P.fill('pastelka', 'svetlezelena', 19, [[440, 1120], [420, 880], [560, 700], [720, 900], [760, 1200], [580, 1230], [440, 1120]], { gap: 40, turn: 0.8 }) },
    { kit: 'tuzka', size: 2, say: 'Světlo svítí zprava. Vlevo přidám měkkou tužkou stín.', ms: 5000, draw: (P) => { for (const k of [0, 22, 44, 66]) { P.stroke('tuzka', 'cerna', 15, [[640 + k * 0.4, 470], [500 + k, 720], [430 + k, 900], [470 + k, 1100], [600 + k, 1200]], { flat: 0.6 }); P.stroke('tuzka', 'cerna', 15, ring(1390 + k * 0.6, 930, 290 - k * 0.4, 262 - k * 0.4, 3.5, 5.6), { flat: 0.6 }); } } },
    { kit: 'tuzka', size: 2, say: 'Tužku položím na bok a nakreslím stíny na stole.', draw: (P) => { for (let i = 0; i < 4; i++) { P.stroke('tuzka', 'cerna', 15, [[330, 1262 + i * 16], [860, 1256 + i * 16]], { flat: 0.9 }); P.stroke('tuzka', 'cerna', 15, [[1000, 1262 + i * 16], [1560, 1256 + i * 16]], { flat: 0.9 }); } } },
    { kit: 'guma', size: 0, say: 'Gumou udělám malý lesk, tam, kam svítí světlo.', ms: 2000, draw: (P) => { P.stroke('guma', 'cerna', 18, [[850, 800], [890, 900]], { shake: 2 }); P.stroke('guma', 'cerna', 18, [[1540, 770], [1590, 860]], { shake: 2 }); } },
  ] },
  { id: 'maky', name: 'Vlčí máky', level: 2, idea: 'Zkus třeba polární záři nad horami.', steps: [
    { kit: 'cista', say: 'Papír nejdřív namočím čistou vodou, tam, kde budou květy.', ms: 3500, draw: (P) => { for (const [x, y, r] of POPPY) P.water(null, 0, 74, spiral(x, y, r * 0.8)); } },
    { kit: 'voda', size: 1, say: 'Do mokrého kápnu červenou a oranžovou. Rozpijí se samy.', ms: 5500, draw: (P) => { for (const [x, y, r] of POPPY) { P.water('cervena', 0, 74, spiral(x, y + r * 0.1, r * 0.55)); P.water('oranzova', 0, 38, ring(x - r * 0.1, y - r * 0.45, r * 0.4, r * 0.16)); } P.dry(170); } },
    { kit: 'voda', size: 0, say: 'Květy uschly. Stonky a listy udělám zelenou.', draw: (P) => { for (const [x, y, r, b] of POPPY) { P.water('zelena', 0, 18, [[x, y + r * 0.8], [(x + b) / 2 + 30, y + (1500 - y) * 0.5], [b, 1500]]); } for (const [x, y, d] of [[760, 1300, -1], [1010, 1220, 1], [1330, 1330, 1], [880, 1420, 1]]) P.water('svetlezelena', 1, 38, [[x, y + 90], [x + d * 90, y], [x + d * 190, y - 70]]); } },
    { kit: 'voda', size: 2, say: 'Dolů přidám hodně zředěnou zelenou, to je tráva v dálce.', ms: 3000, draw: (P) => { P.water('svetlezelena', 3, 74, [[40, 1400], [700, 1380], [1300, 1400], [2010, 1380], [2010, 1490], [40, 1490]]); } },
    { kit: 'sucho', say: 'Přisvítím sluníčkem. Na suchém bude další vrstva ostrá.', ms: 2500, draw: (P) => P.dry(10) },
    { kit: 'voda', size: 1, say: 'Druhá vrstva červené udělá okvětní lístky.', draw: (P) => { for (const [x, y, r] of POPPY) { P.water('cervena', 1, 38, ring(x - r * 0.35, y + r * 0.1, r * 0.4, r * 0.5, 2.4, 5.4)); P.water('cervena', 1, 38, ring(x + r * 0.35, y + r * 0.1, r * 0.4, r * 0.5, 0.9, 3.9)); } P.dry(10); } },
    { kit: 'pastelka', size: 0, say: 'Tenkou pastelkou nakreslím černé středy.', ms: 2500, draw: (P) => { for (const [x, y, r] of POPPY) { P.fill('pastelka', 'cerna', 11, ring(x, y + r * 0.12, r * 0.2), { gap: 12, miss: 2 }); for (let a = 0; a < 6.2; a += 0.55) P.stroke('pastelka', 'cerna', 6, [[x + Math.cos(a) * r * 0.24, y + r * 0.12 + Math.sin(a) * r * 0.24], [x + Math.cos(a) * r * 0.4, y + r * 0.12 + Math.sin(a) * r * 0.4]], { shake: 2 }); } } },
  ] },
  { id: 'kapky', name: 'Kapky s náladou', level: 2, idea: 'Zkus třeba rodinu kamínků, každý s jinou náladou.', steps: [
    { kit: 'stetec', size: 2, say: 'Silným štětcem namaluju čtyři barevné kapky.', ms: 6000, draw: (P) => { for (const [x, y, k, c] of DROPS) P.fill('stetec', c, 26, tear(x, y, k), { gap: 38, turn: 0.2 }); } },
    { kit: 'vrstvy', size: 1, say: 'Pastelkou v podobné barvě jim ztmavím boky.', draw: (P) => { for (const [x, y, k, , d] of DROPS) for (const r of [0, 26, 52]) P.stroke('pastelka', d, 19, ring(x, y, (205 - r) * k, (225 - r) * k, 1.7, 3.6)); } },
    { kit: 'guma', size: 0, say: 'Gumou udělám lesklý odraz.', ms: 2000, draw: (P) => { for (const [x, y, k] of DROPS) P.stroke('guma', 'cerna', 18, ring(x, y, 160 * k, 175 * k, 4.9, 5.5), { shake: 1 }); } },
    { kit: 'obliceje', say: 'A teď každé kapce přidám oči.', ms: 2800, draw: (P) => DROPS.forEach(([x, y, k], i) => P.part(['oci-kulate', 'oci-kulate', 'oci-jedno', 'oci-zavrene'][i], x, y - 10 * k, [230, 230, 130, 220][i] * k)) },
    { kit: 'obliceje', say: 'Obočí a pusa jim dají náladu.', ms: 3600, draw: (P) => { const [a, b, c, d] = DROPS; const put = (q, k, dy, w) => P.part(k, q[0], q[1] + dy * q[2], w * q[2]); put(a, 'oboci-oblouk', -100, 210); put(a, 'pusa-zubata', 105, 160); put(b, 'oboci-dovnitr', -85, 220); put(b, 'pusa-dolu', 105, 130); put(c, 'pusa-kulata', 120, 60); put(d, 'pusa-nahoru', 85, 110); } },
    { kit: 'tuzka', size: 1, say: 'Nakonec měkkou tužkou stíny na zemi.', ms: 3000, draw: (P) => { for (const [x, y, k] of DROPS) for (let i = 0; i < 4; i++) P.stroke('tuzka', 'cerna', 15, [[x - 190 * k, y + (240 + i * 12) * k], [x + 190 * k, y + (240 + i * 12) * k]], { flat: 0.5 }); } },
  ] },
  { id: 'zapad', name: 'Západ slunce', level: 3, idea: 'Zkus třeba horkou poušť, nebo ledové království.', steps: [
    { kit: 'warm', say: 'Slunce zapadá, proto si vyberu teplou sadu barev.', ms: 900 },
    { kit: 'stetec', size: 2, say: 'Nebe maluju silným štětcem v pruzích, od korálové po žlutou.', ms: 6500, draw: (P) => ['#ff6b4a', '#ff8a2b', '#ffb74d', '#ffd428'].forEach((c, i) => P.fill('stetec', c, 54, rect(20, 15 + i * 220, 2008, 270), { turn: 0.02, gap: 74, miss: 16 })) },
    { kit: 'stetec', size: 1, say: 'Slunce je světle žluté, aby na nebi zářilo.', draw: (P) => { P.fill('stetec', '#fff0a0', 26, ring(1100, 700, 180), { gap: 38, turn: 0.3 }); P.stroke('stetec', '#fff0a0', 26, ring(1100, 700, 172)); } },
    { kit: 'cold', say: 'Na moře si přepnu studenou sadu.', ms: 900 },
    { kit: 'stetec', size: 2, say: 'Voda je dole tmavší a u nebe světlejší.', ms: 5000, draw: (P) => ['#3180e4', '#2b4a9b', '#1f2f66'].forEach((c, i) => P.fill('stetec', c, 54, rect(20, 860 + i * 205, 2008, i === 2 ? 245 : 270), { turn: -0.015, gap: 72, miss: 16 })) },
    { kit: 'stetec', size: 0, say: 'Tenkým štětcem přidám odlesky slunce ve vodě.', draw: (P) => { for (let i = 0; i < 17; i++) { const y = 915 + i * 32; const w = 40 + P.rnd() * 130; const x = 1100 + P.j(60 + i * 5); P.stroke('stetec', i % 3 ? '#ffd428' : '#ffb74d', 12, [[x - w, y], [x + w, y + P.j(6)]]); } } },
    { kit: 'paleta', say: 'Na skálu chci zvláštní fialovou. Namíchám si ji v paletě.', ms: 900 },
    { kit: 'stetec', size: 2, say: 'Skálu namaluju svou vlastní barvou.', draw: (P) => P.fill('stetec', '#6b4a78', 54, ROCK, { turn: 1.1, gap: 66 }) },
    { kit: 'bok', size: 2, say: 'Položenou pastelkou ztmavím stranu, kam slunce nesvítí.', draw: (P) => P.fill('pastelka', '#1f2f66', 19, [[1760, 700], [1850, 520], [2010, 460], [2010, 960], [1800, 960]], { turn: 1.2, gap: 80, flat: 0.7 }) },
    { kit: 'guma', size: 0, say: 'Plachtu vygumuju, bude bílá.', ms: 2500, draw: (P) => { P.fill('guma', 'cerna', 18, SAIL, { gap: 24, miss: 0, turn: 0 }); } },
    { kit: 'stetec', size: 1, say: 'Pod ni přijde loďka.', ms: 2500, draw: (P) => { P.fill('stetec', '#7a4526', 26, HULL, { gap: 36, turn: 0 }); P.stroke('stetec', '#7a4526', 12, [[668, 530], [668, 950]]); } },
    { kit: 'tuzka', size: 1, say: 'A nakonec měkkou tužkou racci a stín pod loďkou.', draw: (P) => { for (const [x, y, k] of [[420, 260, 1], [620, 180, 0.8], [800, 330, 0.7]]) for (let i = 0; i < 4; i++) P.stroke('tuzka', 'cerna', 9, [[x - 70 * k, y - 10], [x - 34 * k, y - 44 * k], [x, y], [x + 34 * k, y - 44 * k], [x + 70 * k, y - 10]], { shake: 2 }); for (let i = 0; i < 3; i++) P.fill('tuzka', 'cerna', 15, rect(440, 1066, 380, 80), { gap: 20, turn: 0 }); } },
  ] },
  { id: 'nocni-les', name: 'Noční les', level: 3, idea: 'Zkus třeba podmořskou jeskyni.', steps: [
    { kit: 'cold', say: 'V noci je chladno, vyberu studenou sadu barev.', ms: 900 },
    { kit: 'cista', say: 'Papír nejdřív celý namočím.', ms: 2500, draw: (P) => { for (let y = 40; y < 1300; y += 120) P.water(null, 0, 74, y % 240 > 100 ? [[2020, y], [30, y]] : [[30, y], [2020, y]]); } },
    { kit: 'voda', size: 2, say: 'Nahoře je nebe tmavé a dole světlejší. Na mokrém se to samo spojí.', ms: 6000, draw: (P) => { [['#1f2f66', 0], ['#1f2f66', 0], ['#2b4a9b', 0], ['#2b4a9b', 1], ['#6d6fd0', 1], ['#6d6fd0', 2], ['#b3aee8', 2]].forEach(([c, d], i) => { for (const o of [0, 90]) P.water(c, d, 74, [[20, 50 + i * 178 + o], [2030, 50 + i * 178 + o]]); }); P.dry(130); } },
    { kit: 'guma', size: 2, say: 'Měsíc vygumuju.', ms: 2000, draw: (P) => { P.fill('guma', 'cerna', 42, ring(1560, 330, 150), { gap: 50, miss: 0 }); P.stroke('guma', 'cerna', 18, ring(1560, 330, 142), { shake: 1 }); } },
    { kit: 'pastelka', size: 2, say: 'A vybarvím ho světle žlutou pastelkou.', ms: 2500, draw: (P) => P.fill('pastelka', '#fff0a0', 19, ring(1560, 330, 160), { gap: 20 }) },
    { kit: 'voda', size: 1, say: 'Vzdálené stromy maluju s vodou, jsou světlé.', ms: 4500, draw: (P) => { for (const [x, k] of [[170, 0.9], [560, 1.05], [960, 0.85], [1340, 1], [1800, 0.95]]) for (const [a, b] of [[430, 90], [270, 160], [90, 240]]) P.water('#2b4a9b', 1, 38, [[x - b * k, 1290 - (a - 90) * k], [x, 1290 - (a + 130) * k], [x + b * k, 1290 - (a - 90) * k], [x - b * k * 0.5, 1290 - a * k], [x + b * k * 0.5, 1290 - a * k]]); P.dry(10); } },
    { kit: 'stetec', size: 2, say: 'Blízké stromy krycím štětcem, tmavě.', ms: 5000, draw: (P) => { for (const [x, y, k] of [[360, 1420, 1.15], [1130, 1440, 0.95], [1730, 1430, 1.2]]) { P.fill('stetec', '#1f2f66', 26, spruce(x, y, k), { gap: 40, turn: 0.1 }); P.stroke('stetec', '#1f2f66', 12, spruce(x, y, k)); } P.fill('stetec', '#1f2f66', 54, rect(-70, 1370, 2190, 250), { gap: 56, turn: 0 }); } },
    { kit: 'stetec', size: 0, say: 'Tenkým štětcem a bílou z palety rozsvítím hvězdy.', ms: 3000, draw: (P) => { for (let i = 0; i < 26; i++) { const x = 60 + P.rnd() * 1930; const y = 40 + P.rnd() * 560; if (Math.hypot(x - 1560, y - 330) > 230) P.stroke('stetec', '#fffdf8', 12, [[x, y], [x + 3, y + 3]], { shake: 0 }); } } },
    { kit: 'stetec', size: 0, say: 'V lese se dívají dvě sovy.', ms: 2500, draw: (P) => { for (const [x, y] of [[330, 1130], [1770, 1100]]) for (const d of [-26, 26]) { P.stroke('stetec', '#ffd428', 26, [[x + d, y], [x + d + 2, y + 2]], { shake: 0 }); P.stroke('stetec', '#2a2233', 12, [[x + d, y], [x + d + 2, y + 2]], { shake: 0 }); } } },
  ] },
  { id: 'drak', name: 'Drak', level: 3, idea: 'Zkus z tvarů postavit třeba mořskou příšerku.', steps: [
    { kit: 'tvary', say: 'Draka si nejdřív složím z pomocných tvarů.', ms: 1500, guide: DRAGONS },
    { kit: 'pastelka', size: 1, say: 'Obkreslím je a přidám krk a ocas.', ms: 6000, draw: (P) => { for (const q of DRAGONS) P.stroke('pastelka', 'zelena', 11, rim(q, 40)); P.stroke('pastelka', 'zelena', 11, NECK); P.stroke('pastelka', 'zelena', 11, TAIL2); } },
    { kit: 'tvary', say: 'Tvary schovám.', ms: 1000, guide: null },
    { kit: 'stetec', size: 2, say: 'Tělo vybarvím silným štětcem. Zakryje čáry uvnitř.', ms: 6000, draw: (P) => { for (const q of DRAGON.legs) P.fill('stetec', 'zelena', 26, rim(q, 40), { gap: 38, turn: 0 }); for (const p of [TAIL2, NECK]) P.fill('stetec', 'svetlezelena', 26, p, { gap: 38 }); P.fill('stetec', 'svetlezelena', 54, rim(DRAGON.body, 40), { gap: 66, turn: 0.1 }); P.fill('stetec', 'svetlezelena', 54, rim(DRAGON.head, 40), { gap: 62, turn: 0.1 }); } },
    { kit: 'warm', say: 'Na křídlo a oheň si vezmu teplou sadu.', ms: 900 },
    { kit: 'pastelka', size: 2, say: 'Křídlo nejdřív natřu bílou z palety a pak ho vybarvím korálovou pastelkou.', draw: (P) => { P.fill('stetec', '#fffdf8', 26, rim(DRAGON.wing, 40), { gap: 36, turn: 0.4 }); P.fill('pastelka', '#ff6b4a', 19, rim(DRAGON.wing, 40), { gap: 26, turn: 0.9 }); P.stroke('pastelka', '#8c2323', 19, rim(DRAGON.wing, 40)); } },
    { kit: 'stetec', size: 1, say: 'Na záda a ocas přidám ostny.', draw: (P) => { for (const [x, y] of [[790, 775], [890, 722], [1490, 868], [1600, 915], [1705, 880], [1800, 790]]) P.stroke('stetec', '#ff8a2b', 26, [[x - 26, y + 26], [x, y - 44], [x + 28, y + 26]], { shake: 3 }); } },
    { kit: 'stetec', size: 1, say: 'Oheň maluju od červené po žlutou.', draw: (P) => { P.fill('stetec', '#e8392f', 26, [[290, 620], [20, 520], [90, 640], [10, 720], [100, 760], [40, 860], [300, 700], [290, 620]], { gap: 36, turn: 0.1 }); P.stroke('stetec', '#ff8a2b', 26, [[285, 660], [130, 650], [90, 700]]); P.stroke('stetec', '#ffd428', 26, [[280, 665], [180, 690]]); } },
    { kit: 'bok', size: 2, say: 'Položenou pastelkou ztmavím bříško.', ms: 3000, draw: (P) => { for (const k of [0, 40, 80]) P.stroke('pastelka', 'zelena', 19, ring(1080, 960, 350 - k, 222 - k, 1.9, 4.4), { flat: 0.7 }); } },
    { kit: 'stetec', size: 0, say: 'A nakonec oko, nozdra a šupinky.', ms: 3000, draw: (P) => { dot(P, 'stetec', '#fffdf8', 54, 510, 500); dot(P, 'stetec', 'cerna', 26, 498, 505); dot(P, 'stetec', 'zelena', 12, 335, 540); for (const [x, y] of [[900, 880], [1010, 830], [1120, 880], [1230, 830], [960, 980], [1080, 960], [1200, 980], [1320, 920]]) P.stroke('stetec', 'zelena', 12, ring(x, y, 38, 30, 1.6, 4.7), { shake: 2 }); } },
  ] },
  { id: 'vesnice', name: 'Zimní vesnice', level: 3, idea: 'Zkus třeba městečko za deště.', steps: [
    { kit: 'cold', say: 'Pro zimní nebe vyberu studenou sadu.', ms: 900 },
    { kit: 'voda', size: 2, say: 'Papír namočím a nebe namaluju vodovkou. Dole přidám víc vody.', ms: 6000, draw: (P) => { for (let y = 40; y < 1050; y += 120) P.water(null, 0, 74, [[20, y], [2030, y]]); [[0, 1], [1, 1], [2, 2], [3, 2], [4, 3], [5, 3], [6, 4], [7, 4], [8, 4]].forEach(([i, d]) => P.water('#2b4a9b', d, 74, i % 2 ? [[2030, 55 + i * 112], [20, 55 + i * 112]] : [[20, 55 + i * 112], [2030, 55 + i * 112]])); P.dry(90); } },
    { kit: 'stetec', size: 2, say: 'Kopce zakryju bílou z míchací palety, to je sníh.', ms: 4000, draw: (P) => { P.fill('stetec', '#fffdf8', 54, [[20, 1000], [500, 800], [1000, 900], [1560, 780], [2030, 960], [2030, 1520], [20, 1520], [20, 1000]], { gap: 66, turn: 0 }); } },
    { kit: 'warm', say: 'Domečky budou teplé, ať je vidět, že se v nich topí.', ms: 900 },
    { kit: 'stetec', size: 1, say: 'Namaluju tři domečky.', ms: 5500, draw: (P) => { for (const [x, y, w, t, c] of HOUSES) P.fill('stetec', c, 26, rect(x, y, w, t), { gap: 38, turn: 0 }); } },
    { kit: 'paleta', say: 'Na střechy si v paletě namíchám sněhovou modrou.', ms: 900 },
    { kit: 'stetec', size: 1, say: 'Střechy jsou pod sněhem.', draw: (P) => { for (const q of HOUSES) { P.fill('stetec', '#dceaf7', 26, roof(q), { gap: 36, turn: 0 }); P.stroke('stetec', '#dceaf7', 26, roof(q)); } } },
    { kit: 'pastelka', size: 1, say: 'Pastelkou nakreslím obrysy, dveře a komíny.', ms: 5000, draw: (P) => { for (const q of HOUSES) { const [x, y, w, t] = q; P.stroke('pastelka', '#7a4526', 11, rect(x, y + 20, w, t - 20)); P.stroke('pastelka', '#7a4526', 11, roof(q)); P.fill('pastelka', '#7a4526', 11, rect(x + w * 0.38, y + t - 170, 90, 170), { gap: 14 }); P.stroke('pastelka', '#7a4526', 11, [[x + w * 0.74, y - 120], [x + w * 0.74, y - 220], [x + w * 0.86, y - 220], [x + w * 0.86, y - 50]]); } } },
    { kit: 'stetec', size: 1, say: 'Rozsvítím okna.', ms: 2500, draw: (P) => { for (const [x, y, w] of HOUSES) for (const k of [0.2, 0.8]) P.stroke('stetec', '#ffd428', 26, [...rect(x + w * k - 22, y + 100, 44, 50), [x + w * k, y + 125]], { shake: 2 }); } },
    { kit: 'tuzka', size: 1, say: 'Měkkou tužkou přidám kouř a stíny ve sněhu.', draw: (P) => { for (const [x, y, w, t] of HOUSES) { for (let i = 0; i < 3; i++) { P.stroke('tuzka', 'cerna', 9, Array.from({ length: 24 }, (_, k) => [x + w * 0.8 + Math.sin(k * 0.55) * (12 + k * 1.6), y - 240 - k * 11]), { flat: 0.4 }); P.stroke('tuzka', 'cerna', 15, [[x + 10, y + t + 30 + i * 14], [x + w + 90, y + t + 30 + i * 14]], { flat: 0.8 }); } } } },
    { kit: 'guma', size: 0, say: 'Gumou nakonec nechám padat sníh.', ms: 3000, draw: (P) => { for (let i = 0; i < 46; i++) { const x = 40 + P.rnd() * 1970; const y = 30 + P.rnd() * 1050; P.stroke('guma', 'cerna', 18, [[x, y], [x + 2, y + 2]], { shake: 0 }); } } },
  ] },
  { id: 'krajka', name: 'Krajka', level: 2, idea: 'Zkus v zrcadle nakreslit třeba hvězdu nebo pavučinu.', steps: [
    { kit: 'zrcadlo', say: 'Zapnu kouzelné zrcadlo na šest dílů.', ms: 900 },
    { kit: 'pastelka', size: 2, say: 'Kreslím jen půlku lístku. Zrcadla ji doplní a lístky jsou hned tři.', ms: 3500, draw: (P) => { P.mirror(6); const leaf = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return [1024 + Math.sin(t * Math.PI) * 150, 640 - t * 420]; }); P.fill('pastelka', 'ruzova', 19, [[1024, 640], ...leaf, [1024, 220]], { gap: 28, turn: 0 }); P.stroke('pastelka', 'fialova', 19, leaf); } },
    { kit: 'pastelka', size: 1, say: 'Mezi lístky přidám obloučky.', ms: 4000, draw: (P) => { P.mirror(6); for (const [r, c] of [[430, 'modra'], [500, 'svetlemodra'], [570, 'modra']]) P.stroke('pastelka', c, 11, Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 2 + 0.36 + (i / 12) * 0.69; const q = r + Math.sin((i / 12) * Math.PI) * 60; return [1024 + Math.cos(a) * q, 768 + Math.sin(a) * q]; })); } },
    { kit: 'stetec', size: 1, say: 'Štětcem udělám puntíky, hned se zopakují dokola.', ms: 3000, draw: (P) => { P.mirror(6); for (const [x, y, s, c] of [[1130, 660, 26, 'zluta'], [1024, 150, 26, 'oranzova'], [1250, 330, 26, 'zelena'], [1330, 210, 26, 'zluta']]) P.stroke('stetec', c, s, [[x, y], [x + 2, y + 2]], { shake: 0 }); } },
    { kit: 'stetec', size: 0, say: 'Tenké čárky ji rozjasní až do krajů.', ms: 3000, draw: (P) => { P.mirror(6); for (const k of [0, 1, 2]) P.stroke('stetec', 'fialova', 12, [[1090 + k * 44, 190 + k * 26], [1110 + k * 60, 90 + k * 34]], { shake: 2 }); } },
    { kit: 'stetec', size: 2, say: 'A doprostřed jeden velký puntík.', ms: 1500, draw: (P) => { P.stroke('stetec', 'zluta', 54, [[1024, 768], [1027, 770]], { shake: 0 }); } },
  ] },
  { id: 'jezek', name: 'Ježek z listů', level: 2, idea: 'Zkus z otisků složit třeba velkého ptáka nebo rybu.', steps: [
    { kit: 'stetec', size: 2, say: 'Štětcem namaluju tělo a čumáček.', ms: 4000, draw: (P) => { P.fill('stetec', 'telova', 54, HEDGE, { gap: 46, turn: 0.1 }); P.stroke('stetec', 'telova', 60, HEDGE); } },
    { kit: 'tiskatko', say: 'Místo bodlin otisknu listy. Vzadu začnu hnědou.', ms: 5000, draw: (P) => quills(P, 640, 520, 9, 'hneda', 300) },
    { kit: 'tiskatko', say: 'Další řada je oranžová.', ms: 4500, draw: (P) => quills(P, 480, 385, 8, 'oranzova', 290) },
    { kit: 'tiskatko', say: 'A poslední červená. Tiskátko pokaždé znovu namočím.', ms: 4000, draw: (P) => quills(P, 310, 245, 6, 'cervena', 280) },
    { kit: 'tiskatko', say: 'Trávu otisknu na jedno namočení, proto bledne do dálky.', ms: 4000, draw: (P) => { for (let i = 0; i < 6; i++) P.print('list', 'zelena', 170 + i * 340, 1400 - i * 8, 230, i % 2 ? 24 : -24, i); } },
    { kit: 'pastelka', size: 2, say: 'Pastelkou dokreslím oko, čumák, pusu a nožičky.', draw: (P) => { dot(P, 'stetec', 'cerna', 54, 215, 985); dot(P, 'stetec', '#fffdf8', 74, 480, 860); dot(P, 'stetec', 'cerna', 44, 472, 864); P.stroke('stetec', '#fffdf8', 12, [[472, 850], [474, 852]], { shake: 0 }); P.stroke('pastelka', 'hneda', 11, [[290, 1060], [360, 1090], [440, 1060]]); for (const x of [600, 760, 1240, 1400]) P.fill('pastelka', 'hneda', 19, ring(x, 1270, 70, 36), { gap: 22 }); } },
  ] },
];
