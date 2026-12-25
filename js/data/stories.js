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
    ['Myš má sýr.', '🐭🧀', ['🐭🍞', '🐈🧀']],
    ['Koza jí seno.', '🐐🌾', ['🐐🍎', '🐄🌾']],
    ['Včela letí na tulipán.', '🐝🌷', ['🐝🍯', '🦋🌷']],
    ['Had leží u stanu.', '🐍⛺', ['🐍🏠', '🐸⛺']],
    ['Babička má deštník.', '👵☂️', ['👴☂️', '👵🎁']],
    ['Dědeček má klíč.', '👴🔑', ['👴🎁', '👵🔑']],
    ['Holka jí zmrzlinu.', '👧🍦', ['👧🍕', '👦🍦']],
    ['Kluk hraje na buben.', '👦🥁', ['👦🎈', '👧🥁']],
    ['Ježek najde houbu.', '🦔🍄', ['🦔🍎', '🐿️🍄']],
    ['Raketa letí k měsíci.', '🚀🌙', ['🚀⭐', '✈️🌙']],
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
    ['Veverka si nese velký oříšek.', '🐿️🌰', ['🐿️🍄', '🦔🌰']],
    ['Babička upekla čerstvý chléb.', '👵🍞', ['👵🎂', '👴🍞']],
    ['Robot nese těžký dárek.', '🤖🎁', ['🤖🔑', '🧸🎁']],
    ['Zajíc si pochutnal na mrkvi.', '🐇🥕', ['🐇🍓', '🐐🥕']],
    ['Nad řekou je krásná duha.', '🏞️🌈', ['🏞️🌙', '🏰🌈']],
    ['V noci svítí měsíc nad hradem.', '🌙🏰', ['☀️🏰', '🌙🏠']],
    ['Sova ve dne spí a nečte.', '🦉💤', ['🦉📖', '🐈💤']],
    ['Letadlo letí nad velkým městem.', '✈️🏙️', ['✈️🌊', '🚀🏙️']],
  ],
};

// Montessori příkazové kartičky: přečti a udělej. targets = na co ťuknout (popořadě; true = na pořadí nezáleží).
export const BOARD = ['🍎', '🍏', '🎈', '⭐', '🌙', '🐟', '🌸', '🚗', '⚽'];
export const COMMANDS = {
  1: [
    ['Ťukni na červené jablko.', ['🍎']], ['Ukaž zelené jablko.', ['🍏']], ['Pohlaď rybičku.', ['🐟']], ['Najdi hvězdu.', ['⭐']],
    ['Ťukni na balónek.', ['🎈']], ['Ukaž kytičku.', ['🌸']], ['Najdi auto.', ['🚗']], ['Ťukni na míč.', ['⚽']], ['Ukaž měsíc.', ['🌙']],
    ['Najdi něco, co plave.', ['🐟']], ['Ukaž jablko, které není zelené.', ['🍎']], ['Najdi věc, která jezdí po silnici.', ['🚗']],
  ],
  2: [
    ['Ťukni nejdřív na hvězdu a potom na měsíc.', ['⭐', '🌙']], ['Ukaž obě jablka.', ['🍎', '🍏'], true],
    ['Dej rybičce kytičku: ťukni na kytičku a pak na rybičku.', ['🌸', '🐟']], ['Ťukni na míč, potom na auto.', ['⚽', '🚗']],
    ['Najdi věc, která létá, a pak měsíc.', ['🎈', '🌙']], ['Ukaž něco k jídlu, co je zelené.', ['🍏']],
    ['Ukaž dvě věci, které jsou v noci na obloze.', ['⭐', '🌙'], true], ['Ťukni na rybičku, ale ještě před tím na míč.', ['⚽', '🐟']],
    ['Nejdřív najdi měsíc, potom kytičku a nakonec auto.', ['🌙', '🌸', '🚗']], ['Ukaž balónek, hvězdu a míč. Na pořadí nezáleží.', ['🎈', '⭐', '⚽'], true],
  ],
};

// Krátké pohádky: věty a tři otázky s odpověďmi (první je správná).
export const STORIES = [
  { title: 'Ježek a jablko', pic: '🦔🍎', text: ['Ježek Jirka šel do lesa.', 'Našel velké jablko.', 'Jablko si odnesl domů.', 'Doma ho snědl s maminkou.'],
    q: [['Co našel Jirka?', ['jablko', 'houbu', 'hrušku']], ['S kým jablko snědl?', ['s maminkou', 's tátou', 'sám']], ['Kam Jirka šel?', ['do lesa', 'do školy', 'k vodě']]] },
  { title: 'Sněhulák', pic: '⛄', text: ['Posypka a Kumula jdou na kopec.', 'Je zima a padá sníh.', 'Postaví sněhuláka.', 'Sněhulák má mrkev místo nosu.'],
    q: [['Co postavili?', ['sněhuláka', 'hrad', 'domeček']], ['Co má sněhulák místo nosu?', ['mrkev', 'jablko', 'kámen']], ['Jaké je počasí?', ['padá sníh', 'svítí slunce', 'prší']]] },
  { title: 'Rybka Ríša', pic: '🐠', text: ['Rybka Ríša bydlí v potoce.', 'Ráno plave k mlýnu.', 'U mlýna potká kachničku Klárku.', 'Spolu si hrají na honěnou.'],
    q: [['Kde bydlí Ríša?', ['v potoce', 'na stromě', 'v domečku']], ['Koho potká u mlýna?', ['kachničku Klárku', 'lišku', 'sovu']], ['Kdy plave k mlýnu?', ['ráno', 'večer', 'v noci']]] },
  { title: 'Dračí narozeniny', pic: '🐲🎂', text: ['Drak Zapomněnec měl narozeniny.', 'Kamarádi mu upekli dort.', 'Na dortu bylo sedm svíček.', 'Drak je sfoukl jedním fouknutím.'],
    q: [['Co kamarádi upekli?', ['dort', 'chleba', 'rohlík']], ['Kolik bylo svíček?', ['sedm', 'pět', 'deset']], ['Kdo měl narozeniny?', ['drak', 'skřítek', 'medvěd']]] },
  { title: 'Čepice na stromě', pic: '🧢🌳', text: ['Venku foukal silný vítr.', 'Vítkovi uletěla čepice.', 'Spadla vysoko na strom.', 'Veverka mu ji shodila dolů.'],
    q: [['Kam čepice spadla?', ['na strom', 'do vody', 'na střechu']], ['Kdo Vítkovi pomohl?', ['veverka', 'sova', 'táta']], ['Proč čepice uletěla?', ['foukal vítr', 'padal sníh', 'vzala ji sova']]] },
  { title: 'Medvěd a včely', pic: '🐻🐝', text: ['Medvěd se na jaře probudil.', 'Měl velký hlad.', 'Včely mu daly misku medu.', 'Medvěd jim za to zasadil květiny.'],
    q: [['Kdy se medvěd probudil?', ['na jaře', 'v zimě', 'na podzim']], ['Co mu daly včely?', ['med', 'mléko', 'maliny']], ['Jak medvěd poděkoval?', ['zasadil květiny', 'upekl koláč', 'zazpíval']]] },
  { title: 'Noc ve stanu', pic: '⛺🌙', text: ['Děti spaly ve stanu.', 'V noci slyšely divný zvuk.', 'Táta posvítil baterkou.', 'Byl to jen ježek, který hledal večeři.'],
    q: [['Kde děti spaly?', ['ve stanu', 'v autě', 'v posteli']], ['Kdo dělal divný zvuk?', ['ježek', 'medvěd', 'vítr']], ['Co ježek hledal?', ['večeři', 'kamaráda', 'baterku']]] },
  { title: 'Cesta vlakem', pic: '🚂👵', text: ['Babička a Anička jely vlakem.', 'Z okna viděly řeku a starý hrad.', 'Vlak zastavil u lesa.', 'Tam na ně čekal dědeček se psem.'],
    q: [['Čím jely?', ['vlakem', 'autem', 'lodí']], ['Co viděly z okna?', ['řeku a hrad', 'moře a loď', 'velké město']], ['Kdo na ně čekal?', ['dědeček se psem', 'teta s kočkou', 'táta s autem']]] },
];
