// Plán přímo v lese: praporky s čísly na mapě a dole proužek s kartičkami. Proužek ukazuje, kam jít, ale nepřenáší tam.
import { h, cheer, wiggle, setRich } from './ui.js';
import { S } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { AREAS } from './data/curriculum.js';
import { nextOf } from './modules/letter.js';
import { CARDS, TIMES, planOn, plan, roundCards, remaining, nextCard, putAside, finished, startPlay, sand } from './plan.js';
import { cardUrl, glassSvg } from './plan-art.js';

export const MAP_SAY = {
  start: 'Plán máš hotový! Praporky ti ukážou cestu.',
  did: 'Ťukni na hotovou kartičku a odlož ji.',
  back: 'V plánu ti ještě zbývá',
  wait: 'Na tuhle kartičku ještě nepřišla řada. Podívej se, co je v plánu před ní.',
  none: 'Tohle dnes v plánu ještě není. Podívej se na tabulku.',
  time: 'Jak dlouho si chceš hrát? Vyber si hodiny.',
};

// Kde se kartička v lese plní: část lesa s dalším úkolem toho předmětu, nebo domeček a Palouček.
const placeOf = (c) => (CARDS[c.k].away ? c.k : c.at) || (CARDS[c.k].work && c.k !== 'practice' ? nextOf(c.k).area.id : c.k);
const chapterOf = (c) => AREAS[placeOf(c)]?.chapter || null;
export const planShown = () => planOn() && plan().started;
// Praporky pro mapu: místo -> { n: pořadí, did, now }
export function planFlags() {
  if (!planShown()) return {};
  const now = nextCard(); const out = {};
  roundCards().forEach((c, i) => { const p = placeOf(c); if (!out[p] || out[p].did) out[p] = { n: i + 1, did: !!(c.did || c.aside), now: !!now && c.k === now.k && !c.did && !c.aside }; });
  return out;
}
export const nextChapter = () => { const c = nextCard(); return c ? chapterOf(c) : null; };
export const chapterFlag = (ch) => planShown() && remaining().some((c) => chapterOf(c) === ch);

// Proužek na mapu. chapter = právě ukázaná část roku; vrací i funkci hint(), která řekne, proč se mapa otevřela.
export function planStrip(screen, chapter) {
  if (!planShown()) return null;
  const text = h('span'); const bubble = h('div.pls-say', h('img', { src: 'img/postavicky/posypka-dela.webp', alt: '' }), text); let timer = 0;
  const say = (t, shown = t) => { text.textContent = shown; bubble.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => bubble.classList.remove('on'), 9000); return speak(t, 'posypka'); };
  const point = (c) => {
    if (CARDS[c.k].away) { nav.world(); return; } // není v lese, cestu ukáže mapa ostrova
    const there = chapterOf(c); if (there && there !== chapter) { nav.map(there, { why: 'show', k: c.k }); return; }
    const el = screen.querySelector(`[data-go="${placeOf(c)}"]`); if (!el) return;
    if (!el.closest('.forest')) { el.classList.remove('shown'); void el.offsetWidth; el.classList.add('shown'); return; }
    const scene = screen.querySelector('.scene'); const r = el.getBoundingClientRect(); scene.scrollBy({ left: r.left + r.width / 2 - scene.clientWidth / 2, behavior: 'smooth' });
    el.classList.remove('shown'); void el.getBoundingClientRect(); el.classList.add('shown');
  };
  const rest = () => remaining().map((c) => `${CARDS[c.k].name}.`);
  const aside = (key) => {
    putAside(key); sfx.ok(); if (finished()) { stop(); nav.plan(); return; }
    nav.map(chapter, { why: 'back' });
  };
  const now = nextCard();
  const cards = roundCards().map((c) => {
    const el = h('button.pls-card' + (CARDS[c.k].work ? '.work' : '.free') + (c.aside ? '.aside' : c.did ? '.did' : c === now ? '.now' : ''), {
      'aria-label': CARDS[c.k].name,
      onclick: () => { if (c.aside) { sfx.tap(); cheer(el); } else if (c.did) aside(c.k); else { sfx.tap(); point(c); speak(`${CARDS[c.k].name}.`, 'posypka'); } },
    }, h('img', { src: cardUrl(c.k), alt: '', draggable: 'false' }), h('b', CARDS[c.k].name), c.did || c.aside ? h('i.pln-tick', '✓') : c.min ? h('i.pln-mini', { html: glassSvg(sand(c.k)) }) : null);
    return h('div.pls-spot', el, c.min && !c.did && !c.aside ? h('button.pls-enough', { onclick: () => aside(c.k) }, 'Dohráno ✔') : null);
  });
  const el = h('div.pls', bubble, h('div.pls-row', ...cards));
  const hint = ({ why, k, id } = {}) => {
    const card = remaining().find((c) => c.k === k);
    if (why === 'time') chooseTime(screen, k, id, say);
    else if (why === 'show') { if (card) { point(card); speak(`${CARDS[k].name}.`, 'posypka'); } }
    else if (why === 'wait' || why === 'none') { say(MAP_SAY[why]); if (why === 'wait' && now) point(now); else wiggle(el.lastChild); }
    else if (why === 'start') { say(MAP_SAY.start); point(now); }
    else if (why === 'back') { if (roundCards().some((c) => c.did && !c.aside)) say(MAP_SAY.did); else if (now) say([MAP_SAY.back, ...rest()], `${MAP_SAY.back}: ${remaining().map((c) => CARDS[c.k].name).join(', ')}.`); }
  };
  return { el, hint };
}

// Čas na hraní si dítě zvolí předem, hodiny jsou různě velké.
export function chooseTime(screen, key, id, say) {
  sfx.tap(); let gift = false; const bonus = S().bonus || 0;
  const start = (m) => { stop(); sfx.ok(); startPlay(key, m, gift); nav[key](key === 'house' ? id : undefined); };
  const label = () => `${gift ? '✔' : '🎁'} ${bonus} min navíc z dřívějška`;
  const extra = bonus ? h('button.btn.pln-gift', { onclick: () => { gift = !gift; sfx.tap(); extra.classList.toggle('on', gift); setRich(extra, label()); } }, label()) : null;
  const panel = h('div.mail', h('div.sheet', h('h2', `${CARDS[key].name}: jak dlouho?`),
    h('div.pln-times', ...TIMES.map((m, i) => h('button.pln-time', { style: `--g:${[0.62, 0.8, 1][i]}`, onclick: () => start(m) }, h('span', { html: glassSvg(1) }), h('b', `${m} minut`)))), extra, h('button.btn', { onclick: () => { stop(); sfx.tap(); panel.remove(); } }, 'Ještě ne')));
  screen.append(panel); say(MAP_SAY.time);
}
