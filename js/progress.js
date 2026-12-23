// Co už má hráčka otevřené: části lesa, kapitoly a Letní slavnost.
import { S } from './state.js';
import { AREAS, CHAPTERS, BOSSES, lastBoss } from './data/curriculum.js';

export const bossBeaten = (areaId) => { const b = lastBoss(areaId); return !!(b && S().nodes[b.id]?.stars); };
export function areaOpen(id) {
  const a = AREAS[id];
  return !a.needs || S().settings.unlockAll || bossBeaten(a.needs);
}
export const chapterOpen = (ch) => CHAPTERS[ch - 1].areas.some(areaOpen);
export const maxChapter = () => Math.max(...CHAPTERS.filter((c) => chapterOpen(c.id)).map((c) => c.id));
export const festivalOpen = () => S().settings.unlockAll || CHAPTERS[2].areas.every(bossBeaten);
// Text v mlze: koho je potřeba porazit.
export function lockText(id) {
  const need = AREAS[id].needs; const b = lastBoss(need);
  return BOSSES[b.boss].name;
}
export function isUnlocked(area, k) {
  const s = S();
  // Dítě si vybírá: vždy jsou otevřené tři další kroky za posledním hotovým.
  const last = area.nodes.reduce((m, n, i) => (s.nodes[n.id]?.stars ? i : m), -1);
  return s.settings.unlockAll || k <= last + 3;
}
