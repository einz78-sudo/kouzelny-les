// Lekce Zahradní akademie: jméno lekce → modul. Používá ji js/main.js.
import { aliveLesson } from './alivelesson.js';
import { growLesson } from './growlesson.js';
import { plantLesson } from './plantlesson.js';
import { needsLesson } from './needslesson.js';
import { helpersLesson } from './helperslesson.js';
import { bodyLesson } from './bodylesson.js';
import { sensesLesson } from './senseslesson.js';
import { dayLesson } from './daylesson.js';
import { feelLesson } from './feellesson.js';
import { comfortLesson } from './comfortlesson.js';

export const GARDEN_LESSONS = { zive: aliveLesson, rust: growLesson, casti: plantLesson, potreby: needsLesson, pomocnici: helpersLesson, telo: bodyLesson, smysly: sensesLesson, den: dayLesson, pocity: feelLesson, pomoc: comfortLesson };
