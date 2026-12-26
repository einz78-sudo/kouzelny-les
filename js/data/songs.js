// Písničky pro Hudební akademii a zpěvník v altánu. Tón je číslo kamene 0 až 7 (C až horní C), - je pomlka, za dvojtečkou délka v dobách.
// Vejdou se na osm kamenů. lines = řádky, jak se hrají za sebou, m = kolik dob má takt, up = kolik dob má předtaktí.
// level = 1 jednoduchá (málo tónů, krátké řádky), 2 střední, 3 složitá (víc řádků, skoky nebo jiný takt). Jen lidové písničky a volná díla.
// text = sloky, v každé stejné řádky jako lines, jedna slabika na jednu notu.
export const LEVELS = [[1, 'Jednoduché'], [2, 'Střední'], [3, 'Složité']];
export const SONGS = [
  { id: 'buchty', level: 1, name: 'Horké buchty', m: 4, beat: 0.48, lines: ['2:2 1:2 0:4', '2:2 1:2 0:4', '0 0 0 0 1 1 1 1', '2:2 1:2 0:4'] },
  { id: 'beranek', level: 1, name: 'Beránek', m: 4, beat: 0.42, lines: ['2 1 0 1 2 2 2:2', '1 1 1:2 2 4 4:2', '2 1 0 1 2 2 2 2', '1 1 2 1 0:4'] },
  { id: 'ovcaci', level: 1, name: 'Ovčáci, čtveráci', m: 4, beat: 0.46, lines: ['0 2 4:2 0 2 4:2', '2 2 1 2 3 1:3', '2 2 1 2 3 1:3', '2:2 1:2 0:4'], text: [['Ov- čá- ci, čtve- rá- ci,', 'vy jste na- ši vič- ku', 'i tu čo- čo- vič- ku', 'vy- pás- li.'],
    ['To je lež ja- ko věž,', 'ne- by- la to vič- ka', 'a- ni čo- čo- vič- ka,', 'byl o- ves.']] },
  { id: 'skakal', level: 1, name: 'Skákal pes', m: 4, beat: 0.4, lines: ['4 4 2:2 4 4 2:2', '4 4 5 4 3:2 3:2', '3 3 1:2 3 3 1:2', '3 3 4 3 2:2 2:2'], text: [
    ['Ská- kal pes přes o- ves,', 'přes ze- le- nou lou- ku.', 'Šel za ním my- sli- vec,', 'pé- ro na klo- bou- ku.'],
    ['Pej- sku náš, co dě- láš,', 'žes tak ve- sel stá- le?', 'Řek bych vám, ne- vím sám,', 'hop a ská- kal dá- le.']] },
  { id: 'honzik', level: 1, name: 'Malý Honzík', m: 4, beat: 0.42, lines: ['4 2 2:2 3 1 1:2', '0 1 2 3 4 4 4:2', '4 2 2:2 3 1 1:2', '0 2 4 4 0:4', '1 1 1 1 1 2 3:2', '2 2 2 2 2 3 4:2', '4 2 2:2 3 1 1:2', '0 2 4 4 0:4'] },
  { id: 'kocka', level: 2, name: 'Kočka leze dírou', m: 4, beat: 0.42, lines: ['0 1 2 3 4:2 4:2', '5 5 4:2 5 5 4:2', '3 3 3 3 2:2 2:2', '1 1 4:2', '3 3 3 3 2:2 2:2', '1 1 0:2'], text: [
    ['Koč- ka le- ze dí- rou,', 'pes ok- nem, pes ok- nem.', 'Ne- bu- de -li pr- šet,', 'ne- zmok- nem,', 'ne- bu- de -li pr- šet,', 'ne- zmok- nem.'],
    ['A když bu- de pr- šet,', 'zmok- ne- me, zmok- ne- me,', 'na slu- níč- ku za- se', 'u- schne- me,', 'na slu- níč- ku za- se', 'u- schne- me.']] },
  { id: 'hvezdicka', level: 2, name: 'Písnička o hvězdičce', m: 4, beat: 0.5, lines: ['0 0 4 4 5 5 4:2', '3 3 2 2 1 1 0:2', '4 4 3 3 2 2 1:2', '4 4 3 3 2 2 1:2', '0 0 4 4 5 5 4:2', '3 3 2 2 1 1 0:2'] },
  { id: 'kuba', level: 2, name: 'Bratře Kubo', m: 4, beat: 0.44, lines: ['0 1 2 0 0 1 2 0', '2 3 4:2 2 3 4:2', '4:0.5 5:0.5 4:0.5 3:0.5 2 0', '4:0.5 5:0.5 4:0.5 3:0.5 2 0', '0 4 0:2 0 4 0:2'] },
  { id: 'radost', level: 2, name: 'Óda na radost', m: 4, beat: 0.46, lines: ['2 2 3 4 4 3 2 1', '0 0 1 2 2 1 1:2', '2 2 3 4 4 3 2 1', '0 0 1 2 1 0 0:2'] },
  { id: 'most', level: 2, name: 'Londýnský most', m: 4, beat: 0.44, lines: ['4:1.5 5:0.5 4 3 2 3 4:2', '1 2 3:2 2 3 4:2', '4:1.5 5:0.5 4 3 2 3 4:2', '1:2 4:2 2 0:3'] },
  { id: 'svati', level: 2, name: 'Pochod muzikantů', m: 4, beat: 0.38, lines: ['- 0 2 3 4:4', '- 0 2 3 4:4', '- 0 2 3 4:2 2:2', '0:2 2:2 1:4', '- 2 2 1 0:3 0', '2:2 4 4 3:3 3', '- - 2 3 4:2 2:2', '0:2 1:2 0:4'] },
  { id: 'rolnicky', level: 3, name: 'Rolničky', m: 4, beat: 0.4, lines: ['2 2 2:2 2 2 2:2', '2 4 0 1 2:4', '3 3 3 3 3 2 2:2', '2 1 1 2 1:2 4:2', '2 2 2:2 2 2 2:2', '2 4 0 1 2:4', '3 3 3 3 3 2 2:2', '4 4 3 1 0:4'] },
  { id: 'kankan', level: 3, name: 'Kankán', m: 4, beat: 0.34, lines: ['0:4 1 3 2 1', '4:2 4:2 4 5 2 3', '1:2 1:2 1 3 2 1', '0 7 6 5 4 3 2 1', '0:4 1 3 2 1', '4:2 4:2 4 5 2 3', '1:2 1:2 1 3 2 1', '0 4 1 2 0:4'] },
  { id: 'ukolebavka', level: 3, name: 'Ukolébavka', m: 3, up: 1, beat: 0.62, lines: ['2:0.5 2:0.5 4:1.5 2:0.5 2 4:2', '2:0.5 4:0.5 7 6:1.5 5:0.5 5 4', '1:0.5 2:0.5 3 1 1:0.5 2:0.5 3:2', '1:0.5 3:0.5 6:0.5 5:0.5 4 6 7:2', '0:0.5 0:0.5 7:2 5:0.5 3:0.5 4:2', '2:0.5 0:0.5 3 4 5 4:2', '0:0.5 0:0.5 7:2 5:0.5 3:0.5 4:2', '2:0.5 0:0.5 3 2 1 0:2'] },
  { id: 'largo', level: 3, name: 'Z Nového světa', m: 4, beat: 0.72, lines: ['2:1.5 4:0.5 4:2 2:1.5 1:0.5 0:2', '1 2 4 2 1:4', '2:1.5 4:0.5 4:2 2:1.5 1:0.5 0:2', '1 2 1:1.5 0:0.5 0:4'] },
];
