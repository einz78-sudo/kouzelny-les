// Otázka dne pro každé místo ostrova: vede rovnou k lekci (v lese k úkolu), kde se na ni najde odpověď.
import { S, today, limitReached } from './state.js';
import { nav } from './nav.js';
import { QUESTIONS } from './data/questions.js';
import { STEPS as ART } from './data/academy.js';
import { STEPS as MUSIC } from './data/music.js';
import { STEPS as SKY } from './data/sky.js';
import { STEPS as HARBOUR } from './data/harbour.js';
import { STEPS as GARDEN } from './data/garden.js';
import { STEPS as LIGHT } from './data/lighthouse.js';
import { invitations, ASK } from './modules/letter.js';

// místo → [lekce, kde je uložený postup, otevření lekce]
const SCHOOL = {
  gallery: [ART, 'academy', 'lesson'], gazebo: [MUSIC, 'music', 'musicLesson'], observatory: [SKY, 'sky', 'skyLesson'], harbour: [HARBOUR, 'harbour', 'harbourLesson'], garden: [GARDEN, 'garden', 'gardenLesson'], lighthouse: [LIGHT, 'light', 'lightLesson'],
};
const day = () => today().split('-').reduce((n, x) => n * 31 + Number(x), 0); // přes den se otázka nemění

// Kam v lese vede otázka: část, kde Bibi nic nedělala nejdéle.
export const forestAsk = () => invitations()[0];

// { text, go }: nejdřív rozdělaná lekce, pak jedna z otevřených nových, a když je hotové všechno, některá se vrátí.
export function questionFor(place) {
  if (place === 'map') { const x = forestAsk(); return x && { text: ASK[x.area.kind], go: () => (limitReached() ? nav.enough() : nav.node(x.area.id, x.node)) }; }
  const [steps, key, go] = SCHOOL[place]; const me = S()[key] || {}; const done = me.done || {}; const all = steps.filter((t) => t.lesson && QUESTIONS[place][t.id]);
  const fresh = all.filter((t) => !done[t.id] && (!t.need || done[t.need])); const list = fresh.length ? fresh : all;
  const t = fresh.find((x) => me.prog?.[x.id]) || list[day() % list.length];
  return t && { text: QUESTIONS[place][t.id], go: () => nav[go](t.id) };
}
