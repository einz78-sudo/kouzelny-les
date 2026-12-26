// Lekce Evropa a Česko: země podle tvaru, sousedé Česka a jejich vlajky.
import { h, wait, shuffle } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { lesson, sparing, rounds } from '../lightkit.js';
import { carrier } from '../musickit.js';
import { EUROPE, NEAR } from '../data/geo.js';
import { landsSvg } from '../maps.js';
import { FLAGS, INKS, flagSvg } from '../lighthouse-art.js';

const LAND = { 203: ['Česko', 'Česko'], 616: ['Polsko', 'Polsko'], 276: ['Německo', 'Německo'], 40: ['Rakousko', 'Rakousko'], 703: ['Slovensko', 'Slovensko'], 380: ['Itálie', 'Itálii'], 724: ['Španělsko', 'Španělsko'], 826: ['Velká Británie', 'Velkou Británii'], 250: ['Francie', 'Francii'], 372: ['Irsko', 'Irsko'], 578: ['Norsko', 'Norsko'], 752: ['Švédsko', 'Švédsko'], 246: ['Finsko', 'Finsko'], 348: ['Maďarsko', 'Maďarsko'], 300: ['Řecko', 'Řecko'], 804: ['Ukrajina', 'Ukrajinu'], 642: ['Rumunsko', 'Rumunsko'], 756: ['Švýcarsko', 'Švýcarsko'], 191: ['Chorvatsko', 'Chorvatsko'], 620: ['Portugalsko', 'Portugalsko'], 208: ['Dánsko', 'Dánsko'], 643: ['Rusko', 'Rusko'], 792: ['Turecko', 'Turecko'], 528: ['Nizozemsko', 'Nizozemsko'], 705: ['Slovinsko', 'Slovinsko'] };
const nameOf = (id) => LAND[+id]?.[0]; const FIND = ['203', '616', '724', '826', '250']; // Itálii předvádí průvodkyně
const NEXT = { 276: '#f3cc52', 616: '#e58b86', 703: '#8fb6e6', '040': '#9fd08c' }; const CZ = '#f0953f';
const FLAG = ['polsko', 'nemecko', 'cesko', 'slovensko']; // Rakousko předvádí průvodkyně
const INKNAME = { bila: 'bílá', cervena: 'červená', modra: 'modrá', cerna: 'černá', zluta: 'žlutá' };

export const europeLesson = () => partsLesson(lesson({
  id: 'evropa', names: ['Najdi zemi', 'Sousedé Česka', 'Vlajky'], state: { found: 0, near: 0, flags: 0 },
  learned: 'Lekce je hotová. Na ochozu teď můžeš vyvěsit vlajku.', again: 'Česko má čtyři sousedy: Německo, Polsko, Slovensko a Rakousko.',
}), (L) => {
  const { st, room, present, offer } = L; const say = sparing(L);
  // Obrys jedné země vystřižený z mapy Evropy
  const shape = (id) => { const d = EUROPE.lands.find((l) => l.id === id).d; const el = h('div.mj-shape', { html: `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%"><path d="${d}" fill="#f0953f" stroke="#5b3a52" stroke-width="3" stroke-linejoin="round"/></svg>` }); requestAnimationFrame(() => { const svg = el.querySelector('svg'); const b = svg?.isConnected && svg.querySelector('path').getBBox(); if (b) svg.setAttribute('viewBox', `${b.x - 6} ${b.y - 6} ${b.width + 12} ${b.height + 12}`); }); return el; };
  const tag = (map, { size, lands }, id) => { map.querySelector('.mj-tag')?.remove(); if (!id || !nameOf(id)) return; const l = lands.find((q) => q.id === id); map.append(h('b.mj-tag', { style: `left:${Math.max(10, Math.min(90, (l.at[0] / size[0]) * 100))}%;top:${Math.max(6, Math.min(94, (l.at[1] / size[1]) * 100))}%` }, nameOf(id))); };

  // ---- 1. Která země má tenhle tvar? ----
  function find(again) {
    const r = rounds(L, 0, 'found', FIND.length); const map = h('div.mj-europe', { html: landsSvg(EUROPE) }); const card = h('div.mj-shapecard'); room.replaceChildren(h('div.mj-search', card, map), r.count, L.foot); const g = (id) => map.querySelector(`[data-land="${id}"]`); const lit = (id, on = 'lit') => { map.querySelectorAll('.lit, .good').forEach((q) => q.classList.remove('lit', 'good')); if (id) g(id).classList.add(on); };
    map.addEventListener('click', (e) => { if (L.locked) return; const el = e.target.closest('[data-land]'); if (!el) return void L.write('Tady je moře.', 'premysli'); hit(el.dataset.land); });
    const show = (id) => card.replaceChildren(shape(id), h('b', LAND[+id][0]));
    function ask() { const id = FIND[r.k]; lit(); tag(map, EUROPE); show(id); L.tips([{ 203: 'Česko je skoro uprostřed Evropy a nemá žádné moře.', 616: 'Je hned nad Českem.', 724: 'Je vlevo dole a kolem má skoro samé moře.', 826: 'Je to ostrov vlevo nahoře.', 250: 'Je mezi Španělskem a Německem.' }[id], 'Porovnej tvar na kartičce s mapou. Ťuknutím na zemi se dozvíš její jméno.', () => ['Je to tady.', g(id)]]); say(r.k ? `Najdi ${LAND[+id][1]}. Tvar máš na kartičce.` : 'Teď ty. Takhle vypadá Česko. Najdeš ho na mapě?', 'premysli'); }
    async function hit(id) {
      const run = ++L.run; sfx.tap(); tag(map, EUROPE, id); if (id !== FIND[r.k]) { lit(id); return void L.write(nameOf(id) ? `Tady je ${nameOf(id)}. Má jiný tvar.` : 'Tahle země má jiný tvar.', 'premysli'); }
      lit(id, 'good'); L.locked = true; sfx.ok(); const more = r.won(); await say({ 203: 'Ano! Tady bydlíš.', 616: 'Ano, to je Polsko.', 724: 'Ano, to je Španělsko.', 826: 'Ano, to je Velká Británie. Tam se mluví anglicky.', 250: 'Ano, to je Francie.' }[id], 'napad'); await wait(500); if (!L.alive(run)) return; if (more) { L.locked = false; return ask(); } offer('Další část ➜'); say('V Evropě je přes čtyřicet zemí. Pět už jich najdeš.', 'postoj');
    }
    if (st.met1 && !again) return ask(); show('380');
    present([() => L.say('Evropa je rozdělená na země. Každá má jiný tvar.', 'postoj'), () => L.say('Tahle vypadá jako bota. Hledám na mapě botu.', 'premysli'), () => { lit('380', 'good'); tag(map, EUROPE, '380'); sfx.ok(); return L.say('Tady je. Itálie.', 'napad'); }, () => wait(600)], () => { st.met1 = 1; save(); ask(); });
  }

  // ---- 2. Jmenovky sousedů. Jestli sedí, prozradí barva: jmenovka má barvu své země až po položení všech. ----
  function near(again) {
    const r = rounds(L, 1, 'near', 1); const map = h('div.mj-near', { html: landsSvg(NEAR, { fill: { 203: CZ }, plain: '#f3e4c4' }) }); const bank = h('div.mu-bank.mj-labels', { 'data-spot': 'bank' }); room.replaceChildren(map, bank, L.foot); const g = (id) => map.querySelector(`[data-land="${id}"]`);
    const [W, H] = NEAR.size; const AT = { 276: [200, 210], 616: [700, 120], 703: [745, 385], '040': [380, 500] }; const spots = Object.fromEntries(Object.entries(AT).map(([id, [x, y]]) => [id, h('div.mj-label.spot', { 'data-spot': id, style: `left:${(x / W) * 100}%;top:${(y / H) * 100}%` })])); map.append(h('div.mj-label.home', { style: `left:50%;top:${(300 / H) * 100}%` }, 'Česko'), ...Object.values(spots));
    const label = (id) => h('button.mj-label', { 'data-id': id }, nameOf(id)); const on = {}; const paint = (all) => { for (const id of Object.keys(AT)) g(id).setAttribute('fill', all && on[id] ? NEXT[on[id].dataset.id] : id === '040' ? NEXT[id] : '#f3e4c4'); };
    const carry = carrier(L, { tap: () => sfx.pop(), drop(el, s) { const old = Object.keys(on).find((k) => on[k] === el); const to = s.dataset.spot; if (to === '040') return; if (to === 'bank') { if (old) delete on[old]; bank.append(el); return done(); } const there = on[to]; if (there === el) return; if (old) delete on[old]; if (there) { if (old) { on[old] = there; spots[old].append(there); } else bank.append(there); } on[to] = el; s.append(el); sfx.pop(); done(); } });
    async function done() {
      L.hideNext(); const run = ++L.run; room.querySelectorAll('.off').forEach((q) => q.classList.remove('off')); if (['276', '616', '703'].some((k) => !on[k])) return; await wait(400); if (!L.alive(run)) return; const wrong = ['276', '616', '703'].filter((k) => on[k].dataset.id !== k);
      if (wrong.length) { wrong.forEach((k) => on[k].classList.add('off')); return void say('Některé jmenovky se spletly. Slovensko je vpravo, tam kudy ráno vychází slunce. Prohoď je.', 'premysli'); }
      L.locked = true; paint(true); r.won(); await say('Tohle jsou všichni sousedé Česka.', 'napad'); await wait(300); if (!L.alive(run)) return; offer('Další část ➜'); say('S každým sousedem máme společnou hranici. Přes ni se dá přejít nebo přejet.', 'postoj');
    }
    const mine = () => { on['040'] = { dataset: { id: '040' } }; spots['040'].replaceChildren(h('div.mj-label.home', 'Rakousko')); paint(); const list = shuffle(['276', '616', '703']).map(label); bank.replaceChildren(...list); list.forEach(carry.add); L.tips(['Polsko jsi před chvílí hledala nad Českem.', 'Slovensko je vpravo. Kdysi bylo s Českem jedna země.', () => { const k = ['276', '616', '703'].find((q) => on[q]?.dataset.id !== q); return k ? [`${nameOf(k)} patří sem.`, list.find((q) => q.dataset.id === k), spots[k]] : 'Hotovo.'; }]); say('Teď ty. Přečti jmenovky a dej každou k její zemi.', 'postoj'); };
    if (st.met2 && !again) return mine(); const a = label('040'); bank.replaceChildren(a);
    present([() => L.say('Tohle je Česko zblízka. Kolem něj jsou čtyři sousedé.', 'postoj'), () => L.say('Dole pod Českem je Rakousko.', 'premysli'), () => { spots['040'].append(a); g('040').setAttribute('fill', NEXT['040']); sfx.pop(); return wait(900); }], () => { st.met2 = 1; save(); mine(); });
  }

  // ---- 3. Vlajky: podívat se, zapamatovat si, vybarvit. Vzor se dá kdykoli odkrýt. ----
  function flags(again) {
    const r = rounds(L, 2, 'flags', FLAG.length); const flag = h('div.mj-flag'); const name = h('b.mj-flagname'); const peek = h('button.btn', { onclick: () => { if (!L.locked) look(1800); } }, '👀 Podívat se'); const inks = h('div.mj-inks', ...Object.entries(INKS).map(([k, c]) => h('button.mj-ink', { 'aria-label': INKNAME[k], 'data-c': k, style: `--c:${c}`, onclick: () => { if (L.locked) return; ink = k; sfx.tap(); mark(); } })));
    room.replaceChildren(name, flag, inks, h('div.mj-row', peek), r.count, L.foot); let ink = null; let have = []; let id = null; let hidden = true; const mark = () => inks.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.c === ink)); const paint = () => { flag.innerHTML = flagSvg(id, have); };
    flag.addEventListener('click', (e) => { const p = e.target.closest('[data-i]'); if (!p || L.locked || hidden) return; if (!ink) return void L.write('Nejdřív si vyber barvu.', 'premysli'); have[+p.dataset.i] = ink; sfx.pop(); paint(); check(); });
    async function look(ms) { const run = ++L.run; hidden = true; L.locked = true; flag.innerHTML = flagSvg(id); await wait(ms); if (!L.alive(run)) return; hidden = false; L.locked = false; paint(); }
    async function check() {
      const f = FLAGS[id].parts; if (f.some((_, i) => !have[i])) return; const run = ++L.run; if (!f.every(([c], i) => have[i] === c)) return void L.write('Je to ono? Ťukni na Podívat se a porovnej.', 'premysli');
      L.locked = true; flag.classList.add('wave'); sfx.ok(); const more = r.won(); await say(`To je vlajka ${{ cesko: 'Česka', polsko: 'Polska', nemecko: 'Německa', slovensko: 'Slovenska' }[id]}.`, 'napad'); await wait(700); if (!L.alive(run)) return; flag.classList.remove('wave'); if (more) { L.locked = false; return deal(); } offer('Mám hotovo'); say('Všimla sis, že Česko, Polsko i Slovensko mají na vlajce bílou a červenou?', 'postoj');
    }
    async function deal() { id = FLAG[r.k]; have = FLAGS[id].parts.map(() => null); ink = null; mark(); name.textContent = FLAGS[id].name; L.tips(['Ťukni na Podívat se. Vlajka se na chvíli ukáže.', () => ['Vyber si barvu a ťukni na místo, kam patří.', inks], () => { const i = FLAGS[id].parts.findIndex(([c], k) => have[k] !== c); return i < 0 ? 'Hotovo.' : [`Sem patří ${INKNAME[FLAGS[id].parts[i][0]]}.`, inks.querySelector(`[data-c=${FLAGS[id].parts[i][0]}]`), flag.querySelector(`[data-i="${i}"]`)]; }]); say(r.k ? 'Dobře si ji prohlédni.' : 'Teď ty. Dobře si vlajku prohlédni, za chvíli zbledne.', 'premysli'); await look(3600); }
    if (st.met3 && !again) return deal(); id = 'rakousko'; name.textContent = 'Rakousko'; have = [null, null, null]; const put = (i, c) => () => { ink = c; mark(); have[i] = c; paint(); sfx.pop(); return wait(800); };
    present([() => { flag.innerHTML = flagSvg(id); return L.say('Každá země má svou vlajku. Tahle patří Rakousku.', 'postoj'); }, () => wait(900), () => { paint(); return L.say('Teď si vzpomenu, jaké měla barvy.', 'premysli'); }, put(0, 'cervena'), put(1, 'bila'), put(2, 'cervena'), () => L.say('Červená, bílá, červená.', 'napad')], () => { st.met3 = 1; save(); deal(); });
  }
  return [find, near, flags];
});
