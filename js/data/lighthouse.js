// Námořní škola v majáku: lekce po lekci. Pořadí = cesta ve škole (js/academy.js), obrázky kreslí js/lighthouse-art.js.
// need = kterou lekci dokončit dřív, fact = zajímavost, opens = co se po ní otevře na ochozu.
export const STEPS = [
  { id: 'mapa', name: 'Mapa ostrova', lesson: 1, opens: 'poklad', fact: 'Jedny z nejstarších map jsou vyryté do hliněných tabulek. Papír lidé ještě neznali.' },
  { id: 'zeme', name: 'Země a moře', lesson: 1, need: 'mapa', opens: 'globus', fact: 'Z vesmíru vypadá naše Země modrá. Je to tím, že je na ní tolik moře.' },
  { id: 'svetadily', name: 'Světadíly', lesson: 1, need: 'zeme', opens: 'skladacka', fact: 'Antarktida je skoro celá pod ledem. Nikdo tam nebydlí natrvalo, jen vědci tam jezdí pracovat.' },
  { id: 'evropa', name: 'Evropa a Česko', lesson: 1, need: 'svetadily', opens: 'vlajky', fact: 'Česko nemá moře. K moři se jede přes jinou zemi, třeba přes Polsko.' },
  { id: 'pozdravy', name: 'Anglické pozdravy', lesson: 1, opens: 'vysilacka', fact: 'Anglicky se domluvíš skoro všude na světě. Učí se ji děti ve spoustě zemí.' },
  { id: 'barvy', name: 'Barvy a čísla anglicky', lesson: 1, need: 'pozdravy', opens: 'svetla', fact: 'Každý maják bliká jinak. Námořníci podle toho poznají, kde jsou.' },
  { id: 'zvirata', name: 'Zvířata anglicky', lesson: 1, need: 'pozdravy', opens: 'karticky', fact: 'I zvířata mluví v každé řeči jinak. Český pes dělá haf, anglický dělá vuf.' },
  { id: 'prosim', name: 'Prosím a děkuji anglicky', lesson: 1, need: 'barvy', opens: 'lode', fact: 'V Anglii se prosí a děkuje pořád, i řidiči autobusu při vystupování.' },
];
