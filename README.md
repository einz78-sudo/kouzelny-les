# Kouzelný ostrov

Webová hra pro prvňáčky. Na jednom ostrově je Kouzelný les (čtení, psaní a počítání s Posypkou a Kumulou), Kouzelná galerie (malování s Muchomůrkou), Hudební altán (hraní a základy hudby s Hraníkem), Zahrada (rostliny, tělo a pocity se šnekem) a na náměstíčku tabule s plánem dne; další místa zatím drží mlha.
Montessori přístup, hraje se na iPadu (Safari → Sdílet → Přidat na plochu), funguje i offline.

- **Světlinka písmen** – malá tiskací písmena, párování s velkými, čtení slov, pohyblivá abeceda
- **Potůček psaní** – psací písmo prstem i Apple Pencil s kontrolou tahu
- **Houbový kopec čísel** – korálky, porovnávání, rozklad čísel, sčítání a odčítání do 10
- **Strážci lesa**, zvířátka, odznaky a **dílna**, kde si dítě samo vyrobí věci do domečku
- **Kouzelná galerie** – malování s Muchomůrkou: pastelka, štětec, guma, krok zpět; obrázky visí na stěně a zůstávají jen v iPadu
- **Hudební altán** – hraní na paví xylofon s Hraníkem a Hudební akademie s dvanácti lekcemi od poslouchání přes rytmus, noty a písničky po vlastní skladbu. Lekce otevírají v altánu další věci: triangl, bubínek, nahrávání, zápis do not, Zpěvník, Kapelu (nástroj, akordy, síla, tempo, doprovod) a Skladatelnu. Lekce jsou v `js/data/music.js` a `js/modules/musiclessons.js`, noty a hraní podle not v `js/notes.js`, písničky v `js/data/songs.js`; xylofon, triangl a bubínek počítá `js/tones.js` (Web Audio), ostatní nástroje v `js/instruments.js` jsou nahrávky ze souboru `audio/hudba/nastroje.mp3`, který skládá `tools/nastroje.py`. Mix (`js/mixer.js`) skládá dohromady rytmus, basu, akordy a melodii. Sál, pódium, stojan na noty a domek akademie kreslí `tools/art-music.js`, jen je vykreslí `node tools/bake.js hudba/`. Obrázky kamenů vystřihuje `tools/xylofon.py`
- **Zahrada** – vlastní záhon a Zahradní akademie s deseti lekcemi o rostlinách, těle a pocitech. Lekce otevírají další věci v zahradě: semínka, popisky, skleník, hmyzí domeček, strašáka, bylinky, houpačku, tiché místo a kytici. Seznam lekcí je v `js/data/garden.js` a `js/modules/gardenlessons.js`, společné druhy úloh v `js/gardenkit.js`, kresby v `js/garden-art.js`; velké obrázky a šneka kreslí `tools/art-garden.js` přes `node tools/bake.js zahrada/` a `snek/`. Co Bibi vybere v lekcích o pocitech, se nikam neukládá.
- **Maják** (ukázka, na webu zatím není) – ochoz s loděmi a Námořní škola papouška: čtyři lekce o mapách a světě, čtyři z angličtiny. Každá lekce otevře na ochozu věc k volnému hraní. Lekce jsou v `js/data/lighthouse.js` a `js/modules/`, ochoz v `js/lighthouse.js`, společné pomůcky v `js/lightkit.js`, vzhled v `css/majak.css`. Mapy v `js/data/geo.js` vyrábí `node tools/mapy.mjs` z dat Natural Earth (volné dílo), obrázky kreslí `tools/art-lighthouse.js`, jen je vykreslí `node tools/bake.js majak/`
- **Omalovánka z fotky** – Bibi něco vyfotí, ťukne na to, ukáže, kde má oči a čumák, a hra z toho udělá obrysy; převod běží celý v iPadu a fotka se nikam neposílá ani neukládá
- **Plán dne** – dítě si vybere a seřadí tři kartičky (dvě pracovní), hotové samo odkládá; domeček a Palouček jsou na čas, který si předem zvolí
- **Rodičovský koutek** – podržet ⚙️ na mapě 3 vteřiny; přehled ukazuje, co jde samo, co se plete a co dlouho odpočívá (`js/overview.js`)
- **Pracovní listy** – psaní, čtení a počítání na A4 (`js/sheets.js`); PDF vzniká přímo v iPadu

Postup se ukládá jen v zařízení. Žádné účty, reklamy ani nákupy.

Úvodní ostrov je obrázek `img/ostrov.webp`; kde na něm co leží, je v `js/island.js`. Adresa webu a klíče uložených dat zůstávají `kouzelny-les`, aby nikomu nezmizel postup.

Postavičky, zvířátka, věci do domečku a krajiny Podzimního lesa jsou malované obrázky v `img/`. Z obrázků vygenerovaných v Gemini je vystřihuje `tools/vystrihat.py` (Bibi, Kumula, Posypka, zvířátka, věci) a připravuje `tools/krajiny.py` (mapa, cestičky, Palouček, pokoj); potřebují Python s Pillow, numpy a scipy. Pohyb postaviček je v `js/puppet.js`: `doll(kdo, nálada)` a `petDoll(id)`.

Malovaná pozadí galerie vznikají z předloh v `tools/`: `node tools/bake.js` (Playwright) je znovu vykreslí do `img/`.

Převod fotky (`js/photo/`) používá dvě hotové malé sítě: Informative Drawings na kresbu (MIT, běží přes ONNX Runtime Web) a MediaPipe magic_touch na výběr věci (Apache 2.0, `vendor/`). MediaPipe zůstává na verzi 0.10.21, protože novější verze odesílají statistiky.

Housle, flétna, trubka, kytara a klavír v Hudebním altánu: nahrávky z [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments), Nicholaus P. Brosowsky, licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), upravené (zkrácené, doladěné a srovnané na stejnou hlasitost).

## Načítání

- `index.html` vyjmenovává všechny moduly (`modulepreload`); nový soubor v `js/` se přidává tam i do `FILES` v `sw.js`. Přehled a pracovní listy se načítají až v Rodičovském koutku, jsou jen ve `FILES`.
- `js/preload.js` po prvním zobrazení tiše stáhne obrázky dalších míst, teprve potom se hra uloží do iPadu (`sw.js`).
- Uložené obrázky se berou rovnou z iPadu. **Změněný obrázek proto potřebuje nové jméno souboru**, jinak se při prvním otevření nové verze ukáže starý.
