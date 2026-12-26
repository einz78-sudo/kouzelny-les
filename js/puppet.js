// Rozhýbané postavičky: jeden obrázek natažený na jemnou síť, která se ohýbá (dech, hlava, ocas, křídla, ruka, mrkání).
// Nová postavička nebo póza = položka v POSES: kde jsou části (v podílech šířky a výšky obrázku) a kolem čeho se točí.
import { h } from './ui.js';
import { renderer, N } from './puppet-gl.js';
import { GUARDS } from './pics.js';

// část: [střed x, y, poloměr x, y, osa x, y, výkyv ve stupních, rychlost, posun] + role: 'head' se kouká za prstem, 'arm' víc mává při radosti
const M = '#e9e0f4';
export const POSES = {
  postoj: { src: 'img/postavicky/muchomurka-stoji.webp', lid: M, eyes: [[0.426, 0.399, 0.052, 0.044], [0.661, 0.376, 0.052, 0.044]], parts: [
    [0.5, 0.25, 0.48, 0.3, 0.52, 0.53, 2.4, 1.1, 0, 'head'], [0.93, 0.45, 0.14, 0.17, 0.76, 0.56, 7, 2.6, 0, 'arm'], [0.1, 0.82, 0.16, 0.12, 0.3, 0.84, 8, 1.8, 0], [0.1, 0.54, 0.14, 0.1, 0.28, 0.56, 4, 3.4, 0]] },
  maluje: { src: 'img/postavicky/muchomurka-dela.webp', lid: M, eyes: [[0.337, 0.38, 0.044, 0.044], [0.529, 0.359, 0.044, 0.044]], still: [0.78, 0.8, 0.27, 0.2], parts: [
    [0.38, 0.25, 0.37, 0.27, 0.42, 0.5, 2.2, 1, 0, 'head'], [0.67, 0.52, 0.1, 0.1, 0.58, 0.55, 3, 2.6, 0, 'arm'], [0.07, 0.77, 0.09, 0.1, 0.2, 0.83, 8, 1.8, 0], [0.07, 0.54, 0.1, 0.1, 0.2, 0.58, 4, 3.4, 0]] },
  napad: { src: 'img/postavicky/muchomurka-napad.webp', lid: M, hop: 1, eyes: [[0.363, 0.37, 0.048, 0.044], [0.604, 0.389, 0.048, 0.044]], parts: [
    [0.52, 0.25, 0.46, 0.3, 0.5, 0.53, 3, 2, 0, 'head'], [0.07, 0.42, 0.16, 0.2, 0.26, 0.56, 8, 3.4, 0, 'arm'], [0.88, 0.85, 0.15, 0.12, 0.72, 0.84, -9, 2.6, 0], [0.9, 0.53, 0.14, 0.1, 0.74, 0.56, -5, 5, 0]] },
  premysli: { src: 'img/postavicky/muchomurka-premysli.webp', lid: M, eyes: [[0.441, 0.398, 0.05, 0.044], [0.682, 0.368, 0.05, 0.044]], parts: [
    [0.5, 0.25, 0.48, 0.3, 0.52, 0.53, 3, 0.9, 0, 'head'], [0.93, 0.68, 0.12, 0.13, 0.78, 0.74, 4, 1.2, 0, 'arm'], [0.1, 0.82, 0.16, 0.12, 0.3, 0.84, 7, 1.4, 0], [0.1, 0.54, 0.14, 0.1, 0.28, 0.56, 3, 2, 0]] },
  odpociva: { src: 'img/postavicky/muchomurka-spi.webp', slow: 1, deep: 1, parts: [[0.86, 0.87, 0.16, 0.13, 0.7, 0.86, 5, 0.9, 0]] },
  'posypka': { src: 'img/postavicky/posypka-dela.webp', lid: '#3d3a37', lash: '#a8a29c', eyes: [[0.244, 0.314, 0.066, 0.054], [0.528, 0.333, 0.066, 0.054]], parts: [
    [0.42, 0.28, 0.42, 0.32, 0.44, 0.52, 2.8, 1.1, 0, 'head'], [0.9, 0.4, 0.13, 0.2, 0.8, 0.57, 8, 1.8, 0]] },
  'posypka-stoji': { src: 'img/postavicky/posypka-stoji.webp', lid: '#3d3a37', lash: '#a8a29c', eyes: [[0.292, 0.308, 0.058, 0.05], [0.549, 0.347, 0.058, 0.05]], parts: [
    [0.46, 0.28, 0.4, 0.32, 0.5, 0.52, 2.8, 1.1, 0, 'head'], [0.06, 0.47, 0.14, 0.1, 0.24, 0.55, 8, 2.8, 0, 'arm'], [0.9, 0.42, 0.13, 0.2, 0.78, 0.58, 8, 1.8, 0]] },
  'posypka-skace': { src: 'img/postavicky/posypka-napad.webp', lid: '#3d3a37', lash: '#a8a29c', hop: 1, eyes: [[0.253, 0.208, 0.06, 0.04], [0.488, 0.235, 0.06, 0.04]], parts: [
    [0.42, 0.19, 0.38, 0.22, 0.44, 0.38, 3.4, 2.2, 0, 'head'], [0.06, 0.35, 0.13, 0.1, 0.24, 0.42, 9, 3.8, 0, 'arm'], [0.74, 0.35, 0.12, 0.09, 0.58, 0.42, -9, 3.8, 0, 'arm'], [0.9, 0.44, 0.13, 0.12, 0.72, 0.54, 9, 2.6, 0]] },
  'posypka-premysli': { src: 'img/postavicky/posypka-premysli.webp', lid: '#3d3a37', lash: '#a8a29c', eyes: [[0.256, 0.308, 0.064, 0.054], [0.533, 0.331, 0.064, 0.054]], parts: [
    [0.42, 0.27, 0.42, 0.32, 0.44, 0.52, 3, 0.8, 0, 'head'], [0.9, 0.4, 0.13, 0.2, 0.8, 0.57, 7, 1.3, 0]] },
  'posypka-spi': { src: 'img/postavicky/posypka-spi.webp', slow: 1, deep: 1, parts: [
    [0.67, 0.68, 0.1, 0.12, 0.76, 0.56, 4, 0.9, 0]] },
  'kumula': { src: 'img/postavicky/kumula-dela.webp', lid: '#77726c', lash: '#1d1c26', eyes: [[0.32, 0.463, 0.056, 0.046], [0.583, 0.463, 0.056, 0.046]], parts: [
    [0.46, 0.38, 0.4, 0.34, 0.46, 0.62, 2.6, 1, 0, 'head'], [0.1, 0.7, 0.14, 0.14, 0.24, 0.62, 5, 1.8, 0, 'arm'], [0.9, 0.7, 0.14, 0.14, 0.76, 0.62, -5, 1.8, 0, 'arm'], [0.86, 0.92, 0.13, 0.09, 0.78, 0.85, 7, 1.7, 0]] },
  'kumula-stoji': { src: 'img/postavicky/kumula-stoji.webp', lid: '#77726c', lash: '#1d1c26', eyes: [[0.577, 0.503, 0.052, 0.05], [0.813, 0.493, 0.046, 0.05]], parts: [
    [0.64, 0.4, 0.38, 0.36, 0.62, 0.68, 2.4, 1.1, 0, 'head'], [0.12, 0.44, 0.18, 0.18, 0.31, 0.62, 7, 2.4, 0, 'arm'], [0.08, 0.67, 0.12, 0.13, 0.2, 0.74, 9, 1.9, 0]] },
  'kumula-leti': { src: 'img/postavicky/kumula-napad.webp', lid: '#77726c', lash: '#1d1c26', hop: 1, eyes: [[0.282, 0.434, 0.038, 0.046], [0.469, 0.453, 0.04, 0.046]], parts: [
    [0.42, 0.36, 0.3, 0.34, 0.42, 0.62, 2.8, 1.8, 0, 'head'], [0.88, 0.45, 0.2, 0.22, 0.68, 0.6, 11, 4.6, 0, 'arm'], [0.06, 0.42, 0.14, 0.2, 0.2, 0.56, -9, 4.6, 0, 'arm'], [0.85, 0.7, 0.12, 0.1, 0.74, 0.74, 9, 2.8, 0]] },
  'kumula-premysli': { src: 'img/postavicky/kumula-premysli.webp', lid: '#77726c', lash: '#1d1c26', eyes: [[0.582, 0.51, 0.054, 0.05], [0.818, 0.492, 0.046, 0.05]], parts: [
    [0.64, 0.4, 0.38, 0.36, 0.62, 0.68, 2.8, 0.8, 0, 'head'], [0.12, 0.46, 0.18, 0.18, 0.31, 0.63, 4, 1.4, 0, 'arm'], [0.08, 0.68, 0.12, 0.13, 0.2, 0.75, 8, 1.5, 0]] },
  'kumula-spi': { src: 'img/postavicky/kumula-spi.webp', slow: 1, deep: 1, parts: [
    [0.85, 0.88, 0.16, 0.14, 0.94, 0.72, 4, 0.9, 0]] },
  bibi: { src: 'img/bibi/stoji.webp', lid: '#f6cfae', lash: '#5a3425', eyes: [[0.327, 0.223, 0.055, 0.03], [0.543, 0.21, 0.052, 0.03]], parts: [
    [0.42, 0.2, 0.42, 0.24, 0.43, 0.38, 2.6, 1.1, 0, 'head'], [0.9, 0.2, 0.18, 0.15, 0.68, 0.4, 8, 2.8, 0, 'arm'], [0.05, 0.62, 0.14, 0.13, 0.22, 0.42, 3, 1.2, 1]] },
  'bibi-sedi': { src: 'img/bibi/sedi.webp', lid: '#f6cfae', lash: '#5a3425', eyes: [[0.42, 0.297, 0.062, 0.038], [0.668, 0.272, 0.057, 0.036]], parts: [
    [0.46, 0.26, 0.46, 0.3, 0.46, 0.5, 2.8, 1, 0, 'head']] },
  'bibi-skace': { src: 'img/bibi/skace.webp', hop: 1, parts: [
    [0.5, 0.18, 0.3, 0.24, 0.5, 0.38, 3.4, 2.2, 0, 'head'], [0.07, 0.17, 0.14, 0.18, 0.26, 0.4, 8, 4, 0, 'arm'], [0.92, 0.24, 0.15, 0.14, 0.7, 0.42, -8, 4, 0, 'arm'], [0.8, 0.75, 0.16, 0.1, 0.62, 0.7, 6, 3, 1]] },
  'bibi-premysli': { src: 'img/bibi/premysli-stoji.webp', lid: '#f6cfae', lash: '#5a3425', eyes: [[0.476, 0.226, 0.058, 0.03], [0.732, 0.198, 0.05, 0.03]], parts: [
    [0.52, 0.2, 0.52, 0.24, 0.52, 0.38, 2.4, 0.9, 0, 'head']] },
  'bibi-spi': { src: 'img/bibi/spi.webp', slow: 1, deep: 1, parts: [] },
  hranik: { src: 'img/postavicky/hranik-stoji.webp', eyes: [[0.358, 0.418, 0.032, 0.042], [0.568, 0.429, 0.034, 0.042]], parts: [
    [0.5, 0.38, 0.36, 0.26, 0.5, 0.6, 2.2, 1.1, 0, 'head'], [0.75, 0.54, 0.1, 0.09, 0.65, 0.65, 8, 2.8, 0, 'arm'], [0.05, 0.62, 0.12, 0.22, 0.32, 0.68, 1.6, 1.4, 0], [0.95, 0.62, 0.12, 0.22, 0.68, 0.68, -1.6, 1.4, 0], [0.79, 0.86, 0.08, 0.05, 0.67, 0.82, 10, 2.1, 0]] },
  'hranik-hraje': { src: 'img/postavicky/hranik-dela.webp', eyes: [[0.345, 0.413, 0.03, 0.042], [0.542, 0.429, 0.034, 0.042]], parts: [
    [0.5, 0.36, 0.36, 0.24, 0.5, 0.58, 2.6, 1.3, 0, 'head'], [0.2, 0.64, 0.12, 0.14, 0.34, 0.64, 8, 3.4, 0, 'arm'], [0.95, 0.62, 0.12, 0.22, 0.68, 0.68, -1.8, 1.6, 0], [0.79, 0.86, 0.08, 0.05, 0.67, 0.82, 10, 2.3, 0]] },
  'hranik-troubi': { src: 'img/postavicky/hranik-napad.webp', hop: 1, parts: [
    [0.45, 0.32, 0.42, 0.28, 0.5, 0.55, 3, 2, 0, 'head'], [0.75, 0.66, 0.1, 0.08, 0.6, 0.63, -7, 3.6, 0, 'arm'], [0.95, 0.62, 0.12, 0.22, 0.68, 0.68, -2, 1.6, 0], [0.79, 0.86, 0.08, 0.05, 0.67, 0.82, 10, 2.4, 0]] },
  'hranik-posloucha': { src: 'img/postavicky/hranik-premysli.webp', eyes: [[0.326, 0.412, 0.03, 0.042], [0.541, 0.431, 0.036, 0.042]], parts: [
    [0.48, 0.36, 0.38, 0.26, 0.5, 0.6, 2.8, 0.9, 0, 'head'], [0.72, 0.73, 0.09, 0.08, 0.62, 0.66, 4, 1.4, 0, 'arm'], [0.95, 0.65, 0.12, 0.2, 0.68, 0.7, -1.6, 1.2, 0], [0.79, 0.86, 0.08, 0.05, 0.67, 0.82, 8, 1.9, 0]] },
  'hranik-spi': { src: 'img/postavicky/hranik-spi.webp', slow: 1, deep: 1, parts: [[0.86, 0.4, 0.16, 0.2, 0.7, 0.34, 3, 0.9, 0]] },
  claudie: { src: 'img/postavicky/claudie-stoji.webp', eyes: [[0.63, 0.29, 0.05, 0.056], [0.877, 0.264, 0.042, 0.054]], parts: [
    [0.68, 0.28, 0.36, 0.32, 0.56, 0.54, 3, 1.1, 0, 'head'], [0.09, 0.4, 0.15, 0.2, 0.2, 0.54, 11, 2.4, 0, 'arm']] },
  'claudie-sedi': { src: 'img/postavicky/claudie-dela.webp', eyes: [[0.308, 0.33, 0.058, 0.058], [0.671, 0.33, 0.058, 0.058]], parts: [
    [0.5, 0.3, 0.46, 0.32, 0.5, 0.58, 2.8, 1, 0, 'head'], [0.92, 0.68, 0.13, 0.14, 0.8, 0.76, 10, 2, 0]] },
  'claudie-skace': { src: 'img/postavicky/claudie-napad.webp', hop: 1, eyes: [[0.136, 0.25, 0.045, 0.058], [0.368, 0.308, 0.052, 0.06]], parts: [
    [0.3, 0.28, 0.36, 0.34, 0.42, 0.56, 3.4, 2, 0, 'head'], [0.9, 0.52, 0.16, 0.18, 0.76, 0.58, 12, 3.6, 0, 'arm'], [0.09, 0.82, 0.13, 0.12, 0.24, 0.72, 6, 3.2, 1]] },
  'claudie-premysli': { src: 'img/postavicky/claudie-premysli.webp', eyes: [[0.604, 0.298, 0.046, 0.052], [0.875, 0.265, 0.036, 0.05]], parts: [
    [0.68, 0.28, 0.36, 0.32, 0.56, 0.56, 3, 0.9, 0, 'head'], [0.09, 0.4, 0.14, 0.2, 0.19, 0.53, 9, 1.8, 0]] },
  'claudie-spi': { src: 'img/postavicky/claudie-spi.webp', slow: 1, deep: 1, parts: [[0.92, 0.76, 0.12, 0.24, 0.9, 0.52, 4, 0.9, 0]] },
  namornice: { src: 'img/postavicky/locht-stoji.webp', lash: '#4a3226', eyes: [[0.322, 0.326, 0.048, 0.038], [0.595, 0.334, 0.048, 0.038]], parts: [
    [0.5, 0.22, 0.48, 0.26, 0.5, 0.48, 2.2, 1.1, 0, 'head'], [0.38, 0.65, 0.3, 0.12, 0.5, 0.7, 1.6, 1.7, 0, 'arm'], [0.07, 0.51, 0.11, 0.08, 0.19, 0.4, 6, 1.6, 0], [0.9, 0.53, 0.11, 0.09, 0.8, 0.42, -6, 1.8, 1]] },
  'namornice-dela': { src: 'img/postavicky/locht-dela.webp', lash: '#4a3226', eyes: [[0.43, 0.33, 0.046, 0.038], [0.65, 0.33, 0.046, 0.038]], parts: [
    [0.52, 0.22, 0.46, 0.26, 0.5, 0.48, 2.2, 1.2, 0, 'head'], [0.82, 0.6, 0.2, 0.15, 0.62, 0.66, 2.6, 2.2, 0, 'arm'], [0.1, 0.53, 0.11, 0.09, 0.2, 0.42, 6, 1.6, 0], [0.3, 0.8, 0.08, 0.06, 0.31, 0.74, 5, 1.5, 0]] },
  'namornice-napad': { src: 'img/postavicky/locht-napad.webp', lash: '#4a3226', hop: 1, eyes: [[0.417, 0.322, 0.044, 0.038], [0.669, 0.34, 0.044, 0.038]], parts: [
    [0.6, 0.3, 0.32, 0.2, 0.55, 0.5, 2.6, 1.9, 0, 'head'], [0.18, 0.2, 0.26, 0.24, 0.28, 0.48, 5, 3.2, 0, 'arm'], [0.92, 0.55, 0.1, 0.09, 0.82, 0.42, -7, 2.4, 1], [0.9, 0.71, 0.1, 0.07, 0.76, 0.6, -5, 2.8, 0], [0.3, 0.8, 0.07, 0.06, 0.31, 0.74, 7, 2, 0]] },
  'namornice-premysli': { src: 'img/postavicky/locht-premysli.webp', lash: '#4a3226', eyes: [[0.314, 0.322, 0.046, 0.038], [0.592, 0.334, 0.046, 0.038]], parts: [
    [0.5, 0.22, 0.46, 0.26, 0.5, 0.48, 2.6, 0.8, 0, 'head'], [0.92, 0.53, 0.1, 0.09, 0.82, 0.42, -5, 1.3, 1], [0.64, 0.84, 0.07, 0.05, 0.63, 0.78, 5, 1.2, 0]] },
  'namornice-spi': { src: 'img/postavicky/locht-spi.webp', slow: 1, deep: 1, parts: [[0.75, 0.36, 0.09, 0.08, 0.64, 0.3, 4, 0.8, 0]] },
  // Průvodci zahrady, hvězdárny a majáku mají zatím jeden obrázek, nálady rozlišuje pohyb. Až přijdou další pózy, stačí změnit src, oči a části.
  zahradnice: { src: 'img/postavicky/beata-stoji.webp', lash: '#3a3420', eyes: [[0.353, 0.416, 0.056, 0.04], [0.605, 0.386, 0.056, 0.04]], parts: [
    [0.45, 0.27, 0.44, 0.33, 0.46, 0.53, 2.4, 1.1, 0, 'head'], [0.15, 0.56, 0.11, 0.1, 0.28, 0.61, 7, 2.6, 0, 'arm'], [0.83, 0.7, 0.16, 0.32, 0.72, 0.66, 1.6, 1.2, 0], [0.22, 0.77, 0.14, 0.1, 0.26, 0.69, 3, 1.6, 1]] },
  'zahradnice-dela': { src: 'img/postavicky/beata-dela.webp', lash: '#3a3420', eyes: [[0.432, 0.412, 0.054, 0.042], [0.659, 0.425, 0.046, 0.042]], parts: [
    [0.5, 0.27, 0.46, 0.33, 0.5, 0.53, 2.2, 1.2, 0, 'head'], [0.63, 0.73, 0.2, 0.12, 0.5, 0.64, 2.6, 1.8, 0, 'arm']] },
  'zahradnice-napad': { src: 'img/postavicky/beata-napad.webp', lash: '#3a3420', hop: 1, eyes: [[0.334, 0.388, 0.058, 0.042], [0.613, 0.394, 0.058, 0.042]], parts: [
    [0.5, 0.26, 0.4, 0.32, 0.5, 0.53, 3, 1.9, 0, 'head'], [0.09, 0.47, 0.13, 0.11, 0.25, 0.58, 8, 3.4, 0, 'arm'], [0.86, 0.5, 0.13, 0.1, 0.72, 0.58, -8, 3.4, 0, 'arm']] },
  'zahradnice-premysli': { src: 'img/postavicky/beata-premysli.webp', lash: '#3a3420', eyes: [[0.352, 0.41, 0.056, 0.04], [0.6, 0.386, 0.056, 0.04]], parts: [
    [0.45, 0.27, 0.44, 0.33, 0.46, 0.53, 2.6, 0.8, 0, 'head'], [0.83, 0.7, 0.16, 0.32, 0.72, 0.66, 1.4, 1, 0], [0.22, 0.77, 0.14, 0.1, 0.26, 0.69, 3, 1.4, 1]] },
  'zahradnice-spi': { src: 'img/postavicky/beata-spi.webp', slow: 1, deep: 1, parts: [[0.47, 0.28, 0.45, 0.32, 0.48, 0.58, 1.6, 0.8, 0]] },
  hvezdar: { src: 'img/postavicky/harry-stoji.webp', lid: '#bfdcea', lash: '#4a3226', eyes: [[0.402, 0.348, 0.046, 0.04], [0.641, 0.359, 0.046, 0.04]], parts: [
    [0.55, 0.24, 0.42, 0.28, 0.53, 0.5, 2.4, 1.1, 0, 'head'], [0.12, 0.54, 0.15, 0.17, 0.25, 0.66, 4, 1.8, 0, 'arm']] },
  'hvezdar-dela': { src: 'img/postavicky/harry-dela.webp', lid: '#bfdcea', lash: '#4a3226', eyes: [[0.574, 0.363, 0.048, 0.04], [0.574, 0.363, 0.048, 0.04]], parts: [
    [0.5, 0.26, 0.5, 0.3, 0.55, 0.52, 1.8, 0.9, 0, 'head']] },
  'hvezdar-napad': { src: 'img/postavicky/harry-napad.webp', lid: '#bfdcea', lash: '#4a3226', hop: 1, eyes: [[0.311, 0.353, 0.052, 0.04], [0.569, 0.361, 0.052, 0.04]], parts: [
    [0.5, 0.24, 0.46, 0.28, 0.47, 0.5, 3, 1.9, 0, 'head'], [0.07, 0.48, 0.13, 0.09, 0.1, 0.58, 7, 3.2, 0, 'arm']] },
  'hvezdar-premysli': { src: 'img/postavicky/harry-premysli.webp', lid: '#bfdcea', lash: '#4a3226', eyes: [[0.261, 0.34, 0.052, 0.042], [0.542, 0.357, 0.052, 0.042]], parts: [
    [0.48, 0.24, 0.46, 0.28, 0.45, 0.5, 2.4, 0.8, 0, 'head']] },
  'hvezdar-spi': { src: 'img/postavicky/harry-spi.webp', slow: 1, deep: 1, parts: [[0.46, 0.28, 0.32, 0.3, 0.46, 0.55, 1.6, 0.8, 0]] },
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
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- Kdo kreslí: vlákno stranou, nebo tahle stránka ----------
const live = new Set(); const skins = {}; const byId = new Map(); let count = 0;
let worker = null; let R = null; let busy = 0; // busy = kdy odešel snímek, na který se ještě čeká
const forget = (list) => { for (const p of list || Object.keys(skins)) if (skins[p]) skins[p].tex = skins[p].wait = null; };
const settle = (p, ok) => { const s = skins[p]; if (!s?.done) return; s.tex = ok; s.done(); s.done = s.wait = null; };
function here() { // vlákno selhalo: kreslí se tady, každá postavička potřebuje nové plátno
  worker?.terminate(); worker = null; busy = 0; const open = Object.keys(skins).filter((p) => skins[p].done); forget(); for (const d of byId.values()) d.renew(); for (const p of open) { const { done } = skins[p]; skins[p].done = null; prepare(p).then(done); }
}
// Vlákno se nejdřív vyzkouší. Do té doby (a když se neozve) jsou vidět obyčejné obrázky.
const side = new Promise((ok) => {
  if (typeof OffscreenCanvas === 'undefined' || !HTMLCanvasElement.prototype.transferControlToOffscreen || still()) { ok(); return; }
  const quit = () => { if (worker) here(); else w?.terminate(); ok(); }; let w = null; const timer = setTimeout(quit, 4000);
  try { w = new Worker(new URL('./puppet-worker.js', import.meta.url), { type: 'module' }); } catch { clearTimeout(timer); ok(); return; }
  w.onerror = () => { clearTimeout(timer); quit(); };
  w.onmessage = ({ data: m }) => {
    if ('probe' in m) { clearTimeout(timer); if (m.probe) worker = w; else w.terminate(); ok(); return; }
    if (worker !== w) return;
    if (m.ready) settle(m.ready, true); else if (m.failed) settle(m.failed, false);
    else if (m.lost) { busy = 0; forget(); } else if (m.drawn) { busy = 0; forget(m.dropped); for (const id of m.drawn) byId.get(id)?.shown(); }
  };
  w.postMessage({ probe: 1 });
});
const local = () => { if (!R || R.dead) { if (R) forget(); R = renderer((width, height) => h('canvas', { width, height })) || false; } return R; };

// Obrázek pózy; v paměti kreslicího plátna je k němu i dvojče se zavřenýma očima.
function skin(pose) {
  if (skins[pose]) return skins[pose];
  const s = (skins[pose] = { tex: false, img: new Image() });
  s.ready = new Promise((ok) => { s.img.onload = () => { s.ok = true; ok(); }; s.img.onerror = ok; }); s.img.src = POSES[pose].src;
  return s;
}
let line = Promise.resolve(); // bez vlákna se pózy chystají jedna po druhé: otevřené a zavřené oči každé v jiném snímku, aby se obraz nezasekl
function prepare(pose) {
  const s = skins[pose]; if (s.tex) return Promise.resolve(); if (s.wait) return s.wait;
  if (worker) { const { lid, lash, eyes } = POSES[pose]; s.wait = new Promise((ok) => { s.done = ok; }); worker.postMessage({ load: { pose, src: s.img.src, def: { lid, lash, eyes } } }); return s.wait; }
  const step = (f) => new Promise((ok) => requestAnimationFrame(() => { if (local()) f(); ok(); }));
  s.wait = line.then(() => s.img.decode?.().catch(() => {})).then(() => step(() => { R.open(pose, s.img); s.tex = true; })).then(() => { s.wait = null; });
  line = s.wait.then(() => step(() => R.shut(pose, s.img, s.img.naturalWidth, s.img.naturalHeight, POSES[pose])));
  return s.wait;
}
// Všechny postavičky kreslí jedna smyčka, asi třicetkrát za vteřinu. Vlákno dostane další snímek, až je s minulým hotové.
// Bez vlákna se střídají po skupinách, ať žádný snímek není o moc delší než ostatní.
let turn = 0; let slow = 0; let before = 0; let gap = 17; let sent = 0;
function tick(ms) {
  if (!live.size) { before = 0; return; }
  requestAnimationFrame(tick); const all = [...live]; let jobs = [];
  if (worker) {
    if (busy && ms - busy > 5000) { here(); return; } // vlákno zamrzlo
    if (busy || ms - sent < 30) return; sent = ms;
    jobs = all.map((d) => d.plan(ms)).filter(Boolean); if (!jobs.length) return;
    busy = ms; worker.postMessage({ jobs }); return;
  }
  if (before) gap += (Math.min(ms - before, 80) - gap) * 0.04; before = ms;
  if (gap > 26 && slow < 3) { slow++; gap = 17; } else if (gap < 17.6 && slow && Math.random() < 0.002) slow--; // zařízení nestíhá: každá postavička se kreslí méně často
  const groups = (live.size > 8 ? 3 : 2) + slow; turn = (turn + 1) % groups;
  all.forEach((d, i) => { if (i % groups === turn || ms - d.last > 90 + slow * 30) { const j = d.plan(ms); if (j) jobs.push(j); } });
  if (!jobs.length) return;
  if (!local()) { all.forEach((d) => d.lost()); return; }
  R.frame(jobs, (id) => byId.get(id)?.paper()); for (const j of jobs) byId.get(j.id)?.shown(); forget(R.tidy());
}
// Velikost a viditelnost hlásí prohlížeč sám, smyčka kvůli nim nemusí přepočítávat stránku.
const sizes = new ResizeObserver((l) => { for (const e of l) if (e.target.me) { e.target.me.w = e.contentRect.width; e.target.me.h = e.contentRect.height; } });
const seen = new IntersectionObserver((l) => { for (const e of l) e.target.me.seen = e.isIntersecting; }, { rootMargin: '80px' });

let finger = null; // kam se naposledy sáhlo: postavičky se tam podívají
addEventListener('pointerdown', (e) => { finger = { x: e.clientX, at: performance.now() }; }, true);

// Vrátí { el, pose(jméno), react(), talk(ano/ne) }. Velikost určuje CSS obrázku uvnitř el.
export function puppet(first, alt = '') {
  const img = h('img', { alt, draggable: 'false' }); let cv = h('canvas'); const el = h('span.pup', img, cv); let x = null; let given = false;
  let now = null; let cheerAt = -1e9; let talking = 0; let look = 0; let blink = 0; let nextBlink = 1500 + Math.random() * 3000; const seed = Math.random() * 9; let running = false; let t = 0; let cur = null; let room = null;
  const me = { id: ++count, last: 0, w: 0, h: 0, seen: true, plan, paper: () => (x ||= cv.getContext('2d')), shown: () => { if (running) el.classList.add('alive'); }, lost: () => el.classList.remove('alive'),
    renew: () => { el.classList.remove('alive'); const n = h('canvas'); cv.replaceWith(n); cv = n; x = null; given = false; } };
  img.me = el.me = me;
  async function pose(p) {
    const wear = () => { cur = p; img.src = POSES[p].src; if (s.img.naturalWidth) el.style.setProperty('--ar', s.img.naturalWidth / s.img.naturalHeight); };
    now = p; const s = skin(p); await s.ready; if (now !== p) return;
    if (!cur) wear(); await side; if (now !== p) return;
    const moves = !still() && s.ok && (worker || local());
    if (moves && running) { await prepare(p); if (now !== p) return; } // stará póza se hýbe, dokud není nová připravená
    if (cur !== p) wear();
    if (!moves || running) return;
    await prepare(p); if (now !== p || running) return;
    running = true; me.last = performance.now(); byId.set(me.id, me); sizes.observe(img); seen.observe(el); if (!live.size) requestAnimationFrame(tick); live.add(me);
  }
  function rest() { // obrazovka zmizela
    running = false; room = null; live.delete(me); byId.delete(me.id); sizes.unobserve(img); seen.unobserve(el); if (given) { worker?.postMessage({ gone: me.id }); me.renew(); }
  }
  function plan(ms) {
    const dt = ms - me.last;
    if (!el.isConnected) { if (dt > 1500) rest(); return null; }
    if (dt < 14) return null; me.last = ms; const s = skins[cur]; const { w, h: ht } = me; if (!me.seen || !s?.ok || !w || !ht) return null; // co není vidět, se nekreslí
    if (!s.tex) { prepare(cur); return null; }
    room ||= { dark: !!el.closest('.wm-sea'), shade: !!el.closest('.room-char') };
    const def = POSES[cur]; const joy = Math.max(0, 1 - (ms - cheerAt) / 1400); talking += ((el.dataset.talk ? 1 : 0) - talking) * 0.12;
    t += (Math.min(dt, 60) / 1000) * (1 + joy * 1.6) * (def.slow ? 0.8 : 1);
    if (finger && ms - finger.at < 2500 && !def.plant) { if (me.saw !== finger.at) { me.saw = finger.at; const r = img.getBoundingClientRect(); me.mid = r.left + r.width / 2; } look += (Math.max(-1, Math.min(1, (finger.x - me.mid) / 420)) - look) * 0.08; } else look *= 0.96;
    if (ms > nextBlink) { blink = ms + 130; nextBlink = ms + 2200 + Math.random() * 3600; if (Math.random() < 0.2) nextBlink = ms + 320; }
    const dpr = Math.min(2, devicePixelRatio || 1); const f = 1 + 2 * PAD; const W = Math.round(w * f * dpr); const H = Math.round(ht * f * dpr);
    // obrázek stojí dole uprostřed svého místa (object-fit: contain)
    const k = Math.min(w / s.img.naturalWidth, ht / s.img.naturalHeight); const iw = (s.img.naturalWidth * k) / w; const ih = (s.img.naturalHeight * k) / ht;
    const ell = new Float32Array(N * 4); const rot = new Float32Array(N * 3); const q = t + seed;
    for (let i = 0; i < N; i++) {
      const p = def.parts[i]; if (!p) { ell.set([-9, -9, 0.1, 0.1], i * 4); continue; }
      let a = p[6] * Math.sin(q * p[7] + p[8]) * (1 + joy * (p[9] === 'arm' ? 1.4 : 0.8));
      if (p[9] === 'head') a = a + look * 4.5 + talking * 2.2 * Math.sin(q * 5.3);
      ell.set(p.slice(0, 4), i * 4); rot.set([p[4], p[5], (a * Math.PI) / 180], i * 3);
    }
    if (worker && !given) { const canvas = cv.transferControlToOffscreen(); given = true; worker.postMessage({ id: me.id, canvas }, [canvas]); }
    return {
      id: me.id, pose: cur, W, H, ell, rot, asp: s.img.naturalWidth / s.img.naturalHeight, shut: !!(def.shut || ms < blink || (def.eyes && el.closest('.asleep'))), fix: def.still || [0, 0, 0, 0],
      box: [(PAD + (1 - iw) / 2) / f, (PAD + 1 - ih) / f, iw / f, ih / f],
      dim: room.dark && el.closest('.wm-night') ? 0.88 : 1, drop: room.shade ? 6 / (ht * f) : 0, // večer na ostrově a stín v pokoji; filtr v CSS by se počítal v každém snímku znovu
      breath: def.plant ? 0 : (def.deep ? 0.022 : 0.009) * Math.sin(q * (def.slow ? 1.3 : 2)) + 0.01 * talking * Math.sin(q * 9), sway: def.plant ? 0 : 0.012 * Math.sin(q * 0.9),
      hop: def.plant || def.slow ? 0 : Math.abs(Math.sin(q * 5)) * (joy * 0.055) + (def.hop ? 0.012 * def.hop * (1 + Math.sin(q * 3.4)) : 0),
    };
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
