// Průvodci zahradou, hvězdárnou a majákem. Vymyslela je Bibi, předlohy jsou v /avatary, výřezy dělá tools/vystrihat.py.
// Jména jsou jen tady (NAME) a ve větách about, invite a hello, jinde ve hře jméno není.
import { S } from './state.js';
import { bossBeaten } from './progress.js';

const NAME = { garden: 'Beáta', observatory: 'Harry', lighthouse: 'Locht' };
const FILE = { zahradnice: 'beata', hvezdar: 'harry', namornice: 'locht' };
const guide = (place, who, more) => ({ who, name: NAME[place], pic: `img/postavicky/${FILE[who]}-stoji.webp`, diploma: `img/postavicky/${FILE[who]}-stoji.webp`, pose: { postoj: who, maluje: `${who}-dela`, napad: `${who}-napad`, premysli: `${who}-premysli`, odpociva: `${who}-spi` }, ...more });
export const GUIDES = {
  garden: guide('garden', 'zahradnice', {
    about: 'Beáta nosí na hlavě květináč. Naučí tě starat se o rostliny, o tělo i o to, jak se cítíš.',
    invite: 'Ahoj {jmeno}! Já jsem Beáta. Pojď se mnou na zahradu. Něco si spolu zasadíme.',
    hello: 'Ahoj {jmeno}! Já jsem Beáta.',
    body: 'Já mám srnčí uši, kopýtka a na hlavě květináč.', // lekce Moje tělo: čím se liší od Bibi
    day: 'Jídlo, pohyb i odpočinek. To potřebuje každý.', // lekce Můj den
  }),
  observatory: guide('observatory', 'hvezdar', {
    about: 'S Harrym se zkouší pokusy a pozorují hvězdy. V Akademii objevů zjistíš, proč je noc a co plave.',
    invite: 'Ahoj {jmeno}! Já jsem Harry. Pojď se mnou dělat pokusy a dívat se na hvězdy.',
    hello: 'Ahoj {jmeno}! Já jsem Harry.',
  }),
  lighthouse: guide('lighthouse', 'namornice', {
    about: 'Locht hlídá lodě z celého světa. Naučí tě číst mapu a pozdravit námořníky anglicky.',
    invite: 'Ahoj {jmeno}! Já jsem Locht z majáku. Pojď nahoru, je odsud vidět celý svět!',
    hello: 'Ahoj {jmeno}! Vítej na majáku. Jsem Locht a hlídám lodě.',
    step: 'Po mapě se chodí vždycky jen jeden krok na vedlejší políčko.', // lekce Mapa ostrova
    says: 'Ťukni na Poslechnout. Já ti to řeknu.', // lekce Pozdravy
  }),
};
// Místa, která jsou zatím celá v mlze: nejde do nich vejít odnikud a v plánu dne nejsou. Uložený postup v nich zůstává.
// Otevřít místo = vyndat ho odsud. Ukázka si je otevře sama (window.ukazkaMist).
const MIST = ['garden', 'observatory', 'lighthouse'];
// Tahle místa z mlhy vystoupí, až hráčka porazí posledního strážce dané části lesa (přístav po Trolu Mostníkovi, počítá se v něm do dvaceti).
export const AFTER = { harbour: 'bridge' };
export const guideReady = (place) => !!window.ukazkaMist || (AFTER[place] ? S().settings.unlockAll || bossBeaten(AFTER[place]) : !MIST.includes(place));
