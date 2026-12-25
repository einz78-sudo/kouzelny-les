// Lekce Hudební akademie: jméno lekce → modul. Používá ji js/main.js i samostatná ukázka.
import { silenceLesson } from './silencelesson.js';
import { rhythmLesson } from './rhythmlesson.js';
import { pitchLesson } from './pitchlesson.js';
import { namesLesson } from './nameslesson.js';

export const LESSONS = { ticho: silenceLesson, rytmus: rhythmLesson, vyska: pitchLesson, jmena: namesLesson };
