// Lekce Lodní školy: jméno lekce → modul. Používá ji js/main.js i samostatná ukázka.
import { swapLesson } from './swaplesson.js';
import { coinsLesson } from './coinslesson.js';
import { changeLesson } from './changelesson.js';
import { priceLesson } from './pricelesson.js';
import { payLesson } from './paylesson.js';
import { needLesson } from './needlesson.js';
import { listLesson } from './listlesson.js';
import { jarsLesson } from './jarslesson.js';
import { workLesson } from './worklesson.js';
import { shopLesson } from './shoplesson.js';
import { countLesson } from './countlesson.js';
import { loanLesson } from './loanlesson.js';
import { bankLesson } from './banklesson.js';

export const LESSONS = { vymena: swapLesson, mince: coinsLesson, rozmena: changeLesson, platba: countLesson, cenovky: priceLesson, vraceni: payLesson, potrebuju: needLesson, seznam: listLesson, sklenice: jarsLesson, odkud: workLesson, obchudek: shopLesson, pujcka: loanLesson, banka: bankLesson };
