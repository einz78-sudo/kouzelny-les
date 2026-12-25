import { doll } from './puppet.js';
import { VIEW, backdrop } from './scenes.js';
import { S, personalize } from './state.js';
import { rich, iconName } from './icons.js';
import { pictures } from './words.js';
import { speak, sfx, joinParts } from './speech.js';

export const app = () => document.getElementById('app');

// Vymění obsah prvku za text, ve kterém mohou být ikony.
export const setRich = (el, text) => el.replaceChildren(...rich(text));

// Malý pomocník na tvorbu prvků: h('div.card.big', { onclick }, 'text', child)
export function h(sel, attrs, ...kids) {
  const [tag, ...cls] = sel.split('.');
  const el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (attrs && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k === 'hidden' || k === 'disabled') el[k] = !!v; // samotná přítomnost atributu by prvek schovala i s hodnotou false
    else el.setAttribute(k, v);
  }
  const words = cls.some((c) => c === 'emoji' || c === 'pic'); // obrázky ke slovům
  for (const k of kids.flat()) if (k != null && k !== false) { if (k instanceof Node) el.append(k); else { const t = personalize(String(k)); el.append(...(words ? pictures(t) : rich(t))); } }
  const only = el.childNodes.length === 1 && el.firstChild.dataset?.icon;
  if (tag === 'button' && only && !el.hasAttribute('aria-label')) el.setAttribute('aria-label', iconName(only));
  return el;
}

// Pozadí podle místa na mapě, na šířku i na výšku (kreslí se, až když je potřeba).
function dress(screen) {
  const id = [...screen.classList].find((c) => VIEW[c]); if (!id) return;
  const url = (tall) => `url("${new URL(backdrop(id, tall), document.baseURI)}")`; // úplná adresa: jinak by se hledala vedle style.css
  screen.style.setProperty('--bg', url(false)); screen.style.setProperty('--bg-tall', url(true));
}
export function show(screen) {
  const a = app();
  if (screen.matches('.area')) dress(screen);
  a.replaceChildren(screen);
}

const sentenceCase = (t) => t.replace(/^\p{Ll}/u, (c) => c.toUpperCase());
// Průvodce (Posypka/Kumula) s bublinou. Vrací objekt s metodou say().
export function guide(who) {
  const avatar = h('div.avatar', doll(who, who === 'posypka' ? 'sedi' : 'stoji'));
  const text = h('span');
  let last = '';
  const again = h('button.say', { onclick: () => { sfx.tap(); speak(last, who); } }, '🔊');
  const bubble = h('div.bubble', again, text);
  bubble.style.visibility = 'hidden';
  const el = h('div.guide', avatar, bubble);
  avatar.addEventListener('click', () => { cheer(avatar); speak(last, who); });
  return {
    el,
    // hide = kousek, který se jen řekne a v bublině se neukáže (slovo, které má dítě napsat nebo složit samo)
    say(t, { silent = false, show: visible = true, slow, hide } = {}) {
      last = t; text.textContent = sentenceCase(personalize(joinParts(hide ? [t].flat().map((p) => (p === hide ? '…' : p)) : t))); bubble.style.visibility = visible ? 'visible' : 'hidden';
      return silent ? Promise.resolve() : speak(t, who, slow);
    },
    cheer: () => cheer(avatar),
  };
}

// Poskočení; joy = postavička se přitom i zaraduje.
export function cheer(el, joy = true) {
  el.classList.remove('bounce'); void el.offsetWidth; el.classList.add('bounce');
  if (joy) (el.react ? el : el.querySelector?.('.doll, .pup'))?.react?.();
}
export function wiggle(el) {
  el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
}

export function confetti(items = ['🍥', '💗', '⭐', '🌸', '✨']) {
  const box = h('div.confetti');
  for (let i = 0; i < 40; i++) {
    const c = h('i', items[i % items.length]);
    c.style.left = `${Math.random() * 100}%`;
    c.style.animationDuration = `${1.8 + Math.random() * 1.8}s`;
    c.style.animationDelay = `${Math.random() * 0.6}s`;
    box.append(c);
  }
  document.body.append(box);
  setTimeout(() => box.remove(), 4500);
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
export const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Losování. Během zadávání kola se tahy zapisují, aby šlo stejné zadání ukázat znovu, když se nepovedlo.
let tape = null; let replay = null; let used = new Set();
const drawn = (f) => { if (replay?.length) return replay.shift(); const v = f(); tape?.push(v); return v; };
export const pick = (a) => drawn(() => a[Math.floor(Math.random() * a.length)]);
export const rand = (lo, hi) => drawn(() => lo + Math.floor(Math.random() * (hi - lo + 1)));
export const chance = (p) => drawn(() => Math.random() < p);
// not = úlohy, které se v tomhle cvičení nemají objevit (třeba příklad, který předvedl průvodce)
export const newSession = (not = []) => { used = new Set(not); };
// Vybere úlohu, která v tomhle cvičení ještě nebyla. Častěji to, co se plete nebo co dlouho nebylo.
// key = klíč do statistik (podle něj se úlohy i poznají), id = jiné rozlišení, když má víc úloh stejný klíč.
export const pickNew = (list, key, id = key) => drawn(() => {
  let pool = list.filter((x) => !used.has(id(x)));
  if (!pool.length) { list.forEach((x) => used.delete(id(x))); pool = list; }
  const w = pool.map((x) => {
    const st = S().stats[key(x)]; const n = st ? st.ok + st.err : 0;
    if (!n) return 1.5;
    return 1 + 4 * (st.err / n) + Math.min(2, st.at ? (Date.now() - st.at) / (3 * 864e5) : 1);
  });
  let r = Math.random() * w.reduce((a, b) => a + b, 0); let k = 0;
  while (k < pool.length - 1 && (r -= w[k]) > 0) k++;
  used.add(id(pool[k])); return pool[k];
});
// Zadá kolo a vrátí i zápis tahů; s předaným zápisem zadá totéž znovu.
export function deal(round, old) {
  tape = old ? null : []; replay = old ? [...old] : null;
  try { const result = round(); return { result, tape: old || tape }; } finally { tape = null; replay = null; }
}

// Zvířecí mluva: Posypka mňouká a přede, Kumula malinko zavrní „Vrrr!“ a hopsá „Hop hop!“.
export const PRAISE = {
  posypka: ['Mňau, výborně, {jmeno}!', 'Prrr, super!', 'Mrrr, to je ono!', 'Mňau, paráda!', 'Prrr, skvělé!', 'Mňau, přesně tak!', 'Šikulka, mrrr!'],
  kumula: ['Vrrr, výborně, {jmeno}!', 'Hop hop, super!', 'Vrrr, to je ono!', 'Hop, paráda!', 'Hop hop, skvělé!', 'Vrrr, přesně tak!', 'Šikulka, hop!'],
};
export const RETRY = {
  posypka: ['Mňau, skoro! Zkus to ještě jednou.', 'Mrrr, podívej se znovu.', 'To nevadí, mňau. Zkus jiné.', 'Ještě jednou, prrr, zvládneš to.'],
  kumula: ['Hop, skoro! Zkus to ještě jednou.', 'Vrrr, podívej se znovu.', 'To nevadí, hop hop. Zkus jiné.', 'Ještě jednou, hop, zvládneš to.'],
};
