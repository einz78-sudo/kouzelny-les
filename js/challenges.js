// Výzvy: krabice s kartičkami v galerii. Bibi si jednu vybere, Muchomůrka krátce připomene obě techniky a otevře se čistý papír.
// Nic se neboduje ani nehlídá. Obrázek z výzvy má v js/pictures.js challenge = id výzvy, podle toho se ukáže na kartičce.
import { h, show } from './ui.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { academy } from './academy.js';
import { listPics, getPic } from './pictures.js';
import { sketchScreen } from './sketchbook.js';
import { CHALLENGES } from './data/challenges.js';

export const openChallenges = () => { const { done } = academy(); return CHALLENGES.filter((c) => c.need.every((id) => done[id])); };
const paint = (c) => nav.paint(null, null, { ...c.open, challenge: c.id, idea: c.idea });

function talker(pose) {
  const doll = puppet(pose, 'Muchomůrka'); const text = h('span'); let last = '';
  const say = async (t) => { last = t; text.textContent = t; doll.talk(true); await speak(t, 'muchomurka'); if (last === t) doll.talk(false); };
  return { say, el: h('div.vz-foot', h('div.ac-girl', doll.el), h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); say(last); } }, '🔊'), text)) };
}
const top = (back, title) => h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: back }, '⬅️'), h('div.chip', title), h('div.spacer'));

export async function challengesScreen() {
  stop(); const pics = await listPics().catch(() => []); const urls = [];
  const leave = (go) => { stop(); sfx.tap(); urls.forEach((u) => URL.revokeObjectURL(u)); go(); };
  const card = (c) => {
    const pic = pics.find((p) => p.challenge === c.id); if (pic) urls.push(URL.createObjectURL(pic.thumb)); // nejnovější obrázek z téhle výzvy
    return h('button.vz-card', { onclick: () => leave(() => nav.challenge(c.id)) }, h('span.vz-tools', ...c.need.map((t) => h('img', { src: `img/technika/${t === 'print' ? 'razitko' : t}.webp`, alt: '', draggable: 'false' }))),
      h('b', c.name), h('span.vz-pic', pic ? h('img', { src: urls[urls.length - 1], alt: 'Tvůj obrázek', draggable: 'false' }) : null));
  };
  const girl = talker('postoj'); show(h('div.screen.sk.vz', top(() => leave(() => nav.gallery()), 'Výzvy'), h('div.vz-cards', ...openChallenges().map(card)), girl.el));
  girl.say('Každá kartička spojuje dvě věci, které už znáš. Kterou si vybereš?');
}

// Připomenutí obou technik, dá se rovnou přeskočit
export function challengeScreen(id) {
  const c = CHALLENGES.find((q) => q.id === id);
  sketchScreen({ ...c.remind, idea: c.idea, go: () => paint(c) }, () => nav.challenges());
}

// Hotový obrázek: Muchomůrka se jen zeptá, čeho si Bibi všimla
export async function challengeDone(id, picId) {
  stop(); const c = CHALLENGES.find((q) => q.id === id); const pic = await getPic(picId).catch(() => null); if (!pic) return nav.challenges();
  const url = URL.createObjectURL(pic.blob); const leave = (go) => { stop(); sfx.tap(); URL.revokeObjectURL(url); go(); };
  const girl = talker('premysli');
  show(h('div.screen.sk.vz.vz-end', top(() => leave(() => nav.challenges()), c.name), h('div.vz-big', h('img', { src: url, alt: 'Tvůj obrázek' })), girl.el,
    h('div.row', h('button.btn', { onclick: () => leave(() => nav.paint(picId, null, { challenge: id })) }, '✏️ Malovat dál'), h('button.btn.green', { onclick: () => leave(() => nav.gallery(picId)) }, '🖼️ Na stěnu'))));
  girl.say(c.ask);
}
