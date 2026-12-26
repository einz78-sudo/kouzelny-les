// Dokončená část lekce v místě mimo les splní jeho kartičku v Mém plánu a nahoře se to krátce ukáže. Volné hraní kartičku neplní.
import { h } from './ui.js';
import { CARDS, workDone } from './plan.js';

export const cardDone = (k) => (id, screen) => {
  if (!workDone(k, k)) return;
  const note = h('div.newfriend.pop.gd-planned', h('span', `Kartička ${CARDS[k].name} je hotová`)); screen.append(note); setTimeout(() => note.remove(), 4500);
};
