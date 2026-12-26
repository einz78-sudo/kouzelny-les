// Druhý pád křestního jména pro nápis „Obchod u Bibi“. Co se nedá určit, zůstane v prvním pádě.
const SAME = ['ester', 'dagmar', 'karin', 'ingrid', 'carmen', 'miriam', 'ruth', 'rút', 'nikol', 'nicol', 'nicole', 'vivien', 'elizabeth', 'judit', 'edit', 'noemi', 'doris', 'iris', 'sharon', 'megan', 'michelle'];
const IRREGULAR = { zdeněk: 'Zdeňka', karel: 'Karla', pavel: 'Pavla', havel: 'Havla', petr: 'Petra', jiří: 'Jiřího', lea: 'Ley', andrea: 'Andrey' };
export function genitive(raw) {
  const first = (raw || '').trim().split(/\s+/)[0]; if (!first) return ''; const name = first[0].toUpperCase() + first.slice(1); const low = name.toLowerCase(); const cut = (n, end) => name.slice(0, -n) + end;
  if (IRREGULAR[low]) return IRREGULAR[low]; if (SAME.includes(low)) return name;
  if (/ia$/.test(low)) return cut(1, 'e'); // Julia, Sofia
  if (/[ťďň]a$/.test(low)) return cut(2, { ť: 'ti', ď: 'di', ň: 'ni' }[low.at(-2)]); // Káťa, Naďa, Soňa
  if (/[žščřcj]a$/.test(low)) return cut(1, 'i'); // Nataša, Mája
  if (/a$/.test(low)) return cut(1, 'y'); if (/o$/.test(low)) return cut(1, 'a');
  if (/ek$/.test(low)) return cut(2, 'ka'); if (/ec$/.test(low)) return cut(2, 'ce'); // Marek, Vavřinec
  if (/[žščřcjsxz]$/.test(low)) return `${name}e`; if (/[bdfghklmnprtv]$/.test(low)) return `${name}a`; // Tomáš, Jakub
  return name;
}
export const shopName = (name) => (genitive(name) ? `Obchod u ${genitive(name)}` : 'Můj obchůdek');

// Pátý pád pro oslovení na obrazovce: „Ahoj Aničko!“, „výborně, Marku!“
const CALL = { petr: 'Petře', karel: 'Karle', pavel: 'Pavle', havel: 'Havle', zdeněk: 'Zdeňku' };
export function vocative(raw, boy) {
  const name = (raw || '').trim(); const low = name.toLowerCase(); if (/\s/.test(name) || !name) return name;
  if (/a$/.test(low)) return `${name.slice(0, -1)}o`; if (!boy) return name; // Lucie, Ester, Nikol i Bibi zůstanou
  if (CALL[low]) return CALL[low]; if (/[aeiouyáéíóúůýě]$/.test(low)) return name; // Jiří, Hugo
  if (/ek$/.test(low)) return `${name.slice(0, -2)}ku`; if (/ec$/.test(low)) return `${name.slice(0, -2)}če`; // Marek, Vavřinec
  if (/[kgh]$/.test(low)) return `${name}u`; if (/[žščřcjsxzlťďň]$/.test(low)) return `${name}i`; // Dominik, Vojtěch; Tomáš, Daniel
  return `${name}e`; // Jakub, Adam, Jan
}
