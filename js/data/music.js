// Hudební akademie: lekce po lekci. Pořadí = cesta v akademii (js/academy.js), obrázky kreslí js/music-art.js.
// need = kterou lekci má Hraník předvést dřív, bez lesson = lekce se teprve chystá, fact = zajímavost, opens = co se po ní otevře v altánu.
export const STEPS = [
  { id: 'ticho', name: 'Ticho a zvuky', lesson: 1, opens: 'triangl', fact: 'John Cage složil skladbu, ve které hudebníci nezahrají ani jeden tón. Lidé v sále poslouchají, co se ozve kolem nich.' },
  { id: 'rytmus', name: 'Rytmus', lesson: 1, need: 'ticho', opens: 'buben', fact: 'Maurice Ravel složil Bolero. Bubínek v něm hraje stejný rytmus pořád dokola, od začátku skoro až do konce.' },
  { id: 'vyska', name: 'Vysoké a hluboké tóny', lesson: 1, need: 'ticho', opens: 'nahravani', fact: 'Kontrabas je vysoký asi jako dospělý člověk, proto zní hluboko. Malé housle zní vysoko.' },
  { id: 'jmena', name: 'Jména tónů', lesson: 1, need: 'vyska', opens: 'pismena', fact: 'Tóny mají i jiná jména: do, re, mi, fa, sol, la, si. Většinu vymyslel před tisíci lety mnich Guido z Arezza podle začátků veršů jedné písně.' },
  { id: 'noty', name: 'Noty pro rytmus', lesson: 1, need: 'rytmus', opens: 'smycka', fact: 'Beethoven začal svou slavnou symfonii čtyřmi tóny. Tři jsou krátké a jeden dlouhý: ta ta ta táá.' },
  { id: 'osnova', name: 'Notová osnova', lesson: 1, need: 'jmena', opens: 'zapis', fact: 'Mozart skládal hudbu už v pěti letech. Noty za něj zpočátku zapisoval tatínek.' },
  { id: 'pisnicky', name: 'Písničky podle not', lesson: 1, need: 'osnova', opens: 'zpevnik', fact: 'Leoš Janáček nosil notýsek a zapisoval do něj lidové písničky. Noty psal i podle toho, jak lidé mluví.' },
  { id: 'takt', name: 'Takt', lesson: 1, need: 'noty', opens: 'doprovod', fact: 'Johann Strauss složil stovky valčíků a říkalo se mu král valčíků. Nejznámější je o řece Dunaji.' },
  { id: 'sila', name: 'Potichu a nahlas', lesson: 1, need: 'rytmus', opens: 'ovladani', fact: 'Klavír se dřív jmenoval pianoforte. Znamená to potichu a nahlas, protože umí obojí.' },
  { id: 'nalada', name: 'Veselá a smutná', lesson: 1, need: 'jmena', opens: 'akordy', fact: 'Antonio Vivaldi složil Čtvero ročních dob. Jaro zní vesele a v zimě uslyšíš mráz a vítr.' },
  { id: 'nastroje', name: 'Hudební nástroje', lesson: 1, need: 'sila', opens: 'hlasy', fact: 'V pohádce Péťa a vlk má každé zvíře svůj nástroj. Ptáčka hraje flétna. Složil ji Sergej Prokofjev.' },
  { id: 'moje', name: 'Moje písnička', lesson: 1, need: 'pisnicky', opens: 'skladatelna', fact: 'Bedřich Smetana složil Vltavu, když už vůbec neslyšel. Hudbu si představoval v hlavě.' },
];
