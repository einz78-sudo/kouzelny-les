# Kouzelný ostrov

Webová hra pro prvňáčky. Na jednom ostrově je Kouzelný les (čtení, psaní a počítání s Posypkou a Kumulou), Kouzelná galerie (malování s Muchomůrkou) a na náměstíčku tabule s plánem dne; další místa zatím drží mlha.
Montessori přístup, hraje se na iPadu (Safari → Sdílet → Přidat na plochu), funguje i offline.

- **Světlinka písmen** – malá tiskací písmena, párování s velkými, čtení slov, pohyblivá abeceda
- **Potůček psaní** – psací písmo prstem i Apple Pencil s kontrolou tahu
- **Houbový kopec čísel** – korálky, porovnávání, rozklad čísel, sčítání a odčítání do 10
- **Strážci lesa**, zvířátka, odznaky a **dílna**, kde si dítě samo vyrobí věci do domečku
- **Kouzelná galerie** – malování s Muchomůrkou: pastelka, štětec, guma, krok zpět; obrázky visí na stěně a zůstávají jen v iPadu
- **Omalovánka z fotky** – Bibi něco vyfotí, ťukne na to, ukáže, kde má oči a čumák, a hra z toho udělá obrysy; převod běží celý v iPadu a fotka se nikam neposílá ani neukládá
- **Plán dne** – dítě si vybere a seřadí tři kartičky (dvě pracovní), hotové samo odkládá; domeček a Palouček jsou na čas, který si předem zvolí
- **Rodičovský koutek** – podržet ⚙️ na mapě 3 vteřiny

Postup se ukládá jen v zařízení. Žádné účty, reklamy ani nákupy.

Úvodní ostrov je obrázek `img/ostrov.webp`; kde na něm co leží, je v `js/island.js`. Adresa webu a klíče uložených dat zůstávají `kouzelny-les`, aby nikomu nezmizel postup.

Malovaná pozadí galerie vznikají z předloh v `tools/`: `node tools/bake.js` (Playwright) je znovu vykreslí do `img/`.

Převod fotky (`js/photo/`) používá dvě hotové malé sítě: Informative Drawings na kresbu (MIT, běží přes ONNX Runtime Web) a MediaPipe magic_touch na výběr věci (Apache 2.0, `vendor/`). MediaPipe zůstává na verzi 0.10.21, protože novější verze odesílají statistiky.
