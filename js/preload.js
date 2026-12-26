// Načítání dopředu: když se první obrazovka ukáže a chvíli se nic neděje, obrázky dalších míst se tiše stáhnou.
import { POSES } from './puppet.js';

const les = (...l) => l.map((n) => `img/les/${n}.webp`);
const wide = () => (innerHeight > innerWidth ? '-vyska' : '');
const poses = (re) => Object.keys(POSES).filter((k) => re.test(POSES[k].src)).map((k) => POSES[k].src);
// Pořadí, v jakém je dítě nejspíš uvidí.
const next = () => [...new Set([
  'img/ostrov.webp', ...les('mapa-podzim'), ...poses(/postavy|bibi/), ...les(...['reading', 'writing', 'math'].map((a) => a + wide()), 'pokoj-domecek', 'pokoj-domecek-steny'),
  ...['postel', 'gauc', 'stojan', 'divadlo', 'medvidek', 'klavir', 'zidlicka', 'radio', 'akvarium', 'lampicka', 'vlacek'].map((v) => `img/veci/${v}.webp`), ...les('paloucek-louka', 'paloucek-stran', 'paloucek-rybnik', 'paloucek-lesik', 'paloucek-zima', 'mapa-zima', ...['library', 'mill', 'bridge'].map((a) => a + wide()), 'pokoj-srub'), ...['krb', 'palanda', 'stromecek', 'kreslo', 'kakao', 'kytara', 'sova', 'kolo'].map((v) => `img/veci/${v}.webp`), ...les('mapa-jaro-hodiny', ...['castle', 'tower', 'hodinar'].map((a) => a + wide()), 'pokoj-karavan', 'karavan-krajina', 'pokoj-tabor'), ...['volant-auto', 'sedadlo', 'hamaka-kuly', 'hamaka-sit', 'harmonika', 'dalekohled', 'zabka', 'tulipany', 'limonada', 'stanek', 'ohnik', 'lodka', 'klada'].map((v) => `img/veci/${v}.webp`), ...poses(/zviratka|straznici/),
])];
const kept = []; // ať je prohlížeč hned nezahodí
const load = (src) => new Promise((ok) => { const i = new Image(); i.fetchPriority = 'low'; i.onload = i.onerror = ok; i.src = src; kept.push(i); });
const loaded = new Promise((ok) => { if (document.readyState === 'complete') ok(); else addEventListener('load', ok, { once: true }); });

export async function warm() {
  await loaded; await new Promise((r) => setTimeout(r, 800));
  const list = next(); const one = async () => { while (list.length) await load(list.shift()); };
  await Promise.all([one(), one(), one()]);
}
