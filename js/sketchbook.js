// Muchomůrčin skicák: obrázky ve třech úrovních. Každý se namaluje znovu tah po tahu, u kroku svítí nástroj, který Muchomůrka drží.
// Podle Montessori: předvádí jeden obrázek, Bibi si pak nástroj zkouší na jiném námětu. Úrovně nejsou zamčené a nic se neboduje.
import { h, show, wait } from './ui.js';
import { S, personalize } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { puppet } from './puppet.js';
import { academy } from './academy.js';
import { STEPS } from './data/academy.js';
import { SKETCHES } from './data/sketches.js';
import { Hand, plan } from './brushwork.js';
import { ICON, W, H } from './modules/paint.js';
import { pale } from './shapes.js';
import { draw } from './art.js';
import { mirrorIcon } from './mirror.js';
import { partTile } from './faces.js';

const LEVEL = ['', 'Jednoduché', 'Střední', 'Složité'];
const pic = (id) => `<img src="img/technika/${id}.webp" alt="" draggable="false">`; const tool = (t, c = '#5a8be8', turn = 0) => `<span style="transform:rotate(${turn}deg)">${ICON[t](c).replaceAll('#2a2233', '#5b3a52')}</span>`;
// need = lekce, která nástroj otevře, open = s čím se otevře editor
const KIT = {
  pastelka: { name: 'Pastelka', art: tool('pastelka'), open: { tool: 'pastelka' } }, stetec: { name: 'Štětec', art: tool('stetec', '#e8584a'), open: { tool: 'stetec' } }, guma: { name: 'Guma', art: tool('guma'), open: { tool: 'guma' } },
  bok: { name: 'Položená pastelka', art: tool('pastelka', '#f2a03c', 42), open: { tool: 'pastelka' } }, vrstvy: { name: 'Barvy přes sebe', art: `<span class="sk-two">${ICON.pastelka('#ffd428')}${ICON.pastelka('#ff7eb0')}</span>`.replaceAll('#2a2233', '#5b3a52'), open: { tool: 'pastelka' } },
  tuzka: { name: 'Měkká tužka', art: tool('tuzka'), need: 'hatch', open: { tool: 'tuzka' } }, tvary: { name: 'Pomocné tvary', art: pic('shapes'), need: 'shapes', open: { guide: true } }, paleta: { name: 'Míchací paleta', art: pic('mix'), need: 'mix', open: { mixer: true } },
  voda: { name: 'Vodovky', art: tool('voda', '#e8584a'), need: 'water', open: { tool: 'voda' } }, cista: { name: 'Čistá voda', art: pic('water'), need: 'water', open: { tool: 'voda' } }, sucho: { name: 'Sušení sluníčkem', art: pic('slunce'), need: 'water', open: { tool: 'voda' } },
  obliceje: { name: 'Oči, obočí a pusy', art: `<span>${partTile('oci-kulate')}</span>`, need: 'faces', open: { faces: true } },
  zrcadlo: { name: 'Kouzelné zrcadlo', art: `<span>${mirrorIcon(6)}</span>`, need: 'mirror', open: { mirror: 6 } },
  tiskatko: { name: 'Tiskátka', art: tool('tiskatko', '#e8584a'), need: 'print', open: { tool: 'tiskatko' } },
  warm: { name: 'Teplé barvy', art: pic('slunce'), need: 'warm', open: { set: 'warm' } }, cold: { name: 'Studené barvy', art: pic('vlocka'), need: 'warm', open: { set: 'cold' } },
};
const THICK = { stetec: ['tenký', 'střední', 'silný'], voda: ['tenký štětec', 'střední štětec', 'silný štětec'], other: ['tenká', 'střední', 'silná'] };
const label = (q) => KIT[q.kit].name + (q.size == null || /tvary|obliceje|zrcadlo|tiskatko|paleta|warm|cold|cista|sucho/.test(q.kit) ? '' : `, ${(THICK[q.kit] || THICK.other)[q.size]}`);
const brushes = (n) => h('span.sk-level', { 'aria-label': LEVEL[n], html: [1, 2, 3].map((i) => `<i${i > n ? ' class="off"' : ''}>${ICON.stetec('#e8584a').replaceAll('#2a2233', '#5b3a52')}</i>`).join('') });

export function sketchbook() {
  stop(); const go = (f) => { stop(); sfx.tap(); f(); };
  const page = (s) => h('button.sk-page', { onclick: () => go(() => nav.sketch(s.id)) }, h('span.sk-sheet', h('img', { src: `img/skicak/${s.id}.webp`, alt: '', draggable: 'false' })), h('b', s.name));
  show(h('div.screen.sk', h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět do galerie', onclick: () => go(() => nav.gallery()) }, '⬅️'), h('div.chip', 'Muchomůrčin skicák'), h('div.spacer')),
    h('div.sk-list', ...[1, 2, 3].map((n) => h('section', h('h2', brushes(n), LEVEL[n]), h('div.sk-row', ...SKETCHES.filter((s) => s.level === n).map(page)))))));
  speak('Tohle je můj skicák. Vyber si obrázek a já ti ukážu, jak jsem ho malovala.', 'muchomurka');
}

// id = obrázek ze skicáku, nebo rovnou kroky { name, steps, idea, go }: připomenutí před výzvou (js/challenges.js), go = co udělá tlačítko
export function sketchScreen(id, back = () => nav.sketchbook()) {
  stop(); const sketch = id.steps ? id : SKETCHES.find((s) => s.id === id); const seed = SKETCHES.indexOf(sketch) + 1; const { steps } = sketch; const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hand = new Hand(); hand.view.className = 'sk-paper'; const guides = h('div.sk-guide'); const doll = puppet('maluje', 'Muchomůrka'); const text = h('span'); const caption = h('b.sk-cap');
  let now = 0; let run = 0; let held = false; let ended = false; const snaps = [hand.snap()]; let last = '';
  const alive = (r) => r === run && screen.isConnected;
  async function say(t) { last = t; text.textContent = personalize(t); doll.talk(true); const ok = await speak(t, 'muchomurka'); if (last === t) doll.talk(false); return ok; }
  const guideAt = (i) => { for (let k = i; k >= 0; k--) if ('guide' in steps[k]) return steps[k].guide; return null; };
  const showGuide = (list) => { guides.innerHTML = list ? draw(`0 0 ${W} ${H}`, () => list.map((q) => pale(q, 9)).join(''), 'width="100%" height="100%"') : ''; };

  const kits = [...new Set(steps.map((q) => q.kit))]; const chips = h('div.sk-kit', ...kits.map((k) => h('span.sk-tool', { 'data-k': k, title: KIT[k].name, html: KIT[k].art })));
  const dots = h('div.wc-count', ...steps.map(() => h('i')));
  const btn = (name, d, onclick) => h('button.icon-btn', { 'aria-label': name, title: name, html: `<svg viewBox="0 0 40 40" fill="none" stroke="#5b3a52" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`, onclick: () => { sfx.tap(); onclick(); } });
  const PAUSE = '<path d="M14 10V30M26 10V30"/>'; const PLAY = '<path d="M13 9L30 20L13 31Z" fill="#5b3a52"/>'; const AGAIN = '<path d="M30 14A12 12 0 1 0 32 23"/><path d="M31 6V15H22"/>';
  const prev = btn('Předchozí krok', '<path d="M27 9L14 20L27 31"/>', () => play(Math.max(0, ended ? steps.length - 1 : now - 1))); const next = btn('Další krok', '<path d="M13 9L26 20L13 31"/>', () => skip());
  const hold = btn('Zastavit', PAUSE, () => { if (ended) return play(0); held = !held; if (held) { stop(); doll.talk(false); } face(); });
  function face() { hold.firstChild.innerHTML = ended ? AGAIN : held ? PLAY : PAUSE; const n = ended ? 'Přehrát znovu' : held ? 'Pokračovat' : 'Zastavit'; hold.setAttribute('aria-label', n); hold.title = n; next.disabled = ended; prev.disabled = !now && !ended; }
  const tryIt = h('button.btn.green.sk-try', { onclick: () => {
    if (sketch.go) return leave(sketch.go);
    const k = KIT[steps[now].kit]; const lesson = STEPS.find((t) => t.id === k.need);
    if (k.need && !academy().done[k.need]) { sfx.pop(); run++; held = false; ended = true; hand.back(finalOf()); face(); doll.pose('premysli'); say(`${k.name}: tenhle nástroj na tebe čeká v Akademii umění, v lekci ${lesson.name}.`); return; }
    leave(() => nav.paint(null, null, { ...k.open, size: steps[now].size, idea: sketch.idea }));
  } }, sketch.go ? 'Jdu malovat' : 'Zkusit nástroj');

  const listOf = (i) => (steps[i].draw ? plan(steps[i].draw, seed * 20 + i) : []);
  function upTo(i) { while (snaps.length <= i) { hand.back(snaps[snaps.length - 1]); hand.all(listOf(snaps.length - 1)); snaps.push(hand.snap()); } return snaps[i]; } // papír před krokem i
  const finalOf = () => upTo(steps.length);
  function mark(i) { now = i; [...dots.children].forEach((d, k) => d.classList.toggle('on', k <= i)); for (const c of chips.children) c.classList.toggle('on', c.dataset.k === steps[i].kit); caption.textContent = label(steps[i]); }
  async function play(i) {
    const r = ++run; stop(); held = false; ended = false; hand.back(upTo(i)); showGuide(guideAt(i - 1)); doll.pose('maluje');
    for (; i < steps.length; i++) {
      const q = steps[i]; mark(i); face(); if ('guide' in q) showGuide(q.guide);
      const words = say(q.say); const list = listOf(i); const ms = q.ms || 3600;
      if (list.length) { if (calm) hand.all(list); else if (!(await hand.play(list, ms, () => alive(r), () => held))) return; } else await wait(ms);
      await words; while (held && alive(r)) await wait(120); if (!alive(r)) return; if (snaps.length === i + 1) snaps.push(hand.snap()); await wait(500); while (held && alive(r)) await wait(120); if (!alive(r)) return;
    }
    ended = true; face(); doll.pose('napad'); doll.react(); say(`${sketch.go ? '' : 'Hotovo! '}A teď ty. ${sketch.idea}`);
  }
  function skip() { if (now + 1 < steps.length) return play(now + 1); run++; stop(); hand.back(finalOf()); showGuide(guideAt(now)); held = false; ended = true; face(); doll.pose('napad'); say(`${sketch.go ? '' : 'Hotovo! '}A teď ty. ${sketch.idea}`); }
  const leave = (f) => { run++; stop(); sfx.tap(); f(); hand.free(); snaps.forEach((c) => { c.width = c.height = 0; }); };

  const screen = h('div.screen.mx.wc.skp', h('div.topbar', h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => leave(back) }, '⬅️'), h('div.chip', sketch.name), sketch.level ? brushes(sketch.level) : null, h('div.spacer')),
    h('div.wc-room', h('div.mx-side', h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); if (last) say(last); } }, '🔊'), text), h('div.mx-girl', doll.el)),
      h('div.wc-main', h('div.sk-frame', hand.view, guides), h('div.sk-now', chips, caption), dots, h('div.sk-go', prev, hold, next, tryIt))));
  show(screen); play(0);
}
