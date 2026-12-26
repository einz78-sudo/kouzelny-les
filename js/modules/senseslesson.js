// Lekce Pět smyslů: čím co poznám, zkouška vlastních smyslů a co dělat, když jeden smysl nestačí.
// Čich, chuť a hmat se na displeji vyzkoušet nedají, proto lekce Bibi pošle zkusit je doopravdy.
import { h, wait, shuffle } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { clip, preload, quietClip } from '../tones.js';
import { bit, plantPic } from '../garden-art.js';
import { lesson, sparing, rounds, intro, ending, asker, card, pic } from '../gardenkit.js';

const SENSE = [{ id: 'zrak', name: 'zrak', e: '👁️' }, { id: 'sluch', name: 'sluch', e: '👂' }, { id: 'cich', name: 'čich', e: '👃' }, { id: 'chut', name: 'chuť', pic: bit('jazyk') }, { id: 'hmat', name: 'hmat', e: '✋' }];
const WHICH = [['zrak', '🌈', 'Jaké barvy má duha?', 'Barvy poznáš očima. To je zrak.'], ['cich', '🌹', 'Voní tahle růže?', 'Vůni poznáš nosem. To je čich.'], ['chut', '🍋', 'Je citron kyselý, nebo sladký?', 'To poznáš jazykem. Je to chuť.'], ['hmat', '🧊', 'Jak moc led studí?', 'Chlad cítíš kůží. To je hmat.'], ['sluch', '🐦', 'Kde zpívá ptáček, který se schoval do listí?', 'Najdeš ho podle zpěvu. To je sluch.'], ['hmat', '🧸', 'Je medvídek měkký, i když zavřeš oči?', 'Měkké poznáš rukama. To je zase hmat.']];
const NIGHT = [
  { ask: 'Je úplná tma a v ruce držíš jablko. Čím ho poznáš?', e: ['🌙', '🍎'], ok: ['cich', 'chut', 'hmat'], right: (q) => ({ cich: 'Jablko voní.', chut: 'Stačí si kousnout.', hmat: 'Je kulaté, hladké a má stopku.' }[q.id] + ' A poznala bys ho i jinak.'), wrong: { zrak: 'Ve tmě oči nepomůžou. Co ti zbývá?', sluch: 'Jablko je potichu. Zkus něco jiného.' } },
  { ask: 'Za vysokou zdí je pes. Jak zjistíš, že tam je?', e: ['🧱', '🐕'], ok: ['sluch'], right: 'Uslyšíš ho štěkat, i když ho nevidíš.', wrong: { zrak: 'Přes zeď není vidět.', cich: 'Čichem by poznal spíš pes tebe.' } },
  { ask: 'Mléko stojí v lednici už dlouho. Čím poznáš, jestli je dobré, než se napiješ?', e: ['🥛'], ok: ['cich', 'zrak'], right: (q) => (q.id === 'cich' ? 'Zkažené mléko zapáchá. Nos tě varuje.' : 'Když jsou v něm hrudky, není dobré. Pro jistotu ještě přivoň.'), wrong: { chut: 'Radši neochutnávej, dokud nevíš, že je dobré.', sluch: 'Mléko nic neřekne.', hmat: 'Rukou bys to nepoznala.' } },
];
const ANIMAL = { sova: { id: 'sova', name: 'sova', e: '🦉' }, zaba: { id: 'zaba', name: 'žába', e: '🐸' }, vcela: { id: 'vcela', name: 'včela', e: '🐝' }, vitr: { id: 'vitr', name: 'vítr', e: '🍃' }, kapky: { id: 'kapky', name: 'kapky', e: '💧' } };
const TRY = [{ see: ['rajce', 4, 'rajce', 3, 10], ask: 'Teď ty. Zrak: jedna rostlina je jiná než ostatní. Najdi ji.' }, { hear: 'zaba', from: ['sova', 'zaba', 'vcela'], ask: 'Sluch: zavři oči a poslouchej. Kdo to byl?' }, { see: ['fazole', 3, 'rajce', 3, 15], ask: 'Zrak podruhé. Tentokrát je to těžší.' }, { hear: 'kapky', from: ['vitr', 'vcela', 'kapky'], ask: 'Sluch podruhé. Co slyšíš?' }, { real: 1, ask: 'Hmat zkus doopravdy. Najdi kolem sebe něco měkkého a něco tvrdého. Já počkám.' }];

export const sensesLesson = () => partsLesson(lesson({
  id: 'smysly', names: ['Čím to poznám?', 'Zkouška smyslů', 'Když jeden nestačí'], state: { known: 0, tried: 0, night: 0 },
  learned: 'Lekce je hotová. Na zahradě vyrostly bylinky, které voní.', again: 'Máme zrak, sluch, čich, chuť a hmat.',
}), (L) => {
  const { st, room } = L; const say = sparing(L); const big = (...es) => h('div.gd-trouble', ...es.map((e) => h('span.emoji', e)));
  function which(again) {
    const demo = h('div.gd-view', big('🎵')); intro(L, 'sawWhich', again, [() => { room.replaceChildren(demo, h('div.gd-cards', ...SENSE.map((q) => card(q))), L.foot); return L.say('Hraje někde hudba? Oči mi to neřeknou.', 'postoj'); }, () => { room.querySelector('[data-k=sluch]').classList.add('on'); return L.say('Poznám to ušima. Tomu se říká sluch.', 'napad'); }], () => asker(L, say, {
      part: 0, key: 'known', cards: SENSE, tasks: WHICH.map(([id, e, ask, right]) => ({ ok: [id], e, ask, right })), view: (t) => big(t.e), nudge: 'Tím by se to poznávalo těžko. Která část těla ti to řekne?', done: 'Máme pět smyslů: zrak, sluch, čich, chuť a hmat.', tips: ['Která část těla by ti to řekla?', 'Zavři oči a představ si to. Uslyšíš to, ucítíš, ochutnáš, nebo nahmatáš?'],
    }));
  }
  function trying(again) {
    const r = rounds(L, 1, 'tried', TRY.length); const view = h('div.gd-view.tall'); room.replaceChildren(view, r.count, L.foot);
    async function won(text) { const run = ++L.run; L.locked = true; const more = r.won(); await L.say(text, 'napad'); await wait(500); if (!L.alive(run)) return; if (more) return deal(); ending(L, say, 1, 'Čich a chuť vyzkoušej doma. Třeba u večeře.'); }
    function deal() {
      const t = TRY[r.k]; const run = ++L.run; L.locked = false;
      if (t.see) {
        const [k1, s1, k2, s2, n] = t.see; const odd = 3 + Math.floor(Math.random() * (n - 5)); const els = Array.from({ length: n }, (_, i) => h('button.gd-spy', { 'aria-label': 'Rostlina', onclick: () => { if (L.locked) return; if (i === odd) { els[i].classList.add('on'); sfx.ok(); return won('Máš bystré oči.'); } els[i].classList.add('no'); L.waitMore(); } }, pic(i === odd ? plantPic(k2, s2) : plantPic(k1, s1)))); view.replaceChildren(h('div.gd-spies', { style: `--n:${n / 5}` }, ...els));
        L.tips(['Dívej se pomalu, řádek po řádku.', 'Všímej si květů a plodů.', () => ['Podívej se sem.', els[odd]]]); return void say(t.ask, 'postoj');
      }
      if (t.hear) {
        const play = async () => { const me = L.run; ear.classList.add('on'); await wait(await clip(t.hear) * 1000 + 200); if (me === L.run) ear.classList.remove('on'); }; const ear = h('button.mu-ear.small', { 'aria-label': 'Poslechnout', onclick: () => { if (!L.locked) play(); } }, h('span', '👂'));
        const cards = shuffle(t.from).map((k) => { const el = card(ANIMAL[k], () => { if (L.locked) return; if (k === t.hear) { el.classList.add('on'); sfx.ok(); return won('Slyšíš dobře.'); } el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); say('Ťukni na ucho a poslechni si to ještě jednou.', 'premysli'); }); return el; }); view.replaceChildren(ear, h('div.gd-cards', ...cards));
        L.tips(['Ťukni na ucho a poslechni si zvuk znovu.', 'Zkus ten zvuk napodobit. Kdo ho dělá?', () => ['Zkus tohle.', cards.find((c) => c.dataset.k === t.hear)]]); return void (async () => { await say(t.ask, 'premysli'); if (L.alive(run)) play(); })();
      }
      L.tips(null); view.replaceChildren(big('🧸', '🧱'), h('button.btn.green.big', { onclick: () => { if (!L.locked) { sfx.ok(); won('Hmat máš v celé kůži, nejvíc v prstech.'); } } }, 'Mám to')); say(t.ask, 'postoj');
    }
    if (st.sawTry && !again) return deal(); const bell = h('div.mu-ear.small.on', h('span', '👂')); intro(L, 'sawTry', again, [() => { view.replaceChildren(bell); return L.say('Zavřu oči a poslouchám.', 'premysli'); }, async () => wait(await clip('zvonek') * 1000 + 200), () => L.say('To byl zvonek. K poznání mi stačily uši.', 'napad')], deal);
  }
  function night(again) {
    intro(L, 'sawNight', again, [() => { room.replaceChildren(h('div.gd-view', big('🌧️', '👂')), L.foot); return L.say('Když prší v noci, déšť nevidím. Slyším ho ale bubnovat na květináč.', 'postoj'); }, () => L.say('Když jeden smysl nestačí, pomůže jiný.', 'napad')], () => asker(L, say, { part: 2, key: 'night', cards: SENSE, tasks: NIGHT, view: (t) => big(...t.e), nudge: 'Tím by to nešlo. Co ti ještě zbývá?', done: 'Smysly si pomáhají. Lidé, kteří nevidí, čtou třeba prsty.', tips: ['Zavři oči a představ si to.', 'Zkus smysly projít jeden po druhém.'] }));
  }
  return [which, trying, night];
});
