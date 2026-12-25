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
const cloud = (x, y) => [...ring(x - 110, y, 95, 80, 3.6, 6.6), ...ring(x, y - 70, 120, 100, -1.2, 1.2), ...ring(x + 120, y, 95, 80, -0.3, 2.8)];
const s = (k, x, y, w, h = w, r = 0) => ({ k, x, y, w, h, r });
const BOT = { body: s('obd', 1024, 900, 560, 500), head: s('obd', 1024, 450, 420, 300), arms: [s('obd', 640, 870, 130, 420, 16), s('obd', 1408, 870, 130, 420, -16)], legs: [s('obd', 890, 1290, 150, 240), s('obd', 1158, 1290, 150, 240)], hat: s('troj', 1024, 220, 130, 120), eyes: [s('kruh', 930, 430, 96), s('kruh', 1118, 430, 96)] };
const BOTS = [BOT.body, BOT.head, ...BOT.arms, ...BOT.legs, BOT.hat, ...BOT.eyes]; const ROCK = [[1420, 1010], [1500, 760], [1610, 640], [1720, 660], [1830, 470], [2020, 420], [2020, 1010], [1420, 1010]];
const POPPY = [[560, 560, 270, 800], [1120, 380, 300, 1010], [1580, 720, 250, 1230]]; const spiral = (x, y, r) => Array.from({ length: 60 }, (_, i) => { const a = i * 0.42; const q = (r * (i + 4)) / 64; return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.86]; });
const SAIL = [[640, 560], [640, 890], [410, 890], [640, 560]]; const HULL = [[380, 950], [860, 950], [780, 1060], [470, 1060], [380, 950]];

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
  { id: 'maky', name: 'Vlčí máky', level: 2, idea: 'Zkus třeba polární záři nad horami.', steps: [
    { kit: 'cista', say: 'Papír nejdřív namočím čistou vodou, tam, kde budou květy.', ms: 3500, draw: (P) => { for (const [x, y, r] of POPPY) P.water(null, 0, 74, spiral(x, y, r * 0.8)); } },
    { kit: 'voda', size: 1, say: 'Do mokrého kápnu červenou a oranžovou. Rozpijí se samy.', ms: 5500, draw: (P) => { for (const [x, y, r] of POPPY) { P.water('cervena', 0, 74, spiral(x, y + r * 0.1, r * 0.55)); P.water('oranzova', 0, 38, ring(x - r * 0.1, y - r * 0.45, r * 0.4, r * 0.16)); } P.dry(170); } },
    { kit: 'voda', size: 0, say: 'Květy uschly. Stonky a listy udělám zelenou.', draw: (P) => { for (const [x, y, r, b] of POPPY) { P.water('zelena', 0, 18, [[x, y + r * 0.8], [(x + b) / 2 + 30, y + (1500 - y) * 0.5], [b, 1500]]); } for (const [x, y, d] of [[760, 1300, -1], [1010, 1220, 1], [1330, 1330, 1], [880, 1420, 1]]) P.water('svetlezelena', 1, 38, [[x, y + 90], [x + d * 90, y], [x + d * 190, y - 70]]); } },
    { kit: 'voda', size: 2, say: 'Dolů přidám hodně zředěnou zelenou, to je tráva v dálce.', ms: 3000, draw: (P) => { P.water('svetlezelena', 3, 74, [[40, 1400], [700, 1380], [1300, 1400], [2010, 1380], [2010, 1490], [40, 1490]]); } },
    { kit: 'sucho', say: 'Přisvítím sluníčkem. Na suchém bude další vrstva ostrá.', ms: 2500, draw: (P) => P.dry(10) },
    { kit: 'voda', size: 1, say: 'Druhá vrstva červené udělá okvětní lístky.', draw: (P) => { for (const [x, y, r] of POPPY) { P.water('cervena', 1, 38, ring(x - r * 0.35, y + r * 0.1, r * 0.4, r * 0.5, 2.4, 5.4)); P.water('cervena', 1, 38, ring(x + r * 0.35, y + r * 0.1, r * 0.4, r * 0.5, 0.9, 3.9)); } P.dry(10); } },
    { kit: 'pastelka', size: 0, say: 'Tenkou pastelkou nakreslím černé středy.', ms: 2500, draw: (P) => { for (const [x, y, r] of POPPY) { P.fill('pastelka', 'cerna', 11, ring(x, y + r * 0.12, r * 0.2), { gap: 12, miss: 2 }); for (let a = 0; a < 6.2; a += 0.55) P.stroke('pastelka', 'cerna', 6, [[x + Math.cos(a) * r * 0.24, y + r * 0.12 + Math.sin(a) * r * 0.24], [x + Math.cos(a) * r * 0.4, y + r * 0.12 + Math.sin(a) * r * 0.4]], { shake: 2 }); } } },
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
];
