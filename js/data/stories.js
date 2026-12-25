// Pohádkový hrad: věty, příkazové kartičky a krátké pohádky (3. kapitola čtení).

// [věta, správný obrázek, dva jiné obrázky]
export const SENTENCES = {
  1: [
    ['Kočka pije mléko.', '🐈🥛', ['🐈🐟', '🐕🥛']],
    ['Pes běží.', '🐕💨', ['🐕💤', '🐈💨']],
    ['Máma peče dort.', '👩🎂', ['👨🎂', '👩🍞']],
    ['Táta čte knihu.', '👨📖', ['👩📖', '👨⚽']],
    ['Sova sedí na stromě.', '🦉🌳', ['🦉🏠', '🐦🌳']],
    ['Prší.', '🌧️', ['☀️', '❄️']],
    ['Padá sníh.', '❄️', ['🌧️', '☀️']],
    ['Liška jí jahody.', '🦊🍓', ['🦊🍌', '🐻🍓']],
    ['Auto jede.', '🚗💨', ['🚲💨', '🚗💤']],
    ['Ryba plave.', '🐟🌊', ['🐦🌊', '🐟🍽️']],
  ],
  2: [
    ['Malá kočka spí na gauči.', '🐈🛋️', ['🐈🛏️', '🐕🛋️']],
    ['Medvěd hledá med.', '🐻🍯', ['🐻🍎', '🐝🍯']],
    ['Žába skáče do rybníka.', '🐸💦', ['🐸🌳', '🦆💦']],
    ['Děti staví sněhuláka.', '🧒⛄', ['🧒🏖️', '👴⛄']],
    ['Vlak jede přes most.', '🚂🌉', ['🚗🌉', '🚂🏠']],
    ['Posypka jí pusinku.', '🐈‍⬛🍥', ['🐈‍⬛🍰', '🐰🍥']],
    ['Na stole je dort se svíčkou.', '🎂', ['🍰', '🧁']],
    ['Kluk kope do míče.', '👦⚽', ['👦🏀', '👧📖']],
  ],
};

// Montessori příkazové kartičky: přečti a udělej. targets = na co ťuknout (popořadě; true = na pořadí nezáleží).
export const BOARD = ['🍎', '🍏', '🎈', '⭐', '🌙', '🐟', '🌸', '🚗', '⚽'];
export const COMMANDS = {
  1: [
    ['Ťukni na červené jablko.', ['🍎']], ['Ukaž zelené jablko.', ['🍏']], ['Pohlaď rybičku.', ['🐟']], ['Najdi hvězdu.', ['⭐']],
    ['Ťukni na balónek.', ['🎈']], ['Ukaž kytičku.', ['🌸']], ['Najdi auto.', ['🚗']], ['Ťukni na míč.', ['⚽']], ['Ukaž měsíc.', ['🌙']],
  ],
  2: [
    ['Ťukni nejdřív na hvězdu a potom na měsíc.', ['⭐', '🌙']], ['Ukaž obě jablka.', ['🍎', '🍏'], true],
    ['Dej rybičce kytičku: ťukni na kytičku a pak na rybičku.', ['🌸', '🐟']], ['Ťukni na míč, potom na auto.', ['⚽', '🚗']],
    ['Najdi věc, která létá, a pak měsíc.', ['🎈', '🌙']], ['Ukaž něco k jídlu, co je zelené.', ['🍏']],
  ],
};

// Krátké pohádky: věty a dvě otázky s odpověďmi (první je správná).
export const STORIES = [
  { title: 'Ježek a jablko', pic: '🦔🍎', text: ['Ježek Jirka šel do lesa.', 'Našel velké jablko.', 'Jablko si odnesl domů.', 'Doma ho snědl s maminkou.'],
    q: [['Co našel Jirka?', ['jablko', 'houbu', 'hrušku']], ['S kým jablko snědl?', ['s maminkou', 's tátou', 'sám']]] },
  { title: 'Sněhulák', pic: '⛄', text: ['Posypka a Kumula jdou na kopec.', 'Je zima a padá sníh.', 'Postaví sněhuláka.', 'Sněhulák má mrkev místo nosu.'],
    q: [['Co postavili?', ['sněhuláka', 'hrad', 'domeček']], ['Co má sněhulák místo nosu?', ['mrkev', 'jablko', 'kámen']]] },
  { title: 'Rybka Ríša', pic: '🐠', text: ['Rybka Ríša bydlí v potoce.', 'Ráno plave k mlýnu.', 'U mlýna potká kachničku Klárku.', 'Spolu si hrají na honěnou.'],
    q: [['Kde bydlí Ríša?', ['v potoce', 'na stromě', 'v domečku']], ['Koho potká u mlýna?', ['kachničku Klárku', 'lišku', 'sovu']]] },
  { title: 'Dračí narozeniny', pic: '🐲🎂', text: ['Drak Zapomněnec měl narozeniny.', 'Kamarádi mu upekli dort.', 'Na dortu bylo sedm svíček.', 'Drak je sfoukl jedním fouknutím.'],
    q: [['Co kamarádi upekli?', ['dort', 'chleba', 'rohlík']], ['Kolik bylo svíček?', ['sedm', 'pět', 'deset']]] },
];
