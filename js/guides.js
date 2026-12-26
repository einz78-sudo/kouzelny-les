// Průvodci zahradou, hvězdárnou a majákem. Šnek, sova a papoušek jsou jen zástupní: postavičky těchhle míst vymyslí Bibi.
// Výměna: 1. obrázky do img/ a pózy do js/puppet.js, 2. tady who, pic, pose, jméno a věty, 3. barva hlasu ve VOICE_STYLE (js/speech.js), 4. ready: true.
// Dokud není ready, drží místo na ostrově mlha a jeho kartička není v Mém plánu. Ukázka si je otevře sama (window.ukazkaMist).
export const GUIDES = {
  garden: {
    ready: false, who: 'snek', name: 'Šnek zahradník', pic: 'img/snek/stoji.webp', diploma: 'img/snek/zaleva.webp',
    pose: { postoj: 'snek', maluje: 'snek-zaleva', napad: 'snek-napad', premysli: 'snek-premysli', odpociva: 'snek-spi' },
    about: 'Šnek má na zádech květináč. Naučí tě starat se o rostliny, o tělo i o to, jak se cítíš.',
    invite: 'Ahoj {jmeno}! Já jsem šnek zahradník. Pojď se mnou na zahradu. Něco si spolu zasadíme.',
    hello: 'Ahoj {jmeno}! Já jsem šnek zahradník.',
    body: 'Já mám hlavu, dvě tykadla a jednu velkou nohu. Po ní lezu.', // lekce Moje tělo: čím se liší od Bibi
    day: 'Jídlo, pohyb i odpočinek. Víc šnek nepotřebuje.', // lekce Můj den
  },
  observatory: {
    ready: false, who: 'sova', name: 'Sova', pic: 'img/sova/stoji.webp', diploma: 'img/sova/ukazuje.webp',
    pose: { postoj: 'sova', maluje: 'sova-ukazuje', napad: 'sova-napad', premysli: 'sova-premysli', odpociva: 'sova-spi' },
    about: 'Se sovou se zkouší pokusy a pozorují hvězdy. V Akademii objevů zjistíš, proč je noc a co plave.',
    invite: 'Ahoj {jmeno}! Já jsem sova. Pojď se mnou dělat pokusy a dívat se na hvězdy.',
    hello: 'Ahoj {jmeno}! Já jsem sova.', // sovin den a noc v lekci Den a noc (js/modules/skydaylesson.js) platí jen pro noční zvíře
  },
  lighthouse: {
    ready: false, who: 'papousek', name: 'Papoušek', pic: 'img/majak/papousek-stoji.webp', diploma: 'img/majak/papousek-mluvi.webp',
    pose: { postoj: 'papousek', maluje: 'papousek-mluvi', napad: 'papousek-raduje', premysli: 'papousek-premysli', odpociva: 'papousek-spi' },
    about: 'Papoušek hlídá lodě z celého světa. Naučí tě číst mapu a pozdravit námořníky anglicky.',
    invite: 'Ahoj {jmeno}! Já jsem papoušek z majáku. Pojď nahoru, je odsud vidět celý svět!',
    hello: 'Ahoj {jmeno}! Vítej na majáku. Jsem papoušek a hlídám lodě.',
    step: 'Papoušek udělá vždycky jen jeden krok na vedlejší políčko.', // lekce Mapa ostrova
    says: 'Ťukni na Poslechnout. Papoušek ti to řekne.', // lekce Pozdravy
  },
};
export const guideReady = (place) => !GUIDES[place] || GUIDES[place].ready || !!window.ukazkaMist;
