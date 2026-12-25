// Lekce Míchání barev. Podle Montessori: Muchomůrka pojmenuje tři barvy a jednou míchání předvede, pak už Bibi zkoumá sama.
// Nic se neboduje. Kartičky si jen pamatují, co už v misce vzniklo.
import { h, show, wait } from '../ui.js';
import { S, save } from '../state.js';
import { speak, sfx, stop } from '../speech.js';
import { nav } from '../nav.js';
import { puppet } from '../puppet.js';
import { bowl, pots, fling, POTS, mixColor, mixName } from '../bowl.js';

const PAIRS = [['yb', 'y', 'b'], ['ry', 'r', 'y'], ['rb', 'r', 'b']];
const color = (k) => POTS.find((p) => p[0] === k)[1];

export function mixLesson() {
  stop(); const s = S(); const me = (s.lessonMix ||= { seen: 0, made: {}, white: 0 }); save();
  const doll = puppet('postoj', 'Muchomůrka'); const text = h('span'); let run = 0; let last = ''; // run = číslo běžícího předvedení, změnou se zastaví
  async function say(t, pose) { last = t; text.textContent = t; if (pose) doll.pose(pose); doll.talk(true); await speak(t, 'muchomurka'); if (last === t) doll.talk(false); }
  const alive = (id) => () => id === run && screen.isConnected;

  const b = bowl({ onReady: ready, onChange: (n) => { wash.disabled = !Object.values(n).some(Boolean); }, onFull: () => { if (!run || !b.el.dataset.locked) say('Miska je plná. Umyj ji a můžeš míchat znovu.'); } });
  const jars = pots(b, me.white ? ['r', 'y', 'b', 'w'] : ['r', 'y', 'b'], () => !b.el.dataset.locked);
  const wash = h('button.mx-wash', { disabled: true, onclick: () => { if (b.el.dataset.locked) return; sfx.pop(); b.wash(); } }, '💧 Umýt');
  const cards = PAIRS.map(([id, p, q]) => h('div.mx-card', { 'data-id': id }, h('i', { style: `background:${color(p)}` }), '+', h('i', { style: `background:${color(q)}` }), '=', h('i.res')));
  const fill = () => cards.forEach((c) => { const made = me.made[c.dataset.id]; const r = c.querySelector('.res'); r.textContent = made ? '' : '?'; r.style.background = made || ''; });
  const go = h('button.btn.green.mx-go', { onclick: () => { run++; stop(); sfx.tap(); nav.paint(null, null, true); } }, '🎨 Malovat s paletou');
  const again = h('button.icon-btn', { 'aria-label': 'Ukázat znovu', onclick: () => { sfx.tap(); demo(); } }, '🔁');
  const skip = h('button.btn.mx-skip', { onclick: () => { sfx.tap(); stop(); mine(); } }, 'Už to znám ➜');

  async function ready(n) {
    if (b.el.dataset.locked) return; const { pair, name } = mixName(n); doll.react(); const first = pair && !me.made[pair];
    if (pair) { me.made[pair] = mixColor(n); save(); fill(); }
    const lean = pair && n[pair[0]] !== n[pair[1]]; const more = lean && (n[pair[0]] > n[pair[1]] ? pair[0] : pair[1]);
    const t = `Vznikla ${name}.${lean ? ` Je v ní víc ${{ r: 'červené', y: 'žluté', b: 'modré' }[more]}.` : ''}`;
    if (first && Object.keys(me.made).length === 3 && !me.white) {
      me.white = 1; save(); jars.add('w'); await say(`${t} Ze tří barev vznikly další tři. Tady máš ještě bílou. Co asi udělá?`, 'premysli');
    } else await say(t, first ? 'napad' : 'postoj');
  }

  // ---- Předvedení ----
  async function demo() {
    const id = ++run; const on = alive(id); stop(); b.el.dataset.locked = 1; screen.classList.add('demo'); b.wash();
    const steps = [
      () => say('Mám tři barvy.', 'postoj'),
      ...['r', 'y', 'b'].map((k) => async () => { const p = jars.pot(k); p.classList.add('named'); await say(`${POTS.find((q) => q[0] === k)[2]}.`.replace(/^./, (c) => c.toUpperCase())); p.classList.remove('named'); }),
      () => say('Dívej se.', 'maluje'),
      async () => { fling(b, jars.pot('y'), 'y', color('y')); await wait(1100); },
      async () => { fling(b, jars.pot('b'), 'b', color('b')); await wait(1200); },
      () => b.show(on), () => wait(900), () => say('Žlutá a modrá. Vznikla zelená.', 'napad'), () => wait(900),
    ];
    for (const f of steps) { await f(); if (!on()) return; }
    mine();
  }
  function mine() {
    run++; delete b.el.dataset.locked; screen.classList.remove('demo'); jars.el.querySelectorAll('.named').forEach((p) => p.classList.remove('named')); b.wash(); me.seen = 1; save();
    say('Teď ty. Ťukni na dvě barvy a zamíchej je v misce.', 'postoj');
  }

  const screen = h('div.screen.mx',
    h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět do galerie', onclick: () => { run++; stop(); sfx.tap(); nav.gallery(); } }, '⬅️'), h('div.chip', 'Míchání barev'), h('div.spacer'), again),
    h('div.mx-room',
      h('div.mx-side', h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (!b.el.dataset.locked) say(last); } }, '🔊'), text), h('div.mx-girl', doll.el)),
      h('div.mx-mid', h('div.mx-bowl', b.el, wash), jars.el),
      h('div.mx-cards', ...cards, go, skip)));
  fill(); show(screen);
  if (me.seen) { say('Miska je připravená. Co dnes namícháš?', 'postoj'); } else demo();
}
