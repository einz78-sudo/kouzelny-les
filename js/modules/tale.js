// Vlastní pohádka – hra Pohádkového hradu. Dítě skládá slova do vět a obrázek se podle nich mění.
// Žádná věta není špatně. Kontrolou čtení je obrázek: co dítě vybralo, to uvidí. Hotové knížky zůstanou v hradu.
import { h, show, guide, cheer } from '../ui.js';
import { runExercise } from '../engine.js';
import { speak, sfx, stop } from '../speech.js';
import { S, save } from '../state.js';
import { nav } from '../nav.js';
import { picUrl, petUrl } from '../pics.js';
import { WHO, DOES, WHERE, WHEN, ORDER, ASK } from '../data/tales.js';
import { charUrl } from '../puppet.js';
import { draw, still, vol, line, el, box, lin, at, tree, pine, grass, flower, mushroom, stone } from '../art.js';

// ---------- Obrázek ----------
const sky = (a, b, c) => `<rect width="640" height="360" fill="${lin(a, b, c, 'v')}"/>`;
const PLACE = {
  les: () => sky('#9adcff', '#e2f7ff', '#f8ffe4') + at(60, 250, 1.15, pine()) + at(590, 256, 1.25, pine('#3aa36c')) + at(180, 246, 0.95, tree('#8fd062', 3)) + at(470, 246, 1, tree('#ffb2d6', 5)) +
    vol('M-20 380V262Q160 226 330 256T660 250V380Z', '#98dc6c', { w: 12, sw: 4 }) + at(110, 338, 0.7, mushroom()) + grass(230, 344) + grass(540, 330) + flower(590, 316, '#ff8fc4', 0.8) + flower(44, 306, '#ffd84d', 0.8),
  hrad: () => sky('#ffc2dc', '#ffe6f0', '#fff6e4') + [[40, 120], [520, 96]].map(([x, y]) => vol(box(x, y, 84, 220, 4), '#e6d6f2', { w: 10, sw: 5 }) + vol(`M${x - 14} ${y}L${x + 42} ${y - 82}L${x + 98} ${y}Z`, '#8a6ad0', { w: 9, sw: 5 }) + vol(`M${x + 28} ${y + 88}v-30q14-22 28 0v30Z`, '#5a4a80', { w: 4, sw: 4 })).join('') +
    vol('M-20 380V252H50V282H110V252H180V282H240V252H310V282H370V252H440V282H500V252H570V282H660V380Z', '#cdbbe0', { w: 12, sw: 5, tex: line('M0 312H640M0 342H640M60 282v30M170 312v30M280 282v30M390 312v30M500 282v30M590 312v30', '#8f7ab0', 4, 0.5) }),
  mesic: () => sky('#1d1f5c', '#46378a', '#7a56a8') + Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 97) % 640}" cy="${(i * 53) % 220}" r="${1.5 + (i % 3)}" fill="#fff" opacity="${0.5 + (i % 3) * 0.2}"/>`).join('') +
    vol(el(540, 78, 42), '#5ab4f0', { w: 10, sw: 4.5, tex: `<path d="M505 62q20-22 36-6t-10 26q-22 4-26-20ZM552 88q18-12 26 6q-8 22-22 14Z" fill="#7cd06a"/>` }) + vol('M-20 380V286Q150 232 330 254T660 278V380Z', '#e8e2d0', { w: 14, sw: 5 }) + [[110, 312, 38], [520, 326, 46], [300, 344, 28]].map(([x, y, r]) => vol(el(x, y, r, r * 0.34), '#c4bca8', { w: 4, sw: 3.5 })).join(''),
  voda: () => sky('#58c8f0', '#2f8fd8', '#1f5fae') + [90, 260, 450].map((x) => `<path d="M${x} 0h60l90 300h-190Z" fill="#fff" opacity=".12"/>`).join('') + [[60, 320, 1], [580, 326, 1.2], [500, 334, 0.8]].map(([x, y, s]) => at(x, y, s, line('M-20 20Q-40-30-18-70T-26-130', '#2f7a3a', 13) + line('M-20 20Q-40-30-18-70T-26-130', '#5cc26a', 7) + line('M14 20Q34-20 14-50T24-100', '#2f7a3a', 13) + line('M14 20Q34-20 14-50T24-100', '#7cd67a', 7))).join('') +
    vol('M-20 380V306Q160 274 330 300T660 296V380Z', '#f2dca0', { w: 10, sw: 4.5 }) + at(150, 322, 0.6, stone('#ff9cb8', false)) + [[120, 90, 9], [140, 60, 6], [420, 110, 10], [440, 70, 7], [330, 50, 6], [560, 130, 8]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width="2.5"/>`).join(''),
  led: () => sky('#8fc4f4', '#dff0ff', '#fff2f4') + at(70, 236, 1.05, pine('#2f8a72', 1)) + at(580, 240, 1.2, pine('#287a68', 1)) + at(480, 232, 0.8, pine('#2f8a72', 1)) + vol('M-20 380V246Q160 226 330 240T660 238V380Z', '#ffffff', { w: 10, sw: 4.5 }) +
    `<ellipse cx="320" cy="314" rx="270" ry="48" fill="${lin('#d8f4ff', '#93cdf2', null, 'v')}" stroke="#2a2233" stroke-width="4.5"/>` + line('M150 306l60-14M190 324l90-20M420 300l70 12M380 332l60-12', '#fff', 5, 0.9),
};
const cache = {};
const placeUrl = (k) => (cache[k] ||= still(draw('0 0 640 360', PLACE[k], 'width="1280" height="720"')));
const EMPTY = () => sky('#fffaf0', '#fff6e4', '#fdeed6');
// Kdo má malované pózy, ten opravdu spí a skáče; ostatní se při spaní jen položí (.lies).
const MOODS = { spi: 'spi', skace: 'raduje', tanci: 'raduje', leta: 'raduje' };
const lies = (k, does) => does === 'spi' && WHO[k].pic?.[0] === 'boss';
const actorUrl = (k, does) => (WHO[k].char ? charUrl(WHO[k].char, MOODS[does] || 'stoji') : WHO[k].pic[0] === 'pet' ? petUrl(WHO[k].pic[1], does === 'spi' ? 'sleep' : '') : picUrl(...WHO[k].pic));
const PROP = { spi: '💤', tanci: '🎵', kouzli: '✨', ji: '🎂', skace: '', leta: '' };

export function scenePic(p) {
  const actor = (k, side) => (k ? h(`div.actor${side}${p.does ? '.' + p.does : ''}${lies(k, p.does) ? '.lies' : ''}`, h('img', { src: actorUrl(k, p.does), alt: '', draggable: 'false' }), PROP[p.does] ? h('span.prop.emoji', PROP[p.does]) : null) : null);
  return h(`div.tale-pic${p.where ? '.' + p.where : ''}${p.when ? '.' + p.when : ''}`,
    h('img.bg', { src: p.where ? placeUrl(p.where) : (cache.none ||= still(draw('0 0 640 360', EMPTY, 'width="1280" height="720"'))), alt: '', draggable: 'false' }),
    h('div.mood'), actor(p.who, '.one'), actor(p.with, '.two'),
    p.when === 'dest' ? h('div.rain', ...Array.from({ length: 26 }, (_, i) => h('i', { style: `left:${(i * 37) % 100}%;animation-delay:-${((i * 7) % 10) / 10}s` }))) : null);
}

// ---------- Věta ----------
const BANK = { who: (k) => WHO[k].t, with: (k) => WHO[k].with, does: (k) => DOES[k], where: (k) => WHERE[k], when: (k) => WHEN[k] };
const word = (slot, k) => BANK[slot](k).replace('{jmeno}', S().name || 'kamarádka');
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const levelOf = (p) => (p.when ? 2 : 1);
export const sentence = (p) => cap(ORDER[levelOf(p)].map((s) => word(s, p[s])).join(' ')) + '.';
const parts = (p) => ORDER[levelOf(p)].map((s) => (s === 'where' ? `${word(s, p[s])}.` : word(s, p[s])));
const readOut = (p) => speak(parts(p), 'posypka');
const choices = (slot, p) => ({
  who: Object.keys(WHO).filter((k) => k !== 'ja' || S().name), does: Object.keys(DOES), where: Object.keys(WHERE), when: Object.keys(WHEN),
  with: Object.keys(WHO).filter((k) => WHO[k].with && k !== p.who),
}[slot]);

const ASKS = ['Vymysli první stránku. Vybírej slova a dívej se na obrázek.', 'Co bylo potom? Vymysli další stránku.', 'A co se stalo pak?', 'Poslední stránka! Jak pohádka skončí?'];

function pageRound(stage, api, level, i, done) {
  return new Promise((resolve) => {
    const order = ORDER[level]; const p = {}; let now = order[0]; let busy = false;
    const view = h('div.tale-view'); const strip = h('div.slots.tale-slots'); const bank = h('div.row.tale-bank');
    const add = h('button.btn.big.pink.make-go', 'Do knížky 📖');
    const redraw = (pictureToo = true) => {
      if (pictureToo) view.replaceChildren(scenePic(p));
      strip.replaceChildren(...order.map((s, k) => {
        const t = p[s] ? word(s, p[s]) : ASK[s];
        const b = h('button.slot.word.letter' + (p[s] ? '.filled' : '') + (s === now ? '.now' : ''), (k === 0 && p[s] ? cap(t) : t) + (p[s] && k === order.length - 1 ? '.' : ''));
        b.addEventListener('click', () => { if (busy) return; sfx.tap(); now = s; redraw(false); });
        return b;
      }));
      const full = order.every((s) => p[s]);
      bank.replaceChildren(...(now ? choices(now, p).map((k) => {
        const b = h('button.card.wordcard' + (p[now] === k ? '.sel' : ''), h('span.letter', word(now, k)));
        b.addEventListener('click', () => {
          if (busy) return; sfx.pop(); p[now] = k; if (p.with === p.who) delete p.with;
          now = order.find((s) => !p[s]) || null; redraw();
        });
        return b;
      }) : [h('div.hint', 'Ťukni na slovo ve větě a můžeš ho vyměnit.')]));
      add.style.visibility = full ? '' : 'hidden';
    };
    add.addEventListener('click', async () => {
      if (busy) return; busy = true; add.style.visibility = 'hidden'; done(p); cheer(view);
      await readOut(p); if (!stage.isConnected) return;
      await api.ok(null, null, sentence(p)); resolve();
    });
    stage.append(view, strip, bank, add); redraw();
    api.say(ASKS[i]);
  });
}

// Listování knížkou: dítě čte samo, hlas jen na požádání.
function book(pages, onEnd, endText) {
  let k = 0; const box0 = h('div.book');
  const turn = () => {
    const last = k === pages.length - 1; const p = pages[k];
    const next = h('button.btn.big.pink.make-go', last ? endText : 'Otočit ➜');
    next.addEventListener('click', () => { stop(); sfx.tap(); if (last) { next.disabled = true; onEnd(); } else { k++; turn(); } });
    box0.replaceChildren(h('div.tale-view.pop', scenePic(p)), h('div.card.readcard.tale-line', h('span.letter', sentence(p)), h('button.icon-btn.mini', { 'aria-label': 'Přečíst nahlas', onclick: () => readOut(p) }, '🔊')),
      h('div.row', { style: 'align-items:center' }, h('div.hint', `${k + 1} / ${pages.length}`), next));
  };
  turn();
  return box0;
}

export function tale(node) {
  const s = S(); s.taleDraft ||= {};
  const pages = () => (s.taleDraft[node.id] ||= []);
  if ((s.resume?.[node.id] || 0) !== pages().length) { delete s.resume?.[node.id]; s.taleDraft[node.id] = []; }
  runExercise({
    area: node.area, node, rounds: 5, again: false,
    intro: node.level === 1 ? 'Mňau! Dneska napíšeš pohádku ty! Vybírej slova a obrázek se podle nich promění.' : 'Prrr. Teď delší věty! Vybereš i to, kdy se to stalo a kdo byl u toho.',
    round: (stage, i, api) => {
      if (i < 4) return pageRound(stage, api, node.level, i, (p) => { pages()[i] = p; save(); });
      return new Promise((resolve) => {
        stage.append(book(pages(), async () => {
          (s.tales ||= []).push({ at: Date.now(), pages: pages() }); s.tales = s.tales.slice(-24); delete s.taleDraft[node.id]; save();
          await api.ok(null, 'Mňau, to byla krásná pohádka! Schovám ji do tvých knížek.', 'Moje pohádka'); resolve();
        }, 'Přečetla jsem ✔'));
        api.say('Pohádka je hotová! Přečti mi ji, stránku po stránce.');
      });
    },
  });
}

// ---------- Moje knížky ----------
export function talesScreen(areaId = 'castle') {
  stop();
  const list = [...(S().tales || [])].reverse();
  const g = guide('posypka'); const stage = h('div.stage');
  const back = h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); if (stage.querySelector('.book')) shelf(); else nav.area(areaId); } }, '⬅️');
  const shelf = () => {
    stop();
    stage.replaceChildren(h('div.bookshelf', ...list.map((t) => {
      const b = h('button.cover', scenePic(t.pages[0]), h('b', sentence(t.pages[0])), h('span', new Date(t.at).toLocaleDateString('cs-CZ')));
      b.addEventListener('click', () => { sfx.tap(); stage.replaceChildren(book(t.pages, shelf, 'Zavřít knížku')); });
      return b;
    })));
  };
  show(h('div.screen.area.' + areaId, h('div.topbar', back, h('div.chip', { style: 'font-size:26px' }, '📚 Moje knížky'), h('div.spacer')), stage, g.el));
  shelf(); g.say('Tady jsou tvoje pohádky. Kterou si přečteme?');
}
