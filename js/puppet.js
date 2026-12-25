// Rozhýbané postavičky: jeden obrázek natažený na jemnou síť, která se ohýbá (dech, hlava, ocas, křídla, ruka, mrkání).
// Nová postavička nebo póza = položka v POSES: kde jsou části (v podílech šířky a výšky obrázku) a kolem čeho se točí.
import { h } from './ui.js';
import { GUARDS } from './pics.js';

// část: [střed x, y, poloměr x, y, osa x, y, výkyv ve stupních, rychlost, posun] + role: 'head' se kouká za prstem, 'arm' víc mává při radosti
const M = '#e9e0f4';
export const POSES = {
  postoj: { src: 'img/muchomurka/postoj.webp', lid: M, eyes: [[0.402, 0.336, 0.054, 0.05], [0.605, 0.322, 0.056, 0.05]], parts: [
    [0.48, 0.24, 0.42, 0.3, 0.48, 0.53, 2.6, 1.1, 0, 'head'], [0.93, 0.34, 0.09, 0.22, 0.74, 0.56, 3.6, 2.3, 0.6, 'arm'], [0.2, 0.62, 0.19, 0.13, 0.36, 0.56, 3, 1.1, 1.4], [0.2, 0.87, 0.16, 0.1, 0.36, 0.84, 9, 1.8, 0], [0.1, 0.44, 0.15, 0.13, 0.26, 0.52, 5, 5.2, 0]] },
  maluje: { src: 'img/muchomurka/maluje.webp', lid: M, eyes: [[0.405, 0.342, 0.046, 0.05], [0.552, 0.326, 0.036, 0.048]], still: [0.84, 0.62, 0.22, 0.44], parts: [
    [0.4, 0.22, 0.34, 0.28, 0.42, 0.5, 2.4, 0.9, 0, 'head'], [0.6, 0.53, 0.15, 0.08, 0.44, 0.56, 7, 3.1, 0, 'arm'], [0.13, 0.86, 0.14, 0.1, 0.26, 0.82, 10, 1.7, 0], [0.13, 0.48, 0.18, 0.2, 0.32, 0.54, 5, 5.6, 0]] },
  napad: { src: 'img/muchomurka/napad.webp', lid: M, hop: 1, eyes: [[0.366, 0.43, 0.05, 0.045], [0.552, 0.449, 0.062, 0.047]], parts: [
    [0.53, 0.38, 0.36, 0.22, 0.5, 0.58, 3.2, 1.7, 0, 'head'], [0.1, 0.42, 0.13, 0.2, 0.26, 0.6, 9, 3.4, 0.6, 'arm'], [0.82, 0.8, 0.14, 0.09, 0.68, 0.84, 12, 2.6, 0], [0.87, 0.55, 0.16, 0.14, 0.68, 0.62, 5, 6.4, 0], [0.46, 0.08, 0.15, 0.09, 0.46, 0.09, 6, 2.4, 0], [0.77, 0.68, 0.1, 0.05, 0.62, 0.66, 7, 3, 1]] },
  premysli: { src: 'img/muchomurka/premysli.webp', lid: M, eyes: [[0.486, 0.334, 0.05, 0.05], [0.668, 0.306, 0.047, 0.05]], parts: [
    [0.5, 0.26, 0.36, 0.3, 0.48, 0.6, 2.6, 0.8, 0, 'head'], [0.85, 0.6, 0.16, 0.12, 0.7, 0.62, 4, 1.2, 1], [0.21, 0.87, 0.16, 0.09, 0.36, 0.84, 10, 1.5, 0], [0.12, 0.48, 0.16, 0.16, 0.34, 0.54, 4, 4.8, 0]] },
  odpociva: { src: 'img/muchomurka/odpociva.webp', slow: 1, parts: [
    [0.46, 0.24, 0.38, 0.3, 0.45, 0.52, 3.4, 0.7, 0, 'head'], [0.7, 0.82, 0.1, 0.14, 0.6, 0.72, 5, 1, 0], [0.86, 0.45, 0.16, 0.16, 0.62, 0.55, 3, 1.6, 0], [0.12, 0.6, 0.12, 0.06, 0.26, 0.68, 3, 0.7, 0.8]] },
  posypka: { src: 'img/postavy/posypka.webp', lid: '#2e2d33', lash: '#8a8794', eyes: [[0.188, 0.296, 0.062, 0.058], [0.424, 0.328, 0.082, 0.068]], parts: [
    [0.4, 0.28, 0.4, 0.3, 0.42, 0.6, 4, 1.2, 0, 'head'], [0.86, 0.5, 0.18, 0.32, 0.74, 0.8, 9, 1.9, 0]] },
  kumula: { src: 'img/postavy/kumula.webp', lid: '#474650', lash: '#1d1c26', eyes: [[0.178, 0.44, 0.058, 0.068], [0.396, 0.447, 0.072, 0.074]], parts: [
    [0.4, 0.34, 0.42, 0.36, 0.42, 0.72, 3.4, 1, 0, 'head'], [0.84, 0.54, 0.18, 0.14, 0.66, 0.6, 9, 3.2, 0, 'arm'], [0.87, 0.82, 0.12, 0.14, 0.76, 0.9, 10, 2.1, 0]] },
  'posypka-stoji': { src: 'img/postavy/posypka-stoji.webp', lid: '#2e2d33', lash: '#8a8794', eyes: [[0.216, 0.289, 0.047, 0.05], [0.437, 0.3, 0.062, 0.056]], parts: [
    [0.4, 0.26, 0.42, 0.32, 0.45, 0.58, 3.4, 1.2, 0, 'head'], [0.08, 0.53, 0.19, 0.12, 0.3, 0.56, 7, 2.6, 0, 'arm'], [0.9, 0.5, 0.18, 0.32, 0.74, 0.76, 8, 1.9, 0]] },
  'posypka-skace': { src: 'img/postavy/posypka-skace.webp', hop: 1, parts: [
    [0.42, 0.24, 0.38, 0.3, 0.43, 0.52, 4, 2.2, 0, 'head'], [0.08, 0.47, 0.17, 0.12, 0.27, 0.6, 9, 4.2, 0, 'arm'], [0.74, 0.47, 0.13, 0.11, 0.56, 0.6, -9, 4.2, 0, 'arm'], [0.92, 0.6, 0.13, 0.22, 0.76, 0.8, 9, 3, 0]] },
  'posypka-premysli': { src: 'img/postavy/posypka-premysli.webp', lid: '#2e2d33', lash: '#8a8794', eyes: [[0.574, 0.351, 0.063, 0.056], [0.79, 0.311, 0.048, 0.056]], parts: [
    [0.68, 0.26, 0.32, 0.32, 0.62, 0.58, 3, 0.9, 0, 'head'], [0.1, 0.55, 0.16, 0.28, 0.28, 0.78, 8, 1.5, 0]] },
  'posypka-spi': { src: 'img/postavy/posypka-spi.webp', slow: 1, deep: 1, parts: [[0.62, 0.86, 0.14, 0.12, 0.78, 0.82, 5, 0.9, 0]] },
  'kumula-stoji': { src: 'img/postavy/kumula-stoji.webp', lid: '#474650', lash: '#1d1c26', eyes: [[0.665, 0.421, 0.056, 0.044], [0.863, 0.411, 0.042, 0.043]], parts: [
    [0.68, 0.3, 0.38, 0.36, 0.66, 0.68, 3, 1, 0, 'head'], [0.14, 0.42, 0.2, 0.18, 0.38, 0.55, 8, 3.2, 0, 'arm'], [0.06, 0.58, 0.12, 0.15, 0.2, 0.68, 10, 2.1, 0]] },
  'kumula-leti': { src: 'img/postavy/kumula-leti.webp', hop: 1, parts: [
    [0.35, 0.32, 0.36, 0.38, 0.42, 0.66, 3, 1.8, 0, 'head'], [0.05, 0.36, 0.14, 0.18, 0.18, 0.44, 12, 6, 0, 'arm'], [0.86, 0.4, 0.2, 0.2, 0.66, 0.56, -12, 6, 0, 'arm'], [0.93, 0.6, 0.12, 0.17, 0.82, 0.72, 9, 3, 0], [0.12, 0.8, 0.12, 0.09, 0.26, 0.74, 7, 3.2, 1], [0.9, 0.88, 0.1, 0.12, 0.8, 0.76, 8, 3.2, 0]] },
  'kumula-premysli': { src: 'img/postavy/kumula-premysli.webp', lid: '#474650', lash: '#1d1c26', eyes: [[0.666, 0.455, 0.058, 0.048], [0.858, 0.418, 0.046, 0.046]], parts: [
    [0.68, 0.3, 0.36, 0.36, 0.64, 0.66, 2.8, 0.9, 0, 'head'], [0.09, 0.48, 0.14, 0.2, 0.2, 0.66, 8, 1.7, 0], [0.24, 0.52, 0.12, 0.12, 0.42, 0.56, 4, 2.4, 0]] },
  'kumula-spi': { src: 'img/postavy/kumula-spi.webp', slow: 1, deep: 1, parts: [[0.86, 0.88, 0.12, 0.16, 0.9, 0.7, 6, 0.9, 0]] },
  bibi: { src: 'img/bibi/stoji.webp', lid: '#f6cfae', lash: '#5a3425', eyes: [[0.327, 0.223, 0.055, 0.03], [0.543, 0.21, 0.052, 0.03]], parts: [
    [0.42, 0.2, 0.42, 0.24, 0.43, 0.38, 2.6, 1.1, 0, 'head'], [0.9, 0.2, 0.18, 0.15, 0.68, 0.4, 8, 2.8, 0, 'arm'], [0.05, 0.62, 0.14, 0.13, 0.22, 0.42, 3, 1.2, 1]] },
  'bibi-sedi': { src: 'img/bibi/sedi.webp', lid: '#f6cfae', lash: '#5a3425', eyes: [[0.42, 0.297, 0.062, 0.038], [0.668, 0.272, 0.057, 0.036]], parts: [
    [0.46, 0.26, 0.46, 0.3, 0.46, 0.5, 2.8, 1, 0, 'head']] },
  'bibi-skace': { src: 'img/bibi/skace.webp', hop: 1, parts: [
    [0.5, 0.18, 0.3, 0.24, 0.5, 0.38, 3.4, 2.2, 0, 'head'], [0.07, 0.17, 0.14, 0.18, 0.26, 0.4, 8, 4, 0, 'arm'], [0.92, 0.24, 0.15, 0.14, 0.7, 0.42, -8, 4, 0, 'arm'], [0.8, 0.75, 0.16, 0.1, 0.62, 0.7, 6, 3, 1]] },
  'bibi-premysli': { src: 'img/bibi/premysli-stoji.webp', lid: '#f6cfae', lash: '#5a3425', eyes: [[0.476, 0.226, 0.058, 0.03], [0.732, 0.198, 0.05, 0.03]], parts: [
    [0.52, 0.2, 0.52, 0.24, 0.52, 0.38, 2.4, 0.9, 0, 'head']] },
  'bibi-spi': { src: 'img/bibi/spi.webp', slow: 1, deep: 1, parts: [] },
  hranik: { src: 'img/hranik/stoji.webp', eyes: [[0.415, 0.469, 0.034, 0.036], [0.587, 0.472, 0.034, 0.036]], parts: [
    [0.5, 0.42, 0.34, 0.22, 0.5, 0.6, 2.4, 1.1, 0, 'head'], [0.12, 0.42, 0.2, 0.34, 0.4, 0.64, 1.8, 1.4, 0], [0.88, 0.42, 0.2, 0.34, 0.6, 0.64, -1.8, 1.4, 0], [0.27, 0.84, 0.08, 0.05, 0.36, 0.82, 10, 2.1, 0], [0.61, 0.65, 0.08, 0.06, 0.5, 0.58, 4, 1.7, 1]] },
  'hranik-hraje': { src: 'img/hranik/hraje.webp', eyes: [[0.6, 0.37, 0.038, 0.042], [0.832, 0.338, 0.03, 0.04]], parts: [
    [0.68, 0.3, 0.36, 0.28, 0.66, 0.54, 3, 1.3, 0, 'head'], [0.88, 0.57, 0.17, 0.13, 0.72, 0.62, 8, 3.4, 0, 'arm'], [0.16, 0.45, 0.2, 0.4, 0.42, 0.66, 2, 1.6, 0], [0.28, 0.83, 0.08, 0.05, 0.4, 0.8, 10, 2.3, 0]] },
  'hranik-troubi': { src: 'img/hranik/troubi.webp', hop: 1, parts: [
    [0.42, 0.24, 0.42, 0.28, 0.48, 0.5, 3.2, 2, 0, 'head'], [0.05, 0.5, 0.14, 0.12, 0.22, 0.55, 9, 3.6, 0, 'arm'], [0.7, 0.62, 0.12, 0.08, 0.56, 0.56, -5, 3.6, 0, 'arm'], [0.88, 0.4, 0.16, 0.32, 0.64, 0.6, -2, 1.6, 0], [0.72, 0.8, 0.08, 0.05, 0.6, 0.8, 10, 2.4, 0]] },
  'hranik-posloucha': { src: 'img/hranik/posloucha.webp', eyes: [[0.6, 0.383, 0.036, 0.042], [0.797, 0.338, 0.03, 0.04]], parts: [
    [0.66, 0.28, 0.38, 0.3, 0.6, 0.56, 3, 0.9, 0, 'head'], [0.14, 0.5, 0.2, 0.4, 0.4, 0.74, 2, 1.2, 0], [0.26, 0.83, 0.08, 0.06, 0.36, 0.88, 8, 1.9, 0]] },
  'hranik-spi': { src: 'img/hranik/spi.webp', slow: 1, deep: 1, parts: [[0.9, 0.84, 0.1, 0.16, 0.92, 0.6, 5, 0.9, 0]] },
  rostlina1: { src: 'img/rostlina-1.webp', plant: 1, parts: [[0.5, 0.3, 0.62, 0.42, 0.5, 0.74, 2.6, 0.9, 0, 'arm']] },
  rostlina2: { src: 'img/rostlina-2.webp', plant: 1, parts: [[0.5, 0.3, 0.62, 0.42, 0.5, 0.74, 2.6, 0.8, 2, 'arm']] },
  kelimek: { src: 'img/kelimek.webp', plant: 1, parts: [[0.18, 0.3, 0.16, 0.34, 0.36, 0.66, 1.6, 0.9, 0, 'arm'], [0.5, 0.28, 0.14, 0.34, 0.5, 0.66, 1.4, 1.1, 2, 'arm'], [0.82, 0.3, 0.16, 0.34, 0.64, 0.66, 1.6, 0.8, 4, 'arm']] },
};

// Zvířátka z Paloučku (js/data/pets.js): oči [x, y, x, y], poloměr oka [x, y] a části. Spící obrázek je vedle, jméno-spi.
const PET = {
  leo: [[0.465, 0.357, 0.74, 0.338], [0.06, 0.052], [[0.56, 0.28, 0.52, 0.36, 0.54, 0.62, 3, 1.1, 0, 'head'], [0.07, 0.65, 0.11, 0.28, 0.18, 0.9, 9, 1.9, 0]]],
  pepik: [[0.302, 0.243, 0.572, 0.274], [0.056, 0.052], [[0.45, 0.25, 0.52, 0.32, 0.45, 0.56, 3.6, 1.3, 0, 'head'], [0.94, 0.72, 0.12, 0.17, 0.84, 0.86, 13, 5.5, 0]]],
  fanynka: [[0.246, 0.355, 0.514, 0.369], [0.062, 0.05], [[0.38, 0.28, 0.44, 0.34, 0.4, 0.58, 3, 1, 0, 'head'], [0.88, 0.66, 0.17, 0.27, 0.72, 0.92, 7, 1.7, 0]]],
  zofka: [[0.077, 0.21, 0.29, 0.234], [0.042, 0.07], [[0.2, 0.25, 0.24, 0.32, 0.38, 0.52, 5, 0.8, 0, 'head'], [0.98, 0.66, 0.06, 0.08, 0.92, 0.66, 10, 1.6, 0]]],
  aja: [[0.468, 0.249, 0.732, 0.232], [0.062, 0.05], [[0.55, 0.2, 0.36, 0.27, 0.56, 0.5, 3.6, 1.2, 0, 'head'], [0.13, 0.46, 0.22, 0.16, 0.36, 0.55, 9, 3.6, 0, 'arm'], [0.92, 0.44, 0.15, 0.16, 0.76, 0.54, -9, 3.6, 0, 'arm']]],
  risa: [[0.653, 0.473, 0.861, 0.447], [0.05, 0.075], [[0.08, 0.58, 0.18, 0.3, 0.26, 0.56, 10, 3, 0], [0.38, 0.63, 0.11, 0.14, 0.48, 0.62, 8, 2.6, 1, 'arm'], [0.96, 0.57, 0.06, 0.12, 0.9, 0.6, 8, 2.6, 1]], 2],
  verka: [[0.156, 0.352, 0.426, 0.357], [0.058, 0.058], [[0.3, 0.27, 0.36, 0.32, 0.32, 0.55, 3.2, 1.4, 0, 'head'], [0.84, 0.48, 0.24, 0.32, 0.64, 0.86, 5, 1.7, 0]]],
  paja: [[0.41, 0.291, 0.673, 0.316], [0.042, 0.042], [[0.55, 0.24, 0.42, 0.32, 0.54, 0.52, 3, 0.9, 0, 'head'], [0.12, 0.42, 0.16, 0.16, 0.3, 0.56, 5, 1.4, 0]]],
  sofie: [[0.451, 0.277, 0.691, 0.258], [0.072, 0.07], [[0.52, 0.24, 0.36, 0.27, 0.52, 0.5, 3.4, 1.1, 0, 'head'], [0.1, 0.46, 0.18, 0.2, 0.3, 0.55, 9, 3.4, 0, 'arm'], [0.9, 0.46, 0.18, 0.2, 0.74, 0.55, -9, 3.4, 0, 'arm']]],
  kuba: [[0.467, 0.441, 0.797, 0.42], [0.072, 0.052], [[0.55, 0.34, 0.6, 0.3, 0.52, 0.62, 3, 1.2, 0, 'head'], [0.18, 0.14, 0.2, 0.18, 0.36, 0.3, 5, 1.9, 0], [0.8, 0.12, 0.18, 0.18, 0.7, 0.28, -5, 2.3, 1]]],
  dobik: [[0.249, 0.347, 0.531, 0.369], [0.046, 0.042], [[0.4, 0.3, 0.42, 0.28, 0.42, 0.56, 2.8, 1, 0, 'head'], [0.08, 0.88, 0.1, 0.1, 0.22, 0.92, 6, 1.6, 0]]],
  tonda: [[0.33, 0.27, 0.596, 0.295], [0.044, 0.046], [[0.48, 0.22, 0.38, 0.28, 0.48, 0.48, 3.4, 1.2, 0, 'head'], [0.09, 0.61, 0.14, 0.14, 0.24, 0.52, 9, 3, 0, 'arm'], [0.92, 0.62, 0.13, 0.16, 0.78, 0.52, -9, 3, 0, 'arm']]],
  jenik: [[0.522, 0.459, 0.776, 0.423], [0.058, 0.05], [[0.64, 0.32, 0.42, 0.36, 0.66, 0.64, 3, 1, 0, 'head'], [0.05, 0.65, 0.1, 0.13, 0.14, 0.74, 13, 3.6, 0]]],
  misa: [[0.355, 0.28, 0.61, 0.28], [0.046, 0.042], [[0.5, 0.24, 0.42, 0.3, 0.48, 0.52, 3, 0.9, 0, 'head']]],
  zuzka: [[0.151, 0.322, 0.428, 0.345], [0.056, 0.055], [[0.34, 0.26, 0.42, 0.34, 0.44, 0.6, 3.2, 1.1, 0, 'head'], [0.95, 0.76, 0.1, 0.15, 0.84, 0.88, 10, 2.2, 0]]],
  emil: [[0.308, 0.368, 0.484, 0.381], [0.046, 0.072], [[0.14, 0.48, 0.24, 0.6, 0.34, 0.56, 6, 4.2, 0, 'arm'], [0.8, 0.48, 0.3, 0.6, 0.52, 0.56, -6, 4.2, 0, 'arm'], [0.4, 0.3, 0.16, 0.32, 0.41, 0.58, 3, 1.3, 0, 'head']], 3],
  bara: [[0.452, 0.374, 0.694, 0.37], [0.058, 0.056], [[0.14, 0.42, 0.18, 0.22, 0.3, 0.52, 8, 13, 0, 'arm'], [0.92, 0.4, 0.13, 0.2, 0.78, 0.52, -8, 13, 0, 'arm'], [0.54, 0.24, 0.36, 0.28, 0.54, 0.52, 3, 1.4, 0, 'head']], 3],
  cipik: [[0.353, 0.339, 0.659, 0.339], [0.056, 0.054], [[0.5, 0.28, 0.4, 0.3, 0.5, 0.55, 3.4, 1.5, 0, 'head'], [0.08, 0.57, 0.14, 0.14, 0.22, 0.55, 9, 4, 0, 'arm'], [0.92, 0.57, 0.14, 0.14, 0.78, 0.55, -9, 4, 0, 'arm']]],
  olinka: [[0.357, 0.373, 0.631, 0.379], [0.046, 0.046], [[0.5, 0.28, 0.52, 0.3, 0.5, 0.56, 3, 1, 0, 'head'], [0.09, 0.33, 0.12, 0.09, 0.22, 0.27, 7, 1.7, 0], [0.91, 0.33, 0.12, 0.09, 0.78, 0.27, -7, 1.7, 0]]],
  gabinka: [[0.279, 0.308, 0.595, 0.328], [0.064, 0.05], [[0.42, 0.26, 0.52, 0.32, 0.42, 0.74, 3, 0.9, 0, 'head'], [0.94, 0.72, 0.09, 0.15, 0.86, 0.84, 10, 2.1, 0]]],
};
// Strážci: stejný zápis, obrázek je čtverec.
const GUARD = {
  skritek: [[0.514, 0.368, 0.644, 0.334], [0.032, 0.04], [[0.54, 0.3, 0.32, 0.32, 0.54, 0.58, 3, 1, 0, 'head'], [0.22, 0.2, 0.09, 0.09, 0.31, 0.17, 9, 2.1, 1], [0.36, 0.73, 0.12, 0.12, 0.38, 0.6, 5, 1.7, 0, 'arm']]],
  zmatlik: [[0.378, 0.428, 0.498, 0.425], [0.022, 0.028], [[0.44, 0.3, 0.32, 0.32, 0.45, 0.62, 2.8, 0.9, 0, 'head'], [0.74, 0.5, 0.1, 0.5, 0.66, 0.68, 3, 1.4, 0, 'arm'], [0.2, 0.74, 0.08, 0.12, 0.27, 0.62, 6, 1.6, 1]]],
  chobotnicka: [[0.37, 0.234, 0.544, 0.246], [0.03, 0.037], [[0.48, 0.24, 0.28, 0.24, 0.48, 0.46, 3.4, 1.1, 0, 'head'], [0.14, 0.4, 0.16, 0.3, 0.32, 0.55, 6, 1.7, 0, 'arm'], [0.88, 0.86, 0.16, 0.12, 0.7, 0.86, 9, 1.9, 1]]],
  brucoun: [[0.387, 0.265, 0.56, 0.25], [0.026, 0.032], [[0.43, 0.2, 0.32, 0.26, 0.45, 0.47, 3, 0.9, 0, 'head'], [0.86, 0.86, 0.12, 0.14, 0.68, 0.9, 5, 1.3, 0]]],
  mlsalek: [[0.482, 0.406, 0.641, 0.39], [0.034, 0.042], [[0.5, 0.28, 0.34, 0.3, 0.5, 0.54, 3.2, 1.2, 0, 'head'], [0.24, 0.66, 0.12, 0.2, 0.34, 0.84, 8, 1.8, 0], [0.7, 0.67, 0.2, 0.14, 0.5, 0.68, 3, 1.5, 0, 'arm']]],
  mostnik: [[0.356, 0.36, 0.516, 0.356], [0.034, 0.04], [[0.44, 0.26, 0.36, 0.28, 0.44, 0.5, 3, 0.9, 0, 'head'], [0.76, 0.6, 0.16, 0.28, 0.6, 0.58, 6, 1.4, 0, 'arm'], [0.2, 0.68, 0.09, 0.16, 0.28, 0.56, -6, 1.4, 0, 'arm']]],
  drak: [[0.287, 0.288, 0.47, 0.297], [0.036, 0.05], [[0.38, 0.26, 0.34, 0.26, 0.4, 0.48, 3.2, 1.1, 0, 'head'], [0.16, 0.54, 0.13, 0.12, 0.27, 0.56, 9, 2.2, 0], [0.7, 0.53, 0.15, 0.12, 0.55, 0.56, -9, 2.2, 0], [0.84, 0.72, 0.13, 0.16, 0.66, 0.86, 5, 1.5, 1]]],
  ficak: [[0.41, 0.607, 0.555, 0.595], [0.028, 0.04], [[0.38, 0.6, 0.4, 0.4, 0.4, 0.88, 3.4, 1, 0, 'head'], [0.88, 0.56, 0.11, 0.1, 0.72, 0.66, 9, 1.7, 0], [0.76, 0.91, 0.11, 0.1, 0.66, 0.8, -8, 1.5, 1]]],
  straka: [[0.287, 0.147, 0.287, 0.147], [0.034, 0.036], [[0.26, 0.17, 0.26, 0.2, 0.3, 0.34, 4, 1.3, 0, 'head'], [0.85, 0.77, 0.17, 0.14, 0.66, 0.66, 6, 1.9, 0]]],
  prehazal: [[0.44, 0.376, 0.563, 0.369], [0.026, 0.032], [[0.46, 0.27, 0.32, 0.3, 0.47, 0.53, 3.2, 1.1, 0, 'head'], [0.19, 0.68, 0.11, 0.24, 0.24, 0.53, 6, 1.5, 0, 'arm'], [0.75, 0.6, 0.18, 0.18, 0.64, 0.7, -4, 1.3, 0, 'arm']]],
};
export const guardMoves = (id) => id in GUARD;
const LID = { skritek: '#eaa88a', zmatlik: '#f0b898', prehazal: '#f7c3a2', ficak: '#d8e8f6', straka: '#4a4a5c' }; // u ostatních z kůže nad okem
for (const [id, [[x1, y1, x2, y2], [rx, ry], parts]] of Object.entries(GUARD)) POSES[id] = { lid: LID[id], src: `img/straznici/${GUARDS[id]}.webp`, lash: '#4a3226', eyes: [[x1, y1, rx, ry], [x2, y2, rx, ry]], parts };
for (const [id, [[x1, y1, x2, y2], [rx, ry], parts, hop]] of Object.entries(PET)) {
  POSES[id] = { src: `img/zviratka/${id}.webp`, lash: '#4a3226', eyes: [[x1, y1, rx, ry], [x2, y2, rx, ry]], parts, hop };
  POSES[`${id}-spi`] = { src: `img/zviratka/${id}-spi.webp`, slow: 1, deep: 1, parts: [] };
}

const PAD = 0.14; // o kolik plátno přesahuje obrázek, aby se mávnutí neořízlo
const N = 6; // nejvíc částí jedné pózy
const NX = 28; const NY = 36;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// Jedno společné WebGL plátno pro všechny (iPad jich moc nesnese); hotový snímek se překreslí do plátna postavičky.
let stage = null;
function gl() {
  if (stage !== null) return stage;
  const c = document.createElement('canvas'); const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
  if (!g) return (stage = false);
  const sh = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); };
  const p = g.createProgram();
  sh(g.VERTEX_SHADER, `attribute vec2 a; varying vec2 v; uniform vec4 box; uniform float asp, breath, sway; uniform vec4 ell[${N}]; uniform vec3 rot[${N}]; uniform vec4 fix; uniform float hop;
    float inside(vec4 e) { return 1. - smoothstep(.62, 1.3, length((a - e.xy) / e.zw)); }
    void main() { v = a; vec2 q = a;
      for (int i = 0; i < ${N}; i++) { float w = inside(ell[i]) * rot[i].z; float s = sin(w), c = cos(w); vec2 d = q - rot[i].xy; d.x *= asp; d = vec2(c * d.x - s * d.y, s * d.x + c * d.y); d.x /= asp; q = rot[i].xy + d; }
      float up = 1. - a.y; float f = fix.z > 0. ? 1. - inside(fix) : 1.;
      q.y -= up * breath * f; q.x += up * up * sway * f; q.y -= hop;
      gl_Position = vec4((box.xy + q * box.zw) * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`);
  sh(g.FRAGMENT_SHADER, 'precision mediump float; varying vec2 v; uniform sampler2D t; void main() { gl_FragColor = texture2D(t, v); }');
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return (stage = false);
  g.useProgram(p); const grid = [];
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) grid.push((x + i) / NX, (y + j) / NY);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(grid), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a');
  const loc = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const u = {}; for (const n of ['box', 'asp', 'breath', 'sway', 'ell', 'rot', 'fix', 'hop']) u[n] = g.getUniformLocation(p, n);
  c.addEventListener('webglcontextlost', () => { stage = null; for (const s of Object.values(skins)) s.tex = null; });
  return (stage = { c, g, u, count: grid.length / 2 });
}

// Obrázek pózy a jeho dvojče se zavřenýma očima.
const skins = {};
function skin(pose) {
  if (skins[pose]) return skins[pose];
  const def = POSES[pose]; const s = (skins[pose] = { tex: null, img: new Image() });
  s.ready = new Promise((ok) => { s.img.onload = async () => { await s.img.decode?.().catch(() => {}); s.ok = true; ok(); }; s.img.onerror = ok; }); s.img.src = def.src;
  return s;
}
// První zavolání připraví otevřené oči, druhé zavřené: každé v jiném snímku, aby se obraz nezasekl.
function textures(pose) {
  const s = skins[pose]; const { g } = gl(); const def = POSES[pose]; const { naturalWidth: w, naturalHeight: ht } = s.img;
  const make = (src) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
  if (!s.tex) { const open = make(s.img); s.tex = { open, shut: open, eyes: !!def.eyes }; return; }
  if (s.tex.eyes) {
    s.tex.eyes = false;
    const c = h('canvas', { width: w, height: ht }); const x = c.getContext('2d'); x.drawImage(s.img, 0, 0);
    for (const [cx, cy, rx, ry] of def.eyes) {
      let lid = def.lid; // barva víčka: zadaná, nebo z kůže těsně nad okem
      if (!lid) { const p = x.getImageData(Math.round((cx - rx * 0.5) * w), Math.round(Math.max(0, cy - ry * 1.4) * ht), Math.max(1, Math.round(rx * w)), 2).data; const c = [0, 0, 0]; for (let i = 0; i < p.length; i += 4) for (let k = 0; k < 3; k++) c[k] += p[i + k] / (p.length / 4); lid = `rgb(${c.map(Math.round)})`; }
      x.fillStyle = lid; x.filter = 'none'; x.beginPath(); x.ellipse(cx * w, cy * ht, rx * w, ry * ht, 0, 0, 7); x.fill();
      x.strokeStyle = def.lash || '#4a3042'; x.lineWidth = w * 0.009; x.lineCap = 'round'; x.beginPath(); x.ellipse(cx * w, (cy + ry * 0.1) * ht, rx * w * 0.86, ry * ht * 0.5, 0, 0.12 * Math.PI, 0.88 * Math.PI); x.stroke();
    }
    s.tex.shut = make(c);
  }
}
let line = Promise.resolve(); // pózy se chystají jedna po druhé
function prepare(pose) {
  const s = skins[pose]; if (s.tex || s.wait) return s.wait;
  const step = (n) => new Promise((ok) => requestAnimationFrame(() => { if (gl() && (n || !s.tex)) textures(pose); ok(); }));
  s.wait = line.then(() => step(0)).then(() => { s.wait = null; });
  line = s.wait.then(() => { if (s.tex?.eyes) return step(1); });
  return s.wait;
}
// Všechny postavičky kreslí jedna smyčka. Střídají se po skupinách, ať žádný snímek není o moc delší než ostatní,
// a jedna skupina se vykreslí najednou do společného plátna: vyzvednout z něj obraz je to nejdražší.
const live = new Set(); let turn = 0; let slow = 0; let before = 0; let gap = 17; const SHEET = 2048;
function tick(ms) {
  if (!live.size) { before = 0; return; }
  requestAnimationFrame(tick);
  if (before) gap += (Math.min(ms - before, 80) - gap) * 0.04; before = ms;
  if (gap > 26 && slow < 3) { slow++; gap = 17; } else if (gap < 17.6 && slow && Math.random() < 0.002) slow--; // zařízení nestíhá: každá postavička se kreslí méně často
  const groups = (live.size > 8 ? 3 : 2) + slow; const all = [...live]; turn = (turn + 1) % groups; const jobs = [];
  all.forEach((d, i) => { if (i % groups === turn || ms - d.last > 90 + slow * 30) { const j = d.plan(ms); if (j) jobs.push(j); } });
  if (!jobs.length) return;
  const S = gl(); if (!S) { all.forEach((d) => d.lost()); return; }
  for (let from = 0; from < jobs.length;) { // rozložit vedle sebe; co se nevejde, jde v dalším kole
    let x = 0; let y = 0; let row = 0; let n = from;
    for (; n < jobs.length; n++) { const j = jobs[n]; if (x && x + j.W > SHEET) { x = 0; y += row; row = 0; } if (n > from && y + j.H > SHEET) break; j.x = x; j.y = y; x += j.W; row = Math.max(row, j.H); }
    const part = jobs.slice(from, n); from = n; const { c, g } = S;
    const W = Math.max(...part.map((j) => j.x + j.W)); const H = Math.max(...part.map((j) => j.y + j.H)); if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
    for (const j of part) { g.viewport(j.x, c.height - j.y - j.H, j.W, j.H); j.draw(S); }
    for (const j of part) j.copy(c);
  }
}

let finger = null; // kam se naposledy sáhlo: postavičky se tam podívají
addEventListener('pointerdown', (e) => { finger = { x: e.clientX, at: performance.now() }; }, true);

// Vrátí { el, pose(jméno), react(), talk(ano/ne) }. Velikost určuje CSS obrázku uvnitř el.
export function puppet(first, alt = '') {
  const img = h('img', { alt, draggable: 'false' }); const cv = h('canvas'); const el = h('span.pup', img, cv); const x = cv.getContext('2d');
  let now = null; let cheerAt = -1e9; let talking = 0; let look = 0; let blink = 0; let nextBlink = 1500 + Math.random() * 3000; const me = { last: 0, plan, lost: () => el.classList.remove('alive') }; const seed = Math.random() * 9; let running = false; let t = 0; let cur = null;
  async function pose(p) {
    now = p; const s = skin(p); await s.ready; if (now !== p) return;
    const moves = !still() && s.ok && gl();
    if (moves && running) { await prepare(p); if (now !== p) return; } // stará póza se hýbe, dokud není nová připravená
    cur = p; img.src = POSES[p].src; if (s.img.naturalWidth) el.style.setProperty('--ar', s.img.naturalWidth / s.img.naturalHeight);
    if (!moves || running) return;
    await prepare(p); if (now !== p || running) return;
    running = true; me.last = performance.now(); if (!live.size) requestAnimationFrame(tick); live.add(me);
  }
  function plan(ms) {
    const dt = ms - me.last;
    if (!el.isConnected) { if (dt > 1500) { running = false; live.delete(me); } return null; }
    if (dt < 14) return null; me.last = ms;
    const at = el.getBoundingClientRect(); if (at.right < -80 || at.left > innerWidth + 80 || at.bottom < -80 || at.top > innerHeight + 80) return null; // co není vidět, se nekreslí
    const s = skins[cur]; const w = img.clientWidth; const ht = img.clientHeight; if (!s?.ok || !w || !ht) return null;
    if (!s.tex) { prepare(cur); return null; }
    const def = POSES[cur]; const joy = Math.max(0, 1 - (ms - cheerAt) / 1400); talking += ((el.dataset.talk ? 1 : 0) - talking) * 0.12;
    t += (Math.min(dt, 60) / 1000) * (1 + joy * 1.6) * (def.slow ? 0.8 : 1);
    if (finger && ms - finger.at < 2500 && !def.plant) { const r = img.getBoundingClientRect(); look += (Math.max(-1, Math.min(1, (finger.x - r.left - r.width / 2) / 420)) - look) * 0.08; } else look *= 0.96;
    if (ms > nextBlink) { blink = ms + 130; nextBlink = ms + 2200 + Math.random() * 3600; if (Math.random() < 0.2) nextBlink = ms + 320; }
    const dpr = Math.min(2, devicePixelRatio || 1); const W = Math.round(w * (1 + 2 * PAD) * dpr); const H = Math.round(ht * (1 + 2 * PAD) * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    // obrázek stojí dole uprostřed svého místa (object-fit: contain)
    const k = Math.min(w / s.img.naturalWidth, ht / s.img.naturalHeight); const iw = (s.img.naturalWidth * k) / w; const ih = (s.img.naturalHeight * k) / ht; const f = 1 + 2 * PAD;
    const ell = new Float32Array(N * 4); const rot = new Float32Array(N * 3); const q = t + seed;
    for (let i = 0; i < N; i++) {
      const p = def.parts[i]; if (!p) { ell.set([-9, -9, 0.1, 0.1], i * 4); continue; }
      let a = p[6] * Math.sin(q * p[7] + p[8]) * (1 + joy * (p[9] === 'arm' ? 1.4 : 0.8));
      if (p[9] === 'head') a = a + look * 4.5 + talking * 2.2 * Math.sin(q * 5.3);
      ell.set(p.slice(0, 4), i * 4); rot.set([p[4], p[5], (a * Math.PI) / 180], i * 3);
    }
    const shut = ms < blink || (def.eyes && el.closest('.asleep')); const { tex } = s;
    const draw = ({ g, u, count }) => {
    g.bindTexture(g.TEXTURE_2D, shut ? tex.shut : tex.open);
    g.uniform4f(u.box, (PAD + (1 - iw) / 2) / f, (PAD + 1 - ih) / f, iw / f, ih / f); g.uniform1f(u.asp, s.img.naturalWidth / s.img.naturalHeight);
    g.uniform1f(u.breath, def.plant ? 0 : (def.deep ? 0.022 : 0.009) * Math.sin(q * (def.slow ? 1.3 : 2)) + 0.01 * talking * Math.sin(q * 9)); g.uniform1f(u.sway, def.plant ? 0 : 0.012 * Math.sin(q * 0.9));
    g.uniform4fv(u.ell, ell); g.uniform3fv(u.rot, rot); g.uniform4f(u.fix, ...(def.still || [0, 0, 0, 0]));
    g.uniform1f(u.hop, def.plant || def.slow ? 0 : Math.abs(Math.sin(q * 5)) * (joy * 0.055) + (def.hop ? 0.012 * def.hop * (1 + Math.sin(q * 3.4)) : 0));
    g.drawArrays(g.TRIANGLES, 0, count);
    };
    const job = { W, H, x: 0, y: 0, draw, copy: (c) => { x.clearRect(0, 0, W, H); x.drawImage(c, job.x, job.y, W, H, 0, 0, W, H); el.classList.add('alive'); } };
    return job;
  }
  pose(first); el.react = () => { cheerAt = performance.now(); }; // cheer() v js/ui.js
  return { el, pose, react: () => { cheerAt = performance.now(); }, talk: (on) => { if (on) el.dataset.talk = 1; else delete el.dataset.talk; } };
}

// ---------- Průvodci a hráčka ----------
// Každý stojí ve čtverci, nohy má kousek nad spodním okrajem. [póza, výška v podílu čtverce, posun do strany]
const DOLL = {
  posypka: { stoji: ['posypka-stoji', 0.84, 0.02], sedi: ['posypka', 0.84, 0.05], raduje: ['posypka-skace', 0.86, 0.04], premysli: ['posypka-premysli', 0.84, -0.03], spi: ['posypka-spi', 0.5, 0] },
  kumula: { stoji: ['kumula-stoji', 0.94, 0], sedi: ['kumula', 0.9, 0.04], raduje: ['kumula-leti', 0.9, 0], premysli: ['kumula-premysli', 0.92, 0], spi: ['kumula-spi', 0.66, 0] },
  holka: { stoji: ['bibi', 0.9, 0.04], sedi: ['bibi-sedi', 0.66, 0], raduje: ['bibi-skace', 0.94, 0], premysli: ['bibi-premysli', 0.9, 0], spi: ['bibi-spi', 0.4, 0] },
};
export const charUrl = (who, mood = 'stoji') => POSES[DOLL[who][mood][0]].src;
// Prvek .doll: mood(nálada) změní pózu natrvalo, react() je chvilka radosti (volá ji cheer() v js/ui.js).
export function doll(who, mood = 'stoji') {
  const p = puppet(DOLL[who][mood][0]); const el = h('div.doll', p.el); let base = mood; let timer = 0;
  const wear = (m) => { const [name, tall, dx] = DOLL[who][m]; p.el.style.setProperty('--tall', tall); p.el.style.setProperty('--dx', dx); p.pose(name); };
  wear(mood);
  el.mood = (m) => { if (!DOLL[who][m]) return; base = m; clearTimeout(timer); wear(m); };
  el.react = () => { p.react(); if (el.closest('.asleep')) return; clearTimeout(timer); wear('raduje'); timer = setTimeout(() => wear(base), 1300); };
  el.talk = p.talk;
  return el;
}
// Zvířátko: puppet v obrázku stejně velkém jako pic().
export const petDoll = (id, name = '') => { const p = puppet(id, name); p.el.classList.add('petdoll'); return p.el; };
