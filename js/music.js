// Hudební altán: sál s pódiem, kde se volně hraje na Hraníkův xylofon, stojan na noty na vlastní písničku a domek Hudební akademie. Vypadá jako Kouzelná galerie. Hraje se bez bodů a bez limitu.
// Nástroje přibývají podle dokončených lekcí (opens v js/data/music.js), xylofon je otevřený vždycky.
import { h, show, cheer, setRich, wait } from './ui.js';
import { S, save, personalize } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { academyScreen } from './academy.js';
import { garland } from './gallery.js';
import { STEPS } from './data/music.js';
import { musicPic } from './music-art.js';
import { fan } from './xylophone.js';
import { drum, triangle } from './tones.js';

const POSE = { postoj: 'hranik', maluje: 'hranik-hraje', napad: 'hranik-troubi', premysli: 'hranik-posloucha', odpociva: 'hranik-spi' };
export function music() { const s = S(); return (s.music ||= { seen: {}, prog: {}, done: {}, facts: {}, song: null }); }
export const MUSIC = {
  steps: STEPS, me: music, finished: (id) => { const m = music(); m.done[id] = 1; m.prog[id] = 1; save(); }, name: 'Hraník', who: 'hranik', pose: (p) => POSE[p] || p, icon: musicPic, open: () => nav.musicAcademy(), lesson: (id) => nav.musicLesson(id),
  title: '🎓 Hudební akademie', back: ['Zpět do altánu', () => nav.music()], pause: true, cls: '.mu-hall',
  hello: 'Vítej v Hudební akademii! Tady spolu zjistíme, jak hudba funguje. Začneme tichem.', soon: 'Tuhle lekci teprve chystám.',
};
export const musicAcademy = () => academyScreen(MUSIC);

const TALK = [
  ['maluje', 'Zahraj si na můj ocas! Každý kámen zní jinak.'],
  ['napad', 'Zkus po kamenech přejet prstem. Tónů se rozezní celá řada!'],
  ['premysli', 'Který kámen zní nejhlouběji? Podívej se, jak je dlouhý.'],
  ['postoj', 'Zkus zahrát, jak padá déšť. A potom, jak dupe medvěd.'],
];
const MAX = 90; // nejdelší nahrávka v sekundách
// Zahraná písnička na notové osnově: barva noty je barva kamene, křížek je bubínek nebo triangl. Vejde se jen posledních pár not.
const TINT = ['#e8483a', '#f0843a', '#f2c13c', '#4c9f56', '#4bb5a8', '#4f86cf', '#8d63c9', '#e889b0'];
function staff(list) {
  const mine = list.slice(-10); const y = (i) => 60 - (i - 2) * 5;
  return `<svg viewBox="0 0 200 84">${[20, 30, 40, 50, 60].map((k) => `<path d="M4 ${k}H196" stroke="#5b3a52" stroke-width="1.4" opacity=".55"/>`).join('')}${mine.map(([, w], k) => { const x = 15 + k * 19; if (typeof w !== 'number') return `<path d="M${x - 4} 36l8 8m0-8l-8 8" stroke="#5b3a52" stroke-width="2.6" stroke-linecap="round"/>`; return `${w ? '' : `<path d="M${x - 10} 70h20" stroke="#5b3a52" stroke-width="1.4"/>`}<path d="M${x + 5.4} ${y(w) - 1}v-24" stroke="#5b3a52" stroke-width="2"/><ellipse cx="${x}" cy="${y(w)}" rx="6.4" ry="5" transform="rotate(-18 ${x} ${y(w)})" fill="${TINT[w]}" stroke="#5b3a52" stroke-width="1.8"/>`; }).join('')}</svg>`;
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function musicScreen() {
  stop(); const me = music(); const has = (what) => STEPS.some((t) => t.opens === what && me.done[t.id]);
  const doll = puppet('hranik', 'Hraník'); const text = h('span'); let last = ''; let turn = 0;
  async function say(pose, t) { last = t; text.textContent = personalize(t); doll.pose(POSE[pose]); doll.react(); doll.talk(true); await speak(t, 'hranik'); if (last === t) doll.talk(false); }
  const leave = (go) => () => { halt(); stop(); sfx.tap(); go(); };

  // ---- Nahrávání: zapíše se, co a kdy Bibi zahrála, takže se to přehraje přesně stejně ----
  let rec = null; let playing = 0;
  const heard = (what) => { floatNote(what); if (!rec) return; const t = (performance.now() - rec.from) / 1000; if (t > MAX) return finish(); rec.list.push([Math.round(t * 1000) / 1000, what]); lines.innerHTML = staff(rec.list); };
  const canRecord = has('nahravani'); const lines = h('div.mu-lines5');
  const recBtn = h('button.btn.mu-rec', { onclick: () => { if (rec) finish(); else { halt(); stop(); rec = { from: performance.now(), list: [] }; labels(); } } });
  const playBtn = h('button.btn.mu-play', { onclick: () => (playing ? halt() : replay()) });
  function labels() { setRich(recBtn, rec ? '⏹️ Hotovo' : '● Nahrát'); recBtn.classList.toggle('on', !!rec); setRich(playBtn, playing ? '⏹️ Zastavit' : '▶ Přehrát'); playBtn.hidden = !!rec || !me.song?.length; lines.innerHTML = staff(rec ? rec.list : me.song || []); }
  function finish() { if (!rec) return; const list = rec.list; rec = null; if (list.length) { const from = list[0][0]; me.song = list.map(([t, w]) => [Math.round((t - from) * 1000) / 1000, w]); save(); say('napad', 'Mám to! Chceš si to poslechnout?'); } labels(); }
  function halt() { playing = 0; if (rec) finish(); else labels(); }
  async function replay() {
    const run = (playing = Date.now()); stop(); labels(); doll.pose('hranik-posloucha'); const from = performance.now();
    for (const [t, what] of me.song) { await wait(Math.max(0, t * 1000 - (performance.now() - from))); if (playing !== run || !screen.isConnected) return; play(what); }
    await wait(700); if (playing === run) { playing = 0; labels(); doll.react(); }
  }
  const play = (what) => { if (what === 'b') { drum(); cheer(tools.buben, false); } else if (what === 't') { triangle(); cheer(tools.triangl, false); } else xylo.hit(what); floatNote(what); };

  // ---- Nástroje ----
  const xylo = fan(heard);
  // Nástroje visí pod oponou. Dokud je neotevře lekce, mají zámek a Hraník po ťuknutí řekne, kde je Bibi získá.
  function tool(what, name, sound, code) {
    const open = has(what); const step = STEPS.find((t) => t.opens === what);
    const b = h(`button.mu-tool.${what}${open ? '' : '.later'}`, { 'aria-label': name }, h('img', { src: `img/hudba/${what}.webp`, alt: '', draggable: 'false' }), open ? null : h('i.mu-lock', '🔒'));
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!open) { cheer(b, false); sfx.pop(); return void say('premysli', `${name} ti otevře lekce ${step.name}.`); } sound(); cheer(b, false); heard(code); }); return b;
  }
  const tools = { triangl: tool('triangl', 'Triangl', triangle, 't'), buben: tool('buben', 'Bubínek', drum, 'b') };
  function floatNote(what) { // nad altánem vyletí nota, vysoké tóny letí výš
    if (calm()) return; const n = h('i.mu-float', '🎵'); n.style.left = `${typeof what === 'number' ? 30 + what * 6 : what === 'b' ? 86 : 16}%`; screen.append(n);
    n.animate([{ transform: 'translateY(0) scale(.5)', opacity: 0 }, { transform: 'translateY(-60px) scale(1)', opacity: 1, offset: 0.25 }, { transform: `translate(${Math.random() * 60 - 30}px, ${-170 - (typeof what === 'number' ? what * 16 : 0)}px) rotate(${Math.random() * 40 - 20}deg)`, opacity: 0 }], { duration: 1500, easing: 'ease-out' }).onfinish = () => n.remove();
  }

  // Stojan na noty: dokud nahrávání neotevře lekce, jen poradí, kde ho Bibi získá.
  const paper = h('div.mu-paper', h('b', 'Moje písnička'), lines, h('div.mu-tape', recBtn, playBtn)); recBtn.hidden = !canRecord;
  const stand = canRecord ? h('div.mu-stand', paper) : h('button.mu-stand.later', { onclick: () => { sfx.pop(); say('premysli', `Vlastní písničku si nahraješ po lekci ${STEPS.find((t) => t.opens === 'nahravani').name}.`); } }, paper);
  const school = h('button.gal-academy.mu-house', { 'aria-label': 'Hudební akademie', onclick: leave(() => nav.musicAcademy()) }, h('img', { src: 'img/hudba/akademie.webp', alt: '', draggable: 'false' }), h('b', 'Hudební akademie'));
  const boy = h('button.mu-boy', { 'aria-label': 'Hraník', onclick: () => { sfx.tap(); say(...TALK[turn++ % TALK.length]); } }, doll.el);
  const screen = h('div.screen.mus', garland(), school, h('div.topbar', h('button.icon-btn', { 'aria-label': 'Kouzelný ostrov', onclick: leave(() => nav.world()) }, '🏝️'), h('div.chip', '🎵 Hudební altán'), h('div.spacer')),
    h('div.mu-stage', h('div.mu-show', tools.triangl, xylo.el, tools.buben)), h('div.mu-floor', boy, h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) say('postoj', last); } }, '🔊'), text), stand));
  show(screen); labels();
  // Co přibylo po dokončené lekci, Hraník jednou představí a sám na to zahraje.
  const NEW = { triangl: ['Podívej, triangl je tvůj! Poslouchej, jak dlouho cinká.', ['t'], 1900], buben: ['Bubínek je tvůj! Poslouchej, jak drží rytmus.', ['b', 'b', 'b'], 420], nahravani: ['Teď si můžeš nahrát vlastní písničku. Uvidíš ji na stojanu jako noty.', [], 0] };
  const fresh = Object.keys(NEW).filter((w) => has(w) && !(me.shown ||= {})[w]);
  async function present() {
    const run = (playing = -1);
    for (const w of fresh) {
      const [t, beats, gap] = NEW[w]; const el = tools[w] || stand; me.shown[w] = 1; save(); el.classList.add('new'); await say('napad', t);
      for (const b of beats) { if (playing !== run || !screen.isConnected) break; play(b); await wait(gap); }
      el.classList.remove('new'); if (playing !== run || !screen.isConnected) return;
    }
    playing = 0; labels();
  }
  if (!me.met) { me.met = 1; save(); say('postoj', 'Ahoj {jmeno}! Já jsem Hraník. Můj ocas je xylofon. Zahraj si na něj!'); } else if (fresh.length) present(); else say(...TALK[Math.floor(Math.random() * TALK.length)]);
}
