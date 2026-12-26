// Lekce Anglické pozdravy: poznat pozdrav podle sluchu, zjistit, jak se kdo jmenuje, a nakonec pozdravit sama.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { lesson, sparing, rounds, listen, english, speakUp, sailor, lightPic, pic } from '../lightkit.js';
import { slots } from '../musickit.js';
import { boat } from '../lighthouse-art.js';
import { GUIDES } from '../guides.js';

const GREET = {
  hello: { en: 'Hello!', cz: 'Ahoj', face: pic(lightPic('priplouva')) }, bye: { en: 'Goodbye!', cz: 'Na shledanou', face: pic(lightPic('odplouva')) },
  morning: { en: 'Good morning!', cz: 'Dobré ráno', face: pic(lightPic('rano')) }, night: { en: 'Good night!', cz: 'Dobrou noc', face: pic(lightPic('noc')) },
};
// Jména se anglicky čtou jinak, jen Tom a Ben skoro stejně. Sama předvádí průvodkyně.
const MEET = [['Ben', '🐻', ['Ben', 'Tom', 'Eva']], ['Lucy', '🦊', ['Lucy', 'Ben', 'Anna']], ['Tom', '🐸', ['Tom', 'Lucy', 'Adam']], ['Anna', '🐰', ['Anna', 'Emma', 'Tom']], ['Oliver', '🦉', ['Oliver', 'Emma', 'Lucy']]];
const SAY = [['Hello!', 'Loď připlouvá. Pozdrav anglicky: ahoj!', 'Hello! Nice to meet you!', '🐻'], ['My name is {jmeno}.', 'Medvěd by rád věděl, jak se jmenuješ. Řekni mu to anglicky.', 'Hello, {jmeno}! I am Ben.', '🐻'], ['Good morning!', 'Je ráno a žabák vstává. Popřej mu dobré ráno.', 'Good morning!', '🐸'], ['Goodbye!', 'Loď odplouvá. Rozluč se.', 'Goodbye, {jmeno}!', '🦊']];
const SAILS = [['#fffaf0', '#3f7fd8'], ['#f7cf4c', '#46a857'], ['#f6b7c8', '#8d63c9'], ['#bfe4f4', '#e0574f'], ['#fffaf0', '#e8a04a']];

export const helloLesson = () => partsLesson(lesson({
  id: 'pozdravy', names: ['Kdo jak zdraví', 'Jak se jmenuješ?', 'Teď mluvíš ty'], state: { heard: 0, met: 0, spoken: 0 },
  learned: 'Lekce je hotová. Na ochozu teď najdeš vysílačku. Můžeš přes ni zdravit lodě.', again: 'Námořníci mají radost, když je pozdravíš jejich řečí.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);

  const greet = (again) => listen(L, { part: 0, key: 'heard', items: GREET, again,
    decks: [{ cards: ['hello', 'bye', 'morning', 'night'], order: ['bye', 'hello', 'morning', 'hello', 'bye', 'morning'] }], // dobrou noc předvádí průvodkyně, proto se na ni neptá
    demo: { show: ['morning', 'night'], steps: ({ hear }) => [() => L.say('Námořníci na cizích lodích mluví anglicky. Umím to taky.', 'postoj'), () => L.say('Dobrou noc se řekne takhle.', 'premysli'), hear('night'), () => L.say('Ještě jednou.', 'napad'), hear('night')] },
    start: 'Teď ty. Ťukni na každou kartičku a poslechni si, jak se zdraví.', quiz: 'Teď řeknu jeden pozdrav. Poznáš, ke které kartičce patří?', end: 'Pozdravy už poznáš. Loď připlouvá: ahoj. Loď odplouvá: na shledanou.' });

  // ---- 2. Jmenovky námořníků: jméno zazní anglicky, Bibi ho najde mezi napsanými ----
  function names(again) {
    const r = rounds(L, 1, 'met', MEET.length); const bay = h('div.mj-bay'); const bank = h('div.mu-bank.mj-labels', { 'data-spot': 'bank' }); room.replaceChildren(bay, bank, r.count, L.foot); let name = '';
    const intro = () => english(L, `Hello! My name is ${name}.`); const label = (n) => h('button.mj-label', { 'data-n': n }, n);
    const arrive = (n, who, k) => { name = n; const s = sailor({ boat: boat(...SAILS[k % SAILS.length]), who }); const spot = h('div.mj-label.spot', { 'data-spot': 0 }); const ear = h('button.btn.mj-again', { onclick: () => { if (!L.locked) { sfx.tap(); L.run++; intro(); } } }, '👂 Ještě jednou'); bay.replaceChildren(h('div.mj-port', s, spot), ear); return { s, spot }; };
    async function deal() {
      const [n, who, list] = MEET[r.k]; const { s, spot } = arrive(n, who, r.k); const tags = shuffle(list).map(label); bank.replaceChildren(...tags); const run = ++L.run;
      const b = slots(L, { spots: [spot], bank, tap: () => sfx.pop(), async settled(on) {
        const my = ++L.run; if (!on[0]) return; await wait(300); if (!L.alive(my)) return; const got = on[0].dataset.n;
        if (got !== n) { L.write('Námořník kroutí hlavou. Poslechni si jméno ještě jednou.', 'premysli'); await english(L, `No, no. My name is ${n}.`); return; }
        L.locked = true; s.classList.add('happy'); sfx.ok(); const more = r.won(); await english(L, `Yes! I am ${n}!`, 'napad'); await wait(400); if (!L.alive(my)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('Některá jména se píšou stejně, ale anglicky se čtou jinak.', 'postoj');
      } }); tags.forEach(b.add);
      L.tips(['Ťukni na ucho a poslouchej jméno na konci věty.', 'Jaké první písmeno slyšíš?', () => ['Je to tahle jmenovka.', tags.find((t) => t.dataset.n === n), spot]]); if (!await say(r.k ? 'Připlouvá další loď.' : 'Teď ty. Poslechni si námořníka a dej mu správnou jmenovku.', 'postoj') || !L.alive(run)) return; intro();
    }
    if (st.met2 && !again) return deal();
    const { spot, s } = arrive('Sam', '🐼', 4); const t = label('Sam'); bank.replaceChildren(label('Eva'), t);
    present([() => L.say('Připlouvá první loď. Námořník se představí.', 'postoj'), intro, () => L.say('Jmenuje se Sam. Dám mu jmenovku.', 'premysli'), () => { spot.append(t); s.classList.add('happy'); sfx.pop(); return wait(900); }], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Bibi zdraví nahlas ----
  function talk(again) {
    const r = rounds(L, 2, 'spoken', SAY.length); const bay = h('div.mj-bay'); const desk = h('div.mj-desk'); room.replaceChildren(bay, desk, r.count, L.foot);
    const arrive = (who, k) => { const s = sailor({ boat: boat(...SAILS[k % SAILS.length]), who }); bay.replaceChildren(h('div.mj-port', s)); return s; };
    async function deal() {
      const [en, task, answer, who] = SAY[r.k]; const s = arrive(who, r.k < 2 ? 0 : r.k); const run = ++L.run; desk.replaceChildren(); L.tips([GUIDES.lighthouse.says, 'Řekni to třeba i potichu. Námořník má dobré uši.']);
      if (!await say(task, 'postoj') || !L.alive(run)) return; await english(L, en); if (!L.alive(run)) return; L.write('Teď ty. Řekni to nahlas.', 'premysli');
      desk.replaceChildren(speakUp(L, { en, async done() { const my = ++L.run; L.locked = true; desk.replaceChildren(); s.classList.add('happy'); await english(L, answer, 'napad'); const more = r.won(); await wait(500); if (!L.alive(my)) return; if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Mluvila jsi anglicky a námořníci ti rozuměli.', 'napad'); } }));
    }
    if (st.met3 && !again) return deal(); const s = arrive('🐼', 4);
    present([() => L.say('Teď budeš zdravit ty. Nejdřív to zkusím já.', 'postoj'), () => english(L, 'Good night, Sam!'), () => { s.classList.add('happy'); return english(L, 'Good night!', 'postoj'); }, () => L.say('Vidíš? Odpověděl mi.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [greet, names, talk];
});
