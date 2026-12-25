// Lekce Hudební akademie: jméno lekce → modul. Používá ji js/main.js i samostatná ukázka.
import { silenceLesson } from './silencelesson.js';
import { rhythmLesson } from './rhythmlesson.js';
import { pitchLesson } from './pitchlesson.js';
import { namesLesson } from './nameslesson.js';
import { notesLesson } from './noteslesson.js';
import { staffLesson } from './stafflesson.js';
import { songsLesson } from './songslesson.js';

export const LESSONS = { ticho: silenceLesson, rytmus: rhythmLesson, vyska: pitchLesson, jmena: namesLesson, noty: notesLesson, osnova: staffLesson, pisnicky: songsLesson };
