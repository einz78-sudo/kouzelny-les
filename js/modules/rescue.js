// Záchrana zvířátka: velké uprostřed ostružiní. S každou správnou odpovědí spadne jeden šlahoun,
// pod ním rozkvete kytička a zvířátko víc ožije: spí, rozespale mžourá, kouká, směje se a skáče.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { petUrl } from '../pics.js';
import { draw, vol, line, at, el, flower, rng, glow } from '../art.js';

const INK = '#2a2233';
const r1 = (n) => Math.round(n * 10) / 10;
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const LEAF = 'M0 0Q8-20 32-18Q34 4 0 0Z';

// Šlahouny v pořadí, v jakém se stříhají. Žádný nevede přes obličej. Každý je křivka: začátek, dvě kotvy, konec.
const VINES = [
  [[44, 314], [-14, 170], [62, 62], [160, 58]],
  [[24, 226], [120, 286], [236, 196], [338, 226]],
  [[320, 314], [372, 168], [300, 66], [206, 66]],
  [[22, 306], [120, 276], [246, 338], [340, 300]],
  [[16, 268], [116, 224], [236, 312], [346, 252]],
];
const BLOOM = ['#ff8fc4', '#ffd84d', '#ffffff', '#c7a6ff', '#ff9a6b'];

function half([a, b, c, d], seed) { // půlka šlahounu s trny a lístky
  const path = `M${a}C${b} ${c} ${d}`, R = rng(seed);
  const pt = (t) => { const u = 1 - t; return [0, 1].map((i) => u ** 3 * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t ** 3 * d[i]); };
  const spot = (t) => { const [x, y] = pt(t), [p, q] = pt(t + 0.02); return [r1(x), r1(y), r1((Math.atan2(q - y, p - x) * 180) / Math.PI)]; };
  const thorns = [0.18, 0.42, 0.66, 0.9].map((t, k) => { const [x, y, r] = spot(t); return `<path transform="translate(${x} ${y}) rotate(${r + (k % 2 ? 180 : 0)})" d="M-6-4L1-17L7-4Z" fill="#9ccf6a" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`; }).join('');
  const leaves = [0.3, 0.55, 0.8].map((t, k) => { const [x, y, r] = spot(t); return `<g transform="translate(${x} ${y}) rotate(${r1(r + (k % 2 ? 60 : -40) + R() * 20)}) scale(${r1(0.8 + R() * 0.3)})">${vol(LEAF, ['#5fb85c', '#7ccb5e', '#4aa455'][k], { w: 4, sw: 3.5, tex: line('M2-1Q14-12 28-15', '#2f7a3a', 2.4, 0.6) })}</g>`; }).join('');
  return thorns + line(path, INK, 16) + line(path, '#4f9a3a', 9) + `<g transform="translate(-1 -2)">${line(path, '#a4dc72', 2.6, 0.9)}</g>` + leaves;
}
function vine([a, b, c, d], k) {
  const ab = mid(a, b), bc = mid(b, c), cd = mid(c, d), abc = mid(ab, bc), bcd = mid(bc, cd), m = mid(abc, bcd);
  const q = Math.hypot(bcd[0] - abc[0], bcd[1] - abc[1]) / 11, dx = (bcd[0] - abc[0]) / q, dy = (bcd[1] - abc[1]) / q; // zakryje spoj obou půlek
  const seam = `M${r1(m[0] - dx)} ${r1(m[1] - dy)}L${r1(m[0] + dx)} ${r1(m[1] + dy)}`;
  return { m, svg: `<g class="vine" data-k="${k}"><g class="half l">${half([a, ab, abc, m], 7 + k)}</g><g class="half r">${half([m, bcd, cd, d], 31 + k)}</g><g class="seam">${line(seam, '#4f9a3a', 9)}<g transform="translate(-1 -2)">${line(seam, '#a4dc72', 2.6, 0.9)}</g></g></g>` };
}
const scissors = () => vol('M-4 4L44-26Q48-14 40-8L4 10Z', '#dfe8f5', { w: 4, sw: 4 }) + vol('M-4-4L44 26Q48 14 40 8L4-10Z', '#f4f8ff', { w: 4, sw: 4 }) + [-14, 14].map((y) => `<circle cx="-18" cy="${y}" r="12" fill="none" stroke="${INK}" stroke-width="13"/><circle cx="-18" cy="${y}" r="12" fill="none" stroke="#ff74b0" stroke-width="6"/>`).join('');

// n = kolik šlahounů, cut = kolik jich už je pryč (volné zvířátko: cut = n)
export function rescueScene(pet, n = 5, cut = 0) {
  let all = []; // šlahouny (kreslí se uvnitř obrázku)
  const faces = ['sleep', 'drowsy', '', 'joy'].map((m) => `<image class="face ${m || 'awake'}" href="${petUrl(pet.id, m)}" x="45" y="38" width="270" height="270"/>`).join('');
  const node = h('div.rescue-pet', { html: draw('0 0 360 350', () => (all = VINES.slice(0, n).map(vine)) &&
    glow(180, 190, 176, '#fff6c0', 0.9).replace('<circle', '<circle class="aura"') +
    `<g class="body">${faces}</g><g class="zzz" font-weight="900" fill="#fff" stroke="${INK}" stroke-width="5" paint-order="stroke" font-family="ui-rounded, system-ui, sans-serif"><text x="262" y="96" font-size="30">z</text><text x="286" y="68" font-size="40">z</text></g>` +
    all.map((v, k) => (k < cut ? '' : v.svg)).join('') +
    BLOOM.slice(0, n).map((c, k) => { const x = 36 + k * 72, y = 326 - (k % 2) * 6; return `<g class="bud" data-k="${k}">${at(x, y, 1, line('M0 4Q3 14 0 22', '#2f8a3f', 4.5) + vol(el(0, -2, 6, 8), '#7ccb5e', { w: 2, sw: 3 }))}</g><g class="bloom" data-k="${k}">${flower(x, y, c, 1.45)}</g>`; }).join('') +
    `<g class="snip"><g>${scissors()}</g></g>`) });
  const paint = () => {
    node.dataset.life = Math.round((cut / n) * 5);
    node.querySelectorAll('.bloom').forEach((b) => b.classList.toggle('open', +b.dataset.k < cut));
  };
  paint();
  // Střih: nůžky, šlahoun se rozpadne na dvě půlky, zvířátko poskočí radostí.
  node.cut = async () => {
    if (cut >= n) return;
    const k = cut++, v = node.querySelector(`.vine[data-k="${k}"]`), s = node.querySelector('.snip');
    s.setAttribute('transform', `translate(${r1(all[k].m[0])} ${r1(all[k].m[1])})`);
    s.classList.add('on');
    await wait(420);
    s.classList.remove('on'); v?.classList.add('cut'); sfx.pop(); paint();
    node.classList.add('happy');
    wait(1100).then(() => { node.classList.remove('happy'); v?.remove(); });
  };
  node.shake = () => { node.classList.remove('shiver'); void node.offsetWidth; node.classList.add('shiver'); };
  return node;
}
