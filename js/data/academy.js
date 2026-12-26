// Akademie umění: technika po technice. Obrázek je img/technika/<img nebo id>.webp (kreslí ho tools/art-icons.js). Pořadí = cesta v akademii (js/academy.js).
// need = kterou lekci má Muchomůrka předvést dřív, bez lesson = lekce se teprve chystá, fact = zajímavost, kterou lekce přinese.
// real = nápad s opravdovými věcmi po dokončené lekci (js/real.js). Není to totéž, co Bibi dělala v lekci, a neprozrazuje, co vznikne.
export const STEPS = [
  { id: 'mix', name: 'Míchání barev', lesson: 1, fact: 'Dřív si malíři vyráběli barvy sami, třeba z hlíny, kamínků a rostlin.',
    real: { say: 'Najdi doma něco zeleného. Zkus na talířku namíchat přesně takovou barvu.', have: [['zelena', 'něco zeleného'], ['vodovky', 'vodovky'], ['stetec', 'štětec'], ['talirek', 'talířek']] } },
  { id: 'more', name: 'Víc barev', lesson: 1, need: 'mix', fact: 'Hnědou v duze nenajdeš. Vznikne, až když se barvy smíchají.',
    real: { say: 'Zkus namíchat barvu své kůže. Přidávej barvy po troškách a přikládej k nim ruku.', have: [['ruka', 'tvoje ruka'], ['vodovky', 'vodovky'], ['stetec', 'štětec'], ['talirek', 'talířek']] } },
  { id: 'shade', name: 'Světlejší a tmavší', lesson: 1, need: 'mix', fact: 'Malíř Claude Monet maloval stejné stohy sena mnohokrát, pokaždé v jiném světle.',
    real: { say: 'Vyber si jednu barvu a najdi doma pět věcí, které ji mají. Seřaď je od nejtmavší po nejsvětlejší.', have: [['radka', 'pět věcí jedné barvy']] } },
  { id: 'warm', name: 'Teplé a studené', lesson: 1, need: 'mix', fact: 'Malíř Pablo Picasso maloval několik let skoro jen modře.',
    real: { say: 'Polož na zem dva papíry. Na jeden dávej věci teplých barev, na druhý věci studených barev.', have: [['papiry', 'dva papíry'], ['veci', 'věci z pokoje']] } },
  { id: 'hatch', name: 'Stínování', lesson: 1, need: 'mix', fact: 'Leonardo da Vinci stínoval tak jemně, že přechody skoro nejsou vidět.',
    real: { say: 'Až bude tma, postav hračku na papír a posviť na ni baterkou. Její stín obkresli tužkou.', have: [['hracka', 'hračka'], ['baterka', 'baterka'], ['papir', 'papír'], ['tuzka', 'tužka']] } },
  { id: 'shapes', name: 'Kreslení z tvarů', lesson: 1, need: 'mix', fact: 'Malíř Vasilij Kandinskij skládal obrazy z kruhů, čar a trojúhelníků.',
    real: { say: 'Vystřihni z barevných papírů různé tvary a slep z nich obrázek.', have: [['barevne', 'barevné papíry'], ['nuzky', 'nůžky'], ['lepidlo', 'lepidlo'], ['papir', 'papír']], adult: 'S nůžkami ti může pomoct někdo dospělý.' } },
  { id: 'water', name: 'Vodovky', lesson: 1, need: 'mix', fact: 'Albrecht Dürer namaloval vodovými barvami zajíce, na kterém je vidět skoro každý chlup.',
    real: { say: 'Namaluj na papír velkou mokrou skvrnu a posyp ji špetkou soli. Až papír uschne, sůl smeť a podívej se, co se stalo.', have: [['vodovky', 'vodovky'], ['stetec', 'štětec'], ['papir', 'papír'], ['sul', 'sůl']] } },
  { id: 'faces', name: 'Obličeje a nálady', lesson: 1, need: 'mix', fact: 'Malíř Rembrandt zkoušel různé výrazy před zrcadlem a kreslil podle nich sám sebe.',
    real: { say: 'Posaď se naproti někomu z rodiny a dobře si ho prohlédni. Pak nakresli, jak se zrovna tváří.', have: [['rodina', 'někdo z rodiny'], ['papir', 'papír'], ['tuzka', 'tužka']] } },
  { id: 'print', img: 'razitko', name: 'Otisky', lesson: 1, need: 'mix', fact: 'V jeskyních se našly obrysy dlaní, které tam lidé udělali před desítkami tisíc let.',
    real: { say: 'Natři si dlaň barvou a otiskni ji na papír. Pak z otisku dokresli zvířátko.', have: [['ruka', 'tvoje dlaň'], ['vodovky', 'vodovky'], ['stetec', 'štětec'], ['papir', 'papír']], adult: 'S barvami ti může pomoct někdo dospělý.' } },
  { id: 'mirror', name: 'Souměrnost', lesson: 1, need: 'mix', fact: 'Skoro nikdo nemá obě půlky obličeje úplně stejné.',
    real: { say: 'Přelož papír napůl a zase ho rozevři. Na jednu půlku kápni hodně barvy, papír znovu přelož a přitiskni. Co uvidíš, až ho otevřeš?', have: [['papir', 'papír'], ['vodovky', 'vodovky'], ['stetec', 'štětec']] } },
];
