// Malované ikony místo emotikonů. Čtverec 100 × 100, tmavý obrys jako u praporků; jedna ikona znamená všude totéž.
// V textech tlačítek se dál píše znak (třeba 🔊) a h() z js/ui.js ho vymění za obrázek podle tabulky ZNAK.
import { draw, still, vol, line, el, box, glow, scallop } from './art.js';

const INK = '#2a2233';
const V = (d, c, o = {}) => vol(d, c, { w: 6, sw: 5, ...o });
const P = (d, c, w = 9) => line(d, INK, w + 9) + line(d, c, w); // barevná čára s obrysem
const dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const rot = (a, s, x = 50, y = 50) => `<g transform="rotate(${a} ${x} ${y})">${s}</g>`;
const star = (x, y, r, q = 0.5) => `M${Array.from({ length: 10 }, (_, i) => { const a = -1.571 + i * 0.6283, k = i % 2 ? r * q : r; return `${(x + Math.cos(a) * k).toFixed(1)} ${(y + Math.sin(a) * k).toFixed(1)}`; }).join('L')}Z`;
const spark = (x, y, r) => `M${x} ${y - r}Q${x + r * 0.16} ${y - r * 0.16} ${x + r} ${y}Q${x + r * 0.16} ${y + r * 0.16} ${x} ${y + r}Q${x - r * 0.16} ${y + r * 0.16} ${x - r} ${y}Q${x - r * 0.16} ${y - r * 0.16} ${x} ${y - r}Z`;
const heart = 'M50 86C18 64 8 46 14 30C20 14 42 14 50 32C58 14 80 14 86 30C92 46 82 64 50 86Z';
const arrow = 'M10 50L46 16V36H88V64H46V84Z';
const mic = () => V(box(35, 8, 30, 50, 15), '#ff8bbd') + line('M42 24H58M42 34H58', INK, 3, 0.5) + line('M22 44Q22 72 50 72Q78 72 78 44', INK, 6) + line('M50 72V88M34 90H66', INK, 7);
const flower = (x, y, r, c, m = '#ffd84d') => Array.from({ length: 5 }, (_, i) => rot(i * 72, V(el(x, y - r, r * 0.68, r * 0.8), c, { w: 4 }), x, y)).join('') + V(el(x, y, r * 0.52), m, { w: 3, sw: 4 });
const leaf = (d, c) => V(d, c, { w: 4 });
const book = () => V('M8 22Q30 12 50 26Q70 12 92 22V80Q70 70 50 84Q30 70 8 80Z', '#e8584a', { w: 4 }) + V('M15 18Q34 10 50 24Q66 10 85 18V70Q66 62 50 75Q34 62 15 70Z', '#fffaf0', { w: 4, sw: 4 }) + line('M50 25V74', INK, 4) + line('M24 32q10-3 18 2M24 44q10-3 18 2M58 34q9-5 18-2M58 46q9-5 18-2', '#b9a3b5', 4);

const OVLADANI = [
  ['zpet', 'Zpět', () => V(arrow, '#ffcf3a')],
  ['dal', 'Dál', () => rot(180, '') + V('M90 50L54 16V36H12V64H54V84Z', '#ffcf3a')],
  ['poslech', 'Poslechnout', () => V('M10 36H28L54 14V86L28 64H10Z', '#5aa2f5') + line('M66 36Q76 50 66 64M78 24Q96 50 78 76', INK, 7)],
  ['mikrofon', 'Nahrát hlas', () => mic()],
  ['stop', 'Zastavit', () => V(box(20, 20, 60, 60, 12), '#f0604d')],
  ['bezmikrofonu', 'Mikrofon nejde', () => mic() + P('M18 16L82 86', '#f0604d', 6)],
  ['mapa', 'Mapa lesa', () => V('M8 24L36 14L64 24L92 14V76L64 86L36 76L8 86Z', '#f3dca8', { w: 5, tex: '<path d="M36 0H64V100H36Z" fill="#c98f62" opacity=".22"/>' }) + line('M36 16V75M64 25V84', INK, 3, 0.45) + line('M18 70Q28 50 44 58T66 46', '#e8584a', 5) + line('M70 32l12 12M82 32l-12 12', '#e8584a', 6) + leaf('M18 44L27 26L36 44Z', '#5fb04a')],
  ['ostrov', 'Kouzelný ostrov', () => V(el(50, 72, 46, 20), '#5ec3f2', { w: 5 }) + V(el(50, 66, 36, 15), '#f7dfa6', { w: 3, sw: 4 }) + V('M20 62Q26 38 50 38Q74 38 80 62Q50 74 20 62Z', '#7ccb6b', { w: 5 }) + V('M26 44L38 18L50 44Z', '#4fa35e', { w: 3, sw: 4 }) + V(box(57, 34, 18, 20, 3), '#fff0d6', { w: 2, sw: 4 }) + V('M48 36Q50 16 66 16Q82 16 84 36Q66 42 48 36Z', '#f0604d', { w: 3, sw: 4 }) + dot(60, 27, 3, '#fffaf0') + dot(72, 28, 3.4, '#fffaf0')],
  ['plan', 'Můj plán', () => V(box(12, 18, 76, 70, 10), '#fffaf0') + V('M22 18H78Q88 18 88 28V40H12V28Q12 18 22 18Z', '#ff8bbd', { w: 3 }) + P('M32 10V24M68 10V24', '#c98f62', 4) + [[20, '#ffcf3a'], [42, '#ffcf3a'], [64, '#7ccb6b']].map(([x, c]) => V(box(x, 52, 17, 23, 4), c, { w: 2, sw: 4 })).join('')],
  ['nastaveni', 'Nastavení', () => V(`M${Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * 6.283 - 0.3, r = i % 4 < 2 ? 42 : 31; return `${(50 + Math.cos(a) * r).toFixed(1)} ${(50 + Math.sin(a) * r).toFixed(1)}`; }).join('L')}Z`, '#a9b4d6') + V(el(50, 50, 13), '#fffaf0', { w: 2 })],
  ['zamek', 'Zamčeno', () => P('M32 48V32Q32 14 50 14Q68 14 68 32V48', '#c3cbe0', 7) + V(box(18, 44, 64, 46, 11), '#ffcf3a') + dot(50, 62, 7, INK) + line('M50 64V76', INK, 7)],
  ['hotovo', 'Hotovo', () => V(el(50, 50, 40), '#5fb865', { w: 8 }) + line('M30 52l14 15l27-33', '#fff', 11)],
  ['krizek', 'Zavřít', () => P('M24 24L76 76M76 24L24 76', '#f0604d', 13)],
  ['znovu', 'Ještě jednou', () => P('M76 34A32 32 0 1 0 82 54', '#b58ae6', 10) + V('M88 14L86 46L58 36Z', '#b58ae6', { w: 2 })],
  ['vratit', 'O krok zpět', () => P('M32 34H60A22 22 0 0 1 60 78H34', '#5aa2f5', 10) + V('M36 12V56L8 34Z', '#5aa2f5', { w: 2 })],
  ['cumak', 'Čumák', () => V('M50 62Q6 54 8 28Q14 10 50 10Q86 10 92 28Q94 54 50 62Z', '#ff9ccb') + line('M50 62V74M16 72Q32 94 50 74Q68 94 84 72', INK, 7) + line('M26 26Q34 20 46 20', '#fff', 6, 0.8)],
  ['fotak', 'Vyfotit', () => V('M32 28L39 14H61L68 28Z', '#c3cbe0', { w: 3 }) + V(box(8, 26, 84, 58, 12), '#ff8bbd') + V(el(50, 56, 21), '#fffaf0', { w: 3 }) + V(el(50, 56, 13), '#5aa2f5', { w: 2, sw: 4 }) + dot(45, 51, 4, '#fff') + V(el(80, 39, 5), '#ffd84d', { w: 1, sw: 3.5 })],
  ['upravit', 'Upravit, psát', () => rot(45, V('M38 20H62V72L50 94L38 72Z', '#ffcf3a', { w: 4 }) + V('M38 72H62L50 94Z', '#f6d7a8', { w: 2, sw: 4 }) + `<path d="M45 85h10l-5 9Z" fill="${INK}"/>` + V(box(38, 4, 24, 18, 6), '#ff8bbd', { w: 3 }))],
  ['pridat', 'Přidat', () => V('M38 12H62V38H88V62H62V88H38V62H12V38H38Z', '#7ccb6b')],
  ['kos', 'Vyhodit', () => V('M22 34H78L72 90H28Z', '#a9b4d6') + line('M40 46l2 32M60 46l-2 32M50 46V78', INK, 4, 0.6) + P('M40 20V12H60V20', '#a9b4d6', 3) + V(box(14, 20, 72, 14, 6), '#c3cbe0', { w: 3 })],
  ['smazat', 'Smazat houbou', () => rot(-14, V(box(12, 34, 76, 42, 12), '#ffd84d', { tex: [[28, 48, 5], [46, 62, 6], [62, 46, 4], [74, 60, 5], [34, 66, 3]].map(([x, y, r]) => dot(x, y, r, '#c98a1e')).join('') }) + V('M12 58H88V64Q88 76 76 76H24Q12 76 12 64Z', '#7ccb6b', { w: 3 })) + [[80, 20, 7], [64, 14, 4.5]].map(([x, y, r]) => V(el(x, y, r), '#d6f1ff', { w: 2, sw: 3.5 })).join('')],
  ['ulozit', 'Uložit zálohu', () => V('M12 52H32L38 64H62L68 52H88V88H12Z', '#c98f62') + V('M40 10H60V34H74L50 58L26 34H40Z', '#5aa2f5', { w: 4 })],
  ['ano', 'Ano, souhlasím', () => V('M34 46L48 12Q62 10 60 28L57 40H80Q90 42 87 54L80 80Q77 88 68 88H34Z', '#fbd0ae') + line('M66 54H82M64 68H80', INK, 3.5, 0.55) + V(box(10, 44, 24, 46, 6), '#5aa2f5', { w: 4 })],
  ['kniha', 'Knížka', () => book()],
  ['knizky', 'Moje knížky', () => [[12, 20, 22, 68, '#e8584a'], [36, 12, 20, 76, '#5aa2f5']].map(([x, y, w, h, c]) => V(box(x, y, w, h, 4), c, { w: 4 }) + line(`M${x + 6} ${y + 12}H${x + w - 6}M${x + 6} ${y + h - 12}H${x + w - 6}`, '#fff6d8', 4)).join('') + rot(12, V(box(62, 20, 21, 66, 4), '#7ccb6b', { w: 4 }) + line('M68 32H77M68 74H77', '#fff6d8', 4), 72, 86)],
  ['dilna', 'Dílna', () => rot(38, V(box(43, 34, 14, 60, 6), '#c98f62', { w: 3 }) + V('M20 12H68Q84 14 86 32H70Q66 38 60 38H20Q16 36 16 25Q16 14 20 12Z', '#a9b4d6'))],
  ['malovani', 'Malování', () => V('M50 12C22 12 6 32 8 54C10 76 32 90 50 88C62 86 54 74 60 68C68 60 92 72 92 48C92 26 74 12 50 12Z', '#e6b98a') + [[30, 38, '#f0604d'], [50, 28, '#ffcf3a'], [70, 38, '#7ccb6b'], [26, 60, '#5aa2f5']].map(([x, y, c]) => V(el(x, y, 8.5), c, { w: 2, sw: 3.5 })).join('')],
  ['obchod', 'Košík', () => P('M26 44Q28 10 50 10Q72 10 74 44', '#a8683c', 5) + V('M12 42H88L78 88H22Z', '#d9a05e', { tex: line('M10 56H90M10 72H90M32 42L36 90M50 42V90M68 42L64 90', '#8a5732', 4, 0.6) })],
  ['odznak', 'Odznaky', () => V('M30 8H48L54 44L38 50Z', '#5aa2f5', { w: 3 }) + V('M70 8H52L46 44L62 50Z', '#f0604d', { w: 3 }) + V(el(50, 64, 27), '#ffcf3a') + `<path d="${star(50, 64, 15)}" fill="#fffaf0" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`],
  ['darek', 'Dárek', () => V(box(16, 44, 68, 46, 6), '#ff8bbd') + V(box(10, 30, 80, 18, 6), '#ff8bbd', { w: 3 }) + V('M42 30H58V90H42Z', '#ffd84d', { w: 3, sw: 4 }) + V('M50 30Q20 32 24 14Q38 4 50 30Z', '#ffd84d', { w: 3 }) + V('M50 30Q80 32 76 14Q62 4 50 30Z', '#ffd84d', { w: 3 })],
  ['krabice', 'Krabice', () => V('M10 32L50 46L90 32V76L50 92L10 76Z', '#d9a05e') + V('M10 32L50 18L90 32L50 46Z', '#efc58c', { w: 3 }) + line('M50 46V90', INK, 4) + line('M30 25L70 39V54', '#fff0cf', 7)],
  ['dopis', 'Dopis', () => V(box(8, 22, 84, 58, 7), '#fffaf0') + line('M12 28L50 56L88 28M12 76L38 50M88 76L62 50', INK, 4.5) + `<g transform="translate(37 39) scale(.26)">${V(heart, '#f0604d', { sw: 14 })}</g>`],
];

const drop = (x, y, s, c = '#5ec3f2') => V(`M${x} ${y - 38 * s}Q${x + 30 * s} ${y} ${x + 28 * s} ${y + 14 * s}A28 28 0 0 1 ${x - 28 * s} ${y + 14 * s}Q${x - 30 * s} ${y} ${x} ${y - 38 * s}Z`.replace('A28 28', `A${28 * s} ${28 * s}`), c);
const Z = (x, y, s) => P(`M${x} ${y}h${s}l${-s} ${s}h${s}`, '#7fa8ff', s * 0.26);
const LES = [
  ['podzim', 'Podzim', () => rot(24, line('M50 62V92', INK, 7) + leaf('M50 8L60 26L74 20L70 40L90 42L74 58L78 70L50 66L22 70L26 58L10 42L30 40L26 20L40 26Z', '#f0804a') + line('M50 24V64M50 50L32 40M50 50L68 40', '#a8421e', 4))],
  ['zima', 'Zima', () => [0, 60, 120].map((a) => rot(a, line('M50 8V92M38 14L50 26L62 14M38 86L50 74L62 86', INK, 13))).join('') + [0, 60, 120].map((a) => rot(a, line('M50 8V92M38 14L50 26L62 14M38 86L50 74L62 86', '#a5e0ff', 5.5))).join('')],
  ['jaro', 'Jaro', () => flower(50, 52, 24, '#ff9ccb')],
  ['leto', 'Léto, slunce', () => Array.from({ length: 8 }, (_, i) => rot(i * 45, V('M42 20L50 4L58 20Z', '#ffb03a', { w: 2, sw: 4.5 }))).join('') + V(el(50, 50, 26), '#ffd84d')],
  ['noc', 'Pro dnešek stačí', () => V('M62 10A42 42 0 1 0 90 66A34 34 0 0 1 62 10Z', '#ffe28a') + V(star(76, 32, 11), '#fff', { w: 2, sw: 3.5 })],
  ['spi', 'Kamarádi spí', () => Z(14, 58, 26) + Z(42, 34, 21) + Z(66, 14, 16)],
  ['srdicko', 'Mám tě rád', () => V(heart, '#ff6f9f', { w: 8 }) + line('M26 34Q30 26 38 28', '#fff', 5, 0.8)],
  ['srdickoprazdne', 'Ještě neplné', () => V(heart, '#efe6f2', { w: 8 })],
  ['hvezda', 'Hvězdička', () => V(star(50, 53, 45, 0.52), '#ffcf3a')],
  ['jiskry', 'Kouzlo', () => V(spark(42, 54, 38), '#ffd84d') + V(spark(80, 22, 17), '#ff9ccb', { w: 3, sw: 4 }) + V(spark(80, 82, 12), '#a5e0ff', { w: 2, sw: 4 })],
  ['sazenice', 'Rozdělaný úkol', () => P('M50 86Q52 62 50 48', '#5fb04a', 6) + leaf('M50 52Q16 54 14 24Q46 20 50 52Z', '#7ccb6b') + leaf('M50 46Q54 12 88 14Q88 46 50 46Z', '#7ccb6b') + V('M20 90Q28 74 50 76Q72 74 80 90Z', '#a8683c', { w: 3 })],
  ['pupen', 'Poupě', () => P('M50 92V56', '#5fb04a', 6) + leaf('M50 86Q22 86 18 60Q44 58 50 86Z', '#7ccb6b') + leaf('M50 86Q78 86 82 60Q56 58 50 86Z', '#7ccb6b') + V('M26 16L40 28L50 10L60 28L74 16V40Q74 62 50 62Q26 62 26 40Z', '#ff8bbd')],
  ['kvitek', 'Rozkvetlý úkol', () => P('M50 94V56', '#5fb04a', 6) + leaf('M50 90Q78 90 80 68Q56 66 50 90Z', '#7ccb6b') + flower(50, 38, 19, '#ff9ccb')],
  ['tlapka', 'Palouček', () => V('M50 48Q70 48 78 68Q82 86 64 86Q56 82 50 82Q44 82 36 86Q18 86 22 68Q30 48 50 48Z', '#c98852') + [[20, 44, 9, 12, -24], [39, 26, 9.5, 13, -8], [61, 26, 9.5, 13, 8], [80, 44, 9, 12, 24]].map(([x, y, a, b, r]) => rot(r, V(el(x, y, a, b), '#c98852', { w: 4 }), x, y)).join('')],
  ['kapka', 'Voda', () => drop(50, 50, 1.12) + line('M34 62Q36 74 46 78', '#fff', 5, 0.8)],
  ['stromek', 'Lesík', () => V(box(42, 72, 16, 22, 4), '#a8683c', { w: 3 }) + ['M50 40L84 78H16Z', 'M50 22L76 56H24Z', 'M50 6L68 36H32Z'].map((d) => V(d, '#4fa35e', { w: 5 })).join('')],
  ['zvadlylist', 'Zbylo ze včerejška', () => leaf('M16 84Q8 30 84 14Q92 78 30 80Z', '#a9cf5a') + line('M10 92Q34 60 66 34M38 62L38 42M50 50L68 52', INK, 4)],
  ['drevo', 'Dřevo', () => V('M20 32H76Q92 34 92 52Q92 70 76 72H20Z', '#a8683c', { tex: line('M34 42H74M44 54H84M36 64H70', '#6a3c20', 4, 0.6) }) + V(el(22, 52, 14, 20), '#f3d3a0', { w: 3 }) + `<ellipse cx="22" cy="52" rx="6" ry="9" fill="none" stroke="#a8683c" stroke-width="3.5"/>`],
  ['latka', 'Látka', () => V(box(12, 26, 76, 46, 8), '#b58ae6', { tex: [[28, 40], [48, 54], [68, 38], [30, 62], [72, 62]].map(([x, y]) => dot(x, y, 4.5, '#f3e6ff')).join('') }) + V('M12 60Q30 52 50 62T88 60V78Q70 90 50 80T12 78Z', '#b58ae6', { w: 4 })],
  ['barva', 'Barva', () => P('M22 38Q22 8 50 8Q78 8 78 38', '#c3cbe0', 3) + V('M16 38H84L78 90H22Z', '#a9b4d6') + V('M14 38Q14 28 50 28Q86 28 86 38Q86 48 72 48V62Q66 70 60 62V48H40V56Q34 62 28 56V47Q14 46 14 38Z', '#ff6f9f', { w: 4 })],
  ['nit', 'Nitě', () => V(box(26, 24, 48, 54, 4), '#ff8bbd', { tex: line('M20 36L80 30M20 48L80 42M20 60L80 54M20 72L80 66', '#c2457f', 4) }) + V(box(18, 10, 64, 16, 7), '#d9a05e', { w: 3 }) + V(box(18, 76, 64, 16, 7), '#d9a05e', { w: 3 })],
  ['domecek', 'Domeček', () => V('M20 46H80V88H20Z', '#fff0d6') + V('M50 10L94 50H6Z', '#ff7fae', { w: 5 }) + V('M41 88V70Q41 60 50 60Q59 60 59 70V88Z', '#a8683c', { w: 2 })],
  ['srub', 'Srub', () => V('M18 46H82V88H18Z', '#c98f62', { tex: line('M10 60H90M10 74H90', '#7a4a28', 4) }) + V('M50 12L94 50H6Z', '#eef7ff', { w: 5 }) + V(box(41, 58, 18, 30, 3), '#7a4a28', { w: 2 })],
  ['karavan', 'Karavan', () => V('M8 40Q8 20 28 20H70Q92 22 92 50V72H8Z', '#8fdcd0', { tex: '<path d="M0 54H100V62H0Z" fill="#fffaf0"/>' }) + V(box(18, 30, 26, 18, 5), '#fff3b0', { w: 2 }) + V(box(58, 32, 18, 40, 4), '#ff9ccb', { w: 2 }) + V(el(32, 76, 12), '#5d5270', { w: 3 }) + dot(32, 76, 4, '#fff') + line('M92 72H98', INK, 6)],
  ['stan', 'Tábořiště', () => V('M50 16L94 84H6Z', '#ffb03a') + V('M50 16L68 84H32Z', '#7a4a28', { w: 3 }) + V('M50 16L52 84H76Z', '#ffd38a', { w: 3, sw: 4 }) + line('M44 8L50 18L56 8', INK, 5)],
  ['jablko', 'Krmení', () => V('M50 32Q62 20 78 28Q94 42 82 68Q70 92 50 84Q30 92 18 68Q6 42 22 28Q38 20 50 32Z', '#f0604d', { w: 8 }) + line('M50 34Q50 20 56 10', INK, 6) + leaf('M56 20Q66 4 84 10Q78 26 56 20Z', '#7ccb6b')],
  ['masle', 'Ozdoby', () => V('M50 50Q20 14 10 28Q4 50 10 72Q20 86 50 50Z', '#ff8bbd') + V('M50 50Q80 14 90 28Q96 50 90 72Q80 86 50 50Z', '#ff8bbd') + V(box(40, 38, 20, 24, 8), '#ff6f9f', { w: 3 })],
  ['lahvicka', 'Mládě', () => V('M40 20Q40 6 50 6Q60 6 60 20Z', '#ffc9a8', { w: 2 }) + V(box(28, 34, 44, 58, 13), '#fffaf0') + V('M30 58H70V80Q70 90 59 90H41Q30 90 30 80Z', '#d6ecff', { w: 3, sw: 0 }) + V(box(30, 18, 40, 17, 6), '#5aa2f5', { w: 3 }) + line('M60 48H70M60 60H70M60 72H70', INK, 4)],
  ['procvicit', 'Procvičit, čeká', () => P('M50 92Q50 50 50 14', '#5fb04a', 5) + [[78, 1], [56, 0.9], [36, 0.74]].map(([y, s]) => [1, -1].map((k) => leaf(`M50 ${y}Q${50 + k * 14 * s} ${y - 26 * s} ${50 + k * 40 * s} ${y - 22 * s}Q${50 + k * 34 * s} ${y + 2} 50 ${y}Z`, '#7ccb6b')).join('')).join('') + leaf('M50 24Q40 14 50 4Q60 14 50 24Z', '#7ccb6b')],
  ['varecka', 'Zamíchat', () => rot(40, V(box(45, 38, 10, 58, 5), '#d9a05e', { w: 2 }) + V(el(50, 24, 17, 21), '#d9a05e') + `<ellipse cx="50" cy="24" rx="8" ry="11" fill="#a8683c" opacity=".55"/>`)],
  ['noty', 'Tanec, hudba', () => P('M36 72V22L78 14V62', '#7a5cd0', 5) + P('M36 30L78 22', '#7a5cd0', 5) + V(el(27, 74, 14, 11), '#b58ae6', { w: 4 }) + V(el(69, 65, 14, 11), '#b58ae6', { w: 4 })],
  ['dortik', 'Dortík', () => V('M20 54H80L70 90H30Z', '#8fdcd0', { tex: line('M34 54L38 90M50 54V90M66 54L62 90', '#3f9a8c', 4, 0.6) }) + V('M14 56Q8 40 26 38Q28 18 50 18Q72 18 74 38Q92 40 86 56Z', '#ffa9cf') + V(el(50, 14, 8), '#f0604d', { w: 2, sw: 4 }) + line('M32 44l6 3M52 32l6-3M64 46l6-2', '#fffaf0', 5)],
  ['oslava', 'Zachráněno', () => V('M12 90L34 38L64 68Z', '#b58ae6', { tex: line('M14 70L44 100M24 46L60 84', '#ffd84d', 7) }) + line('M50 42Q46 26 58 16M62 56Q76 46 88 54', INK, 5) + [[74, 18, 6, '#ff6f9f'], [88, 34, 5, '#5aa2f5'], [40, 14, 5, '#7ccb6b'], [84, 78, 6, '#ffcf3a']].map(([x, y, r, c]) => V(el(x, y, r), c, { w: 2, sw: 4 })).join('') + V(spark(70, 36, 10), '#ffd84d', { w: 2, sw: 3.5 })],
];

// Zastávky na cestičkách s úkoly.
const oko = (x) => V(el(x, 50, 19, 25), '#fffaf0', { w: 4 }) + dot(x + 4, 55, 10, INK) + dot(x + 7, 50, 3.5, '#fff');
const CESTA = [
  ['oci', 'Přečti a ukaž', () => oko(28) + oko(72)],
  ['skladacka', 'Skládání', () => V('M14 30H36Q30 10 46 10Q62 10 56 30H78V50Q94 44 94 58Q94 72 78 66V90H14V66Q28 70 28 58Q28 46 14 50Z', '#5aa2f5')],
  ['vahy', 'Kde je víc', () => P('M50 18V84M30 88H70', '#c98f62', 5) + P('M16 34L84 22', '#c98f62', 5) + line('M18 34L8 58M18 34L30 58M82 22L70 46M82 22L94 46', INK, 3.5) + V('M4 58H34Q32 74 19 74Q6 74 4 58Z', '#ffcf3a', { w: 3 }) + V('M66 46H96Q94 62 81 62Q68 62 66 46Z', '#ffcf3a', { w: 3 })],
  ['nuzky', 'Rozlož', () => P('M34 66L74 10M66 66L26 10', '#c3cbe0', 6) + [28, 72].map((x) => P(el(x, 76, 12), '#f0604d', 5)).join('') + dot(50, 43, 4, INK)],
  ['obrazek', 'Slabika a obrázek', () => V(box(8, 14, 84, 72, 8), '#c98f62') + `<rect x="19" y="25" width="62" height="50" fill="#a5e0ff"/>` + V(el(66, 38, 7), '#ffd84d', { w: 2, sw: 3.5 }) + V('M19 75L40 44L56 64L64 54L81 75Z', '#7ccb6b', { w: 3, sw: 4 }) + `<rect x="19" y="25" width="62" height="50" fill="none" stroke="${INK}" stroke-width="4"/>`],
  ['cihly', 'Slož slovo', () => [[8, 62, 40], [52, 62, 40], [30, 38, 40], [8, 38, 18], [74, 38, 18], [20, 14, 28], [52, 14, 28]].map(([x, y, w], k) => V(box(x, y, w, 22, 4), ['#e8734a', '#f0906a'][k % 2], { w: 3, sw: 4.5 })).join('')],
  ['svitek', 'Dlouhá slova', () => V('M24 18H78V74Q78 88 64 88H24Z', '#fdf1d6') + V('M24 18Q24 8 14 8Q6 8 6 18Q6 28 16 28H24Z', '#e6c48a', { w: 2 }) + V('M36 88Q46 88 46 76H94Q94 90 80 90H36Z', '#e6c48a', { w: 3 }) + line('M36 34H66M36 48H66M36 62H58', '#8a6a4a', 5)],
  ['lektvar', 'Lektvar', () => V('M38 12H62V36L86 76Q90 90 76 90H24Q10 90 14 76L38 36Z', '#e6f6ff') + V('M27 56H73L85 76Q88 88 76 88H24Q12 88 15 76Z', '#b58ae6', { w: 4, sw: 4 }) + V(box(32, 6, 36, 12, 5), '#d9a05e', { w: 2 }) + dot(42, 70, 5, '#f3e6ff') + dot(58, 77, 4, '#f3e6ff') + dot(54, 62, 3, '#f3e6ff')],
  ['koralky', 'Postav číslo', () => line('M4 50H96', INK, 5) + [20, 50, 80].map((x) => V(el(x, 50, 15), '#ffcf3a')).join('')],
  ['pravitko', 'Číselná řada', () => rot(-24, V(box(4, 32, 92, 36, 5), '#ffd84d') + line('M18 34V50M32 34V44M46 34V50M60 34V44M74 34V50M86 34V44', INK, 4))],
  ['most', 'Přes desítku', () => V('M4 82Q24 74 50 82T96 82V94H4Z', '#5ec3f2', { w: 3 }) + V('M4 44Q50 14 96 44V80H80Q78 52 50 50Q22 52 20 80H4Z', '#c98f62', { tex: line('M4 58Q50 28 96 58', '#8a5732', 4, 0.6) })],
  ['veta', 'Přečti větu', () => V('M20 14H80Q94 14 94 28V54Q94 68 80 68H50L28 88L32 68H20Q6 68 6 54V28Q6 14 20 14Z', '#fffaf0') + line('M24 34H76M24 49H60', '#8a7a94', 6)],
  ['prikaz', 'Kouzelné příkazy', () => V('M10 40H30V38Q34 22 44 24Q50 26 46 38H84Q94 40 94 47Q94 54 84 54H62Q68 58 66 64Q66 70 60 71Q62 80 54 82H34Q30 82 28 78H10Z', '#fbd0ae') + V(box(4, 36, 18, 48, 5), '#5aa2f5', { w: 3 })],
  ['prehazet', 'Slož větu', () => P('M8 28H28Q42 28 50 50Q58 72 72 72H78', '#ff8bbd', 7) + P('M8 72H28Q42 72 50 50Q58 28 72 28H78', '#5aa2f5', 7) + V('M74 14L96 28L74 42Z', '#5aa2f5', { w: 2 }) + V('M74 58L96 72L74 86Z', '#ff8bbd', { w: 2 })],
  ['hulka', 'Vlastní pohádka', () => P('M16 88L58 42', '#7a5cd0', 8) + V(star(66, 32, 26), '#ffd84d') + V(spark(88, 66, 9), '#ff9ccb', { w: 2, sw: 3.5 }) + V(spark(28, 24, 9), '#a5e0ff', { w: 2, sw: 3.5 })],
  ['opis', 'Opiš slovo', () => V(box(10, 10, 62, 80, 7), '#fffaf0') + line('M22 28H58M22 44H58M22 60H42', '#8fb2e6', 5) + rot(40, V('M62 26H78V76L70 90L62 76Z', '#ffcf3a', { w: 3 }) + `<path d="M66 82h8l-4 8Z" fill="${INK}"/>`, 70, 60)],
  ['ucho', 'Diktát', () => V('M30 46Q24 10 54 8Q84 10 80 42Q78 56 66 64Q60 70 58 80Q54 94 40 90Q30 86 34 74Z', '#fbd0ae') + line('M42 42Q40 22 54 22Q68 24 66 40Q64 50 54 54Q46 58 52 66', INK, 5)],
  ['mince', 'Mince', () => V(el(38, 60, 28), '#c3cbe0') + V(el(62, 42, 30), '#ffcf3a') + `<circle cx="62" cy="42" r="20" fill="none" stroke="#c98a1e" stroke-width="3.5"/>` + `<path d="${star(62, 43, 13)}" fill="#c98a1e"/>`],
  ['hodiny', 'Kolik je hodin', () => V(el(50, 50, 43), '#c98f62') + V(el(50, 50, 33), '#fffaf0', { w: 3, sw: 4 }) + line('M50 50V26', INK, 6) + line('M50 50L67 58', '#f0504a', 8)],
  ['natocit', 'Natoč hodiny', () => V(el(50, 54, 36), '#fffaf0') + line('M50 54V32', INK, 6) + line('M50 54L34 62', '#f0504a', 8) + P('M14 36Q26 6 58 10', '#5aa2f5', 6) + V('M54 0L76 14L52 26Z', '#5aa2f5', { w: 3 })],
  ['zachvili', 'Kolik bude za chvíli', () => V(el(34, 50, 28), '#fffaf0') + line('M34 50V32M34 50L46 56', INK, 5) + V('M64 26L94 50L64 74Z', '#6bb56e')],
  ['tvary', 'Tvary', () => V('M34 8L62 52H6Z', '#f0604d') + V(box(46, 46, 46, 46, 5), '#5aa2f5') + V(el(28, 74, 18), '#ffcf3a')],
  ['pocitadlo', 'Slovní úlohy', () => P('M12 10V90M88 10V90M12 14H88M12 86H88', '#c98f62', 5) + [[32, '#f0604d', [28, 44, 72]], [51, '#ffcf3a', [28, 56, 72]], [70, '#5aa2f5', [28, 44, 60]]].map(([y, c, xs]) => line(`M14 ${y}H86`, INK, 3.5) + xs.map((x) => V(el(x, y, 8, 8.5), c, { w: 3, sw: 4 })).join('')).join('')],
  ['houba', 'Houby', () => V('M38 50H62Q62 74 70 88Q50 96 30 88Q38 74 38 50Z', '#fff0d6') + V('M6 54Q8 12 50 10Q92 12 94 54Q50 66 6 54Z', '#f0604d', { w: 8, tex: [[30, 34, 8], [56, 24, 7], [74, 42, 8], [48, 48, 5]].map(([x, y, r]) => dot(x, y, r, '#fffaf0')).join('') })],
  ['zarovka', 'Zajímavosti', () => V('M34 66Q34 58 26 50Q16 36 24 22Q34 8 50 8Q66 8 76 22Q84 36 74 50Q66 58 66 66Z', '#ffe27a', { w: 7 }) + line('M42 62L38 42L50 50L62 42L58 62', '#c98a1e', 4) + V(box(34, 66, 32, 24, 7), '#a9b4d6', { w: 3 }) + line('M36 76H64', INK, 3.5)],
  ['vlajka', 'Plán vede sem', () => P('M26 10V92', '#c98f62', 4) + V('M30 12Q50 2 62 14Q74 24 90 16V54Q74 62 62 52Q50 40 30 50Z', '#ffcf3a')],
  ['akademie', 'Akademie', () => P('M80 42V70', '#ffcf3a', 4) + V('M26 46H74V72Q50 88 26 72Z', '#7a5cd0', { w: 4 }) + V('M50 14L96 38L50 62L4 38Z', '#9a78e6') + V(el(80, 76, 7), '#ffcf3a', { w: 2, sw: 4 })],
  ['motyl', 'Motýl', () => V('M48 50Q24 6 10 20Q2 40 20 54Q8 64 18 80Q34 88 48 56Z', '#ff9ccb') + V('M52 50Q76 6 90 20Q98 40 80 54Q92 64 82 80Q66 88 52 56Z', '#ff9ccb') + line('M48 30Q44 16 36 12M52 30Q56 16 64 12', INK, 4) + V(el(50, 54, 6, 26), '#7a5cd0', { w: 2, sw: 4 })],
];

const VSE = Object.fromEntries([...OVLADANI, ...LES, ...CESTA].map(([id, name, art]) => [id, { name, art }]));
const cache = {};
export const iconUrl = (id) => (cache[id] ||= still(draw('0 0 100 100', VSE[id].art, 'width="200" height="200"')));
// Ikona uvnitř kresby mapy (střed x, y).
export const iconAt = (id, x, y, size, attrs = '') => `<image href="${iconUrl(id)}" x="${x - size / 2}" y="${y - size / 2}" width="${size}" height="${size}" ${attrs}/>`;
export function icon(id) { const i = new Image(); i.src = iconUrl(id); i.className = 'ico'; i.alt = ''; i.draggable = false; i.dataset.icon = id; return i; }
export const iconName = (id) => VSE[id].name;

const ZNAK = {
  '🕐': 'hodiny', '🔄': 'natocit', '⏩': 'zachvili',
  '⬅': 'zpet', '➜': 'dal', '🔊': 'poslech', '🎤': 'mikrofon', '⏹': 'stop', '🚫': 'bezmikrofonu', '🗺': 'mapa', '🏝': 'ostrov', '🗓': 'plan', '⚙': 'nastaveni', '🔒': 'zamek', '✔': 'hotovo', '✕': 'krizek', '🔁': 'znovu',
  '↩': 'vratit', '📷': 'fotak', '👃': 'cumak', '✏': 'upravit', '✍': 'upravit', '➕': 'pridat', '🗑': 'kos', '🧽': 'smazat', '🧹': 'smazat', '💾': 'ulozit', '👍': 'ano', '📖': 'kniha', '📚': 'knizky', '🔨': 'dilna', '🎨': 'malovani', '🧺': 'obchod', '🛒': 'obchod', '🏅': 'odznak', '🎁': 'darek', '📦': 'krabice', '✉': 'dopis', '💌': 'dopis',
  '🍂': 'podzim', '❄': 'zima', '🌸': 'jaro', '☀': 'leto', '🌙': 'noc', '💤': 'spi', '💗': 'srdicko', '💛': 'srdicko', '❤': 'srdicko', '🤍': 'srdickoprazdne', '⭐': 'hvezda', '✨': 'jiskry', '🌱': 'sazenice', '🌷': 'pupen', '🌼': 'kvitek', '🐾': 'tlapka', '💧': 'kapka', '🌲': 'stromek', '🍃': 'zvadlylist',
  '🪵': 'drevo', '🏡': 'domecek', '🛖': 'srub', '🚐': 'karavan', '⛺': 'stan', '🍎': 'jablko', '🎀': 'masle', '🍼': 'lahvicka', '🌿': 'procvicit', '🥄': 'varecka', '🎵': 'noty', '🎶': 'noty', '🎼': 'noty', '🍥': 'dortik', '🎉': 'oslava', '🧵': 'nit',
  '👀': 'oci', '🧩': 'skladacka', '⚖': 'vahy', '✂': 'nuzky', '🖼': 'obrazek', '🧱': 'cihly', '📜': 'svitek', '🧪': 'lektvar', '🟡': 'koralky', '📏': 'pravitko', '🌉': 'most', '💬': 'veta', '👉': 'prikaz', '🔀': 'prehazet', '🪄': 'hulka', '📝': 'opis', '👂': 'ucho', '🪙': 'mince', '🔺': 'tvary', '🟦': 'tvary', '🧮': 'pocitadlo', '🍄': 'houba', '💡': 'zarovka', '🎓': 'akademie', '🚩': 'vlajka', '🦋': 'motyl',
};
const HLEDEJ = new RegExp(`(${Object.keys(ZNAK).join('|')})\\uFE0F?`, 'gu');
// Text se znaky rozdělí na kousky textu a obrázky ikon.
export function rich(text) {
  const out = []; let at = 0;
  for (const m of text.matchAll(HLEDEJ)) { if (m.index > at) out.push(text.slice(at, m.index)); out.push(icon(ZNAK[m[1]])); at = m.index + m[0].length; }
  if (at < text.length || !out.length) out.push(text.slice(at));
  return out;
}
