// Oslovení hráče. Texty ve hře jsou psané pro holku, pro kluka se převedou tady: „našla jsi“ → „našel jsi“.
// Příčestí u jsi, sis, ses, bys se převádějí pravidlem, ostatní slova o hráči jsou vyjmenovaná. Postavičky, které mluví samy o sobě („ráda počítám“), zůstanou.
const HE = (w) => w.replace(/šla$/, 'šel').replace(/la$/, 'l');
const L = 'a-záčďéěíňóřšťúůýž';
const AFTER = new RegExp(`(?<![${L}])(jsi|sis|ses|bys|kdybys)((?: [${L}]+)*?) ([${L}]+la)(?![${L}])`, 'gi'); // „co jsi napsala“, jen do nejbližší čárky
const BEFORE = new RegExp(`(?<![${L}])([${L}]+la) (jsi|sis|ses|bys)(?![${L}])`, 'gi'); // „napsala jsi“
const WORDS = [
  ['Objednala sis anglicky a poděkovala', 'Objednal sis anglicky a poděkoval'], ['kdybys byla úplně malá', 'kdybys byl úplně malý'],
  ['Jsi opravdová prvňačka', 'Jsi opravdový prvňák'], ['Jsi skladatelka', 'Jsi skladatel'], ['Šikovná nákupčí', 'Šikovný nákupčí'], ['Šikovná hodinářka', 'Šikovný hodinář'],
  ['a za kolik prodala', 'a za kolik prodal'], ['Kamarádka skřítka', 'Kamarád skřítka'], ['máš ráda', 'máš rád'], ['máš třeba ráda', 'máš třeba rád'], ['nejsi jistá', 'nejsi jistý'], ['nebudeš jistá', 'nebudeš jistý'],
  ['úplně sama', 'úplně sám'], ['Napiš ho sama', 'Napiš ho sám'], ['si ji sama', 'si ji sám'], ['vyrobila sama', 'vyrobil sám'], ['vyrobil sama', 'vyrobil sám'], ['musíš sama', 'musíš sám'],
  ['obličej sama', 'obličej sám'], ['složit sama', 'složit sám'], ['vybrat sama', 'vybrat sám'], ['vybírej sama', 'vybírej sám'], ['zkoušet sama', 'zkoušet sám'], ['namíchej sama', 'namíchej sám'],
  ['Řekni to sama', 'Řekni to sám'], ['být chvíli sama', 'být chvíli sám'],
];
export function boy(t) {
  if (!/la|sama|jistá|ráda|prvňačka|Šikovná|Kamarádka/.test(t)) return t;
  for (const [a, b] of WORDS) t = t.replaceAll(a, b);
  return t.replace(BEFORE, (_, w, j) => `${HE(w)} ${j}`).replace(AFTER, (_, j, mid, w) => `${j}${mid} ${HE(w)}`);
}

// Postavička holčičky má jméno Bibi jen v její vlastní hře, u ostatních dětí je to prostě holčička.
const GIRL = [['Slož Bibi ', 'Slož holčičce '], ['Bibi skáče', 'Holčička skáče'], ['dělá Bibi ', 'dělá holčička '], ['Bibi', 'holčička']];
export const girlName = (t) => (t.includes('Bibi') ? GIRL.reduce((s, [a, b]) => s.replaceAll(a, b), t) : t);

// Oslovení jménem se nahrát nedá (nahrávky říkají „Bibi“), proto se ostatním dětem jméno jen napíše a hlas ho vynechá.
export const CALLED = /(,? )\{jmeno\}(?=[!.,?])/g; // jméno jako oslovení, ne uprostřed věty
export const nameless = (t) => t.replace(CALLED, '');
