// Písničky pro Hudební akademii a zpěvník v altánu. Tón je číslo kamene 0 až 7 (C až horní C), za dvojtečkou délka v dobách.
// Vejdou se na osm kamenů. lines = řádky, jak se hrají za sebou, m = kolik dob má takt.
export const SONGS = [
  { id: 'ovcaci', name: 'Ovčáci, čtveráci', m: 4, beat: 0.46, lines: ['0 2 4:2 0 2 4:2', '2 2 1 2 3 1:3', '2 2 1 2 3 1:3', '2:2 1:2 0:4'] },
  { id: 'hvezdicka', name: 'Písnička o hvězdičce', m: 4, beat: 0.5, lines: ['0 0 4 4 5 5 4:2', '3 3 2 2 1 1 0:2', '4 4 3 3 2 2 1:2', '4 4 3 3 2 2 1:2', '0 0 4 4 5 5 4:2', '3 3 2 2 1 1 0:2'] },
  { id: 'skakal', name: 'Skákal pes', m: 4, beat: 0.4, lines: ['4 4 2:2 4 4 2:2', '4 4 5 4 3:4', '3 3 1:2 3 3 1:2', '3 3 4 3 2:4'] },
  { id: 'rolnicky', name: 'Rolničky', m: 4, beat: 0.4, lines: ['2 2 2:2 2 2 2:2', '2 4 0 1 2:4', '3 3 3 3 3 2 2:2', '2 1 1 2 1:2 4:2', '2 2 2:2 2 2 2:2', '2 4 0 1 2:4', '3 3 3 3 3 2 2:2', '4 4 3 1 0:4'] },
  { id: 'radost', name: 'Óda na radost', m: 4, beat: 0.46, lines: ['2 2 3 4 4 3 2 1', '0 0 1 2 2 1 1:2', '2 2 3 4 4 3 2 1', '0 0 1 2 1 0 0:2'] },
  { id: 'kuba', name: 'Bratře Kubo', m: 4, beat: 0.44, lines: ['0 1 2 0 0 1 2 0', '2 3 4:2 2 3 4:2', '4:0.5 5:0.5 4:0.5 3:0.5 2 0', '4:0.5 5:0.5 4:0.5 3:0.5 2 0', '0 4 0:2 0 4 0:2'] },
];
