// Mazlíčci z Paloučku. Každý je zamotaný v trní a dítě ho vysvobodí v záchranné výpravě (malý boss fight).
// Jméno začíná stejným písmenkem jako zvířátko (Zdendacz 2026-12-25). Klíče id zůstávají, jsou v uloženém postupu.
// Na celou 1. třídu je zvířátek 20: 8 v podzimním lese, 6 v zimním a 6 v jarním.
// Mládě vyroste, když se otevře další kapitola lesa (ch = kapitola, kde se zvířátko zachraňuje).
export const PETS = [
  { id: 'leo', ch: 1, e: '🦁', name: 'lvíček Leo', node: 'r-rescue-0', why: 'za písmenka a, m, l, o', line: 'Ahoj! Já jsem lvíček Leo. Leo začíná na el, jako lev!' },
  { id: 'pepik', ch: 1, e: '🐶', name: 'pejsek Pepík', node: 'r-rescue-2', why: 'za písmenka u, p, v, n', line: 'Haf! Já jsem pejsek Pepík. Pepík začíná na pé!' },
  { id: 'fanynka', ch: 1, e: '🦊', name: 'liška Líza', node: 'r-rescue-5', why: 'za písmenka y, f, g, ch', line: 'Ahoj! Já jsem liška Líza. Líza začíná na el, jako liška!' },
  { id: 'zofka', ch: 1, e: '🐢', name: 'želvička Žofka', node: 'r-rescue-6', why: 'za písmenka š, ž, č, ř', line: 'Ahoj! Já jsem želvička Žofka. Žofka začíná na žet!' },
  { id: 'aja', ch: 1, e: '🦆', name: 'kachnička Klárka', node: 'w-rescue-1', why: 'za psací písmenka e a l', line: 'Kvák! Já jsem kachnička Klárka. Moc hezky píšeš!' },
  { id: 'risa', ch: 1, e: '🐠', name: 'rybka Ríša', node: 'w-rescue-2', why: 'za psací písmenka a, m, n', line: 'Blub! Já jsem rybka Ríša. Děkuju za krásná písmenka!' },
  { id: 'verka', ch: 1, e: '🐿️', name: 'veverka Věrka', node: 'm-rescue-1', why: 'za sbírání hub', line: 'Ahoj! Já jsem veverka Věrka. Taky ráda počítám oříšky!' },
  { id: 'paja', ch: 1, e: '🐼', name: 'panda Pája', node: 'm-rescue-3', why: 'za odčítání', line: 'Ahoj! Já jsem panda Pája. Snědla jsem tři bambusy a zbyly mi dva!' },
  { id: 'sofie', ch: 2, e: '🦉', name: 'sovička Sofie', node: 'l-rescue-1', why: 'za první slabiky', line: 'Hú hú! Já jsem sovička Sofie. So-fi-e, to jsou tři slabiky!' },
  { id: 'kuba', ch: 2, e: '🐰', name: 'králíček Kuba', node: 'l-rescue-2', why: 'za dlouhá slova', line: 'Ahoj! Já jsem králíček Kuba. Ku-ba, dvě slabiky, hop!' },
  { id: 'dobik', ch: 2, e: '🦔', name: 'ježek Jirka', node: 'mi-rescue-1', why: 'za psací c, s, r, v, y, j', line: 'Ahoj! Já jsem ježek Jirka. Jirka začíná na jé, jako ježek!' },
  { id: 'tonda', ch: 2, e: '🐧', name: 'tučňáček Tonda', node: 'mi-rescue-2', why: 'za psací d až z', line: 'Ahoj! Já jsem tučňáček Tonda. Na sněhu píšu písmenka nožičkama!' },
  { id: 'jenik', ch: 2, e: '🦌', name: 'jelínek Jeník', node: 'b-rescue-1', why: 'za čísla do dvaceti', line: 'Ahoj! Já jsem jelínek Jeník. Mám dvanáct výsadů na parozích, deset a dva!' },
  { id: 'misa', ch: 2, e: '🐻‍❄️', name: 'medvídek Míša', node: 'b-rescue-2', why: 'za sčítání do dvaceti', line: 'Ahoj! Já jsem lední medvídek Míša. Mám rád sníh a počítání!' },
  { id: 'zuzka', ch: 3, e: '🦓', name: 'zebra Zuzka', node: 'c-rescue-1', why: 'za čtení vět', line: 'Ahoj! Já jsem zebra Zuzka. Mám pruhy jako řádky v knížce!' },
  { id: 'emil', ch: 3, e: '🦋', name: 'motýlek Matýsek', node: 'c-rescue-2', why: 'za pohádky', line: 'Ahoj! Já jsem motýlek Matýsek. Poletím s tebou do každé pohádky!' },
  { id: 'bara', ch: 3, e: '🐝', name: 'včelka Vendulka', node: 't-rescue-1', why: 'za spojená slova', line: 'Bzzz! Já jsem včelka Vendulka. Písmenka spojuješ jako já kytičky!' },
  { id: 'cipik', ch: 3, e: '🐤', name: 'kuřátko Kvído', node: 't-rescue-2', why: 'za opisování slov', line: 'Píp! Já jsem kuřátko Kvído. Napíšeš mi dopis?' },
  { id: 'olinka', ch: 3, e: '🐑', name: 'ovečka Olinka', node: 'k-rescue-1', why: 'za hodiny a tvary', line: 'Bé! Já jsem ovečka Olinka. V pět hodin mám večeři, sladký jetel!' },
  { id: 'gabinka', ch: 3, e: '🦒', name: 'žirafka Žaneta', node: 'k-rescue-2', why: 'za slovní úlohy', line: 'Ahoj! Já jsem žirafka Žaneta. Dohlédnu až na hodiny na věži!' },
];

export const petForNode = (nodeId) => PETS.find((p) => p.node === nodeId) || null;

export const FOODS = [
  { id: 'jablko', e: '🍎', name: 'jablíčko' },
  { id: 'mrkev', e: '🥕', name: 'mrkvička' },
  { id: 'jahoda', e: '🍓', name: 'jahůdka' },
  { id: 'pusinka', e: '🍥', name: 'pusinka' },
];

// Ozdoby pro mazlíčky (vyrábějí se v dílně)
export const HATS = [
  { id: 'masle', e: '🎀', name: 'Mašlička' },
  { id: 'kytka', e: '🌸', name: 'Kytička za ucho' },
  { id: 'korunka', e: '👑', name: 'Korunka' },
  { id: 'klobouk', e: '🎩', name: 'Klobouček' },
  { id: 'cepice', e: '🧢', name: 'Kšiltovka' },
];

export const FEEDS_PER_DAY = 3;
