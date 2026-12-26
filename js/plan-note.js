// Lekce mimo les splní zastávku svého místa ve výpravě a nahoře se to krátce ukáže. Volné hraní zastávku neplní.
import { h } from './ui.js';
import { CARDS, workDone, onTrip } from './plan.js';
import { nav } from './nav.js';
import { sfx, stop } from './speech.js';

export const cardDone = (k) => (id, screen) => {
  if (!workDone(k, k) || !screen) return;
  const note = h('div.newfriend.pop.gd-planned', h('span', `Zastávka ${CARDS[k].name} je hotová`)); screen.append(note); setTimeout(() => note.remove(), 4500);
};
// Tlačítko na konci lekce a úkolu: zpátky na ostrov, kde čeká další zastávka
export const tripButton = (cls = '') => (onTrip() ? h(`button.btn.green${cls}`, { onclick: () => { stop(); sfx.tap(); nav.world(); } }, '🏝️ Na ostrov ➜') : null);
