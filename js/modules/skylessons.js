// Lekce Akademie objevů: jméno lekce → modul. Používá ji js/main.js i samostatná ukázka.
import { floatLesson } from './floatlesson.js';
import { magnetLesson } from './magnetlesson.js';
import { shadowLesson } from './shadowlesson.js';
import { waterStateLesson } from './waterstatelesson.js';
import { dayLesson } from './skydaylesson.js';
import { moonLesson } from './moonlesson.js';
import { planetLesson } from './planetlesson.js';
import { starLesson } from './starlesson.js';
import { seasonLesson } from './seasonlesson.js';

export const LESSONS = { plave: floatLesson, magnet: magnetLesson, stin: shadowLesson, voda: waterStateLesson, den: dayLesson, mesic: moonLesson, planety: planetLesson, souhvezdi: starLesson, obdobi: seasonLesson };
