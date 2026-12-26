// Akademie umění: technika po technice. Obrázek je img/technika/<img nebo id>.webp (kreslí ho tools/art-icons.js). Pořadí = cesta v akademii (js/academy.js).
// need = kterou lekci má Muchomůrka předvést dřív, bez lesson = lekce se teprve chystá, fact = zajímavost, kterou lekce přinese.
export const STEPS = [
  { id: 'mix', name: 'Míchání barev', lesson: 1, fact: 'Dřív si malíři vyráběli barvy sami, třeba z hlíny, kamínků a rostlin.' },
  { id: 'more', name: 'Víc barev', lesson: 1, need: 'mix', fact: 'Hnědou v duze nenajdeš. Vznikne, až když se barvy smíchají.' },
  { id: 'shade', name: 'Světlejší a tmavší', lesson: 1, need: 'mix', fact: 'Malíř Claude Monet maloval stejné stohy sena mnohokrát, pokaždé v jiném světle.' },
  { id: 'warm', name: 'Teplé a studené', lesson: 1, need: 'mix', fact: 'Malíř Pablo Picasso maloval několik let skoro jen modře.' },
  { id: 'hatch', name: 'Stínování', lesson: 1, need: 'mix', fact: 'Leonardo da Vinci stínoval tak jemně, že přechody skoro nejsou vidět.' },
  { id: 'shapes', name: 'Kreslení z tvarů', lesson: 1, need: 'mix', fact: 'Malíř Vasilij Kandinskij skládal obrazy z kruhů, čar a trojúhelníků.' },
  { id: 'water', name: 'Vodovky', lesson: 1, need: 'mix', fact: 'Albrecht Dürer namaloval vodovými barvami zajíce, na kterém je vidět skoro každý chlup.' },
  { id: 'faces', name: 'Obličeje a nálady', lesson: 1, need: 'mix', fact: 'Malíř Rembrandt zkoušel různé výrazy před zrcadlem a kreslil podle nich sám sebe.' },
  { id: 'print', img: 'razitko', name: 'Otisky', lesson: 1, need: 'mix', fact: 'V jeskyních se našly obrysy dlaní, které tam lidé udělali před desítkami tisíc let.' },
  { id: 'mirror', name: 'Souměrnost', lesson: 1, need: 'mix', fact: 'Skoro nikdo nemá obě půlky obličeje úplně stejné.' },
];
