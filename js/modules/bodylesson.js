// Lekce Moje tělo: složit postavu, přečíst názvy částí a zjistit, co je uvnitř a k čemu to je.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { BODY, bodyPart, bodyScene, ORGANS, organPic, insides } from '../garden-art.js';
import { lesson, sparing, intro, builder, labels, pic } from '../gardenkit.js';

const HOLE = { nohy: [50, 77, 46, 38], ruce: [50, 47, 92, 26], trup: [50, 48, 32, 28], hlava: [50, 17, 56, 30] }; const SAY = { nohy: 'Nohy nás nosí.', ruce: 'Ruce drží, hladí a píšou.', trup: 'V trupu je srdce, plíce i žaludek.', hlava: 'Hlava je nahoře.' };
const NAMES = [[['hlava', 'hlava', 50, 9], ['bricho', 'břicho', 50, 55], ['koleno', 'koleno', 42, 75], ['loket', 'loket', 23, 49]], [['krk', 'krk', 50, 32], ['rameno', 'rameno', 66, 38], ['dlan', 'dlaň', 84, 60], ['chodidlo', 'chodidlo', 63, 93]]];
const IN = { mozek: [50, 12, 40, 18], plice: [50, 42, 36, 22], srdce: [56, 47, 18, 11], zaludek: [50, 59, 26, 12] };
const DOES = { mozek: 'Mozek přemýšlí, pamatuje si a řídí celé tělo.', plice: 'Plíce se nadechují a vydechují. Zkus to.', srdce: 'Srdce pumpuje krev, ve dne i v noci.', zaludek: 'Do žaludku padá jídlo a tělo z něj bere sílu.' };

export const bodyLesson = () => partsLesson(lesson({
  id: 'telo', names: ['Slož postavu', 'Jak se to jmenuje?', 'Co je uvnitř?'], state: { built: 0, named: 0, inside: 0 },
  learned: 'Lekce je hotová. Na záhonu teď stojí strašák a můžeš ho oblékat.', again: 'Tělo má spoustu částí a každá něco umí.',
}), (L) => {
  const { st, room } = L; const say = sparing(L); const figure = (html, ...more) => h('div.gd-pair.body', h('div.gd-scene', h('div.gd-art', { html }), ...more));
  function build(again) {
    const me = h('div.gd-self', pic('img/snek/stoji.webp')); intro(L, 'sawBuild', again, [() => { room.replaceChildren(me, L.foot); return L.say('Já mám hlavu, dvě tykadla a jednu velkou nohu. Po ní lezu.', 'postoj'); }, () => L.say('Tvoje tělo vypadá jinak. Podívej se na sebe do zrcadla.', 'premysli')], () => builder(L, say, {
      part: 0, key: 'built', cls: '.body', parts: ['ruce', 'trup', 'nohy', 'hlava'].map((k) => ({ id: k, name: BODY[k].name, pic: bodyPart(k), at: HOLE[k], also: k === 'ruce' ? ['trup'] : k === 'trup' ? ['ruce'] : [], say: SAY[k] })), scene: (have) => bodyScene(have, Object.keys(BODY).filter((k) => !have.includes(k))),
      ask: 'Teď ty. Slož dívku. Obrys ti napoví, co kam patří.', done: 'Je celá: hlava, trup, ruce a nohy.', tips: ['Co máš ty úplně nahoře?', 'Porovnej tvar dílu s bledým obrysem.'],
    }));
  }
  function name(again) {
    const demo = h('div.gd-hold'); intro(L, 'sawNames', again, [() => { room.replaceChildren(demo, L.foot); demo.replaceChildren(figure(bodyScene())); return L.say('Přečtu slovo nos a ukážu, kde ho máme.', 'postoj'); }, () => { demo.replaceChildren(figure(bodyScene(), h('div.gd-spot.show', { style: 'left:50%;top:23%' }, h('div.gd-word', 'nos')))); sfx.pop(); return wait(800); }, () => L.say('Ukaž si na svůj nos taky.', 'napad')], () => labels(L, say, {
      part: 1, key: 'named', cls: '.body', scene: () => h('div.gd-art', { html: bodyScene() }), sets: NAMES.map((l) => l.map(([id, n, x, y]) => ({ id, name: n, at: [x, y] }))), ask: 'Teď ty. Přečti slovo, ukaž si to na sobě a dej ho na obrázek.', off: 'Některé slovo je na cizím místě. Ukaž si ho nejdřív na sobě.', done: 'Znáš osm nových míst na těle.', tips: ['Přečti si slovo a sáhni si na to místo.', 'Která část se ohýbá na ruce a která na noze?'],
    }));
  }
  function inside(again) {
    intro(L, 'sawInside', again, [() => { room.replaceChildren(h('div.gd-self', h('img.wide', { src: organPic('kosti'), alt: '' })), L.foot); return L.say('Uvnitř těla jsou kosti. Drží nás, abychom nebyli jako želé.', 'postoj'); }, () => L.say('Zmáčkni si prst. To tvrdé uvnitř je kost.', 'napad')], () => builder(L, say, {
      part: 2, key: 'inside', cls: '.body', parts: Object.keys(IN).sort((a) => (a === 'plice' ? -1 : 0)).map((k) => ({ id: k, name: ORGANS[k].name, pic: organPic(k), at: IN[k], also: k === 'plice' ? ['srdce'] : k === 'srdce' ? ['plice'] : [], say: DOES[k] })), scene: (have) => insides(have, Object.keys(IN).filter((k) => !have.includes(k))),
      ask: 'Teď ty. Co je v těle kde? Dej každou část na její místo.', done: 'Polož si ruku na hrudník a chvilku počkej. Cítíš, jak srdce bije?', tips: ['Čím přemýšlíš? A čím dýcháš?', 'Porovnej tvar s bledým obrysem uvnitř těla.'],
    }));
  }
  return [build, name, inside];
});
