// Lekce Světadíly: jména, skládačka světa a kdo kde žije.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { lesson, sparing, rounds, lightPic, pic } from '../lightkit.js';
import { carrier } from '../musickit.js';
import { PARTS, WORLD, worldSvg } from '../maps.js';
import { puzzle } from '../puzzle.js';

const FIND = [['ev', 'af', 'as'], ['sa', 'ja', 'au', 'an'], ['ja', 'as', 'an', 'ev', 'au', 'sa', 'af']]; // průvodkyně skupinu představí a Bibi hledá, naposledy všechny bez představení
const HOME = [['klokan', 'Klokan', 'au', 'Klokan skáče'], ['tucnak', 'Tučňák', 'an', 'Tučňák chodí po ledu'], ['🐼', 'Panda', 'as', 'Panda jí bambus'], ['🦙', 'Lama', 'ja', 'Lama šplhá v horách'], ['myval', 'Mýval', 'sa', 'Mýval loví v potoce'], ['🦔', 'Ježek', 'ev', 'Ježek dupe na zahradě']]; // zebru předvádí průvodkyně

export const partsOfWorld = () => partsLesson(lesson({
  id: 'svetadily', names: ['Jména světadílů', 'Skládačka světa', 'Kdo kde žije'], state: { named: 0, fitted: '', homes: 0 },
  learned: 'Lekce je hotová. Na ochozu si teď můžeš kdykoli složit celý svět.', again: 'Světadílů je sedm. Umíš je vyjmenovat?',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);
  const world = (tap) => { const m = h('div.mj-world', { html: worldSvg() }); const g = (k) => m.querySelector(`[data-part=${k}]`); m.addEventListener('click', (e) => { if (L.locked) return; const el = e.target.closest('[data-part]'); if (el) tap(el.dataset.part); else L.write('Tady je moře. Hledej pevninu.', 'premysli'); }); return { m, g, light: (k) => m.querySelectorAll('[data-part]').forEach((q) => q.classList.toggle('lit', q.dataset.part === k)), tag(k) { m.querySelectorAll('.mj-tag').forEach((q) => q.remove()); if (!k) return; const [x, y] = WORLD.parts[k].at; const [W, H] = WORLD.size; m.append(h('b.mj-tag', { style: `left:${Math.max(12, Math.min(88, (x / W) * 100))}%;top:${Math.min(90, (y / H) * 100)}%` }, PARTS[k].name)); } }; };

  // ---- 1. Jména ----
  function names(again) {
    const r = rounds(L, 0, 'named', FIND.length); let want = []; const w = world(hit); const ask = h('div.mj-ask'); room.replaceChildren(ask, w.m, r.count, L.foot); let miss = 0;
    function next() { if (!want.length) return won(); const k = want[0]; ask.replaceChildren(h('b', PARTS[k].name)); L.tips(['Jakou měl barvu, když jsem ho ukazoval?', () => [`${PARTS[k].name} je ${{ ev: 'červená', as: 'žlutá', af: 'zelená', sa: 'oranžová', ja: 'růžová', au: 'hnědá', an: 'bílá' }[k]}.`], () => ['Je to tady.', w.g(k)]]); say(`Najdi ${PARTS[k].find}.`, 'premysli'); }
    async function hit(k) {
      if (!want.length) return; const run = ++L.run; w.tag(k); w.light(k); sfx.tap();
      if (k !== want[0]) { L.write(`To je ${PARTS[k].name}. Hledáme ${PARTS[want[0]].find}.`, 'premysli'); if (++miss > 2) L.help(); await wait(1600); if (L.alive(run)) { w.tag(); w.light(); } return; }
      miss = 0; sfx.ok(); L.locked = true; want.shift(); await wait(1000); if (!L.alive(run)) return; w.tag(); w.light(); L.locked = false; next();
    }
    async function won() { const run = ++L.run; ask.replaceChildren(); L.locked = true; const more = r.won(); await say(more ? 'Tyhle světadíly už znáš.' : 'Znáš všech sedm světadílů.', 'napad'); await wait(300); if (!L.alive(run)) return; if (more) { L.locked = false; return deal(); } offer('Další část ➜'); say('My bydlíme v Evropě. Je to skoro nejmenší světadíl.', 'postoj'); }
    function deal() {
      const set = FIND[r.k]; const go = () => { w.light(); w.tag(); want = r.k === 2 ? [...set] : shuffle(set); next(); }; if (r.k === 2) { want = [...set]; return next(); }
      present([() => L.say(r.k ? 'Zbývají další čtyři. Poslouchej.' : 'Pevnina se dělí na sedm světadílů. Každý má jméno.', 'postoj'), ...set.flatMap((k) => [() => { w.light(k); w.tag(k); return L.say(`Tohle je ${PARTS[k].name}.`, 'maluje'); }, () => wait(350)])], go);
    }
    deal();
  }

  // ---- 2. Skládačka ----
  function fit(again) {
    const have = st.part > 1 ? ['an'] : ['an', ...(st.fitted ? st.fitted.split(',') : [])];
    const p = puzzle(L, { ready: st.met2 && !again ? have : [], tap: (k) => L.write(`${PARTS[k].name}. Kam patří?`, 'postoj'), missed: (k, there) => L.write('Sem se nevejde. Porovnej tvar.', 'premysli'), async placed(k, all) {
      const run = ++L.run; if (st.part <= 1) { st.fitted = [...p.inn].filter((q) => q !== 'an').join(','); L.keep((p.inn.size / 7) * 0.95); } L.write(`${PARTS[k].name} je na svém místě.`, 'napad'); if (!all) return; L.locked = true; L.passed(2); await wait(500); if (!L.alive(run)) return; await say('Složila jsi celý svět!', 'napad'); if (!L.alive(run)) return; offer('Další část ➜'); say('Všimla sis? Jižní Amerika a Afrika by do sebe skoro zapadly. Kdysi dávno byly spojené.', 'postoj');
    } }); room.replaceChildren(p.map, p.bank, L.foot);
    const mine = () => { p.fill(); L.tips(['Podívej se na okraje dílku. Kde je na mapě stejný tvar?', 'Který dílek je největší? Začni jím.', () => { const el = p.bank.firstChild; return el ? ['Tenhle patří sem.', el, p.spot(el.dataset.k)] : 'Hotovo.'; }]); say('Teď ty. Přenes každý světadíl na jeho místo.', 'postoj'); };
    if (st.met2 && !again) return mine();
    const an = p.piece('an'); p.bank.append(an);
    present([() => L.say('Tenhle dílek je Antarktida. Je dlouhá a bílá.', 'postoj'), () => L.say('Hledám na mapě stejný tvar. Je úplně dole.', 'premysli'), () => { p.put('an'); have.slice(1).forEach(p.put); sfx.ok(); return wait(900); }], () => { st.met2 = 1; save(); mine(); });
  }

  // ---- 3. Kdo kde žije. Ťuknutím zvíře poví, odkud je; Bibi podle jména najde světadíl. ----
  function homes(again) {
    const r = rounds(L, 2, 'homes', HOME.length); const w = world(() => {}); const one = h('div.mu-one'); room.replaceChildren(w.m, one, r.count, L.foot);
    const face = (e) => (e.length > 3 ? pic(lightPic(e)) : h('span.emoji', e)); const [W, H] = WORLD.size; for (const k of Object.keys(PARTS)) { const [x, y, a, b] = WORLD.parts[k].box; const near = k === 'ev' ? 3 : 0; w.m.append(h('div.mj-gap', { 'data-spot': k, style: `left:${(x / W) * 100}%;top:${(y / H) * 100}%;width:${(a / W) * 100}%;height:${(b / H) * 100}%;z-index:${near}` })); }
    w.m.addEventListener('pointerdown', (e) => { const g = document.elementsFromPoint(e.clientX, e.clientY).find((q) => q.closest?.('[data-part]')); e.landed = g?.closest('[data-part]').dataset.part; }, true);
    const pin = (k, e) => { const [x, y] = WORLD.parts[k].at; w.m.append(h('div.mj-home', { style: `left:${(x / W) * 100}%;top:${Math.min(88, (y / H) * 100)}%` }, face(e))); };
    // Místa se u hranic překrývají, proto rozhoduje, nad kterým světadílem prst opravdu je.
    let where = null; const track = (e) => { where = document.elementsFromPoint(e.clientX, e.clientY).map((q) => q.closest?.('[data-part]')?.dataset.part).find(Boolean) || null; }; for (const ev of ['pointerup', 'click']) L.room.addEventListener(ev, track, true); addEventListener('pointerup', track, true);
    const carry = carrier(L, { keep: true, tap: () => tell(), drop: (el, s) => put(el, where || s.dataset.spot) }); const tidy = L.tidy; L.tidy = () => { tidy(); removeEventListener('pointerup', track, true); for (const ev of ['pointerup', 'click']) L.room.removeEventListener(ev, track, true); };
    const tell = () => { const [, n, k] = HOME[r.k]; sfx.pop(); L.say(`${n} žije ${PARTS[k].in}.`, 'maluje'); };
    async function put(el, k) {
      const [e, n, home, does] = HOME[r.k]; const run = ++L.run; if (k !== home) { w.tag(k); w.light(k); L.write(`Tady je ${PARTS[k].name}. ${n} žije ${PARTS[home].in}.`, 'premysli'); await wait(2000); if (L.alive(run)) { w.tag(); w.light(); } return; }
      L.locked = true; carry.clear(); one.replaceChildren(); pin(k, e); w.light(k); sfx.ok(); const more = r.won(); await say(`${does} ${PARTS[k].in}.`, 'napad'); await wait(300); if (!L.alive(run)) return; w.light(); if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Každý světadíl má svá zvířata, protože je na něm jiné počasí.', 'postoj');
    }
    function deal() { const [e, n, k] = HOME[r.k]; const el = carry.add(h('button.mj-thing', { 'aria-label': n }, face(e))); one.replaceChildren(el); carry.hold(el); L.tips([() => `${n} žije ${PARTS[k].in}.`, () => { w.light(k); setTimeout(() => w.light(), 2500); return `${PARTS[k].name} teď svítí.`; }, () => ['Ťukni sem.', w.g(k)]]); say(r.k ? `${n} žije ${PARTS[k].in}. Najdeš to místo?` : `Teď ty. ${n} žije ${PARTS[k].in}. Ťukni na mapu, kam patří.`, 'postoj'); }
    HOME.slice(0, r.k).forEach(([e, , k]) => pin(k, e)); if (st.met3 && !again) return deal();
    const zebra = h('div.mj-thing', h('span.emoji', '🦓')); one.replaceChildren(zebra);
    present([() => L.say('Zebra žije v Africe.', 'postoj'), () => { w.light('af'); return L.say('Afrika je zelená, tady uprostřed.', 'premysli'); }, () => { one.replaceChildren(); pin('af', '🦓'); sfx.ok(); return wait(1000); }], () => { w.light(); st.met3 = 1; save(); deal(); });
  }
  return [names, fit, homes];
});
