// Hraní za úkoly: každý hotový úkol otevře domeček a Palouček na pár minut. Potom jdou kamarádi spát a vzbudí je další úkol.
// Čas se dítěti neukazuje a co si vydělá, to mu zůstane i na zítra.
import { S, save } from './state.js';

export const playMinutes = () => S().settings.play ?? 3; // 0 = bez omezení
// Na úplném začátku je jedno hraní zdarma, ať dítě domeček pozná vzhůru.
export const playLeft = () => (S().playLeft ??= playMinutes() * 60);
export const asleep = () => playMinutes() > 0 && playLeft() <= 0;
export function spend(sec) { S().playLeft = Math.max(0, playLeft() - sec); }
// Přidá hraní za úkol. Vrátí true, když tím kamarády vzbudil.
export function earn(minutes = playMinutes()) {
  if (!playMinutes()) return false;
  const slept = asleep(); S().playLeft = playLeft() + minutes * 60; save(); return slept;
}
// Kdo si zrovna něco vyrobil, má mít chvilku si s tím pohrát.
export function atLeast(sec) { if (playMinutes()) { S().playLeft = Math.max(playLeft(), sec); save(); } }
