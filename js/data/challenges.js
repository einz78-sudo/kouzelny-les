// Výzvy: každá spojí dvě techniky z Akademie umění. Kartička se objeví, až Bibi dokončí obě lekce (need).
// Podle Montessori: připomenutí je na jiném námětu, než jaký pak Bibi maluje, a co z obou technik dohromady vznikne, Muchomůrka předem neprozradí.
// idea = námět na papír, light = nástroje, které v editoru svítí, tips = nápověda po troškách (otázka, nástroj, první krok), ask = na co se zeptá nad hotovým obrázkem.
// remind má stejné kroky jako skicák (js/data/sketches.js).
import { ring, rect } from '../brushwork.js';

const rows = (x1, x2, y1, y2, gap) => { const out = []; for (let y = y1, k = 0; y <= y2; y += gap, k++) out.push(...(k % 2 ? [[x2, y], [x1, y]] : [[x1, y], [x2, y]])); return out; };
const mug = (P, x, c) => { P.stroke('pastelka', c, 19, ring(x + 270, 800, 110, 150, -0.1, 3.3)); P.fill('pastelka', c, 19, rect(x - 250, 540, 500, 560), { gap: 24 }); P.stroke('pastelka', c, 19, rect(x - 250, 540, 500, 560)); };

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
];
