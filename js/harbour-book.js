// Účetní kniha: co přišlo, co odešlo a kolik zbylo. Řádky přibývají samy, zbytek spočítá Bibi, kontrola jsou dvě řady korálků pod sebou.
// Stránka je krátká, aby se počítalo jen do dvaceti: nejvýš šest řádků a dvacet korun na každé straně.
import { h, shuffle } from './ui.js';
import { save } from './state.js';
import { sfx } from './speech.js';
import { harbour, clink } from './harbour.js';
import { track, btn, kc } from './harbour-kit.js';
import { korun } from './coins.js';
import { panel } from './harbour-play.js';

const ROWS = 6; const MAX = 20; const PAGES = 10;
export const sums = (page) => page.rows.reduce(([a, b], r) => (r.n > 0 ? [a + r.n, b] : [a, b - r.n]), [0, 0]);
// n = kolik korun, plus přišlo, minus odešlo; goods = obrázky, text = od koho nebo za co
export function entry(n, goods, text) {
  const me = harbour(); me.book ||= []; let page = me.book.at(-1); const [a, b] = page ? sums(page) : [0, 0];
  if (Math.abs(n) > MAX) { me.book.push({ rows: [{ n, g: goods.slice(0, 1), t: text }], done: 1, big: 1 }); me.book = me.book.slice(-PAGES); return save(); } // velký nákup má vlastní stránku a nepočítá se
  if (!page || page.done || page.rows.length >= ROWS || (n > 0 ? a + n : b - n) > MAX) me.book.push(page = { rows: [] });
  page.rows.push({ n, g: goods.slice(0, 3), t: text }); me.book = me.book.slice(-PAGES); save();
}
export function bookPanel(screen, go) {
  const P = panel(screen, 'Účetní kniha', '.hb-ledger'); if (!P) return; const me = harbour(); P.el.closed = go.back; const pages = me.book || []; let at = pages.findIndex((p) => !p.done && p.rows.length); if (at < 0) at = pages.length - 1; const body = h('div.hb-pages'); const act = h('div.hb-sumup'); const btns = h('div.hb-btns');
  const line = (r) => h('div.hb-item-row', h('span.emoji', r.g[0]), ...r.g.slice(1).map((g) => h('span.emoji', g)), h('b', r.t), h('em', kc(Math.abs(r.n))));
  const side = (title, cls, rows, sum) => h(`div.hb-side.${cls}`, h('b', title), ...rows.map(line), h('div.hb-total', 'Dohromady', h('em', kc(sum))));
  function draw() {
    if (!pages.length) { body.replaceChildren(h('p', 'Kniha je zatím prázdná. Až něco prodáš nebo nakoupíš, objeví se to tady.')); return; }
    const page = pages[at]; const [a, b] = sums(page); body.replaceChildren(side('Přišlo', 'in', page.rows.filter((r) => r.n > 0), a), side('Odešlo', 'out', page.rows.filter((r) => r.n < 0), b));
    const top = track(a); const low = track(b); top.set(a); low.set(0, b); const rows = h('div.hb-compare', h('div', h('span', 'Přišlo'), top), h('div', h('span', 'Odešlo'), low)); const d = Math.abs(a - b); const word = a >= b ? 'Zbylo' : 'Odešlo víc o'; rows.style.visibility = page.done ? '' : 'hidden';
    if (page.big) act.replaceChildren(h('b.hb-cash', 'Velký nákup, na který se šetřilo')); else if (page.done) act.replaceChildren(rows, h('b.hb-cash', `${word} ${kc(d)}`)); else {
      const near = shuffle([-3, -2, -1, 1, 2, 3].map((q) => d + q).filter((q) => q >= 0 && q <= MAX)).slice(0, 3);
      act.replaceChildren(rows, h('div.hb-nums', h('span', `${word}`), ...[d, ...near].sort((x, y) => x - y).map((q) => h('button.hb-num', { 'data-n': q, onclick: () => { sfx.tap(); if (q !== d) { rows.style.visibility = ''; return P.write('Porovnej řady korálků. Spočítej ty, které nemají pod sebou nebo nad sebou kamaráda.'); } page.done = 1; save(); clink(3); sfx.ok(); draw(); P.tell(a > b ? `${d === 1 ? 'Zbyla' : d < 5 ? 'Zbyly' : 'Zbylo'} ti ${korun(d)}. Obchod vydělal.` : a === b ? 'Přišlo stejně, jako odešlo.' : `Odešlo o ${korun(d).replace('jedna koruna', 'jednu korunu')} víc. Až zboží prodáš, mince se zase vrátí.`); } }, String(q)))));
    }
    btns.replaceChildren(...[at > 0 ? btn('Starší stránka', () => { sfx.tap(); at--; draw(); }) : null, at < pages.length - 1 ? btn('Novější stránka', () => { sfx.tap(); at++; draw(); }) : null].filter(Boolean));
  }
  P.el.append(body, act, P.line, btns); draw(); P.tell(!pages.length ? 'Sem se zapisuje, kolik mincí přišlo a kolik odešlo.' : pages[at].done ? 'Tahle stránka je spočítaná. Nová začne, až něco prodáš nebo nakoupíš.' : 'Vlevo je, co přišlo, vpravo, co odešlo. Kolik to dělá, když jedno odečteš od druhého?');
}
