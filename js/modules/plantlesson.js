// Lekce Části rostliny: složit rajče na obrys, přečíst názvy částí a zjistit, jakou má která část práci.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { PARTS, partPic, plantScene, treeScene } from '../garden-art.js';
import { lesson, sparing, intro, builder, labels, asker } from '../gardenkit.js';

const ALL = Object.keys(PARTS); const at = (k, w, ht) => [(PARTS[k].at[0] / 400) * 100, (PARTS[k].at[1] / 520) * 100, w, ht];
const SAY = { koren: 'Kořen patří pod zem.', stonek: 'Stonek drží rostlinu.', list: 'Listy rostou ze stonku.', kvet: 'Květ je nahoře.', plod: 'A tady je plod, rajče.' };
const ASK = [
  { id: 'koren', ask: 'Rostlina má žízeň. Která část pije vodu ze země?', right: 'Kořen pije vodu. A ještě drží rostlinu, aby ji neodfoukl vítr.', cls: 'drink' }, { id: 'kvet', ask: 'Přiletěla včela. Která část ji přilákala barvou a vůní?', right: 'Květ láká včely a motýly.', cls: 'bee' },
  { id: 'list', ask: 'Vysvitlo slunce. Která část chytá světlo a vyrábí z něj potravu?', right: 'Listy chytají světlo. Vyrábějí z něj potravu pro celou rostlinu.', cls: 'sun' }, { id: 'stonek', ask: 'Voda je dole a květ nahoře. Která část ji vynese nahoru?', right: 'Stonkem teče voda jako brčkem.', cls: 'up' },
  { id: 'plod', ask: 'Ve které části se schovávají semínka?', right: 'V plodu jsou semínka. Až příště uvidíš rozkrojené rajče, podívej se.', cls: 'seeds' },
];

export const plantLesson = () => partsLesson(lesson({
  id: 'casti', names: ['Slož rostlinu', 'Jak se to jmenuje?', 'Kdo má jakou práci?'], state: { built: 0, named: 0, jobs: 0 },
  learned: 'Lekce je hotová. K rostlinám na záhoně teď můžeš psát popisky.', again: 'Kořen pije, stonek nese, list chytá světlo, květ láká včely a plod chrání semínka.',
}), (L) => {
  const { st, room } = L; const say = sparing(L);
  const tree = (...tags) => h('div.gd-pair', h('div.gd-scene', h('div.gd-art', { html: treeScene() }), ...tags));
  function build(again) {
    intro(L, 'sawBuild', again, [() => { room.replaceChildren(tree(), L.foot); return L.say('Strom je taky rostlina. Dole má kmen, nahoře korunu.', 'postoj'); }, () => L.say('Každá část má svoje místo. Když je jinde, nesedí to.', 'premysli')], () => builder(L, say, {
      part: 0, key: 'built', parts: ALL.map((k) => ({ id: k, name: PARTS[k].name, pic: partPic(k), at: k === 'list' ? at(k, 36, 28) : k === 'stonek' ? [50, 45, 22, 34] : k === 'koren' ? at(k, 54, 24) : at(k, 26, 20), say: SAY[k] })), scene: (have) => plantScene(have, ALL.filter((k) => !have.includes(k))),
      ask: 'Teď ty. Slož rostlinu rajčete. Obrys ti napoví, co kam patří.', done: 'Rostlina je celá. Kořen, stonek, listy, květ a plod.', tips: ['Která část by mohla růst pod zemí?', 'Porovnej tvar dílu s bledým obrysem.'],
    }));
  }
  function name(again) {
    const tag = (t, x, y) => h('div.gd-spot.show', { style: `left:${x}%;top:${y}%` }, h('div.gd-word', t)); const demo = h('div.gd-hold');
    intro(L, 'sawNames', again, [() => { room.replaceChildren(demo, L.foot); demo.replaceChildren(tree()); return L.say('Na lístečku je napsáno kmen. Přečtu ho a dám na kmen.', 'postoj'); }, () => { demo.replaceChildren(tree(tag('kmen', 50, 56))); sfx.pop(); return wait(700); }, () => { demo.replaceChildren(tree(tag('kmen', 50, 56), tag('koruna', 50, 24))); sfx.pop(); return L.say('A tohle slovo je koruna.', 'napad'); }], () => labels(L, say, {
      part: 1, key: 'named', scene: () => h('div.gd-art', { html: plantScene(ALL) }), sets: [ALL.map((k) => ({ id: k, name: PARTS[k].name, at: { koren: [50, 88], stonek: [50, 60], list: [24, 48], kvet: [50, 14], plod: [73, 52] }[k] }))],
      ask: 'Teď ty. Přečti slova a dej je na správné místo.', off: 'Některé slovo je na cizím místě. Přečti si orámovaná slova ještě jednou.', done: 'Teď znáš jména všech částí.', tips: ['Přečti si první písmenko. Která část jím začíná?', 'Začni kořenem, ten je pod zemí.'],
    }));
  }
  function jobs(again) {
    const cards = ALL.map((k) => ({ id: k, name: PARTS[k].name, pic: partPic(k) })); const scene = (cls = '') => h(`div.gd-work${cls ? `.w-${cls}` : ''}`, h('div.gd-art', { html: plantScene(ALL) }), h('i'), h('i'), h('i'), cls === 'bee' ? h('span.emoji.gd-beein', '🐝') : cls === 'sun' ? h('span.emoji.gd-sunin', '☀️') : null);
    intro(L, 'sawJobs', again, [() => { room.replaceChildren(tree(), L.foot); return L.say('Kmen stromu taky pracuje.', 'postoj'); }, () => L.say('Drží korunu vysoko, aby na listy svítilo slunce.', 'napad')], () => asker(L, say, {
      part: 2, key: 'jobs', cards, tasks: ASK.map((t) => ({ ...t, ok: [t.id] })), view: (t, won) => scene(won ? t.cls : ''), nudge: 'Tahle část má jinou práci. Podívej se na celou rostlinu.', done: 'Každá část má svoji práci a dohromady se starají o celou rostlinu.', tips: ['Kde ta část na rostlině je? Dostane se tam voda nebo světlo?', 'Ukaž si na obrázku od země nahoru: kořen, stonek, list, plod, květ.'],
    }));
  }
  return [build, name, jobs];
});
