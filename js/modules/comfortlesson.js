// Lekce Co mi pomůže: klidné dýchání s květinou, co komu pomůže a jak si říct o pomoc.
// Pomoct může víc věcí, žádná není špatně. Vybraná slova a pocity se neukládají.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { flowerArt } from '../garden-art.js';
import { FEEL, CALM, facePic, mixFace } from '../feelings.js';
import { lesson, sparing, rounds, intro, ending, breather, card } from '../gardenkit.js';

const WAYS = [{ id: 'pritulit', name: 'přitulit se', e: '🧸' }, { id: 'povidat', name: 'říct to někomu', e: '👄' }, { id: 'sam', name: 'být chvíli sám', e: '⛺' }, { id: 'dychat', name: 'pomalu dýchat', pic: flowerArt('sedmikraska') }, { id: 'behat', name: 'proběhnout se', e: '🏃' }, { id: 'hudba', name: 'pustit si písničku', e: '🎵' }];
const TALES = [
  { who: 'lev', name: 'Lev', f: 'vztek', t: 'Lev prohrál závod a má vztek.', best: { behat: 'Lev oběhl louku a vztek se mu vyběhal.', sam: 'Lev si chvíli sedl sám a vztek se zmenšil.', dychat: 'Lev vydechl a uvolnil tlapy.' } }, { who: 'mys', name: 'Myška', f: 'strach', t: 'Myška se bojí bouřky.', best: { pritulit: 'Myška se přitulila a už se tolik netřese.', povidat: 'Myška to řekla mámě a strach je menší.', hudba: 'Písnička je hlasitější než hrom.' } },
  { who: 'zajic', name: 'Zajíček', f: 'smutek', t: 'Zajíčkovi se stýská po kamarádovi.', best: { povidat: 'Zajíček si povídal o kamarádovi a trochu se usmál.', pritulit: 'V náručí je smutek lehčí.', hudba: 'Zajíček si pustil jejich společnou písničku.' } }, { who: 'medved', name: 'Medvěd', f: 'strach', t: 'Medvěd jde poprvé do školy a svírá se mu břicho.', best: { dychat: 'S pomalým dechem se břicho uvolnilo.', povidat: 'Medvěd zjistil, že ostatní se bojí taky.', pritulit: 'Medvěd dostal na cestu velké objetí.' } },
];
const SAY = [[['Mami', 'Tati', 'Babi', 'Paní učitelko', 'Kamaráde'], 'Komu to řekneš?'], [['je mi smutno', 'bojím se', 'zlobím se', 'stydím se', 'nevím, co mi je'], 'Co cítíš?'], [['obejmout', 'pomoct', 'být chvíli sama', 'si povídat'], 'Co potřebuješ?']];
const BREATHS = 4;

export const comfortLesson = () => partsLesson(lesson({
  id: 'pomoc', names: ['Dýchej s květinou', 'Co komu pomůže?', 'Řeknu si o pomoc'], state: { breaths: 0, helped: 0, asked: 0 },
  learned: 'Lekce je hotová. Na zahradě teď můžeš uvázat kytici pro kamaráda.', again: 'Když je toho moc, pomůže dýchat, být chvíli v klidu nebo to někomu říct.',
}), (L) => {
  const { st, room } = L; const say = sparing(L); const mug = (who, f) => h('div.gd-mug', { html: facePic(who, f) });

  // ---- 1. Držet = nádech, pustit = výdech. Tempo si dítě drží samo, nic se neměří. ----
  function breathe(again) {
    const r = rounds(L, 0, 'breaths', BREATHS); const WORDS = ['Pěkně. Ještě jednou.', 'Všimni si, jak se zvedá břicho.', 'A ještě jednou, úplně pomalu.'];
    const flower = breather({ locked: () => L.locked, onBreath() { L.doll.react(); L.waitMore(); if (r.won()) return void say(WORDS[(r.k - 1) % WORDS.length], 'postoj'); ending(L, say, 0, 'Takhle můžeš dýchat kdekoli. Třeba když máš strach nebo vztek.'); } });
    room.replaceChildren(flower, r.count, L.foot); const deal = () => { L.locked = false; L.tips(['Polož prst na květinu a nech ho tam.', 'Drž, dokud se květina celá neotevře. Potom pusť.', () => ['Tady drž prst.', flower]]); say('Teď ty. Drž květinu a nadechuj se nosem. Pusť ji a vydechuj pusou.', 'postoj'); };
    intro(L, 'sawBreath', again, [() => L.say('Když se květina otevírá, nadechuju se. Když se zavírá, vydechuju.', 'postoj'), (on) => flower.show(on), () => L.say('Hned je mi klidněji.', 'odpociva')], deal);
  }

  // ---- 2. Každá pomoc zmenší pocit o kousek, ta pro postavičku příjemná o víc ----
  function helping(again) {
    const r = rounds(L, 1, 'helped', TALES.length);
    function deal() {
      const t = TALES[r.k]; let left = 1; L.locked = false; const view = h('div.gd-tale', mug(t.who, FEEL[t.f].f)); const bar = h('div.gd-size', { style: `--c:${FEEL[t.f].c}` }, h('b', FEEL[t.f].name), h('i')); const paint = () => { view.replaceChildren(mug(t.who, mixFace({ ...CALM, c: 0.5 }, FEEL[t.f].f, left))); bar.lastChild.style.width = `${Math.max(8, left * 100)}%`; }; paint();
      const cards = WAYS.map((q) => { const el = card(q, async () => { if (L.locked || el.disabled) return; const good = t.best[q.id]; sfx.pop(); el.disabled = true; el.classList.add('on'); const was = left; left = Math.max(0, left - (good ? 0.5 : 0.25)); const run = ++L.run; L.locked = true; for (let i = 1, end = left; i <= 8; i++) { left = was + ((end - was) * i) / 8; paint(); await wait(60); } if (!L.alive(run)) return; const text = good || `${t.name} to zkusil${t.who === 'mys' ? 'a' : ''}. Trochu to pomohlo.`; if (left > 0.05) { L.locked = false; L.waitMore(); return void L.say(`${text} Co ještě zkusíš?`, 'postoj'); } const more = r.won(); await L.say(text, 'napad'); await wait(600); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, 1, 'Každému pomáhá něco jiného. Co pomáhá tobě?'); }); return el; });
      room.replaceChildren(h('div.gd-pairrow', view, bar), h('div.gd-cards', ...cards), r.count, L.foot); L.tips(['Co by v té chvíli pomohlo tobě?', 'Můžeš zkusit víc věcí po sobě.', () => ['Zkus třeba tohle.', cards.find((c) => t.best[c.dataset.k] && !c.disabled) || cards.find((c) => !c.disabled)]]); say(`${t.t} Co ${t.who === 'mys' ? 'jí' : 'mu'} pomůže?`, 'postoj');
    }
    intro(L, 'sawHelping', again, [() => { room.replaceChildren(h('div.gd-tale', mug('zaba', FEEL.smutek.f)), L.foot); return L.say('Žabce je smutno. Sednu si k ní a chvíli budu potichu.', 'postoj'); }, () => { room.querySelector('.gd-mug').replaceWith(mug('zaba', FEEL.klid.f)); return L.say('Smutek nezmizel hned. Je ale menší.', 'napad'); }], deal);
  }

  // ---- 3. Věta o pomoc ----
  function ask(again) {
    const r = rounds(L, 2, 'asked', 2); const line = (a) => `${a[0] || '…'}, ${a[1] || '…'}. Potřebuju ${a[2] || '…'}.`;
    function deal() {
      const got = []; L.locked = false; const text = h('div.gd-line', line(got)); const rows = SAY.map(([list, title], i) => { const bs = list.map((w) => h('button.btn', { onclick: () => { if (L.locked) return; got[i] = w; sfx.pop(); bs.forEach((b) => b.classList.toggle('on', b.textContent === w)); text.textContent = line(got); go.disabled = got.filter(Boolean).length < 3; L.waitMore(); } }, w)); return h('div.gd-sayrow', h('b', title), h('div.gd-row', ...bs)); });
      const go = h('button.btn.green', { disabled: true, onclick: async () => { if (L.locked) return; const run = ++L.run; L.locked = true; await L.say(line(got), 'postoj'); await wait(300); if (!L.alive(run)) return; go.hidden = true; told.hidden = false; L.locked = false; L.tips(null); say('Teď to zkus říct ty, nahlas nebo potichu.', 'napad'); } }, '🔊 Přečíst');
      const told = h('button.btn.green', { hidden: true, onclick: async () => { if (L.locked) return; sfx.ok(); const run = ++L.run; L.locked = true; const more = r.won(); await L.say(more ? 'To chtělo odvahu. Zkus ještě jinou větu.' : 'Umíš si říct o pomoc.', 'napad'); await wait(400); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, 2, 'Když tě něco trápí, řekni to dospělému, kterému věříš. A když neposlouchá, řekni to dalšímu.'); } }, 'Řekla jsem to');
      room.replaceChildren(text, ...rows, h('div.gd-row', go, told), r.count, L.foot); L.tips(['Komu bys to řekla nejradši?', 'Vyber v každém řádku jedno slovo.', () => { const i = [0, 1, 2].find((n) => !got[n]); return i == null ? ['Přečti si větu.', go] : ['Tady ještě vyber.', rows[i]]; }]); say(r.k ? 'Slož druhou větu, třeba pro někoho jiného.' : 'Teď ty. Slož větu, kterou si můžeš říct o pomoc.', 'postoj');
    }
    intro(L, 'sawAsk', again, [() => { room.replaceChildren(h('div.gd-line', 'Kumulo, jsem unavený. Potřebuju svézt.'), L.foot); return L.say('Kumulo, jsem unavený. Potřebuju svézt.', 'postoj'); }, () => L.say('Komu, co cítím a co potřebuju. Tři kousky a je to.', 'napad')], deal);
  }
  return [breathe, helping, ask];
});
