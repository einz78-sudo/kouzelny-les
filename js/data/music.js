// Hudební akademie: lekce po lekci. Pořadí = cesta v akademii (js/academy.js), obrázky kreslí js/music-art.js.
// need = kterou lekci má Hraník předvést dřív, bez lesson = lekce se teprve chystá, fact = zajímavost, opens = co se po ní otevře v altánu.
export const STEPS = [
  { id: 'ticho', name: 'Ticho a zvuky', lesson: 1, opens: 'triangl', fact: 'John Cage složil skladbu, ve které hudebníci nezahrají ani jeden tón. Lidé v sále poslouchají, co se ozve kolem nich.' },
  { id: 'rytmus', name: 'Rytmus', lesson: 1, need: 'ticho', opens: 'buben', fact: 'Maurice Ravel složil Bolero. Bubínek v něm hraje stejný rytmus pořád dokola, od začátku skoro až do konce.' },
  { id: 'vyska', name: 'Vysoké a hluboké tóny', lesson: 1, need: 'ticho', opens: 'nahravani', fact: 'Kontrabas je vysoký asi jako dospělý člověk, proto zní hluboko. Malé housle zní vysoko.' },
  { id: 'jmena', name: 'Jména tónů' },
  { id: 'noty', name: 'Noty pro rytmus' },
  { id: 'osnova', name: 'Notová osnova' },
  { id: 'pisnicky', name: 'Písničky podle not' },
  { id: 'takt', name: 'Takt' },
  { id: 'sila', name: 'Potichu a nahlas' },
  { id: 'nalada', name: 'Veselá a smutná' },
  { id: 'nastroje', name: 'Hudební nástroje' },
  { id: 'moje', name: 'Moje písnička' },
];
