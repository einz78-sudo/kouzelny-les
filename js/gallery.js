// Kouzelná galerie: na stěnách visí obrázky, Muchomůrka tu žije a u stojanu se maluje.
import { h, show, setRich } from './ui.js';
import { S, save, personalize } from './state.js';
import { speak, sfx, note, stop } from './speech.js';
import { nav } from './nav.js';
import { listPics, getPic, deletePic } from './pictures.js';
import { puppet } from './puppet.js';

// Omalovánky: soubor img/omalovanky/<id>.webp (2048 × 1536, černé obrysy na bílé). Dělají je tools/omalovanky.py a tools/bake.js.
export const PAGES = [
  ['muchomurka', 'Muchomůrka'], ['posypka', 'Posypka'], ['kumula', 'Kumula'], ['kamaradi', 'Kamarádi'], ['kumula-leti', 'Kumula letí'], ['muchomurka-odpociva', 'Odpočinek'], ['zviratka', 'Zvířátka z lesa'], ['galerie', 'Kouzelná galerie'], ['domecek', 'Domeček'],
];
const FRAMES = ['#e8a13a', '#d9607f', '#5c8fe6', '#5fae5a', '#9a6fd0', '#b8763f'];
const TALK = [
  ['premysli', 'Co dnes namaluješ? Třeba někoho, koho máš ráda.'],
  ['napad', 'Mám nápad! Zkus namalovat zvíře, které neexistuje.'],
  ['postoj', 'Když pastelku položíš na bok, udělá širokou jemnou stopu.'],
  ['napad', 'Víš, co dokážou tři barvy? Přijď za mnou do Akademie umění.'],
  ['maluje', 'Zkus přes žlutou pastelku přejet modrou. Co vznikne?'],
];
const FLAGS = ['#f29bb8', '#f7d27a', '#9fd3a0', '#9cc7ee', '#c3a8ea'];
const calmMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Vlaječky, každá se houpe po svém.
function garland() {
  const n = 22; const W = 1600; const Y = (x) => 20 + 34 * Math.sin((x / W) * Math.PI * 4 - 0.4) ** 2;
  const rope = Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${i * 20} ${Y(i * 20).toFixed(1)}`).join('');
  return h('div.gal-flags', { html: `<svg viewBox="0 0 ${W} 110"><path d="${rope}" fill="none" stroke="#5b3a52" stroke-width="3"/>${Array.from({ length: n }, (_, i) => { const x = (i + 0.5) * (W / n); return `<g transform="translate(${x} ${Y(x).toFixed(1)})"><path class="gal-flag" style="animation-delay:-${(i * 0.37) % 3}s" d="M-18 0H18L0 40Z" fill="${FLAGS[i % 5]}" stroke="#5b3a52" stroke-width="3" stroke-linejoin="round"/></g>`; }).join('')}</svg>` });
}

// Barevný motýl: poletuje, sedá si na rámy a stojan. Na ťuknutí uletí jinam a nechá za sebou barevné kapky.
function butterfly(screen) {
  const wing = (c, d) => `<g class="gal-wing ${d}"><path d="M0 0C-8-34-46-40-46-14C-46 2-22 8 0 4Z" fill="${c}" stroke="#5b3a52" stroke-width="3" stroke-linejoin="round"/><path d="M0 4C-20 6-36 18-28 32C-18 42-4 24 0 8Z" fill="#ffd98a" stroke="#5b3a52" stroke-width="3" stroke-linejoin="round"/><circle cx="-28" cy="-14" r="6" fill="#fff" opacity=".8"/></g>`;
  const el = h('button.gal-fly', { 'aria-label': 'Motýl', html: `<svg viewBox="-54 -48 108 96">${wing('#f29bb8', 'l')}<g transform="scale(-1 1)">${wing('#9cc7ee', 'r')}</g><path d="M0-12Q5 6 0 26Q-5 6 0-12Z" fill="#8d63c9" stroke="#5b3a52" stroke-width="3"/><path d="M-1-12Q-6-24-12-26M1-12Q6-24 12-26" fill="none" stroke="#5b3a52" stroke-width="2.6" stroke-linecap="round"/></svg>` });
  let at = [0.62, 0.3]; let timer = 0;
  const place = ([x, y]) => `translate(${x * screen.clientWidth}px, ${y * screen.clientHeight}px)`;
  function spot() {
    const seats = [...screen.querySelectorAll('.gal-frame, .gal-easel')].map((f) => f.getBoundingClientRect()).filter((r) => r.left > 20 && r.right < innerWidth - 20); const o = screen.getBoundingClientRect();
    if (seats.length && Math.random() < 0.6) { const r = seats[Math.floor(Math.random() * seats.length)]; return [(r.left - o.left + r.width * (0.15 + Math.random() * 0.7) - 28) / o.width, (r.top - o.top - 34) / o.height]; }
    return [0.08 + Math.random() * 0.8, 0.14 + Math.random() * 0.42];
  }
  function fly() {
    clearTimeout(timer); if (!el.isConnected) return; const to = spot(); const mid = [(at[0] + to[0]) / 2 + (Math.random() - 0.5) * 0.2, Math.max(0.06, Math.min(at[1], to[1]) - 0.1)];
    const ms = 1500 + Math.hypot(to[0] - at[0], to[1] - at[1]) * 3200; el.classList.add('flying');
    el.animate([{ transform: place(at) }, { transform: place(mid), offset: 0.5 }, { transform: place(to) }], { duration: ms, easing: 'ease-in-out' }).onfinish = () => { el.classList.remove('flying'); timer = setTimeout(fly, 3500 + Math.random() * 5000); };
    at = to; el.style.transform = place(at);
  }
  el.addEventListener('click', () => { note(1320, 0, 0.12, 'sine', 0.07); note(1760, 0.09, 0.16, 'sine', 0.06); drops(screen, el); fly(); });
  screen.append(el); el.style.transform = place(at); if (!calmMotion()) timer = setTimeout(fly, 1500);
}
function drops(screen, from) {
  if (calmMotion()) return; const r = from.getBoundingClientRect(); const o = screen.getBoundingClientRect();
  for (let i = 0; i < 9; i++) {
    const d = h('i.gal-drop', { style: `left:${r.left - o.left + r.width / 2}px;top:${r.top - o.top + r.height / 2}px;background:${FLAGS[i % 5]}` }); screen.append(d); const a = (i / 9) * 6.28; const k = 46 + Math.random() * 40;
    d.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${Math.cos(a) * k}px, ${Math.sin(a) * k}px) scale(1)`, opacity: 1, offset: 0.45 }, { transform: `translate(${Math.cos(a) * k * 1.1}px, ${Math.sin(a) * k + 90}px) scale(.6)`, opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => d.remove();
  }
}

export async function galleryScreen(fresh = null) {
  stop();
  const s = S(); const pics = await listPics().catch(() => []); const urls = [];
  const url = (blob) => { const u = URL.createObjectURL(blob); urls.push(u); return u; };
  const leave = (go) => { stop(); sfx.tap(); urls.forEach((u) => URL.revokeObjectURL(u)); go(); };

  // ---- Muchomůrka: mluví, reaguje na ťuknutí a mezitím si dělá svoje ----
  const doll = puppet('postoj', 'Muchomůrka'); const text = h('span'); let last = ''; let turn = 0; let busyTill = 0;
  async function voice(t) { doll.talk(true); const ok = await speak(t, 'muchomurka'); if (last === t) doll.talk(false); return ok; }
  function say(pose, t) { last = t; busyTill = Date.now() + 9000; doll.pose(pose); doll.react(); text.textContent = personalize(t); return voice(t); }
  const girl = h('button.gal-girl', { 'aria-label': 'Muchomůrka', onclick: () => { sfx.tap(); say(...TALK[turn++ % TALK.length]); } }, doll.el);
  const LIFE = ['maluje', 'postoj', 'premysli', 'maluje', 'odpociva']; let step = 0;
  const life = setInterval(() => { if (!screen.isConnected) return clearInterval(life); if (Date.now() > busyTill && !screen.querySelector('.gal-view, .gal-pick')) doll.pose(LIFE[step++ % LIFE.length]); }, 9000);

  const wall = h('div.gal-wall', ...(pics.length ? pics.map((p, k) => {
    const f = h('button.gal-frame', { 'aria-label': 'Obrázek', style: `--f:${FRAMES[(pics.length - k) % FRAMES.length]};--r:${[-1.2, 0.8, -0.5, 1.3][(pics.length - k) % 4]}deg`, onclick: () => { sfx.tap(); open(p); } }, h('img', { src: url(p.thumb), alt: '', draggable: 'false' }));
    if (p.id === fresh) f.classList.add('fresh'); return f;
  }) : [h('div.gal-frame.none', h('span', 'Tady bude viset tvůj první obrázek'))]));

  // Věci kolem: na ťuknutí se rozhoupou a tiše zazní.
  const thing = (cls, name, label, tune) => { const d = puppet(name); return h(`button.gal-thing.${cls}`, { 'aria-label': label, onclick: () => { d.react(); tune.forEach((f, i) => note(f, i * 0.09, 0.22, 'sine', 0.07)); } }, d.el); };
  const easel = h('button.gal-easel', { onclick: () => choose() }, h('span.gal-sheet', h('b', '+'), 'Nový obrázek'));
  const academy = h('button.gal-academy', { 'aria-label': 'Akademie umění', onclick: () => leave(nav.academy) }, h('img', { src: 'img/akademie.webp', alt: '', draggable: 'false' }), h('b', 'Akademie umění'));
  const screen = h('div.screen.gal', garland(), academy, thing('right', 'rostlina2', 'Kytka', [587, 740, 880]), thing('jar-b', 'kelimek', 'Štětce', [784, 988, 1175]),
    h('div.topbar', h('button.icon-btn', { 'aria-label': 'Kouzelný ostrov', onclick: () => leave(nav.world) }, '🏝️'), h('div.chip', '🎨 Kouzelná galerie'), h('div.spacer')),
    wall, h('div.gal-floor', girl, h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); voice(last); } }, '🔊'), text), easel));
  show(screen); butterfly(screen);

  // Na co se bude malovat: čistý papír je vždy první, omalovánky jsou nabídka.
  function choose() {
    if (screen.querySelector('.gal-pick')) return; sfx.tap();
    const card = (label, inside, page) => h('button.gal-page', { onclick: () => leave(() => (page === 'photo' ? nav.photo() : nav.paint(null, page))) }, inside, h('b', label));
    const own = pics.filter((p, i) => p.lines && pics.findIndex((q) => q.photo === p.photo) === i); // každá omalovánka z fotky jednou
    const panel = h('div.gal-pick', h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); stop(); panel.remove(); } }, '⬅️'), h('h2', 'Co si vybereš?')),
      h('div.gal-pages', card('Čistý papír', h('span.gal-blank', '✏️'), null), card('Z fotky', h('span.gal-blank', '📷'), 'photo'), ...own.map((p) => card('Moje omalovánka', h('img', { src: url(p.lines), alt: '', draggable: 'false' }), { lines: p.lines, photo: p.photo })), ...PAGES.map(([id, name]) => card(name, h('img', { src: `img/omalovanky/${id}.webp`, alt: '', loading: 'lazy', draggable: 'false' }), id))));
    screen.append(panel); speak('Vyber si čistý papír, nebo omalovánku. Můžeš do ní i něco přikreslit.', 'muchomurka');
  }

  // Obrázek zblízka: domalovat, nebo vyhodit (na dvě ťuknutí).
  async function open(p) {
    if (screen.querySelector('.gal-view')) return;
    const full = (await getPic(p.id).catch(() => p)) || p; let sure = false;
    const bin = h('button.btn', { onclick: async () => {
      sfx.tap(); if (!sure) { sure = true; setRich(bin, '🗑️ Opravdu vyhodit?'); bin.classList.add('sure'); setTimeout(() => { sure = false; setRich(bin, '🗑️ Vyhodit'); bin.classList.remove('sure'); }, 4000); return; }
      await deletePic(p.id).catch(() => {}); leave(() => nav.gallery());
    } }, '🗑️ Vyhodit');
    const view = h('div.gal-view', h('div.gal-big', h('img', { src: url(full.blob), alt: 'Obrázek' }), full.page || full.lines ? h('img.pt-lines', { src: full.lines ? url(full.lines) : `img/omalovanky/${full.page}.webp`, alt: '' }) : null), h('div.row',
      h('button.btn', { onclick: () => { sfx.tap(); view.remove(); } }, '← Zpět'), bin, h('button.btn.green', { onclick: () => leave(() => nav.paint(p.id)) }, '✏️ Malovat dál')));
    screen.append(view);
  }

  if (!s.galleryMet) { s.galleryMet = 1; save(); say('postoj', 'Ahoj {jmeno}! Já jsem Muchomůrka. Maluj, co chceš, nebo pojď do Akademie umění.'); }
  else if (fresh) say('napad', 'Tvůj obrázek už visí na stěně. Pojď si ho prohlédnout!');
  else say('postoj', 'Vítej v galerii, {jmeno}! Co dnes namaluješ?');
}
