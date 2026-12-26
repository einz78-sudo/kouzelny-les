// Lekce Hudební nástroje: poznat nástroj podle zvuku, roztřídit nástroje do rodin a uslyšet, kdo v kapele přestal hrát.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { bar, drum, triangle, now, until } from '../tones.js';
import { play, preloadInstruments } from '../instruments.js';
import { musicPic } from '../music-art.js';
import { fresh, isOld, moreCards, reorder, MORE_LINES } from '../music-tasks.js';
import { lesson, sparing, rounds, pic, carrier } from '../musickit.js';
import { parse, SEMI } from '../notes.js';

// [jméno, obrázek, 4. pád, čím hraje]
export const WHO = {
  fletna: ['Flétna', musicPic('fletna'), 'dech'], trubka: ['Trubka', musicPic('trubka'), 'dech'], housle: ['Housle', musicPic('housle'), 'struny'], kytara: ['Kytara', 'img/veci/kytara.webp', 'struny'],
  buben: ['Buben', 'img/hudba/buben.webp', 'bici'], triangl: ['Triangl', 'img/hudba/triangl.webp', 'bici'], xylofon: ['Xylofon', musicPic('vyska'), 'bici'], klavir: ['Klavír', 'img/veci/klavir.webp', 'struny'],
};
const PHRASE = { fletna: '4 5 6 7:2', trubka: '0 0 2 4:2', housle: '4:2 5 4:2', kytara: '0 2 4 7:2', klavir: '7 4 2 0:2', xylofon: '0 2 4 6 7' };
const QUIZ1 = ['housle', 'buben', 'klavir', 'fletna', 'trubka']; const SORT1 = ['trubka', 'kytara', 'buben', 'fletna', 'xylofon', 'triangl'];
const FAMILY = { dech: ['Fouká se do nich', 'roh'], struny: ['Mají struny', 'housle'], bici: ['Bije se do nich', 'rytmus'] };
const BAND = ['fletna', 'housle', 'trubka', 'buben']; const LINES1 = { fletna: '7 6 5 4 5 6 7:2', housle: '4:4 3:2 4:2', trubka: '0 - 0 - 1 - 0:2' }; const GONE1 = ['buben', 'fletna', 'housle'];
// Krátká ukázka nástroje, vrací délku v sekundách
export function sample(w, at = now() + 0.03) {
  if (w === 'buben') { [0, 0.5, 0.75, 1, 1.5].forEach((t) => drum(at + t * 0.8)); return 1.6; } if (w === 'triangl') { triangle(at, 0.4); triangle(at + 0.6, 0.4); return 1.7; }
  let t = at; for (const [n, d] of parse(PHRASE[w])) { if (w === 'xylofon') bar(n, t); else play(w, SEMI[n], t, d * 0.3, 1.25); t += d * 0.33; } return t - at + 0.35;
}

export const instrumentLesson = () => partsLesson(lesson({
  id: 'nastroje', names: ['Kdo hraje?', 'Rodiny nástrojů', 'Kdo přestal hrát?'], state: { known: 0, sorted: 0, missed: 0 },
  learned: 'Lekce je hotová. V altánu si teď můžeš vybrat, jestli zahraje xylofon, flétna, housle, nebo trubka.', again: 'Nástroje mají tři rodiny: dechové, strunné a bicí.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L); preloadInstruments();
  const card = (w, tap) => h('button.mu-card.mn-inst', { 'data-w': w, 'aria-label': WHO[w][0], onclick: () => { if (!L.locked) tap(w); } }, pic(WHO[w][1]), h('b', WHO[w][0]));
  const show = async (el, w, run) => { el?.classList.add('on'); await wait(sample(w) * 1000); el?.classList.remove('on'); return L.alive(run); };

  // ---- 1. Nejdřív si Bibi všechny nástroje vyzkouší, potom je poznává po sluchu ----
  function guess(again) {
    const QUIZ = fresh(L, 0, QUIZ1, moreCards); const r = rounds(L, 0, 'known', QUIZ.length); const met = new Set(); let quiz = false; const ear = h('button.mu-ear.small', { 'aria-label': 'Poslechnout nástroj', onclick: () => { if (!L.locked && quiz) hear(); } }, h('span', '👂')); const cards = (isOld(L, 0) ? reorder(QUIZ) : ['fletna', 'housle', 'klavir', 'trubka', 'buben']).map((w) => card(w, pick)); const of = (w) => cards.find((c) => c.dataset.w === w);
    room.replaceChildren(ear, h('div.mu-cards', ...cards), r.count, L.foot);
    const hear = () => { const run = ++L.run; cards.forEach((c) => c.classList.remove('on')); return show(ear, QUIZ[r.k], run); };
    async function pick(w) {
      const run = ++L.run; ear.classList.remove('on'); cards.forEach((c) => c.classList.remove('on'));
      if (!quiz) { met.add(w); of(w).classList.add('met'); if (!await show(of(w), w, run)) return; if (met.size === cards.length) { quiz = true; await say('Teď se schovám a zahraju jen jeden. Kdo to je?', 'premysli'); if (L.alive(run)) ask(); } return; }
      L.locked = true; if (!await show(of(w), w, run)) return; if (w !== QUIZ[r.k]) { L.locked = false; return void say(`${WHO[w][0]} zní takhle. Ťukni na ucho a porovnej.`, 'premysli'); }
      const more = r.won(); await say('Poznala jsi ho.', 'napad'); await wait(300); if (!L.alive(run)) return; L.locked = false; if (more) return ask(); L.locked = true; offer('Další část ➜'); say('Každý nástroj má svou barvu zvuku, i když hraje stejný tón.', 'postoj');
    }
    const ask = () => { ear.classList.remove('wait'); L.tips(['Fouká se do něj, má struny, nebo se do něj bije?', 'Ťukni na ucho a poslechni si ho ještě jednou.', () => ['Zkus tenhle nástroj.', of(QUIZ[r.k])]]); L.write('Kdo hraje?', 'postoj'); hear(); };
    const start = () => { if (r.k) { quiz = true; return ask(); } ear.classList.add('wait'); say('Teď ty. Ťukni postupně na všechny nástroje a poslechni si je.', 'postoj'); };
    if (st.met1 && !again) return start(); ear.classList.add('wait');
    present([() => L.say('Každý nástroj má jiný hlas. Můj ocas je xylofon.', 'postoj'), () => wait(sample('xylofon') * 1000), () => L.say('Poznáš ho, protože zní jako dřevo a zvonek dohromady.', 'napad')], () => { st.met1 = 1; save(); start(); });
  }

  // ---- 2. Rodiny. V ruce je vždycky jen jeden nástroj, na konci se košíky ukážou celé. ----
  function sort(again) {
    const SORT = fresh(L, 1, SORT1, reorder); const r = rounds(L, 1, 'sorted', 1); const bank = h('div.mu-one', { 'data-spot': 'bank' }); let queue = []; let open = false;
    const basket = Object.fromEntries(Object.entries(FAMILY).map(([k, [t]]) => [k, h('div.mu-basket.mn-fam', { 'data-spot': k }, h('b', t), h('div.mu-in'))])); room.replaceChildren(h('div.mu-baskets', ...Object.values(basket)), bank, r.count, L.foot);
    const carry = carrier(L, { tap: (el) => sample(el.dataset.w), drop(el, s) { if (s === bank || el.closest('[data-spot]') === s) return; s.querySelector('.mu-in').append(el); el.classList.remove('off'); sfx.pop(); if (!bank.children.length) { if (queue.length) hand(); else check(); } } });
    const item = (w) => carry.add(h('button.mn-item', { 'data-w': w, 'aria-label': WHO[w][0] }, pic(WHO[w][1]))); const hand = () => { bank.append(item(queue.shift())); };
    async function check() {
      const run = ++L.run; open = true; const off = [...room.querySelectorAll('.mn-item')].filter((el) => WHO[el.dataset.w][2] !== el.closest('[data-spot]').dataset.spot); off.forEach((el) => el.classList.add('off'));
      if (off.length) { sample(off[0].dataset.w); return void say('Něco se do rodiny nehodí. Jak se na to hraje: fouká se, rozezní se struny, nebo se bije?', 'premysli'); }
      if (!open) return; L.locked = true; r.won(); await say('Každý je ve své rodině.', 'napad'); await wait(300); if (!L.alive(run)) return; offer('Další část ➜'); say('Klavír je zvláštní. Má struny, ale tlučou do nich malá kladívka.', 'postoj');
    }
    const deal = () => { open = false; Object.values(basket).forEach((b) => b.lastChild.replaceChildren()); bank.replaceChildren(); queue = [...SORT]; hand(); L.tips(['Ťukni na nástroj a poslechni si ho.', 'Představ si, že na něj hraješ. Foukáš do něj, rozezníš struny, nebo do něj ťukáš?', () => { const el = room.querySelector('.mn-item.off') || bank.firstChild; return el ? ['Patří sem.', el, basket[WHO[el.dataset.w][2]]] : 'Zkus to.'; }]); say('Teď ty. Jak se na tenhle nástroj hraje? Dej ho k jeho rodině.', 'postoj'); };
    if (st.met2 && !again) return deal();
    const v = item('housle'); bank.append(v); present([() => L.say('Nástroje mají rodiny podle toho, jak se na ně hraje.', 'postoj'), () => wait(sample('housle') * 1000), () => L.say('Housle mají struny a hraje se na ně smyčcem.', 'maluje'), () => { basket.struny.lastChild.append(v); sfx.pop(); return wait(700); }], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Kapela: všichni hrají dokola a jeden z nich přestane ----
  function band(again) {
    const GONE = fresh(L, 2, GONE1, reorder); const LINES = isOld(L, 2) ? MORE_LINES : LINES1; const r = rounds(L, 2, 'missed', GONE.length); const cards = BAND.map((w) => card(w, pick)); const of = (w) => cards.find((c) => c.dataset.w === w); const more = h('button.btn.mu-more', { onclick: () => { if (!L.locked) concert(GONE[r.k]); } }, '👂 Ještě jednou'); room.replaceChildren(h('div.mu-cards.band', ...cards), more, r.count, L.foot); const B = 0.42;
    const loop = (t0, out) => { for (const w of BAND) { if (w === out) continue; if (w === 'buben') { for (let i = 0; i < 8; i++) drum(t0 + i * B, i % 4 ? 0.4 : 0.85); continue; } let t = t0; for (const [n, d] of parse(LINES[w])) { if (n !== null) play(w, SEMI[n], t, d * B * 0.92, { fletna: 0.9, housle: 1, trubka: 0.8 }[w]); t += d * B; } } };
    // Obrázky se pohupují všechny, aby neprozradily, kdo mlčí.
    async function concert(out, see) { const run = see ? L.run : ++L.run; L.locked = true; const t0 = now() + 0.2; loop(t0); cards.forEach((c) => c.classList.add('plays')); await until(t0 + 7.5 * B); if (!L.alive(run)) return false; loop(t0 + 8 * B, out); if (see) of(out).classList.replace('plays', 'dim'); await until(t0 + 16 * B + 0.3); cards.forEach((c) => c.classList.remove('plays', 'dim')); L.locked = false; if (!L.alive(run)) return false; if (!see) say('Jeden v půlce přestal hrát. Který?', 'premysli'); return true; }
    async function pick(w) {
      const run = ++L.run; L.locked = true; if (!await show(of(w), w, run)) return; if (w !== GONE[r.k]) { L.locked = false; await say(`${WHO[w][0]} hrál${w === 'buben' ? '' : 'a'} pořád. Poslechni si kapelu znovu.`.replace('Housle hrála', 'Housle hrály'), 'premysli'); return; }
      const next = r.won(); await say('Ano, ten v druhé půlce chyběl.', 'napad'); await wait(400); if (!L.alive(run)) return; L.locked = false; if (next) return deal(); L.locked = true; more.hidden = true; offer('Mám hotovo'); say('Dirigent slyší každý nástroj zvlášť, i když jich hraje celý orchestr.', 'postoj');
    }
    async function deal() { L.tips(['Pusť si kapelu ještě jednou a sleduj jen jeden nástroj.', 'V druhé půlce je hudba prázdnější. Co v ní chybí?', () => ['Zkus tenhle.', of(GONE[r.k])]]); const run = L.run; await say(r.k ? 'Kapela hraje znovu.' : 'Teď ty. Zavři oči a poslouchej.', 'premysli'); if (L.alive(run)) concert(GONE[r.k]); }
    if (st.met3 && !again) return deal();
    present([() => L.say('Tahle kapela hraje dohromady. V půlce přestane trubka.', 'postoj'), async () => { await concert('trubka', true); L.locked = true; }, () => L.say('Slyšela jsi, jak bez ní hudba prořídla?', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [guess, sort, band];
});
