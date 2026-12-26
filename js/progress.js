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
// Je tohle učivo součástí cesty? Základní vždycky, navíc až když ho dítě samo zkusilo. test(úkol) vybere, o které učivo jde.
export function covered(area, test) {
  const list = AREAS[area].nodes.filter(test);
  return !list.length || list.some((n) => !n.optional || S().nodes[n.id]?.stars);
}
// Další krok v části lesa: první otevřený nehotový úkol. Úkoly navíc hra nenabízí, dítě si je vybere samo.
export const nextNode = (area) => area.nodes.find((n, k) => !n.optional && !S().nodes[n.id]?.stars && isUnlocked(area, k));
export function isUnlocked(area, k) {
  const s = S();
  // Dítě si vybírá: vždy jsou otevřené tři další kroky za posledním hotovým.
  const last = area.nodes.reduce((m, n, i) => (s.nodes[n.id]?.stars ? i : m), -1);
  if (s.settings.unlockAll) return true;
  // Poslední strážce otevírá další část lesa, proto čeká, až jsou hotové všechny úkoly před ním (kromě těch navíc). Kdo ho už porazil, má ho otevřeného dál.
  const n = area.nodes[k];
  if (n === lastBoss(area.id) && !s.nodes[n.id]?.stars) return area.nodes.slice(0, k).every((x) => x.optional || s.nodes[x.id]?.stars);
  return k <= last + 3;
}
