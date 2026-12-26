// Lodní škola v přístavu: lekce o penězích po jedné. Pořadí = cesta (js/academy.js), obrázky kreslí js/harbour-art.js.
// need = kterou lekci dokončit dřív, bez lesson = lekce se teprve chystá, fact = zajímavost, opens = co se po ní otevře u stánku.
export const STEPS = [
  { id: 'vymena', name: 'Výměna', lesson: 1, opens: 'stanek', fact: 'Dávno lidé neměli mince. Někde platili mušlemi, jinde solí nebo kousky plátna.' },
  { id: 'mince', name: 'Mince 1, 2, 5 a 10', lesson: 1, need: 'vymena', opens: 'prasatko', fact: 'České mince mají na jedné straně lva a na druhé číslo. Podívej se na ně doma lupou.' },
  { id: 'rozmena', name: 'Rozměňování', lesson: 1, need: 'mince', opens: 'miska', fact: 'Mince se vyrábějí v mincovně. Stroj vyrazí obrázek do kolečka z kovu.' },
  { id: 'platba', name: 'Kolik je to korun', lesson: 1, need: 'rozmena', opens: 'dvacka', fact: 'Dvacetikoruna není úplně kulatá. Spočítej doma, kolik má hran.' },
  { id: 'cenovky', name: 'Cenovky', lesson: 1, need: 'platba', opens: 'cenovky', fact: 'Zkratka Kč znamená koruna česká. V jiných zemích mají jiné peníze, třeba eura.' },
  { id: 'vraceni', name: 'Placení a vracení', lesson: 1, need: 'cenovky', opens: 'pokladna', fact: 'V obchodě dostaneš účtenku. Je na ní napsané všechno, co sis koupila, i kolik to stálo.' },
  { id: 'potrebuju', name: 'Potřebuju, nebo chci', lesson: 1, need: 'vraceni', opens: 'zbozi', fact: 'Námořníci si na dlouhou plavbu museli vzít hlavně vodu. Mořská je slaná a pít se nedá.' },
  { id: 'seznam', name: 'Nákup podle seznamu', lesson: 1, need: 'potrebuju', opens: 'objednavky', fact: 'Se seznamem se v obchodě nic nezapomene. Zkus ho doma napsat, než půjdete nakupovat.' },
  { id: 'sklenice', name: 'Tři sklenice', lesson: 1, need: 'seznam', opens: 'sklenice', fact: 'Pokladničky bývaly z hlíny. Aby se člověk dostal k penězům, musel je rozbít.' },
  { id: 'odkud', name: 'Odkud jsou peníze', lesson: 1, need: 'sklenice', opens: 'dilna', fact: 'Pekaři vstávají v noci, aby byl chleba ráno čerstvý.' },
  { id: 'obchudek', name: 'Můj obchůdek', lesson: 1, need: 'odkud', opens: 'kavarna', fact: 'Tomu, co obchodu zbude po zaplacení všech výdajů, se říká zisk.' },
  { id: 'pujcka', name: 'Půjčit a vrátit', lesson: 1, need: 'obchudek', opens: 'sesit', fact: 'V knihovně si můžeš půjčit knihu domů. Knihovna si zapíše, kdo ji má a kdy ji vrátí.' },
  { id: 'banka', name: 'Banka hlídá mince', lesson: 1, need: 'pujcka', opens: 'banka', fact: 'Banka nenechává mince jen ležet, půjčuje je dál. Za to, že jí je svěříš, ti kousek přidá.' },
];
// Zboží v přístavu: znak (obrázek je v js/words/) → jméno a čtvrtý pád
export const GOODS = {
  '🍎': ['jablko', 'jablko'], '🥕': ['mrkev', 'mrkev'], '🐟': ['ryba', 'rybu'], '🍄': ['houba', 'houbu'], '🌰': ['oříšek', 'oříšek'], '🍯': ['med', 'med'], '🥚': ['vajíčko', 'vajíčko'], '🍓': ['jahoda', 'jahodu'],
  '🥛': ['mléko', 'mléko'], '🍪': ['sušenka', 'sušenku'], '🧸': ['medvídek', 'medvídka'], '🎈': ['balónek', 'balónek'], '📕': ['kniha', 'knihu'], '⚽': ['míč', 'míč'], '🌻': ['slunečnice', 'slunečnici'], '🍞': ['chleba', 'chleba'], '🧀': ['sýr', 'sýr'], '🍋': ['citron', 'citron'], '🪙': ['mince', 'minci'],
  '☂️': ['deštník', 'deštník'], '🧢': ['čepice', 'čepici'], '👢': ['bota', 'botu'], '🗺️': ['mapa', 'mapu'], '🪀': ['jojo', 'jojo'], '🥁': ['bubínek', 'bubínek'], '🌷': ['tulipán', 'tulipán'], '🎁': ['dárek', 'dárek'], '🌹': ['růže', 'růži'], '🌸': ['květina', 'květinu'],
  '🍰': ['dort', 'dort'], '🍕': ['pizza', 'pizzu'], '💧': ['voda', 'vodu'], '🍫': ['čokoláda', 'čokoládu'], '🍦': ['zmrzlina', 'zmrzlinu'], '🍬': ['bonbón', 'bonbón'], '🧁': ['dortík', 'dortík'], '🍭': ['lízátko', 'lízátko'], '🚂': ['vláček', 'vláček'],
};
export const STOCK = ['🍎', '🥕', '🐟', '🍄', '🌰', '🍯', '🥚', '🍓', '🥛', '🍪', '🧸', '🎈', '📕', '⚽', '🌻', '🍞']; // zboží v bedně od začátku
export const MORE = ['☂️', '🧢', '👢', '🗺️', '🪀', '🥁', '🌷', '🎁']; // přibude po lekci Potřebuju, nebo chci
export const PRICE = { '🍎': 2, '🥕': 1, '🐟': 6, '🍄': 3, '🌰': 1, '🍯': 8, '🥚': 2, '🍓': 1, '🥛': 4, '🍪': 3, '🧸': 9, '🎈': 4, '📕': 10, '⚽': 7, '🌻': 5, '🍞': 5, '☂️': 9, '🧢': 6, '👢': 10, '🗺️': 4, '🪀': 5, '🥁': 8, '🌷': 3, '🎁': 7, '🍰': 6, '🍕': 8, '🍫': 5, '🍦': 6, '🍬': 3, '🧁': 6, '🍭': 5, '🚂': 9, '🌹': 6, '🌸': 4 }; // cena, dokud Bibi nenapíše vlastní cenovku
