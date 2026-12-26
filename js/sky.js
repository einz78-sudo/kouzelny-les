// Hvězdárna na ostrově: okno do noci s dalekohledem, skříňka s pomůckami na volné zkoušení a Akademie objevů. Hraje se bez bodů a bez limitu.
// Pomůcky otevírají dokončené lekce (opens v js/data/sky.js), dalekohled je otevřený vždycky.
import { h, show, cheer } from './ui.js';
import { save, personalize } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { academyScreen } from './academy.js';
import { STEPS } from './data/sky.js';
import { skyPic, moonPic } from './sky-art.js';
import { SKY, POSE, sky } from './skyschool.js';
import { TOOLS, telescope } from './skytools.js';
import { moonToday } from './modules/moonlesson.js';
import { GUIDES } from './guides.js';

export const skyAcademy = (paper) => academyScreen(SKY, paper);
const TALK = [
  ['maluje', 'Podívej se dalekohledem. Najdeš na obloze Měsíc?'],
  ['premysli', 'Proč je v noci tma? Na to přijdeme v Akademii objevů.'],
  ['napad', 'Vědci nejdřív hádají a potom to vyzkouší. Zkusíš to taky?'],
  ['postoj', 'Některé hvězdy patří k sobě. Lidé v nich viděli zvířata i krále.'],
];

export function skyScreen() {
  stop(); const me = sky(); const doll = puppet(GUIDES.observatory.who, GUIDES.observatory.name); const text = h('span'); let last = ''; let turn = 0;
  async function talk(face, line, pose, t) { last = t; line.textContent = personalize(t); face.pose(POSE[pose]); face.react(); face.talk(true); await speak(t, GUIDES.observatory.who); if (last === t) face.talk(false); }
  const say = (pose, t) => talk(doll, text, pose, t); const leave = (go) => () => { stop(); sfx.tap(); go(); };

  // Pomůcka se otevře přes celou obrazovku, průvodce u ní zůstává a mluví
  function open(make) {
    stop(); const face = puppet(GUIDES.observatory.who, GUIDES.observatory.name); const line = h('span'); const tell = (t) => talk(face, line, 'postoj', t); const [title, hello, board, ...more] = make(tell);
    const back = h('button.icon-btn', { 'aria-label': 'Zpět do hvězdárny', onclick: () => { stop(); sfx.tap(); sheet.remove(); say('postoj', TALK[turn++ % TALK.length][1]); } }, '⬅️');
    const sheet = h('div.hv-sheet', h('div.topbar', back, h('div.chip', title), h('div.spacer')), h('div.hv-play', board, ...more), h('div.hv-guide', h('div.hv-owl', face.el), h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) tell(last); } }, '🔊'), line)));
    screen.append(sheet); tell(hello);
  }
  const cells = STEPS.map((t) => { const has = !!me.done[t.id]; return h(`button.hv-cell${has ? '' : '.later'}`, { 'data-tool': t.opens, 'aria-label': has ? t.name : `Zamčená pomůcka: ${t.name}`, onclick: (e) => { sfx.pop(); if (has) return open(TOOLS[t.opens]); cheer(e.currentTarget, false); say('premysli', `Tuhle pomůcku ti otevře lekce ${t.name}`.replace(/\?$/, '') + '.'); } }, h('img', { src: skyPic(t.id), alt: '', draggable: 'false' }), has ? null : h('i.mu-lock', '🔒')); });
  const scope = h('button.hv-tele', { 'aria-label': 'Dalekohled', onclick: () => { sfx.tap(); open(telescope); } }, h('img', { src: 'img/veci/dalekohled.webp', alt: '', draggable: 'false' }));
  const school = h('button.gal-academy.mu-house', { 'aria-label': 'Akademie objevů', onclick: leave(() => nav.skyAcademy()) }, h('img', { src: 'img/hvezdarna/akademie.webp', alt: '', draggable: 'false' }), h('b', 'Akademie objevů'));
  const owl = h('button.mu-boy', { 'aria-label': GUIDES.observatory.name, onclick: () => { sfx.tap(); say(...TALK[turn++ % TALK.length]); } }, doll.el);
  const screen = h('div.screen.mus.hv', school, h('div.topbar', h('button.icon-btn', { 'aria-label': 'Kouzelný ostrov', onclick: leave(() => nav.world()) }, '🏝️'), h('div.chip', '⭐ Měsíční hvězdárna'), h('div.spacer')),
    h('div.mu-stage', h('div.hv-dome', h('img.hv-now', { src: moonPic(moonToday()), alt: 'Dnešní Měsíc', draggable: 'false' }), scope, h('div.hv-case', ...cells))),
    h('div.mu-floor', owl, h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) say('postoj', last); } }, '🔊'), text)));
  show(screen);
  // Co přibylo po dokončené lekci, průvodce jednou ukáže
  const fresh = STEPS.filter((t) => me.done[t.id] && !(me.shown ||= {})[t.opens]); fresh.forEach((t) => { me.shown[t.opens] = 1; cells[STEPS.indexOf(t)].classList.add('new'); });
  if (!me.met) { me.met = 1; save(); say('postoj', GUIDES.observatory.hello + ' Tady děláme pokusy a pozorujeme hvězdy. Začni dalekohledem, nebo jdi do Akademie objevů.'); } else if (fresh.length) { save(); say('napad', 'Ve skříňce máš novou pomůcku. Zkus ji!'); } else say(...TALK[turn++ % TALK.length]);
}
