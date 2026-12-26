// Lekce Lodní školy: jméno lekce → modul. Používá ji js/main.js i samostatná ukázka.
import { swapLesson } from './swaplesson.js';
import { coinsLesson } from './coinslesson.js';
import { changeLesson } from './changelesson.js';

export const LESSONS = { vymena: swapLesson, mince: coinsLesson, rozmena: changeLesson };
