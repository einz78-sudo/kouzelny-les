// Průvodci zahradou, hvězdárnou a majákem. Vymyslela je Bibi, předlohy jsou v /avatary, výřezy dělá tools/vystrihat.py.
// Jména se teprve dozvíme: zatím je tu jen povolání. Až přijdou, přepiš NAME a věty invite a hello, jinde ve hře jméno není.
// Potom hlasy (VOICE_STYLE v js/speech.js, nahrávky) a ready: true. Dokud není ready, drží místo na ostrově mlha a jeho kartička není v Mém plánu. Ukázka si je otevře sama (window.ukazkaMist).
const NAME = { garden: 'Zahradnice', observatory: 'Hvězdář', lighthouse: 'Námořnice' };
const guide = (place, who, more) => ({ ready: false, who, name: NAME[place], pic: `img/pruvodci/${who}.webp`, diploma: `img/pruvodci/${who}.webp`, pose: { postoj: who, maluje: `${who}-dela`, napad: `${who}-napad`, premysli: `${who}-premysli`, odpociva: `${who}-spi` }, ...more });
export const GUIDES = {
  garden: guide('garden', 'zahradnice', {
    about: 'Zahradnice nosí na hlavě květináč. Naučí tě starat se o rostliny, o tělo i o to, jak se cítíš.',
    invite: 'Ahoj {jmeno}! Já jsem zahradnice. Pojď se mnou na zahradu. Něco si spolu zasadíme.',
    hello: 'Ahoj {jmeno}! Já jsem zahradnice.',
    body: 'Já mám srnčí uši, kopýtka a na hlavě květináč.', // lekce Moje tělo: čím se liší od Bibi
    day: 'Jídlo, pohyb i odpočinek. To potřebuje každý.', // lekce Můj den
  }),
  observatory: guide('observatory', 'hvezdar', {
    about: 'S hvězdářem se zkouší pokusy a pozorují hvězdy. V Akademii objevů zjistíš, proč je noc a co plave.',
    invite: 'Ahoj {jmeno}! Já jsem hvězdář. Pojď se mnou dělat pokusy a dívat se na hvězdy.',
    hello: 'Ahoj {jmeno}! Já jsem hvězdář.',
  }),
  lighthouse: guide('lighthouse', 'namornice', {
    about: 'Námořnice hlídá lodě z celého světa. Naučí tě číst mapu a pozdravit námořníky anglicky.',
    invite: 'Ahoj {jmeno}! Já jsem námořnice z majáku. Pojď nahoru, je odsud vidět celý svět!',
    hello: 'Ahoj {jmeno}! Vítej na majáku. Jsem námořnice a hlídám lodě.',
    step: 'Po mapě se chodí vždycky jen jeden krok na vedlejší políčko.', // lekce Mapa ostrova
    says: 'Ťukni na Poslechnout. Já ti to řeknu.', // lekce Pozdravy
  }),
};
export const guideReady = (place) => !GUIDES[place] || GUIDES[place].ready || !!window.ukazkaMist;
