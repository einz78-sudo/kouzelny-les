// Pocity do lekcí Jak se cítím a Co mi pomůže: jméno, barva a výraz obličeje (hodnoty pro face() v js/faces.js).
import { draw } from './art.js';
import { face, CALM } from './faces.js';

export const FEEL = {
  radost: { name: 'radost', c: '#ffd45e', f: { out: -0.35, inn: -0.35, lid: 0.05, c: 0.95, o: 0.5 } }, teseni: { name: 'těšení', c: '#ffb067', f: { out: -0.7, inn: -0.6, lid: 0, c: 0.8, o: 0.2 } }, klid: { name: 'klid', c: '#9fd3a0', f: { out: 0, inn: 0, lid: 0.35, c: 0.45, o: 0 } },
  smutek: { name: 'smutek', c: '#7fa8e0', f: { out: 0.35, inn: -0.75, lid: 0.35, c: -0.85, o: 0 } }, zklamani: { name: 'zklamání', c: '#a9b4c8', f: { out: 0.25, inn: -0.35, lid: 0.45, c: -0.5, o: 0 } }, vztek: { name: 'vztek', c: '#e8584a', f: { out: -0.55, inn: 0.85, lid: 0.22, c: -0.6, o: 0 } },
  strach: { name: 'strach', c: '#a07ae0', f: { out: -0.2, inn: -0.95, lid: 0, c: -0.45, o: 0.35 } }, stud: { name: 'stud', c: '#f29bb8', f: { out: 0.15, inn: -0.45, lid: 0.55, c: -0.2, o: 0 } },
};
export const mixFace = (a, b, k) => Object.fromEntries(Object.keys(CALM).map((q) => [q, a[q] + (b[q] - a[q]) * k])); // k = 0 je a, 1 je b
export const facePic = (who, f) => draw('-40 -110 380 420', () => face(who, f), 'width="100%" height="100%"');
export { CALM };
