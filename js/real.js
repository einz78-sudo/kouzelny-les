// „Zkus to doopravdy“: ke každé hotové lekci jeden nápad s opravdovými věcmi. Je dobrovolný, nic se neodškrtává ani nehlídá.
// Nápad je v js/data/academy.js: real = { say, have: [obrázek z img/doopravdy, popisek], adult }.
import { h } from './ui.js';
import { speak, sfx, stop } from './speech.js';
import { puppet } from './puppet.js';

export function realPanel(step, school) {
  const { say, have, adult } = step.real; const at = document.querySelector('.screen'); if (!at || at.querySelector('.re')) return; stop();
  const doll = puppet(school.pose('napad'), school.name); const words = [say, adult].filter(Boolean).join(' ');
  const talk = async () => { doll.talk(true); await speak(words, school.who); doll.talk(false); };
  const panel = h('div.ac-facts.re', h('div.gal-pickhead', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); stop(); panel.remove(); } }, '⬅️'), h('h2', 'Zkus to doopravdy')),
    h('div.re-body',
      h('div.re-have', { 'aria-label': 'Co si připravit' }, ...have.map(([img, name]) => h('div.re-thing', h('img', { src: `img/doopravdy/${img}.webp`, alt: '', draggable: 'false' }), h('b', name)))),
      h('div.re-foot', h('div.ac-girl', doll.el), h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); talk(); } }, '🔊'), h('span', say, adult ? h('small', adult) : null)))));
  at.append(panel); talk();
}
export const realButton = (step, school, cls = '') => h(`button.btn.re-go${cls}`, { onclick: () => { sfx.tap(); realPanel(step, school); } }, h('img', { src: `img/doopravdy/ruka.webp`, alt: '' }), 'Zkus to doopravdy');
