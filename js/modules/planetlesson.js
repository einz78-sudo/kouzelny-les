// Lekce Planety: cesta od Slunce, velikosti a hádanky. Model planet (solar) je i ve volném hraní.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds, slots } from '../musickit.js';
import { draw } from '../art.js';
import { PLANETS, skyPic } from '../sky-art.js';
import { sunArt } from './skydaylesson.js';
import { lesson } from '../skyschool.js';

const P = Object.fromEntries(PLANETS.map((p) => [p.id, p])); const IDS = PLANETS.map((p) => p.id);
// Model: planety obíhají kolem Slunce, bližší rychleji. Na ťuknutí se planeta představí.
export function solar({ tapped = () => {} } = {}) {
  const el = h('div.hv-stage.space.solar', h('div.hv-sunny', { html: draw('-110 -110 220 220', sunArt) }), ...PLANETS.map((p, i) => { const r = 14 + i * 5; return h('div.hv-orbit', { style: `--r:${r};--t:${10 + i * i * 2.2 + i * 5}s;--d:-${((i * 0.38 + 0.1) % 1) * (10 + i * i * 2.2 + i * 5)}s` }, h('button.hv-planet', { 'aria-label': p.name, 'data-id': p.id, style: `--s:${(3.2 + p.size * 4.4).toFixed(1)}`, onclick: () => tapped(p) }, h('img', { src: skyPic(p.id), alt: '', draggable: 'false' }))); })); return el;
}
const WAYS = [IDS.slice(0, 4), IDS.slice(4), IDS]; const SIZES = [['merkur', 'zeme', 'jupiter'], ['mars', 'venuse', 'neptun', 'saturn'], ['merkur', 'mars', 'uran', 'jupiter']];
const ASK = [['saturn', 'Mám široké prstence z ledu a kamení. Kdo jsem?'], ['mars', 'Jsem červený od rezavého prachu. Kdo jsem?'], ['zeme', 'Mám moře i pevninu a bydlíš na mně ty. Kdo jsem?'], ['jupiter', 'Jsem ze všech planet největší. Kdo jsem?'], ['neptun', 'Jsem tmavě modrý a od Slunce nejdál. Kdo jsem?'], ['merkur', 'Jsem nejmenší a nejblíž u Slunce. Kdo jsem?']];

export const planetLesson = () => partsLesson(lesson({
  id: 'planety', names: ['Cesta od Slunce', 'Malé a velké', 'Hádanky z vesmíru'], state: { ways: 0, sizes: 0, asked: 0 },
  learned: 'Lekce je hotová. Ve hvězdárně teď krouží model planet.', again: 'Kolem Slunce obíhá osm planet. Jedna z nich je naše Země.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);
  const ball = (id, name = true) => h('button.hv-ballp', { 'data-id': id, 'aria-label': P[id].name }, h('img', { src: skyPic(id), alt: '', draggable: 'false' }), name ? h('b', P[id].name) : null); const real = (el) => { el.style.setProperty('--k', P[el.dataset.id].size); el.classList.add('real'); };

  // ---- 1. Na dráhy podle jména, potom všech osm jen podle velikosti a prstenců ----
  function way(again) {
    const r = rounds(L, 0, 'ways', WAYS.length); const row = h('div.hv-way'); const bank = h('div.mu-bank.hv-tray.planets', { 'data-spot': 'bank' }); room.replaceChildren(row, bank, r.count, L.foot); const sun = () => h('div.hv-half', { html: draw('-110 -110 220 220', sunArt) });
    function deal() {
      const list = WAYS[r.k]; const all = list.length === 8; row.classList.toggle('all', all); bank.classList.toggle('all', all); const spots = list.map((id, i) => h('div.hv-slot.orb', { 'data-spot': i, style: `--k:${P[id].size}` }, h('i', all ? i + 1 : P[id].name))); row.replaceChildren(sun(), ...(r.k === 1 ? [h('b.hv-dots', '…')] : []), ...spots); const own = shuffle(list).map((id) => ball(id, all)); bank.replaceChildren(...own);
      const s = slots(L, { spots, bank, tap: (el, drag) => { if (!drag) say(`Já jsem ${P[el.dataset.id].name}. ${P[el.dataset.id].line}`, 'postoj'); }, async settled(on) {
        sfx.pop(); if (!s.full()) return; const run = ++L.run; const off = list.map((id, i) => on[i].dataset.id !== id); spots.forEach((q, i) => q.classList.toggle('off', off[i])); if (off.some(Boolean)) { say(all ? 'Některá planeta je na cizí dráze. Která je Slunci blíž?' : 'Některá planeta je u cizího jména. Ťukni na ni a představí se ti.', 'premysli'); await wait(1700); spots.forEach((q) => q.classList.remove('off')); return; }
        L.locked = true; L.helping(null); sfx.ok(); spots.forEach((q) => real(q.querySelector('.hv-ballp'))); const more = r.won(); await say(['Merkur, Venuše, Země a Mars. Čtyři menší a kamenné.', 'Jupiter, Saturn, Uran a Neptun. Čtyři obří planety.', 'Všech osm planet je na svém místě!'][r.k - 1], 'napad'); await wait(700); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜');
      } }); own.forEach(s.add); say(['Tohle jsou čtyři planety nejblíž u Slunce. Ťukni na planetu a řekne ti, kdo je. Potom ji dej ke jménu.', 'A teď čtyři vzdálené planety.', 'A teď všech osm najednou. Kdo je u Slunce nejblíž?'][r.k], 'postoj'); L.tips(['Ťukni na planetu a poslechni si, kdo je.', () => { const id = list.find((q, i) => s.on[i]?.dataset.id !== q); return [`Teď hledej planetu ${P[id].name}.`, own.find((c) => c.dataset.id === id)]; }]);
    }
    if (st.met1 && !again) return deal(); row.replaceChildren(sun()); const model = solar(); bank.replaceChildren(); row.after(model); model.classList.add('demo');
    present([() => L.say('Uprostřed je Slunce. Je to hvězda a je obrovské.', 'maluje'), () => L.say('Kolem něj krouží planety, každá po své dráze. Které jsou blíž, oběhnou ho dřív.', 'postoj'), () => wait(1200)], () => { model.remove(); st.met1 = 1; save(); deal(); });
  }

  // ---- 2. Seřadit podle velikosti; skutečná velikost se ukáže až na konci ----
  function sizes(again) {
    const r = rounds(L, 1, 'sizes', SIZES.length); const row = h('div.hv-line.sizes'); const bank = h('div.mu-bank.hv-tray.planets', { 'data-spot': 'bank' }); room.replaceChildren(row, bank, r.count, L.foot); const lay = (list, mix) => { const spots = list.map((_, i) => h('div.hv-slot', { 'data-spot': i })); row.replaceChildren(h('b.mu-end', 'malá'), ...spots, h('b.mu-end', 'velká')); const own = mix.map((id) => ball(id)); bank.replaceChildren(...own); return { spots, own }; };
    function deal() {
      const list = SIZES[r.k]; let mix = shuffle(list); if (mix.join() === list.join()) mix = mix.reverse(); const { spots, own } = lay(list, mix);
      const s = slots(L, { spots, bank, tap: (el, drag) => { if (!drag) sfx.pop(); }, async settled(on) {
        sfx.pop(); if (!s.full()) return; const run = ++L.run; own.forEach(real); const ok = list.every((id, i) => on[i].dataset.id === id); if (!ok) return void say('Planety ukázaly svou pravou velikost. Stojí od nejmenší po největší? Když ne, prohoď je.', 'premysli');
        L.locked = true; L.helping(null); sfx.ok(); const more = r.won(); await say('Teď to sedí, od nejmenší po největší.', 'napad'); await wait(900); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Další část ➜'); say('Jupiter je největší. Země je proti němu malá kulička.', 'postoj');
      } }); own.forEach(s.add); say(r.k ? 'Zkus seřadit další planety podle velikosti.' : 'Všechny teď vypadají stejně velké. Zkus odhadnout, která je doopravdy nejmenší a která největší.', 'premysli'); L.tips(['Vzpomeň si na jejich dráhy z minulé části. Kdo měl velké místo?', 'Kamenné planety u Slunce jsou menší než ty vzdálené.', () => ['Nejmenší je tahle.', own.find((c) => c.dataset.id === list[0])]]);
    }
    if (st.met2 && !again) return deal(); const { spots, own } = lay(['mars', 'saturn'], ['saturn', 'mars']);
    present([() => L.say('Na obrázku jsou Mars a Saturn stejně velcí. Doopravdy ne.', 'premysli'), () => { spots[0].append(own[1]); spots[1].append(own[0]); own.forEach(real); sfx.pop(); return wait(1200); }, () => L.say('Mars je malý a Saturn obrovský.', 'napad')], () => { st.met2 = 1; save(); deal(); });
  }

  // ---- 3. Hádanky ----
  function riddles(again) {
    const r = rounds(L, 2, 'asked', ASK.length); const grid = h('div.hv-grid'); const ask = h('div.hv-riddle'); room.replaceChildren(ask, grid, r.count, L.foot); let hot = () => {}; const cards = IDS.map((id) => { const b = ball(id); b.classList.add('pick'); b.onclick = () => hot(id, b); return b; }); grid.replaceChildren(...cards);
    function deal() {
      const [right, q] = ASK[r.k]; ask.textContent = q; cards.forEach((c) => c.classList.remove('dim', 'on')); hot = async (id, b) => {
        if (L.locked) return; const run = ++L.run; sfx.pop(); if (id !== right) { b.classList.add('dim'); return void say(`Já jsem ${P[id].name}. ${P[id].line}`, 'premysli'); }
        L.locked = true; L.helping(null); b.classList.add('on'); sfx.ok(); const more = r.won(); await say(`Ano, je to ${P[id].name}.`, 'napad'); await wait(500); if (!L.alive(run)) return; L.locked = false; if (more) return deal(); L.locked = true; offer('Hotovo ➜');
      }; say(q, 'premysli'); L.tips(['Přečti si hádanku ještě jednou. Co o sobě planeta prozradila?', () => ['Podívej se na tyhle dvě.', cards.find((c) => c.dataset.id === right), cards.find((c) => c.dataset.id !== right)]]);
    }
    if (st.met3 && !again) return deal(); ask.textContent = 'Kutálím se na boku a jsem světle modrý. Kdo jsem?';
    present([() => L.say('Planety si vymyslely hádanky. První zkusím já: Kutálím se na boku a jsem světle modrý. Kdo jsem?', 'premysli'), () => { cards.find((c) => c.dataset.id === 'uran').classList.add('on'); sfx.pop(); return wait(500); }, () => L.say('To je přece Uran.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [way, sizes, riddles];
});
