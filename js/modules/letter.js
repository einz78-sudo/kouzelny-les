// Dopis z lesa: jemné pozvání z domečku nebo z Paloučku zpátky k úkolům.
// Montessori: dítě dostane pozvání a samo si vybere, komu pomůže. Když nechce, dopis jen počká.
// Když je zapnuté hraní za úkoly (js/playtime.js), přiletí dopis chvilku před koncem hraní a pak jdou kamarádi spát.
import { h, cheer, pick } from '../ui.js';
import { S, save, limitReached } from '../state.js';
import { playMinutes, playLeft, asleep, spend } from '../playtime.js';
import { AREAS } from '../data/curriculum.js';
import { PETS } from '../data/pets.js';
import { areaOpen, isUnlocked } from '../progress.js';
import { speak, note, sfx, stop } from '../speech.js';
import { nav } from '../nav.js';
import { pic } from '../pics.js';

const ASK = {
  reading: 'Vítr rozfoukal písmenka. Pomůžeš mi je poskládat?',
  writing: 'Chci poslat dopis. Pomůžeš mi ho napsat?',
  math: 'Mám hromadu oříšků. Pomůžeš mi je spočítat?',
};
const YAWN = 180; // kolik sekund po dopisu si kamarádi zívnou
const SOON = 60; // hraní za úkoly: kolik sekund před spaním přiletí dopis
const GRACE = 90; // kolik sekund se nejdéle čeká, než dítě dohraje rozehranou věc
const NAP = { house: 'Uááá, jsme unavení a spinkáme. Až v lese někomu pomůžeš, zase se vzbudíme.', meadow: 'Pšt, zvířátka spinkají. Až v lese někomu pomůžeš, zase se vzbudí.' };
// Něco se právě děje: nerušit, počkat, až to skončí.
const BUSY = '.piano, .painting, .stargaze, .blocktower, .car, .camp-busy, .feast, .cup, .talks, .disco, .driving, .lifted, .mail';

let rest = 0; let sent = false; let yawned = false; let choice = null; let over = 0; let touched = Date.now();
const every = () => { const m = S().settings.letter; return (m === undefined ? 5 : m) * 60; };
export function letterDone() { rest = over = 0; sent = yawned = false; choice = null; document.querySelector('.envelope')?.remove(); }

// Dva další úkoly, každý z jiného předmětu. Přednost má to, co dítě nedělalo nejdéle.
export function invitations() {
  const s = S(); const last = (a) => Math.max(0, ...a.nodes.map((n) => s.nodes[n.id]?.firstAt || 0));
  const list = Object.values(AREAS).filter((a) => areaOpen(a.id)).map((a) => ({ area: a, node: a.nodes.find((n, k) => !s.nodes[n.id]?.stars && isUnlocked(a, k)), at: last(a) }));
  // Všechno hotovo: pozvat k opakování toho, co se hrálo nejméně.
  const open = list.some((x) => x.node) ? list.filter((x) => x.node) : list.map((x) => ({ ...x, node: [...x.area.nodes].sort((p, q) => (s.nodes[p.id]?.plays || 0) - (s.nodes[q.id]?.plays || 0))[0] }));
  const out = [];
  for (const x of open.sort((p, q) => p.at - q.at)) if (out.length < 2 && !out.some((o) => o.area.kind === x.area.kind)) out.push(x);
  const mine = PETS.filter((p) => s.pets?.[p.id]); const from = (mine.length >= 2 ? mine : PETS.filter((p) => p.ch === 1)).map((p) => p.id);
  const first = pick(from); const second = pick(from.filter((p) => p !== first));
  return out.map((x, k) => ({ ...x, pet: k ? second : first }));
}

// Další úkol daného předmětu (když v košíku chybí třeba dřevo).
export function nextOf(kind) {
  const s = S(); const list = Object.values(AREAS).filter((a) => a.kind === kind && areaOpen(a.id)).map((a) => ({ area: a, node: a.nodes.find((n, k) => !s.nodes[n.id]?.stars && isUnlocked(a, k)) }));
  const x = list.find((q) => q.node); if (x) return x;
  const area = list[0].area; return { area, node: [...area.nodes].sort((p, q) => (s.nodes[p.id]?.plays || 0) - (s.nodes[q.id]?.plays || 0))[0] };
}

function envelope(screen, fly) {
  const room = screen.querySelector('.room, .meadow'); if (!room || screen.querySelector('.envelope')) return;
  const env = h('button.envelope', { 'aria-label': 'Dopis z lesa', onclick: () => open(screen) }, pic('item', 'dopis'));
  const put = () => { const r = room.getBoundingClientRect(); const o = screen.getBoundingClientRect(); env.style.left = `${r.right - o.left - env.offsetWidth - 6}px`; env.style.top = `${r.top - o.top + 6}px`; };
  screen.append(env); put(); const ro = new ResizeObserver(() => { if (env.isConnected) put(); else ro.disconnect(); }); ro.observe(room);
  if (!fly) return;
  env.classList.add('landing'); const bird = h('div.postbird', pic('item', 'ptacek')); bird.style.left = env.style.left; bird.style.top = env.style.top;
  screen.append(bird); setTimeout(() => bird.remove(), 3600);
  [0, 0.12, 0.3, 0.42].forEach((t, k) => note(k % 2 ? 2300 : 1900, t, 0.09, 'sine', 0.06));
  setTimeout(() => { if (env.isConnected && !document.querySelector('.mail')) speak('Píp píp! Přiletěl ti dopis z lesa.', 'posypka'); }, 900);
}

function open(screen) {
  if (screen.querySelector('.mail')) return;
  stop(); sfx.pop(); choice ||= invitations(); if (!choice.length) return;
  const go = ({ area, node }) => { sfx.ok(); letterDone(); if (limitReached()) nav.enough(); else nav.node(area.id, node); };
  const panel = h('div.mail', h('div.sheet',
    h('h2', 'Komu půjdeš pomoct?'),
    h('div.asks', ...choice.map((c) => h('div.ask',
      h('div.from', pic('pet', c.pet)), h('p', ASK[c.area.kind]),
      h('div.row', h('button.icon-btn.mini', { 'aria-label': 'Přečíst', onclick: () => speak(ASK[c.area.kind], 'posypka') }, '🔊'), h('button.btn.green', { onclick: () => go(c) }, 'Pomůžu ➜'))))),
    h('button.btn', { onclick: () => { panel.remove(); sfx.tap(); speak('Dobře, dopis na tebe počká.', 'posypka'); } }, 'Teď ne')));
  screen.append(panel);
  speak(['Kamarádi z lesa potřebují pomoct. Komu půjdeš pomoct?', ...choice.map((c) => ASK[c.area.kind])], 'posypka');
}

// Přirozený konec hraní: kamarádi zívnou a pozvou dítě ven. Jednou, a jen když se zrovna nic neděje.
function yawn(screen) {
  yawned = true; stop(); note(330, 0, 0.5, 'sine', 0.05); note(247, 0.4, 0.7, 'sine', 0.05);
  screen.querySelectorAll('.room-char:not(.gone), .meadow-pet .pe').forEach((el, k) => { if (k < 5) setTimeout(() => { cheer(el); el.append(yawnMark()); }, k * 300); });
  screen.querySelector('.envelope')?.classList.add('calls'); screen.querySelector('.topbar .icon-btn')?.classList.add('calls');
  speak('Uááá, to jsme si pěkně pohráli! Půjdeme teď do lesa?', 'posypka');
}

// Spící domeček nebo Palouček: tma, zavřené oči a dva úkoly na výběr. Vrátí false, když jsou kamarádi vzhůru.
export function tuckIn(screen) {
  if (!asleep()) return false;
  if (limitReached()) { nav.enough(); return true; }
  const meadow = screen.matches('.meadowscr'); const line = NAP[meadow ? 'meadow' : 'house'];
  choice ||= invitations(); screen.classList.add('sleeptime');
  screen.querySelector('.room-stage, .meadow-world').append(h('div.night.on'));
  screen.querySelectorAll('.room-char, .meadow-pet').forEach((el, k) => { el.classList.add('asleep'); el.style.setProperty('--n', k); el.append(h('span.zz', 'z'), h('span.zz.two', 'z')); });
  const go = ({ area, node }) => { stop(); sfx.ok(); letterDone(); nav.node(area.id, node); };
  screen.querySelector('.tray').replaceWith(h('div.sleepcard',
    h('div.sleephead', h('button.icon-btn.mini', { 'aria-label': 'Přečíst', onclick: () => speak(line, 'posypka') }, '🔊'), h('b', meadow ? 'Zvířátka spinkají. Kdo je vzbudí?' : 'Kamarádi spinkají. Kdo je vzbudí?')),
    h('div.wakeasks', ...choice.map((c) => h('div.wakeask', h('div.from', pic('pet', c.pet)), h('p', ASK[c.area.kind]),
      h('button.icon-btn.mini', { 'aria-label': 'Přečíst', onclick: () => speak(ASK[c.area.kind], 'posypka') }, '🔊'), h('button.btn.green', { onclick: () => go(c) }, 'Pomůžu ➜'))))));
  screen.querySelector('.room, .meadow').addEventListener('click', () => speak(line, 'posypka'));
  speak([line, ...choice.map((c) => ASK[c.area.kind])], 'posypka');
  return true;
}

// Jedna vteřina hraní za úkoly.
function playTick(screen, speed) {
  if (screen.matches('.sleeptime') || yawned) return;
  if (sent) envelope(screen, false);
  if (Date.now() - touched > 60000) return; // odložený iPad se nepočítá
  spend(speed); if (++rest % 5 === 0 || asleep()) save();
  const busy = screen.querySelector(BUSY);
  if (!sent && !busy && playLeft() <= SOON && !limitReached()) { sent = true; envelope(screen, true); }
  if (!asleep()) return;
  over += speed; if (busy && over < GRACE) return;
  screen.querySelector('.painting .btn.green')?.click(); // rozmalovaný obrázek se uloží
  screen.querySelectorAll('.piano, .mail').forEach((el) => el.remove());
  yawn(screen);
  setTimeout(() => { yawned = false; if (screen.isConnected && asleep()) { if (screen.matches('.meadowscr')) nav.meadow(); else nav.house(screen.dataset.home); } }, 5500);
}
const yawnMark = () => { const m = h('span.yawn', '🥱'); setTimeout(() => m.remove(), 2600); return m; };

export function initLetter({ speed = 1 } = {}) {
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { touched = Date.now(); }, true);
  setInterval(() => {
    const screen = document.querySelector('.screen.housescr');
    if (screen && playMinutes()) { if (document.visibilityState === 'visible') playTick(screen, speed); return; }
    if (!screen || !every() || document.visibilityState !== 'visible' || limitReached()) return;
    if (sent) envelope(screen, false);
    if (Date.now() - touched > 60000) return; // odložený iPad se nepočítá
    rest += speed;
    if (screen.querySelector(BUSY)) return;
    if (!sent && rest >= every()) { sent = true; envelope(screen, true); } else if (sent && !yawned && rest >= every() + YAWN) yawn(screen);
  }, 1000);
}
