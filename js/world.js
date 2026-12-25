// Mapa světa na začátku hry: ostrovy, na které se dá jít. Další místa zatím drží mlha.
// Nové místo = položka v ISLES, kresba v tools/art-world.js (pak znovu spustit tools/bake.js) a funkce v js/nav.js.
import { h, show, cheer } from './ui.js';
import { puppet } from './puppet.js';
import { stop, speak, sfx } from './speech.js';
import { nav } from './nav.js';
import { parentGear } from './screens.js';
import { planOn, plan } from './plan.js';
import { planBoard } from './plan-art.js';

const PLUM = '#5b3a52';

// Krajina je předem namalovaná (tools/art-world.js → tools/bake.js); tady jsou jen cedule a místa na ťuknutí.
// wide / tall = [x, y] ostrova na šířku a na výšku, go = kam se jde (js/nav.js), bez go je místo v mlze.
export const ISLES = [
  { id: 'fog1', wide: [250, 226], tall: [240, 250] },
  { id: 'fog2', wide: [800, 178], tall: [760, 230] },
  { id: 'map', go: 'map', title: 'Kouzelný les', sub: 'čtení, psaní, počítání', wide: [430, 640], tall: [500, 700] },
  { id: 'gallery', go: 'gallery', title: 'Kouzelná galerie', sub: 'malování a kreslení', wide: [1168, 640], tall: [500, 1230] },
];
// Kdo na ostrově bydlí: [postavička, posun od středu ostrova, výška]. Kreslí se nad krajinou, aby se mohl hýbat.
const FOLK = { map: [['posypka', -118, 114, 132], ['kumula', 124, 116, 142]], gallery: [['postoj', 104, 124, 178]] };
// [x, y, šířka, výška] viditelné části a celého obrázku; přesah vyplní okraje na jinak širokých displejích
export const VIEWS = { wide: { box: [0, 0, 1600, 960], art: [-400, -150, 2400, 1260], src: 'img/svet-sirka.webp' }, tall: { box: [0, 0, 1000, 1500], art: [-150, -300, 1300, 2100], src: 'img/svet-vyska.webp' } };

const PLAN_AT = { wide: [1330, 176], tall: [500, 48] }; // kde na mapě leží plánovací tabulka

const board = (x, y, t, sub) => `<g class="wm-sign"><rect x="${x - 160}" y="${y - 38}" width="320" height="84" rx="26" fill="#fdf1d6" stroke="${PLUM}" stroke-width="4"/><text x="${x}" y="${y}" font-size="32" font-weight="800">${t}</text><text x="${x}" y="${y + 29}" font-size="20" font-weight="700" opacity=".75">${sub}</text></g>`;
const riddle = (x, y) => `<g class="wm-sign"><circle cx="${x}" cy="${y - 44}" r="36" fill="#fdf1d6" stroke="${PLUM}" stroke-width="4"/><text x="${x}" y="${y - 28}" font-size="46" font-weight="900">?</text></g>`;

function worldSvg(k) {
  const { box, art, src } = VIEWS[k]; const [X, Y, W, H] = art;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="wm" viewBox="${box.join(' ')}" fill="${PLUM}" text-anchor="middle"><image href="${src}" x="${X}" y="${Y}" width="${W}" height="${H}"/>` + ISLES.map((s) => { const [x, y] = s[k];
    return s.go ? `<g class="wm-place" data-go="${s.go}" role="button" aria-label="${s.title}">${board(x, y + 214, s.title, s.sub)}<rect x="${x - 350}" y="${y - 350}" width="700" height="620" fill-opacity="0"/></g>`
      : `<g class="wm-place" data-fog="1">${riddle(x, y)}<rect x="${x - 190}" y="${y - 150}" width="380" height="260" fill-opacity="0"/></g>`; }).join('') + (planOn() ? planBoard(...PLAN_AT[k], plan().todo, plan().done) : '') + '</svg>';
}

export function worldScreen() {
  stop();
  const sea = h('div.wm-sea'); let tall = null;
  const folk = Object.entries(FOLK).flatMap(([id, list]) => list.map(([p, dx, dy, height]) => ({ id, dx, dy, height, doll: puppet(p) })));
  const clouds = [0, 1, 2].map((k) => h('img.wm-cloud', { src: 'img/mrak.webp', alt: '', style: `top:${[7, 30, 62][k]}%;width:${[150, 110, 130][k]}px;animation-duration:${[95, 130, 110][k]}s;animation-delay:-${[20, 85, 60][k]}s` }));
  function fit() {
    const w = sea.clientWidth; const ht = sea.clientHeight; if (!w || !ht) return; const k = ht > w ? 'tall' : 'wide';
    if (k !== tall) { tall = k; sea.innerHTML = worldSvg(k); sea.append(...clouds, ...folk.map((f) => f.doll.el)); }
    const [, , W, H] = VIEWS[k].box; const z = Math.min(w / W, ht / H); const left = (w - W * z) / 2; const top = (ht - H * z) / 2;
    for (const f of folk) { const [x, y] = ISLES.find((s) => s.id === f.id)[k]; Object.assign(f.doll.el.style, { left: `${left + (x + f.dx) * z}px`, top: `${top + (y + f.dy) * z}px`, height: `${f.height * z}px` }); }
  }
  sea.addEventListener('click', (e) => {
    const p = e.target.closest('.wm-place'); if (!p) return;
    if (p.dataset.fog) { sfx.oops(); cheer(p.querySelector('.wm-sign')); speak('Tohle místo je zatím v mlze. Časem se otevře.', 'posypka'); return; }
    if (p.classList.contains('tapped')) return;
    sfx.tap(); p.classList.add('tapped'); folk.filter((f) => f.id === p.dataset.go).forEach((f) => f.doll.react()); setTimeout(() => { if (sea.isConnected) nav[p.dataset.go](); }, 420);
  });
  show(h('div.screen.worldscr', sea, h('div.wm-title', 'Kam se vydáme?'), parentGear()));
  fit(); const ro = new ResizeObserver(() => { if (sea.isConnected) fit(); else ro.disconnect(); }); ro.observe(sea);
}
