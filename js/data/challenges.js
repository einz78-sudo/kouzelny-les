// Výzvy: každá spojí dvě techniky z Akademie umění. Kartička se objeví, až Bibi dokončí obě lekce (need).
// Podle Montessori: připomenutí je na jiném námětu, než jaký pak Bibi maluje, a co z obou technik dohromady vznikne, Muchomůrka předem neprozradí.
// idea = námět na papír, light = nástroje, které v editoru svítí, tips = nápověda po troškách (otázka, nástroj, první krok), ask = na co se zeptá nad hotovým obrázkem.
// pond = zrcadlo umí i vodní hladinu. remind má stejné kroky jako skicák (js/data/sketches.js).
import { ring, rect } from '../brushwork.js';

const rows = (x1, x2, y1, y2, gap) => { const out = []; for (let y = y1, k = 0; y <= y2; y += gap, k++) out.push(...(k % 2 ? [[x2, y], [x1, y]] : [[x1, y], [x2, y]])); return out; };
const mug = (P, x, c) => { P.stroke('pastelka', c, 19, ring(x + 270, 800, 110, 150, -0.1, 3.3)); P.fill('pastelka', c, 19, rect(x - 250, 540, 500, 560), { gap: 24 }); P.stroke('pastelka', c, 19, rect(x - 250, 540, 500, 560)); };

const LOLLY = [{ k: 'kruh', x: 1024, y: 560, w: 600, h: 600, r: 0 }, { k: 'obd', x: 1024, y: 1100, w: 80, h: 480, r: 0 }];

export const CHALLENGES = [
  { id: 'mlha', name: 'Mlha nad loukou', need: ['water', 'print'], open: { tool: 'voda' }, light: ['voda', 'tiskatko'],
    idea: 'Namaluj louku v ranní mlze a otiskni do ní, co na ní roste.',
    tips: ['Které stromy jsou v mlze vidět dobře a které skoro vůbec?', 'Zkus tisknout na mokrý papír i na suchý. Vodovky a tiskátka ti svítí.', 'Vezmi čistou vodu a namoč s ní kus papíru. Přidej trochu barvy a hned vezmi tiskátko.'],
    ask: 'Kde máš v obrázku nejhustší mlhu? Jak vznikla?',
    remind: { name: 'Rybí akvárium', steps: [
      { kit: 'cista', size: 2, say: 'Vzpomínáš? Čistou vodou papír jen namočím.', ms: 2600, draw: (P) => P.water(null, 0, 150, rows(180, 1860, 200, 640, 200)) },
      { kit: 'voda', size: 2, say: 'Na mokrém se barvy samy rozpijí.', ms: 3800, draw: (P) => { P.water('modra', 1, 74, [[200, 220], [900, 260], [1840, 210]]); P.water('svetlezelena', 1, 74, [[240, 560], [1000, 520], [1820, 580]]); P.dry(90); } },
      { kit: 'tiskatko', say: 'Tiskátko namočím do barvy a otisknu. Další otisk je bledší.', ms: 3600, draw: (P) => { [[420, 1130], [1000, 1180], [1580, 1120]].forEach(([x, y], i) => P.print('rybka', 'oranzova', x, y, 420, i % 2 ? 8 : -6, i * 2)); } },
    ] } },
  { id: 'draci', name: 'Dva draci', need: ['warm', 'faces'], open: { tool: 'pastelka', set: 'warm' }, light: ['sady', 'obliceje'],
    idea: 'Namaluj dva draky. Jednoho teplými barvami, druhého studenými. Pak jim dej obličeje.',
    tips: ['Co se stane, když oběma drakům dáš stejný obličej?', 'Svítí ti tlačítko s teplými a studenými barvami a tlačítko s obličeji.', 'Začni velkým kruhem na hlavu a přidej tělo s ocasem. Obličej nech na konec.'],
    ask: 'Jakou náladu má každý drak? Podle čeho to poznáš?',
    remind: { name: 'Hrníčky', steps: [
      { kit: 'warm', size: 2, say: 'Vzpomínáš? Tenhle hrníček má teplé barvy.', ms: 3800, draw: (P) => { mug(P, 520, 'oranzova'); for (const y of [660, 980]) P.stroke('pastelka', 'cervena', 19, [[290, y], [750, y]]); } },
      { kit: 'cold', size: 2, say: 'A tenhle studené.', ms: 3800, draw: (P) => { mug(P, 1380, 'svetlemodra'); for (const y of [660, 980]) P.stroke('pastelka', 'modra', 19, [[1150, y], [1610, y]]); } },
      { kit: 'obliceje', say: 'Oči a pusu položím, kam patří, a přilepím.', ms: 2600, draw: (P) => { P.part('oci-kulate', 520, 760, 300); P.part('pusa-nahoru', 520, 900, 170); } },
    ] } },
  { id: 'koberec', name: 'Kouzelný koberec', need: ['print', 'mirror'], open: { tool: 'tiskatko' }, light: ['tiskatko', 'zrcadlo'],
    idea: 'Navrhni vzor na kouzelný koberec. Stačí ti jedno tiskátko a zrcadlo.',
    tips: ['Kde by měl vzor začít? Uprostřed, nebo u kraje?', 'Svítí ti tiskátka a kouzelné zrcadlo. Zrcadlo umí dva, čtyři nebo šest dílů.', 'Zapni zrcadlo a otiskni tiskátko kousek od středu. Pak ho otoč a zkus to jinde.'],
    ask: 'Kolik otisků ti udělalo jedno ťuknutí? A co vzniklo tam, kde se potkaly?',
    remind: { name: 'Vločka a list', steps: [
      { kit: 'zrcadlo', say: 'Vzpomínáš? Zrcadlo každý tah samo zopakuje.', ms: 3600, draw: (P) => { P.mirror(6); P.stroke('pastelka', 'modra', 19, [[1024, 768], [1258, 363]], { shake: 2 }); P.stroke('pastelka', 'svetlemodra', 11, [[1168, 519], [1290, 520]], { shake: 2 }); P.mirror(1); } },
      { kit: 'tiskatko', say: 'A tiskátko namočím do barvy a otisknu.', ms: 1800, draw: (P) => P.print('list', 'zelena', 300, 1200, 380, -20) },
    ] } },
  { id: 'rybnik', name: 'Zrcadlo v rybníce', need: ['mirror', 'shade'], open: { tool: 'stetec' }, light: ['zrcadlo', 'paleta'], pond: true,
    idea: 'Namaluj, co stojí na břehu rybníka a zrcadlí se ve vodě.',
    tips: ['Co bys u rybníka chtěla vidět? Strom, domek, nebo třeba kachnu?', 'Svítí ti kouzelné zrcadlo a míchací paleta. První ťuknutí na zrcadlo udělá hladinu.', 'Zapni zrcadlo a namaluj strom nad čárou. Pak zrcadlo vypni a namíchej barvu na vodu.'],
    ask: 'Podívej se na břeh a na odraz. V čem se liší?',
    remind: { name: 'Srdce a barvy', steps: [
      { kit: 'zrcadlo', say: 'Vzpomínáš? V zrcadle stačí namalovat jednu půlku.', ms: 3200, draw: (P) => { P.mirror(2); P.stroke('stetec', 'cervena', 26, [[1024, 420], [1100, 320], [1230, 310], [1310, 420], [1270, 560], [1150, 690], [1024, 800]], { shake: 2 }); P.mirror(1); } },
      { kit: 'paleta', say: 'V paletě barvu zesvětlím bílou a ztmavím černou.', ms: 3400, draw: (P) => { ['#1d4a86', '#3180e4', '#86b6f0', '#cfe2fa'].forEach((c, i) => P.fill('stetec', c, 54, rect(360 + i * 340, 1020, 300, 300), { gap: 60, turn: 0.05 })); } },
    ] } },
  { id: 'robot', name: 'Robot na sluníčku', need: ['shapes', 'hatch'], open: { tool: 'tuzka' }, light: ['tvary', 'tuzka'],
    idea: 'Postav z tvarů robota, na kterého svítí sluníčko.',
    tips: ['Odkud na robota svítí sluníčko? Která strana bude tmavší?', 'Svítí ti pomocné tvary a měkká tužka.', 'Polož velký obdélník na tělo a menší na hlavu. Obkresli je a stínuj stranu, kam sluníčko nesvítí.'],
    ask: 'Které části robota vypadají kulatě a které hranatě? Čím to je?',
    remind: { name: 'Lízátko', steps: [
      { kit: 'tvary', say: 'Vzpomínáš? Pomocné tvary si jen položím na papír.', ms: 1800, guide: LOLLY },
      { kit: 'pastelka', size: 1, say: 'Podle nich kreslím a potom je schovám.', ms: 3400, draw: (P) => { P.stroke('pastelka', 'ruzova', 11, ring(1024, 560, 300)); P.stroke('pastelka', 'hneda', 11, rect(984, 860, 80, 480)); } },
      { kit: 'tuzka', size: 2, say: 'Měkká tužka tmavne, když jedu přes stejné místo znovu.', ms: 3400, guide: null, draw: (P) => { for (const k of [0, 26, 52, 78]) for (let i = 0; i < 2; i++) P.stroke('tuzka', 'cerna', 15, ring(1024, 560, 280 - k, 280 - k, 1.9, 4.1), { flat: 0.4 }); } },
    ] } },
  { id: 'more', name: 'Podmořská zahrada', need: ['water', 'more'], open: { tool: 'voda' }, light: ['voda', 'paleta'],
    idea: 'Namaluj vodovkami zahradu na dně moře. Barvy si namíchej sama.',
    tips: ['Kolik různých zelených a modrých dokážeš namíchat?', 'Svítí ti vodovky a míchací paleta.', 'Dej do misky žlutou a modrou. Namaluj první řasu, pak přidej kapku navíc a namaluj druhou.'],
    ask: 'Která barva v zahradě se ti povedla nejvíc? Z čeho je?',
    remind: { name: 'Balónky', steps: [
      { kit: 'paleta', say: 'Vzpomínáš? Stačí přidat do misky jednu kapku a barva se změní.', ms: 1800 },
      { kit: 'voda', size: 2, say: 'S namíchanou barvou jde malovat i vodovkami.', ms: 4200, draw: (P) => { [['#e8602c', 460], ['#f08a2c', 1024], ['#c0453c', 1590]].forEach(([c, x], i) => { P.water(c, i, 74, [...ring(x, 560, 130, 170), ...ring(x, 560, 50, 90)]); P.water(c, i, 18, [[x, 800], [x + 30, 1000], [x - 20, 1200]]); }); P.dry(20); } },
    ] } },
  { id: 'vecer', name: 'Zimní večer', need: ['warm', 'hatch'], open: { tool: 'pastelka', set: 'cold' }, light: ['sady', 'tuzka'],
    idea: 'Namaluj zimní večer a v něm domek, kde se svítí.',
    tips: ['Jaké barvy má sníh, když je venku skoro tma?', 'Svítí ti tlačítko s teplými a studenými barvami a měkká tužka.', 'Začni studenou modrou na nebi a na sněhu. Jedno okno nech bílé a vybarvi ho až na konec.'],
    ask: 'Kam se v obrázku podíváš nejdřív? Proč zrovna tam?',
    remind: { name: 'Pomeranč', steps: [
      { kit: 'warm', size: 2, say: 'Vzpomínáš? Tady si přepnu na teplé nebo na studené barvy.', ms: 4000, draw: (P) => { P.fill('pastelka', 'oranzova', 19, ring(1024, 740, 380), { gap: 26 }); P.stroke('pastelka', 'oranzova', 19, ring(1024, 740, 385)); } },
      { kit: 'tuzka', size: 2, say: 'Položenou tužkou přidám měkký stín.', ms: 3400, draw: (P) => { for (let i = 0; i < 5; i++) P.stroke('tuzka', 'cerna', 15, [[760, 1150 + i * 22], [1420, 1150 + i * 22]], { flat: 0.9 }); } },
    ] } },
  { id: 'maska', name: 'Maska na karneval', need: ['mirror', 'faces'], open: { tool: 'pastelka' }, light: ['zrcadlo', 'obliceje'],
    idea: 'Vymysli masku na karneval, která má obě strany stejné.',
    tips: ['Koho má maska hrát? Zvíře, krále, nebo někoho, kdo neexistuje?', 'Svítí ti kouzelné zrcadlo a tlačítko s obličeji.', 'Zapni zrcadlo a nakresli půlku obličeje u čáry. Oči a pusu přidej doprostřed.'],
    ask: 'Je tvoje maska veselá, nebo strašidelná? Co by se muselo změnit, aby to bylo naopak?',
    remind: { name: 'List a kamínek', steps: [
      { kit: 'zrcadlo', say: 'Vzpomínáš? V zrcadle stačí namalovat jednu půlku.', ms: 3600, draw: (P) => { P.mirror(2); P.fill('pastelka', 'svetlezelena', 19, [[1024, 180], [1180, 340], [1200, 520], [1024, 760]], { gap: 26 }); P.stroke('pastelka', 'zelena', 19, [[1024, 170], [1190, 340], [1210, 530], [1024, 780]], { shake: 2 }); P.mirror(1); } },
      { kit: 'obliceje', say: 'Oči a pusu položím, kam patří, a přilepím.', ms: 3400, draw: (P) => { P.fill('stetec', '#b9b4c4', 54, ring(480, 1130, 260, 200), { gap: 60 }); P.part('oci-kulate', 480, 1080, 200); P.part('pusa-nahoru', 480, 1190, 120); } },
    ] } },
];
