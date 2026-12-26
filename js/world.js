// Kouzelný ostrov na začátku hry: místa, na která se dá jít. Další místa zatím drží mlha.
// Kde co na obrázku leží, je v js/island.js. Nové místo = položka v PLACES tamtéž, vysvětlivka v ABOUT a funkce v js/nav.js.
import { h, show, cheer } from './ui.js';
import { puppet } from './puppet.js';
import { stop, speak, sfx } from './speech.js';
import { nav } from './nav.js';
import { parentGear } from './screens.js';
import { planOn, plan } from './plan.js';
import { planBoard } from './plan-art.js';
import { bossBeaten } from './progress.js';
import { S } from './state.js';
import { MAP, places, PLAN, SMOKE, WINDOWS, LAMPS, BEAM, WAVES } from './island.js';

const PLUM = '#5b3a52';

// Kdo se na místě představí: dolls = postavičky na kartě, text = co se tam dělá, lines = [kdo, věta] nahlas.
const ABOUT = {
  map: { dolls: ['posypka', 'kumula'], text: 'Posypka a Kumula tě vezmou do lesa. Čte se tam, píše a počítá.', lines: [['posypka', 'Mňau! Ahoj {jmeno}! Já jsem Posypka.'], ['kumula', 'Vrrr! A já jsem Kumula! Hop hop, pojď s námi do kouzelného lesa.']] },
  gallery: { dolls: ['postoj'], text: 'U Muchomůrky se maluje a kreslí. V Akademii umění ti ukáže, jak na to.', lines: [['muchomurka', 'Ahoj {jmeno}! Já jsem Muchomůrka. Pojď se mnou malovat. V Akademii umění ti ukážu, jak na to.']] },
  gazebo: { dolls: ['hranik'], text: 'Hraník má ocas jako xylofon. Můžeš si na něj hrát a v Hudební akademii zjistíš, jak hudba funguje.', lines: [['hranik', 'Ahoj {jmeno}! Já jsem Hraník. Pojď si se mnou zahrát. Můj ocas je xylofon!']] },
  harbour: { dolls: ['claudie'], text: 'Claudie připlula s lodí plnou zboží. Zjistíš u ní, k čemu jsou peníze, a otevřeš si stánek.', lines: [['claudie', 'Ahoj {jmeno}! Já jsem Claudie. Pojď se podívat, co jsem přivezla.']] },
  garden: { dolls: ['snek'], text: 'Šnek má na zádech květináč. Naučí tě starat se o rostliny, o tělo i o to, jak se cítíš.', lines: [['snek', 'Ahoj {jmeno}! Já jsem šnek zahradník. Pojď se mnou na zahradu. Něco si spolu zasadíme.']] },
  observatory: { dolls: ['sova'], text: 'Se sovou se zkouší pokusy a pozorují hvězdy. V Akademii objevů zjistíš, proč je noc a co plave.', lines: [['sova', 'Ahoj {jmeno}! Já jsem sova. Pojď se mnou dělat pokusy a dívat se na hvězdy.']] },
  lighthouse: { dolls: ['papousek'], text: 'Papoušek hlídá lodě z celého světa. Naučí tě číst mapu a pozdravit námořníky anglicky.', lines: [['papousek', 'Ahoj {jmeno}! Já jsem papoušek z majáku. Pojď nahoru, je odsud vidět celý svět!']] },
  fog: { dolls: ['posypka'], text: 'Časem se tu něco otevře.', lines: [['posypka', 'Tohle místo je zatím v mlze. Časem se otevře.']] },
};

const [MW, MH] = MAP.size; let PLACES = [];
const board = (x, y, t, sub) => `<g class="wm-sign"><rect x="${x - 160}" y="${y - 38}" width="320" height="84" rx="26" fill="#fdf1d6" stroke="${PLUM}" stroke-width="4"/><text x="${x}" y="${y}" font-size="32" font-weight="800">${t}</text><text x="${x}" y="${y + 29}" font-size="20" font-weight="700" opacity=".75">${sub}</text></g>`;
const riddle = (x, y) => `<g class="wm-sign"><circle cx="${x}" cy="${y}" r="36" fill="#fdf1d6" stroke="${PLUM}" stroke-width="4"/><text x="${x}" y="${y + 16}" font-size="46" font-weight="900">?</text></g>`;

// Cedule, tabule s plánem a plochy na ťuknutí. Všechno ostatní jsou prvky pod nimi.
function signs() {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="wm" viewBox="0 0 ${MW} ${MH}" fill="${PLUM}" text-anchor="middle">` + PLACES.map((s) => { const [x, y, w, ht] = s.hit;
    return `<g class="wm-place" data-id="${s.id}" ${s.go ? `data-go="${s.go}" role="button" aria-label="${s.title}"` : 'data-fog="1" role="button" aria-label="Místo v mlze"'}>${s.go ? board(...s.sign, s.title, s.sub) : riddle(...s.sign)}<rect x="${x}" y="${y}" width="${w}" height="${ht}" fill-opacity="0"/></g>`; }).join('') +
    (planOn() ? `<g transform="translate(${PLAN.at.join(' ')}) scale(${PLAN.scale})">${planBoard(0, 0, plan().todo, plan().done)}</g>` : '') + '</svg>';
}

// Prvek se středem v bodě mapy; velikost v jednotkách mapy.
const spot = (cls, x, y, w, ht = w, more = '') => h(`i.${cls}`, { style: `left:${(x / MW) * 100}%;top:${(y / MH) * 100}%;width:${(w / MW) * 100}%;height:${(ht / MH) * 100}%;${more}` });
const life = () => [
  ...WAVES.map(([x, y], k) => spot('wm-wave', x, y, 84, 20, `animation-delay:-${k * 1.3}s`)),
  ...SMOKE.flatMap(([x, y, k]) => [0, 1, 2, 3].map((n) => spot('wm-smoke', x, y, 44 * k, 44 * k, `animation-delay:-${n * 1.5}s`))),
  ...WINDOWS.map(([x, y, w, ht]) => spot('wm-window', x, y, w, ht)), ...LAMPS.map(([x, y]) => spot('wm-lamp', x, y, 150)),
];
// Mlha: měkké chomáče a v nich malované mráčky, které se zvolna převalují.
const fogOver = (s) => h('div.wm-fog', { 'data-fog-of': s.id }, ...s.fog.map(([x, y, r], k) => spot('wm-haze', x, y, r * 2.5, r * 2.1, `animation-delay:-${k * 2.7}s`)),
  ...s.fog.map(([x, y, r], k) => spot('wm-puff', x + (k % 2 ? 24 : -24), y + r * 0.42, r * 1.7, r * 0.88, `animation-delay:-${k * 3.1}s`)));
const birds = () => h('div.wm-birds', ...[0, 1, 2].map((k) => h('i', { style: `left:${[0, 46, 20][k]}px;top:${[14, 0, 40][k]}px;animation-delay:-${k * 0.23}s` })));

// Večer podle hodin: přibližný východ a západ slunce v Česku po měsících (místní čas).
const RISE = [7.8, 7.1, 6.2, 6.1, 5.2, 4.9, 5.1, 5.8, 6.6, 7.3, 7.1, 7.8]; const SET = [16.5, 17.3, 18.1, 19.9, 20.6, 21.1, 21, 20.2, 19.1, 18, 16.3, 16];
export const isNight = (d = new Date()) => { const t = d.getHours() + d.getMinutes() / 60; return t < RISE[d.getMonth()] || t >= SET[d.getMonth()]; };

export function worldScreen() {
  stop(); PLACES = places((area) => S().settings.unlockAll || bossBeaten(area)); // co je po posledním strážci otevřené
  const folk = PLACES.flatMap((s) => (s.folk || []).map(([p, x, y, height]) => { const doll = puppet(p); Object.assign(doll.el.style, { left: `${(x / MW) * 100}%`, top: `${(y / MH) * 100}%`, height: `${(height / MH) * 100}%` }); return { id: s.id, doll }; }));
  const clouds = [0, 1].map((k) => h('img.wm-cloud', { src: 'img/mrak.webp', alt: '', style: `top:${[2, 88][k]}%;width:${[130, 110][k]}px;animation-duration:${[110, 140][k]}s;animation-delay:-${[20, 95][k]}s` }));
  const land = h('div.wm-land', h('img.wm-art', { src: MAP.src, alt: '', draggable: 'false' }), ...life(), ...folk.map((f) => f.doll.el), ...PLACES.filter((s) => s.fog).map(fogOver), spot('wm-beam', ...BEAM, 420), h('div', { html: signs() }));
  const sea = h('div.wm-sea', land); let placed = false;
  // Celý ostrov naráz, na šířku i s kouskem moře navíc. Na úzkém displeji zůstane větší a posouvá se prstem.
  function fit() {
    const BAR = innerWidth <= 640 || innerHeight <= 500 ? 40 : 62; // výška nadpisu nad ostrovem
    const w = sea.clientWidth; const ht = sea.clientHeight - BAR; if (!w || ht <= 0) return; const [X, Y, W, H] = MAP.safe;
    const whole = Math.min(w / W, ht / H); const k = Math.max(whole, ht > w ? Math.min((ht * 0.86) / H, Math.max((w * 1.2) / W, 0.46)) : 0.42); const roam = k > whole * 1.02;
    const LW = MW * k; const LH = MH * k; const mid = (view, all, from, size) => (all * k <= view ? (view - all * k) / 2 : roam && size * k > view ? 0 : (view - size * k) / 2 - from * k);
    Object.assign(land.style, { width: `${LW}px`, height: `${LH}px`, left: `${mid(w, MW, X, W)}px`, top: `${BAR + mid(ht, MH, Y, H)}px` });
    sea.classList.toggle('roam', roam); if (roam && !placed) { sea.scrollLeft = w / k < 1250 ? 110 * k : (LW - w) / 2; } placed = true; // na telefonu začíná u lesa, ať je aspoň jedno místo vidět celé
  }
  // Vysvětlivka: ukáže se, až když se na místo ťukne nebo najede myší. Druhé ťuknutí (nebo tlačítko) vede dovnitř.
  const card = h('div.wm-card'); let shown = ''; let timer = 0;
  function tell(id) {
    if (shown === id) return; shown = id; const s = PLACES.find((q) => q.id === id); const who = (s.go && ABOUT[id]) || ABOUT.fog; const dolls = who.dolls.map((d) => puppet(d));
    sea.querySelectorAll('.wm-place').forEach((p) => p.classList.toggle('picked', p.dataset.id === id)); folk.filter((f) => f.id === id).forEach((f) => f.doll.react());
    const lines = who.lines; card.replaceChildren(h('div.wm-who', ...dolls.map((d) => d.el)), h('div.wm-text', h('b', s.title || 'Tady je zatím mlha'), h('p', who.text)), ...(s.go ? [h('button.btn.green', { onclick: () => enter(id) }, 'Vejít ▶')] : []));
    card.classList.toggle('low', s.sign[1] < MH / 2); card.classList.add('on'); // karta nezakryje místo, o kterém mluví
    (async () => { for (const [k, t] of lines) { const d = dolls[Math.min(lines.findIndex((l) => l[0] === k), dolls.length - 1)]; d.talk(true); const ok = await speak(t, k); d.talk(false); if (!ok || shown !== id) return; } })();
  }
  function enter(id) {
    const p = sea.querySelector(`[data-id=${id}]`); if (!p?.dataset.go || p.classList.contains('tapped')) return;
    sfx.tap(); p.classList.add('tapped'); setTimeout(() => { if (sea.isConnected) nav[p.dataset.go](); }, 380);
  }
  sea.addEventListener('click', (e) => {
    const p = e.target.closest('.wm-place'); if (!p) { shown = ''; card.classList.remove('on'); sea.querySelector('.picked')?.classList.remove('picked'); stop(); return; }
    if (!p.dataset.id) { if (!p.classList.contains('tapped')) { sfx.tap(); p.classList.add('tapped'); setTimeout(() => { if (sea.isConnected) nav[p.dataset.go](); }, 280); } return; } // plánovací tabulka vysvětlivku nemá
    clearTimeout(timer); if (shown === p.dataset.id) { enter(shown); return; } if (p.dataset.fog) { cheer(p.querySelector('.wm-sign')); const f = sea.querySelector(`[data-fog-of=${p.dataset.id}]`); f.classList.remove('stir'); void f.offsetWidth; f.classList.add('stir'); } sfx.tap(); tell(p.dataset.id);
  });
  sea.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(timer); const p = e.target.closest('.wm-place'); if (p?.dataset.id) timer = setTimeout(() => { if (sea.isConnected) tell(p.dataset.id); }, 250); });
  const screen = h('div.screen.worldscr', { style: `--sea:${MAP.sea}` }, h('div.wm-waves'), ...clouds, sea, birds(), h('div.wm-title', 'Kouzelný ostrov'), card, parentGear());
  const dusk = () => screen.classList.toggle('wm-night', isNight()); dusk(); show(screen);
  fit(); const ro = new ResizeObserver(() => { if (sea.isConnected) fit(); else ro.disconnect(); }); ro.observe(sea);
  const clock = setInterval(() => { if (sea.isConnected) dusk(); else clearInterval(clock); }, 60000);
}
