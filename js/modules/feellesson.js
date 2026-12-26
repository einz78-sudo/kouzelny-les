// Lekce Jak se cítím: pojmenovat pocit podle příběhu, ukázat, kde je v těle cítit, a jak je mi teď.
// Žádná odpověď není špatná a nic z toho, co Bibi vybere, se neukládá ani neukazuje v Rodičovském koutku (ukládá se jen, které části jsou hotové).
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { outline, SHAPE } from '../garden-art.js';
import { FEEL, CALM, facePic, mixFace } from '../feelings.js';
import { lesson, sparing, rounds, intro, ending } from '../gardenkit.js';
import { GUIDES } from '../guides.js';

const TALES = [
  { who: 'zajic', name: 'Zajíček', e: '✉️', t: 'Zajíčkovi přišel dopis od babičky.', from: ['radost', 'teseni', 'smutek', 'klid'] }, { who: 'lev', name: 'Lev', e: '🏰', t: 'Lev stavěl hrad z písku a někdo mu ho zbořil.', from: ['vztek', 'smutek', 'zklamani', 'stud'] }, { who: 'zaba', name: 'Žabka', e: '🎵', t: 'Žabka má poprvé zpívat přede všemi.', from: ['strach', 'teseni', 'stud', 'radost'] },
  { who: 'mys', name: 'Myška', e: '🍦', t: 'Myška se těšila na zmrzlinu, ale stánek byl zavřený.', from: ['zklamani', 'vztek', 'smutek', 'klid'] }, { who: 'kocka', name: 'Kočka', e: '🥛', t: 'Kočka nechtěně polila kamarádce obrázek.', from: ['stud', 'smutek', 'strach', 'vztek'] },
];
const WHERE = [['strach', 'Kde v těle cítíš strach?', 'Někdo ho má v břiše, jiný v rukou nebo v krku.'], ['vztek', 'A kde cítíš vztek?', 'Někdo zatíná pěsti, jinému hoří tváře.'], ['radost', 'Kde cítíš radost?', 'Radost může hřát v hrudníku nebo šimrat v nohou.']]; const COLORS = ['#e8584a', '#f29a3c', '#ffd45e', '#6fb35a', '#5a8be8', '#a070e0', '#4b4350'];

export const feelLesson = () => partsLesson(lesson({
  id: 'pocity', names: ['Jak se asi cítí?', 'Kde to cítím?', 'Jak je mi teď?'], state: { told: 0, felt: 0, now: 0 },
  learned: 'Lekce je hotová. Pod stromem teď máš tiché místo, kam můžeš kdykoli přijít.', again: 'Každý pocit je v pořádku. A každý zase odejde.',
}), (L) => {
  const { st, room } = L; const say = sparing(L); const mug = (who, f) => h('div.gd-mug', { html: facePic(who, f) }); const chip = (k, tap) => h('button.gd-feel', { 'data-k': k, style: `--c:${FEEL[k].c}`, onclick: tap }, FEEL[k].name);

  // ---- 1. Příběhy: každý pocit se hned ukáže na obličeji ----
  function tales(again) {
    const r = rounds(L, 0, 'told', TALES.length);
    function deal() {
      const t = TALES[r.k]; L.locked = false; let sel = null; const view = h('div.gd-tale', mug(t.who, CALM), h('span.emoji', t.e)); const list = t.from.map((k) => chip(k, () => { if (L.locked) return; sel = k; sfx.pop(); list.forEach((c) => c.classList.toggle('on', c.dataset.k === k)); view.firstChild.replaceWith(mug(t.who, FEEL[k].f)); L.write(`${t.name} cítí ${FEEL[k].name}. Je to ono?`, 'premysli'); yes.disabled = false; L.waitMore(); }));
      const yes = h('button.btn.green', { disabled: true, onclick: async () => { if (L.locked || !sel) return; sfx.tap(); const run = ++L.run; L.locked = true; const other = t.from.find((k) => k !== sel); const more = r.won(); await L.say(`${t.name} cítí ${FEEL[sel].name}. Někdo jiný by mohl cítit ${FEEL[other].name} a taky by to bylo v pořádku.`, 'napad'); await wait(500); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, 0, 'Pocit není dobrý ani špatný. Jen něco říká.'); } }, 'Ano, takhle');
      room.replaceChildren(view, h('div.gd-feels', ...list), yes, r.count, L.foot); L.tips(['Představ si, že se to stalo tobě.', 'Ťukej na pocity a sleduj, jak se mění obličej.', () => ['Vyber ten, který ti sedí. Žádný není špatně.', ...list]]); say(`${t.t} Jak se asi cítí?`, 'postoj');
    }
    intro(L, 'sawTales', again, [() => { room.replaceChildren(h('div.gd-tale', mug('medved', CALM), h('span.emoji', '🧢')), L.foot); return L.say('Medvěd ztratil svoji oblíbenou čepici.', 'postoj'); }, () => { room.querySelector('.gd-mug').replaceWith(mug('medved', FEEL.smutek.f)); return L.say('Myslím, že cítí smutek. Mohl by se ale i zlobit.', 'premysli'); }], deal);
  }

  // ---- 2. Kde to cítím: Bibi vybarví místo na postavě ----
  function where(again) {
    const r = rounds(L, 1, 'felt', WHERE.length); const NS = 'http://www.w3.org/2000/svg';
    const paper = (c) => { const el = h('div.gd-signal.gd-paint', { html: outline(`<clipPath id="gdman"><path d="${SHAPE}"/></clipPath><g class="gd-dabs" clip-path="url(#gdman)"></g><path d="${SHAPE}" fill="none" stroke="#5b3a52" stroke-width="6"/>`, '#fffdf8') }); el.dab = (x, y, col = c) => { const g = el.querySelector('.gd-dabs'); if (g.children.length > 260) g.firstChild.remove(); const q = document.createElementNS(NS, 'circle'); for (const [k, v] of Object.entries({ cx: x, cy: y, r: 20, fill: col, 'fill-opacity': 0.55 })) q.setAttribute(k, v); g.append(q); }; return el; };
    function deal() {
      const [k, ask, more1] = WHERE[r.k]; L.locked = false; let color = FEEL[k].c; let n = 0; let id = null; const el = paper(); const inks = h('div.gd-inks', ...COLORS.map((c) => h('button.gd-ink', { 'aria-label': 'Barva', style: `--c:${c}`, onclick: () => { color = c; sfx.tap(); mark(); } }))); const mark = () => [...inks.children].forEach((b, i) => b.classList.toggle('on', COLORS[i] === color)); if (!COLORS.includes(color)) color = COLORS[5]; mark();
      const dab = (e) => { const q = el.firstElementChild.getBoundingClientRect(); const s = Math.min(q.width / 300, q.height / 460); el.dab((e.clientX - q.left - (q.width - 300 * s) / 2) / s, (e.clientY - q.top - (q.height - 460 * s) / 2) / s, color); n++; if (n > 3) yes.disabled = false; };
      el.addEventListener('pointerdown', (e) => { if (L.locked || id !== null) return; e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch (err) { /* už je pryč */ } dab(e); }); el.addEventListener('pointermove', (e) => { if (e.pointerId === id && !L.locked) dab(e); }); for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, (e) => { if (e.pointerId === id) id = null; });
      const yes = h('button.btn.green', { disabled: true, onclick: async () => { if (L.locked) return; sfx.tap(); const run = ++L.run; L.locked = true; const next = r.won(); await L.say(more1, 'napad'); await wait(400); if (!L.alive(run)) return; if (next) return deal(); ending(L, say, 1, 'Tělo často pozná pocit dřív než hlava.'); } }, 'Mám to'); const no = h('button.btn', { onclick: () => { if (!L.locked) { n = 4; yes.disabled = false; yes.click(); } } }, 'Nevím');
      room.replaceChildren(h('div.gd-feelbox', h('div.gd-inkside', mug('kocka', FEEL[k].f), h('b.gd-feel.show', { style: `--c:${FEEL[k].c}` }, FEEL[k].name)), el, inks), h('div.gd-row', no, yes), r.count, L.foot); L.tips(['Vzpomeň si, kdy jsi to cítila naposledy.', 'Buší ti srdce? Svírá se břicho? Hřejí tváře?', 'Vybarvi kterékoli místo. Nebo ťukni na Nevím, i to je v pořádku.']); say(r.k ? ask : `Teď ty. ${ask} Vyber barvu a vybarvi to místo.`, 'premysli');
    }
    const el = paper('#7fa8e0'); intro(L, 'sawWhere', again, [() => { room.replaceChildren(h('div.gd-feelbox', el), L.foot); return L.say('Když je mi smutno, cítím knedlík v krku.', 'postoj'); }, async (on) => { for (const [x, y] of [[144, 150], [152, 158], [158, 148], [148, 166], [150, 176]]) { if (!on()) return; el.dab(x, y); await wait(220); } await wait(500); }, () => L.say('Ty to můžeš mít úplně jinak.', 'napad')], deal);
  }

  // ---- 3. Jak je mi teď ----
  function now(again) {
    const r = rounds(L, 2, 'now', 1); const deal = () => {
      let k = null; let size = 1; L.locked = false; const view = h('div.gd-tale', mug('zajic', CALM)); const paint = () => view.replaceChildren(mug('zajic', k ? mixFace(CALM, FEEL[k].f, [0.45, 0.8, 1.15][size]) : CALM)); const list = Object.keys(FEEL).map((q) => chip(q, () => { if (L.locked) return; k = q; sfx.pop(); list.forEach((c) => c.classList.toggle('on', c.dataset.k === q)); yes.disabled = false; paint(); }));
      const force = h('div.gd-row.gd-force', ...['trochu', 'středně', 'hodně'].map((t, i) => h(`button.btn${i === 1 ? '.on' : ''}`, { onclick: (e) => { if (L.locked) return; size = i; sfx.pop(); [...force.children].forEach((b) => b.classList.toggle('on', b === e.currentTarget)); paint(); } }, t)));
      async function done(text) { const run = ++L.run; L.locked = true; sfx.tap(); r.won(); await L.say(text, 'postoj'); if (L.alive(run)) ending(L, say, 2, 'Pocity přicházejí a zase odcházejí jako mraky.'); }
      const yes = h('button.btn.green', { disabled: true, onclick: () => { if (!L.locked) done(['radost', 'teseni', 'klid'].includes(k) ? 'Děkuju, že jsi mi to řekla. Nikam si to nezapíšu.' : 'Děkuju, že jsi mi to řekla. Nikam si to nezapíšu. Jestli chceš, řekni to i někomu, komu věříš.'); } }, 'Takhle mi je');
      room.replaceChildren(view, h('div.gd-feels.many', ...list), force, h('div.gd-row', h('button.btn', { onclick: () => { if (!L.locked) done('To je v pořádku. Říkat to nemusíš.'); } }, 'Nechci říct'), yes), L.foot); L.tips(null); say('Jak je teď tobě? Vyber si, nebo ťukni, že to říct nechceš.', 'premysli');
    };
    intro(L, 'sawNow', again, [() => { room.replaceChildren(h('div.gd-self', h('img', { src: GUIDES.garden.pic, alt: '' })), L.foot); return L.say('Já teď cítím klid. Jen trochu, protože jsem zvědavý.', 'postoj'); }, () => L.say('Dva pocity najednou, to se stává.', 'napad')], deal);
  }
  return [tales, where, now];
});
