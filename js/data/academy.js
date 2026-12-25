// Akademie umění: technika po technice. Pořadí = cesta v akademii (js/academy.js).
// need = kterou lekci má Muchomůrka předvést dřív, bez lesson = lekce se teprve chystá, fact = zajímavost, kterou lekce přinese.
const dot = (x, y, r, c, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
export const STEPS = [
  { id: 'mix', name: 'Míchání barev', lesson: 1, icon: dot(38, 40, 22, '#ffd428') + dot(64, 40, 22, '#e8392f') + dot(51, 62, 22, '#3180e4'), fact: 'Dřív si malíři vyráběli barvy sami, třeba z hlíny, kamínků a rostlin.' },
  { id: 'more', name: 'Víc barev', lesson: 1, need: 'mix', icon: dot(30, 30, 13, '#e8392f') + dot(50, 22, 13, '#ffd428') + dot(70, 30, 13, '#3180e4') + dot(50, 62, 24, '#75503a'), fact: 'Hnědou v duze nenajdeš. Vznikne, až když se barvy smíchají.' },
  { id: 'shade', name: 'Světlejší a tmavší', lesson: 1, need: 'mix', icon: ['#1d3360', '#2a5aa3', '#3180e4', '#8fbaf0', '#dbe9fb'].map((c, i) => `<rect x="${12 + i * 15.5}" y="24" width="15.5" height="52" fill="${c}"/>`).join(''), fact: 'Malíř Claude Monet maloval stejné stohy sena mnohokrát, pokaždé v jiném světle.' },
  { id: 'warm', name: 'Teplé a studené', icon: '<path d="M50 14A36 36 0 0 0 50 86Z" fill="#ff8a2b"/><path d="M50 14A36 36 0 0 1 50 86Z" fill="#6fcdf2"/>' },
  { id: 'hatch', name: 'Stínování', icon: '<circle cx="50" cy="50" r="33" fill="#e9dff2"/><path d="M34 74L74 34M46 80L80 46M60 81L82 60" stroke="#5b3a52" stroke-width="6" stroke-linecap="round"/>' },
  { id: 'shapes', name: 'Kreslení z tvarů', icon: '<path d="M50 14L80 48H20Z" fill="#e8584a"/><rect x="28" y="48" width="44" height="36" fill="#f2c84e"/>' + dot(50, 66, 10, '#64aee6') },
  { id: 'water', name: 'Vodovky', icon: '<path d="M50 12Q80 48 76 64Q70 88 50 88Q30 88 24 64Q20 48 50 12Z" fill="#6fb6ee" opacity=".8"/>' + dot(42, 64, 12, '#a7d8fa') },
  { id: 'dots', name: 'Tečkování', icon: Array.from({ length: 25 }, (_, i) => dot(22 + (i % 5) * 14, 22 + ((i / 5) | 0) * 14, 5.4, ['#e8584a', '#f2c84e', '#64aee6', '#6bb56e', '#a070e0'][(i * 2 + ((i / 5) | 0)) % 5])).join('') },
  { id: 'print', name: 'Otisky', icon: '<path d="M50 88Q14 60 50 12Q86 60 50 88Z" fill="#6bb56e"/><path d="M50 84V26M50 44L36 34M50 44L64 34M50 62L34 50M50 62L66 50" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' },
  { id: 'mirror', name: 'Souměrnost', icon: '<path d="M46 50C36 16 8 20 14 44C18 58 34 58 46 52C30 58 24 78 36 80C44 80 48 66 46 50Z" fill="#f29bb8"/><path d="M54 50C64 16 92 20 86 44C82 58 66 58 54 52C70 58 76 78 64 80C56 80 52 66 54 50Z" fill="#f29bb8"/><path d="M50 14V88" stroke="#5b3a52" stroke-width="4" stroke-dasharray="7 7"/>' },
];
