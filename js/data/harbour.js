// Lodní škola v přístavu: lekce o penězích po jedné. Pořadí = cesta (js/academy.js), obrázky kreslí js/harbour-art.js.
// need = kterou lekci dokončit dřív, bez lesson = lekce se teprve chystá, fact = zajímavost, opens = co se po ní otevře u stánku.
export const STEPS = [
  { id: 'vymena', name: 'Výměna', lesson: 1, opens: 'stanek', fact: 'Dávno lidé neměli mince. Někde platili mušlemi, jinde solí nebo kousky plátna.' },
  { id: 'mince', name: 'Mince 1, 2, 5 a 10', lesson: 1, need: 'vymena', opens: 'prasatko', fact: 'České mince mají na jedné straně lva a na druhé číslo. Podívej se na ně doma lupou.' },
  { id: 'rozmena', name: 'Rozměňování', lesson: 1, need: 'mince', opens: 'miska', fact: 'Mince se vyrábějí v mincovně. Stroj vyrazí obrázek do kolečka z kovu.' },
  { id: 'cenovky', name: 'Cenovky' },
  { id: 'vraceni', name: 'Placení a vracení' },
  { id: 'potrebuju', name: 'Potřebuju, nebo chci' },
  { id: 'seznam', name: 'Nákup podle seznamu' },
  { id: 'sklenice', name: 'Tři sklenice' },
  { id: 'odkud', name: 'Odkud jsou peníze' },
  { id: 'obchudek', name: 'Můj obchůdek' },
];
// Zboží v přístavu: znak (obrázek je v js/words/) → jméno a čtvrtý pád
export const GOODS = {
  '🍎': ['jablko', 'jablko'], '🥕': ['mrkev', 'mrkev'], '🐟': ['ryba', 'rybu'], '🍄': ['houba', 'houbu'], '🌰': ['oříšek', 'oříšek'], '🍯': ['med', 'med'], '🥚': ['vajíčko', 'vajíčko'], '🍓': ['jahoda', 'jahodu'],
  '🥛': ['mléko', 'mléko'], '🍪': ['sušenka', 'sušenku'], '🧸': ['medvídek', 'medvídka'], '🎈': ['balónek', 'balónek'], '📕': ['kniha', 'knihu'], '⚽': ['míč', 'míč'], '🌻': ['slunečnice', 'slunečnici'], '🍞': ['chleba', 'chleba'], '🧀': ['sýr', 'sýr'], '🍋': ['citron', 'citron'], '🪙': ['mince', 'minci'],
};
