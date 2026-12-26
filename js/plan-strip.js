// Výprava uvnitř lesa: praporek u části, kam vede dnešní otázka, a dole proužek se zastávkami. Ostatní zastávky ukáže mapa ostrova.
import { h, cheer, setRich } from './ui.js';
import { S, personalize } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { AREAS } from './data/curriculum.js';
import { forestAsk } from './questions.js';
import { CARDS, TIMES, onTrip, plan, nextCard, startPlay } from './plan.js';
import { cardUrl, glassSvg } from './plan-art.js';

export const MAP_SAY = {
  back: 'Zastávka v lese je hotová. Další na tebe čekají na ostrově.',
  all: 'Celá výprava je hotová! Podívej se na ostrov.',
  wait: 'Hrát si půjdeme po první zastávce.',
  used: 'Dneska už jsme si pohráli. Zítra zase!',
  none: 'Nejdřív si na ostrově vyber, kam se dnes vydáme.',
  time: 'Jak dlouho si chceš hrát? Vyber si hodiny.',
};

const card = () => (onTrip() ? plan().todo.find((c) => c.k === 'map') : null);
const placeOf = (c) => c.at || forestAsk()?.area.id; // splněná má fajfku tam, kde se splnila
// Praporky pro mapu lesa: místo -> { n: pořadí, did, now }
export function planFlags() { const c = card(); return c ? { [placeOf(c)]: { n: plan().todo.indexOf(c) + 1, did: !!c.did, now: !c.did } } : {}; }
export const chapterFlag = (ch) => { const c = card(); return !!c && !c.did && AREAS[placeOf(c)]?.chapter === ch; };

// Proužek na mapu lesa. Vrací i funkci hint(), která řekne, proč se mapa otevřela.
export function planStrip(screen) {
  const text = h('span'); const bubble = h('div.pls-say', h('img', { src: 'img/postavicky/posypka-dela.webp', alt: '' }), text); let timer = 0;
  const say = (t) => { text.textContent = personalize(t); bubble.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => bubble.classList.remove('on'), 9000); return speak(t, 'posypka'); };
  const point = () => {
    const el = screen.querySelector(`[data-go="${placeOf(card())}"]`); if (!el) return void nav.map(AREAS[placeOf(card())].chapter, { why: 'show' });
    const scene = screen.querySelector('.scene'); const r = el.getBoundingClientRect(); scene.scrollBy({ left: r.left + r.width / 2 - scene.clientWidth / 2, behavior: 'smooth' });
    el.classList.remove('shown'); void el.getBoundingClientRect(); el.classList.add('shown');
  };
  const now = nextCard();
  const cards = onTrip() ? plan().todo.map((c) => { const el = h('button.pls-card.work' + (c.did ? '.aside' : c === now ? '.now' : ''), { 'aria-label': CARDS[c.k].name, onclick: () => { sfx.tap(); if (c.did) cheer(el); else if (c.k === 'map') point(); else { stop(); nav.world(); } } },
    h('img', { src: cardUrl(c.k), alt: '', draggable: 'false' }), h('b', CARDS[c.k].name), c.did ? h('i.pln-tick', '✓') : null); return h('div.pls-spot', el); }) : [];
  const el = h('div.pls', bubble, cards.length ? h('div.pls-row', ...cards) : null);
  const hint = ({ why } = {}) => { if (why === 'show') { if (card()) point(); } else if (why === 'back') { if (card()?.did) say(now ? MAP_SAY.back : MAP_SAY.all); } else if (MAP_SAY[why]) say(MAP_SAY[why]); };
  return { el, hint };
}

// Čas na hraní si dítě zvolí předem, hodiny jsou různě velké. Nahoře se dá přepnout mezi domečkem a Paloučkem.
export function chooseTime(screen, key, id) {
  if (screen.querySelector('.mail')) return; sfx.tap(); let gift = false; const bonus = S().bonus || 0;
  const start = (m) => { stop(); sfx.ok(); startPlay(key, m, gift); nav[key](key === 'house' ? id : undefined); };
  const label = () => `${gift ? '✔' : '🎁'} ${bonus} min navíc z dřívějška`;
  const extra = bonus ? h('button.btn.pln-gift', { onclick: () => { gift = !gift; sfx.tap(); extra.classList.toggle('on', gift); setRich(extra, label()); } }, label()) : null;
  const where = ['house', 'meadow'].map((k) => h('button.pln-where', { 'aria-label': CARDS[k].name, onclick: () => { sfx.tap(); key = k; mark(); } }, h('img', { src: cardUrl(k), alt: '', draggable: 'false' }), h('b', CARDS[k].name)));
  const mark = () => where.forEach((b, i) => { const on = key === ['house', 'meadow'][i]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); mark();
  const panel = h('div.mail', h('div.sheet', h('h2', 'Kam a na jak dlouho?'), h('div.pln-wheres', ...where),
    h('div.pln-times', ...TIMES.map((m, i) => h('button.pln-time', { style: `--g:${[0.62, 0.8, 1][i]}`, onclick: () => start(m) }, h('span', { html: glassSvg(1) }), h('b', `${m} minut`)))), extra, h('button.btn', { onclick: () => { stop(); sfx.tap(); panel.remove(); } }, 'Ještě ne')));
  screen.append(panel); speak(MAP_SAY.time, 'posypka');
}
