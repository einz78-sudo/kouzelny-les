// Hvězdárna: lekce po lekci. Pořadí = cesta v Akademii objevů (js/academy.js), obrázky kreslí js/sky-art.js.
// need = kterou lekci dokončit dřív, opens = co po ní přibude ve hvězdárně (js/sky.js), fact = zajímavost, home = nápad na skutečný pokus doma.
export const GUIDE = 'Sova'; // jméno průvodkyně, zatím jen „sova“; vlastní jméno stačí změnit tady
export const STEPS = [
  { id: 'plave', name: 'Plave, nebo se potopí?', lesson: 1, opens: 'nadrz', fact: 'Ledovec v moři plave, ale většina z něj je schovaná pod vodou.', home: 'Napusť si misku vody a zkus korek, lžičku a jablko. Nejdřív hádej, potom zkoušej.' },
  { id: 'magnet', name: 'Magnet', lesson: 1, need: 'plave', opens: 'magnet', fact: 'Celá Země je jeden obrovský magnet. Proto střelka kompasu ukazuje na sever.', home: 'Vezmi magnet z lednice a přilož ho ke korunám, ke klíčům a ke lžičce. K tabletu a telefonu ho nedávej.' },
  { id: 'stin', name: 'Světlo a stín', lesson: 1, need: 'plave', opens: 'divadlo', fact: 'Lidé dřív poznávali čas podle stínu. Říká se tomu sluneční hodiny.', home: 'Večer si posviť baterkou na zeď a zkus rukama udělat stín ptáčka nebo psa.' },
  { id: 'voda', name: 'Led, voda, pára', lesson: 1, need: 'plave', opens: 'sklenice', fact: 'Sněhové vločky mají skoro vždycky šest ramen.', home: 'Dej do mrazáku misku s trochou vody a ráno se podívej, co se stalo. K vařiči choď jen s dospělým.' },
  { id: 'den', name: 'Den a noc', lesson: 1, need: 'stin', opens: 'globus', fact: 'Venuše se otáčí tak pomalu, že jí jedno otočení trvá déle než celý její rok.', home: 'V tmavém pokoji posviť baterkou na míč a pomalu ho otáčej. Kde je den a kde noc?' },
  { id: 'mesic', name: 'Měsíc', lesson: 1, need: 'den', opens: 'kalendar', fact: 'Na Měsíci jsou pořád vidět stopy kosmonautů. Nefouká tam vítr, který by je smazal.', home: 'Dnes večer najdi na obloze Měsíc a nakresli ho. Za týden ho nakresli znovu.' },
  { id: 'planety', name: 'Planety', lesson: 1, need: 'den', opens: 'planety', fact: 'Do Jupiteru by se vešlo víc než tisíc Zemí.', home: 'Udělej si planety z plastelíny. Jupiter bude největší a Merkur nejmenší.' },
  { id: 'souhvezdi', name: 'Souhvězdí', lesson: 1, need: 'planety', opens: 'souhvezdi', fact: 'Slunce je také hvězda. Vypadá tak velké, protože je k nám ze všech hvězd nejblíž.', home: 'Za jasné noci najděte s někým dospělým Velký vůz. Vypadá jako velká naběračka.' },
  { id: 'obdobi', name: 'Čtyři roční období', lesson: 1, need: 'voda', opens: 'okno', fact: 'V Austrálii mají na Vánoce léto a chodí se koupat na pláž.', home: 'Vyber si venku jeden strom a každý měsíc ho nakresli nebo vyfoť.' },
];
