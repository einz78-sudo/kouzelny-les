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
