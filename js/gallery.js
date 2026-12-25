// Kouzelná galerie: na stěnách visí obrázky, Muchomůrka vítá a u stojanu se maluje.
import { h, show, cheer } from './ui.js';
import { S, save, personalize } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { listPics, getPic, deletePic } from './pictures.js';

const POSE = (p) => `img/muchomurka/${p}.webp`;
const FRAMES = ['#e8a13a', '#d9607f', '#5c8fe6', '#5fae5a', '#9a6fd0', '#b8763f'];
const TALK = [
  ['premysli', 'Co dnes namaluješ? Třeba někoho, koho máš ráda.'],
  ['napad', 'Mám nápad! Zkus namalovat zvíře, které neexistuje.'],
  ['postoj', 'Když pastelku položíš na bok, udělá širokou jemnou stopu.'],
  ['maluje', 'Zkus přes žlutou pastelku přejet modrou. Co vznikne?'],
];

export async function galleryScreen(fresh = null) {
  stop();
  const s = S(); const pics = await listPics().catch(() => []); const urls = [];
  const url = (blob) => { const u = URL.createObjectURL(blob); urls.push(u); return u; };
  const leave = (go) => { stop(); sfx.tap(); urls.forEach((u) => URL.revokeObjectURL(u)); go(); };

  const who = h('img', { src: POSE('postoj'), alt: 'Muchomůrka', draggable: 'false' });
  const text = h('span'); let last = '';
  const say = (pose, t) => { last = t; who.src = POSE(pose); text.textContent = personalize(t); return speak(t, 'muchomurka'); };
  let turn = 0;
  const girl = h('button.gal-girl', { 'aria-label': 'Muchomůrka', onclick: () => { sfx.tap(); cheer(who); say(...TALK[turn++ % TALK.length]); } }, who);

  const wall = h('div.gal-wall', ...(pics.length ? pics.map((p, k) => {
    const f = h('button.gal-frame', { 'aria-label': 'Obrázek', style: `--f:${FRAMES[(pics.length - k) % FRAMES.length]};--r:${[-1.2, 0.8, -0.5, 1.3][(pics.length - k) % 4]}deg`, onclick: () => { sfx.tap(); open(p); } }, h('img', { src: url(p.thumb), alt: '', draggable: 'false' }));
    if (p.id === fresh) f.classList.add('fresh'); return f;
  }) : [h('div.gal-frame.none', h('span', 'Tady bude viset tvůj první obrázek'))]));

  const easel = h('button.gal-easel', { onclick: () => leave(() => nav.paint()) }, h('span.gal-sheet', h('b', '+'), 'Nový obrázek'));
  const screen = h('div.screen.gal',
    h('div.topbar', h('button.icon-btn', { 'aria-label': 'Mapa světa', onclick: () => leave(nav.world) }, '🌍'), h('div.chip', '🎨 Kouzelná galerie'), h('div.spacer')),
    wall, h('div.gal-floor', girl, h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); speak(last, 'muchomurka'); } }, '🔊'), text), easel));
  show(screen);

  // Obrázek zblízka: domalovat, nebo vyhodit (na dvě ťuknutí).
  async function open(p) {
    if (screen.querySelector('.gal-view')) return;
    const full = await getPic(p.id).catch(() => p); let sure = false;
    const bin = h('button.btn', { onclick: async () => {
      sfx.tap(); if (!sure) { sure = true; bin.textContent = '🗑️ Opravdu vyhodit?'; bin.classList.add('sure'); setTimeout(() => { sure = false; bin.textContent = '🗑️ Vyhodit'; bin.classList.remove('sure'); }, 4000); return; }
      await deletePic(p.id).catch(() => {}); leave(() => nav.gallery());
    } }, '🗑️ Vyhodit');
    const view = h('div.gal-view', h('img', { src: url((full || p).blob), alt: 'Obrázek' }), h('div.row',
      h('button.btn', { onclick: () => { sfx.tap(); view.remove(); } }, '← Zpět'), bin, h('button.btn.green', { onclick: () => leave(() => nav.paint(p.id)) }, '✏️ Malovat dál')));
    screen.append(view);
  }

  if (!s.galleryMet) { s.galleryMet = 1; save(); say('postoj', 'Ahoj {jmeno}! Já jsem Muchomůrka a tohle je moje galerie. Ťukni na stojan a namaluj, co chceš.'); }
  else if (fresh) { sfx.win(); say('napad', 'Tvůj obrázek už visí na stěně. Pojď si ho prohlédnout!'); }
  else say('postoj', 'Vítej v galerii, {jmeno}! Co dnes namaluješ?');
}
