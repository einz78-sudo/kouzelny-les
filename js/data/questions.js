// Otázky do výpravy po ostrově: každá lekce mimo les má jednu a odpověď na ni Bibi v lekci zjistí sama. Klíč = místo na ostrově (js/island.js) → id lekce.
// Otázka nesmí prozradit odpověď a říká ji průvodce místa. Nová lekce = nová otázka sem. Les má svoje otázky v ASK (js/modules/letter.js).
export const QUESTIONS = {
  gallery: {
    mix: 'Jak vyrobit zelenou, když máš jen modrou a žlutou?', more: 'Kde se vezme hnědá, když v duze není?', shade: 'Jak udělat z jedné barvy světlou i tmavou?', warm: 'Může být barva teplá nebo studená?',
    hatch: 'Jak nakreslit stín obyčejnou tužkou?', shapes: 'Dá se kočka nakreslit z kruhů a trojúhelníků?', water: 'Co udělá barva na mokrém papíru?', faces: 'Jak poznáš z obrázku, že má někdo radost?',
    print: 'Čím vším se dá tisknout?', mirror: 'Proč má motýl obě křídla stejná?',
  },
  gazebo: {
    ticho: 'Co uslyšíš, když jsou všichni potichu?', rytmus: 'Proč se při písničce chce tleskat?', vyska: 'Proč ptáček zpívá vysoko a medvěd bručí hluboko?', jmena: 'Mají tóny svoje jména?',
    noty: 'Jak se dá napsat rytmus na papír?', osnova: 'Proč noty bydlí na pěti linkách?', pisnicky: 'Zahraješ písničku jen podle not?', takt: 'Jak poznáš, kdy se tančí valčík?',
    sila: 'Kdy má hudba šeptat a kdy křičet?', nalada: 'Umí být písnička smutná i beze slov?', nastroje: 'Poznáš nástroj, i když ho nevidíš?', moje: 'Jak vznikne úplně nová písnička?',
  },
  observatory: {
    plave: 'Co se ve vodě potopí a co ne?', magnet: 'Co všechno magnet přitáhne?', stin: 'Kde se bere stín?', voda: 'Kam zmizí led, když roztaje?', den: 'Kam se v noci schová slunce?',
    mesic: 'Proč Měsíc není pořád kulatý?', planety: 'Která planeta je největší?', souhvezdi: 'Jaké obrázky se schovávají ve hvězdách?', obdobi: 'Proč je někdy léto a někdy zima?',
  },
  harbour: {
    vymena: 'Čím se platilo, když nebyly peníze?', mince: 'Která mince má větší cenu?', rozmena: 'Kolik malých mincí je v jedné velké?', platba: 'Poznáš, kolik korun máš v ruce?', cenovky: 'Jak poznáš, co kolik stojí?',
    vraceni: 'Proč ti v obchodě někdy vrátí peníze?', potrebuju: 'Co opravdu potřebuješ a co jenom chceš?', seznam: 'Jak v obchodě na nic nezapomenout?', sklenice: 'Co všechno se dá s penězi udělat?',
    odkud: 'Odkud se berou peníze?', obchudek: 'Jak se stará o vlastní obchůdek?',
    pujcka: 'Co slíbíš, když si něco půjčíš?', banka: 'Kde mohou mince počkat, než na něco našetříš?',
  },
  garden: {
    zive: 'Jak poznáš, co je živé?', rust: 'Co se děje se semínkem pod zemí?', casti: 'K čemu má rostlina kořen?', potreby: 'Co má rostlina k obědu?', pomocnici: 'Kdo pomáhá zahradě, když se nikdo nedívá?',
    telo: 'K čemu máš v těle kosti?', smysly: 'Čím vším poznáváš svět?', den: 'Co tvoje tělo potřebuje každý den?', pocity: 'Jak se pozná, co kdo cítí?', pomoc: 'Co pomůže, když je někomu smutno?',
  },
  lighthouse: {
    mapa: 'Jak najdeš poklad podle mapy?', zeme: 'Je na světě víc země, nebo víc moře?', svetadily: 'Kolik má Země světadílů?', evropa: 'Kde na mapě je Česko?', pozdravy: 'Jak pozdravíš námořníka z daleké země?',
    barvy: 'Jak se anglicky řekne červená?', zvirata: 'Jak se anglicky jmenuje pes?', prosim: 'Jak anglicky poděkuješ?',
  },
};
