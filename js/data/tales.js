// Slova do vlastní pohádky. Každé slovo se dá přečíst a hned je vidět na obrázku. Všechno se hodí ke všemu.
export const WHO = {
  drak: { t: 'drak', with: 's drakem', pic: ['boss', 'drak'] },
  skritek: { t: 'skřítek', with: 'se skřítkem', pic: ['boss', 'skritek'] },
  medved: { t: 'medvěd', with: 's medvědem', pic: ['boss', 'brucoun'] },
  liska: { t: 'liška', with: 's liškou', pic: ['pet', 'fanynka'] },
  lev: { t: 'lev', with: 'se lvem', pic: ['pet', 'leo'] },
  kumula: { t: 'Kumula', with: 's Kumulou', char: 'kumula' },
  ja: { t: '{jmeno}', char: 'holka' }, // hráčka sama, jen když je zadané jméno; pro kluka zatím není postavička
};
export const DOES = { spi: 'spí', tanci: 'tančí', leta: 'létá', skace: 'skáče', kouzli: 'kouzlí', ji: 'jí dort' };
export const WHERE = { les: 'v lese', hrad: 'na hradě', mesic: 'na měsíci', voda: 'pod vodou', led: 'na ledu' };
export const WHEN = { rano: 'ráno', noc: 'v noci', dest: 'když prší,' };
// Pořadí slov ve větě podle úrovně.
export const ORDER = { 1: ['who', 'does', 'where'], 2: ['when', 'does', 'who', 'with', 'where'] };
export const ASK = { who: 'Kdo?', does: 'Co dělá?', where: 'Kde?', when: 'Kdy?', with: 'S kým?' };
