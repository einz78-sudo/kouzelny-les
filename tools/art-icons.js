// Obrázky technik v Akademii umění (js/data/academy.js). Každý je v poli 300 × 300 a leží v kulatém rámečku. Vykreslí tools/bake.js.
import { draw, vol, box, line, at, shadow, el, lin } from '../js/art.js';

const turn = (x, y, r, s, body) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;
const dot = (x, y, r, c, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
const shine = (d, w = 5, o = 0.65) => line(d, '#fff', w, o);
// štětec špičkou dolů v bodě 0,0; pastelka taky
const brush = (c) => vol('M-7-200Q0-212 7-200L10-78H-10Z', '#c98f62', { w: 5 }) + vol(box(-13, -84, 26, 34, 5), '#c9d2de', { w: 5 }) + vol('M-13-52H13Q22-26 0 4Q-22-26-13-52Z', c, { w: 6 });
const pencil = (c) => vol('M-15-190H15V-42L0 0L-15-42Z', c, { w: 6, tex: line('M-5-190V-44M6-190V-44', '#fff', 3, 0.4) }) + vol('M-15-44Q-8-50 0-44Q8-50 15-44L0 0Z', '#f6d7a8', { w: 4 }) + `<path d="M-5-15L0 0L5-15Z" fill="${c}"/>` + vol(box(-15, -206, 30, 20, 6), '#ff9dbd', { w: 4 });
const drop = (x, y, s, c) => at(x, y, s, vol('M0-30Q20-4 18 8Q14 24 0 24Q-14 24-18 8Q-20-4 0-30Z', c, { w: 5 }) + shine('M-8 4Q-8 12-2 15', 4));
const tube = (c) => vol('M-20-96H20L17-14H-17Z', '#f4f1fa', { w: 6, tex: `<rect x="-24" y="-72" width="48" height="36" fill="${c}"/>` }) + vol(box(-25, -110, 50, 18, 4), '#d5cfe4', { w: 4 }) + vol(box(-10, -16, 20, 16, 3), c, { w: 4 });

const ICONS = {
  // miska, ve které se žlutá a modrá mění v zelenou
  mix: () => shadow(150, 252, 112, 16) + vol(el(150, 164, 122, 100), '#ffffff', { w: 14 }) + `<ellipse cx="150" cy="158" rx="98" ry="76" fill="#eef1f9" stroke="#b9c3dc" stroke-width="4"/>` +
    vol('M72 160Q70 104 142 98Q214 96 228 150Q210 124 166 134Q124 146 128 176Q96 200 72 160Z', '#ffd428', { w: 9 }) + vol('M228 150Q236 212 164 224Q92 228 72 160Q96 190 134 182Q176 172 172 140Q210 124 228 150Z', '#3f8be8', { w: 9 }) +
    vol('M172 138Q196 160 172 184Q144 200 126 178Q118 152 142 140Q160 130 172 138Z', '#e8483a', { w: 7 }) + shine('M92 138Q104 116 134 112') + shine('M190 206Q208 196 214 178', 5, 0.5) + turn(158, 168, 34, 0.86, brush('#e8483a')) + drop(48, 62, 0.8, '#ffd428'),
  // dvě žluté tuby, jedna modrá a na talířku žlutozelená, stejně jako v předvedení
  more: () => shadow(150, 266, 112, 14) + vol(el(150, 212, 128, 62), '#ffffff', { w: 12 }) + `<ellipse cx="150" cy="206" rx="106" ry="46" fill="#eef1f9" stroke="#b9c3dc" stroke-width="4"/>` + vol(el(150, 206, 84, 34), '#a9cf45', { w: 8 }) + shine('M88 200Q104 184 130 180', 5) +
    `<path d="M92 140Q96 176 112 196" stroke="#ffd428" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M150 128V190" stroke="#ffd428" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M208 140Q204 176 188 196" stroke="#3f8be8" stroke-width="15" fill="none" stroke-linecap="round"/>` +
    turn(90, 140, -20, 1.04, tube('#ffd428')) + turn(150, 126, 0, 1.04, tube('#ffd428')) + turn(210, 140, 20, 1.04, tube('#3f8be8')),
  // vějíř destiček od tmavé ke světlé
  shade: () => at(150, 250, 0.84, shadow(0, 6, 90, 12) + ['#1f3a70', '#2c62b4', '#3f8be8', '#8fc0f6', '#dcecfd'].map((c, i) => turn(0, 0, -48 + i * 24, 1, vol(box(-31, -214, 62, 190, 12), '#fff6e4', { w: 6 }) + vol(box(-22, -204, 44, 138, 7), c, { w: 7 }) + shine('M-13-194V-120', 4, 0.45))).join('') + vol(el(0, -12, 17), '#f2c84e', { w: 5 })),
  // půl slunce, půl sněhová vločka
  warm: () => { const half = (d, c, tex) => vol(d, c, { w: 12, tex });
    const rays = [105, 135, 165, 195, 225, 255].map((a) => { const t = (a * Math.PI) / 180; return `M${150 + Math.cos(t) * 74} ${150 + Math.sin(t) * 74}L${150 + Math.cos(t) * 104} ${150 + Math.sin(t) * 104}`; }).join('');
    const arm = [-90, -54, -18, 18, 54, 90].map((a) => { const t = (a * Math.PI) / 180; const p = (r, w = 0) => `${150 + Math.cos(t + w) * r} ${150 + Math.sin(t + w) * r}`; return `M150 150L${p(100)}M${p(62)}L${p(84, 0.24)}M${p(62)}L${p(84, -0.24)}`; }).join('');
    return half('M150 22A128 128 0 0 0 150 278Z', '#ff9a3c', `<path d="M20 214Q60 184 100 210T160 206V290H20Z" fill="#e8583a" opacity=".75"/>`) + half('M150 22A128 128 0 0 1 150 278Z', '#7fcbf0', `<path d="M140 222Q190 190 226 216T290 206V290H140Z" fill="#f3fbff"/>`) +
      line(rays, '#ffe27a', 12) + vol('M150 88A62 62 0 0 0 150 212Z', '#ffd428', { w: 8 }) + dot(122, 142, 5.5, '#5b3a52') + line('M112 168Q128 184 148 180', '#5b3a52', 5) + line(`${arm}`, '#ffffff', 9) + line('M150 24V276', '#5b3a52', 5); },
  // celé slunce a celá vločka: cedule v lekci Teplé a studené a přepínač sady barev v editoru
  slunce: () => line(Array.from({ length: 12 }, (_, i) => { const t = (i * Math.PI) / 6; return `M${150 + Math.cos(t) * 92} ${150 + Math.sin(t) * 92}L${150 + Math.cos(t) * 124} ${150 + Math.sin(t) * 124}`; }).join(''), '#5b3a52', 26) +
    line(Array.from({ length: 12 }, (_, i) => { const t = (i * Math.PI) / 6; return `M${150 + Math.cos(t) * 92} ${150 + Math.sin(t) * 92}L${150 + Math.cos(t) * 124} ${150 + Math.sin(t) * 124}`; }).join(''), '#ff9a3c', 16) + vol(el(150, 150, 80), '#ffd428', { w: 12 }) + dot(124, 140, 7, '#5b3a52') + dot(176, 140, 7, '#5b3a52') + line('M122 168Q150 196 178 168', '#5b3a52', 6) + dot(106, 164, 10, '#ff9a8a', 0.8) + dot(194, 164, 10, '#ff9a8a', 0.8),
  vlocka: () => { const arms = Array.from({ length: 6 }, (_, i) => { const t = ((i * 60 - 90) * Math.PI) / 180; const p = (r, w = 0) => `${150 + Math.cos(t + w) * r} ${150 + Math.sin(t + w) * r}`; return `M150 150L${p(118)}M${p(66)}L${p(98, 0.32)}M${p(66)}L${p(98, -0.32)}`; }).join('');
    return line(arms, '#5b3a52', 28) + line(arms, '#8fd4f4', 18) + line(arms, '#ffffff', 5, 0.7) + vol(el(150, 150, 22), '#c8ecfb', { w: 5 }); },
  // koule stínovaná tužkou
  hatch: () => `<path d="M60 246Q150 214 256 244Q222 272 140 270Q82 268 60 246Z" fill="#8f7fae" opacity=".55"/>` + line('M96 250L130 236M122 260L166 236M156 264L204 238M192 262L234 242', '#5b3a52', 4, 0.6) +
    vol(el(138, 154, 96), '#f4edf9', { w: 6, tex: `<path d="M236 96Q250 210 150 250Q84 258 58 214Q146 236 190 174Q214 130 204 82Z" fill="#a690c8" opacity=".55"/>` + line('M84 232L222 94M106 244L238 112M134 250L240 144M166 246L240 172M70 214L196 88', '#5b3a52', 5, 0.7) + line('M150 236L236 210M166 220L238 190M184 200L238 172', '#5b3a52', 4, 0.55) }) + shine('M78 128Q88 98 116 88', 11, 0.95) + turn(204, 126, 38, 0.76, pencil('#6a7fe0')),
  // kočka složená z trojúhelníků, kruhu a oválu
  shapes: () => shadow(146, 268, 92, 12) + line('M208 234Q264 222 246 166', '#2a2233', 25) + line('M208 234Q264 222 246 166', '#f2a24a', 16) + vol('M146 138L222 264H70Z', '#64aee6', { w: 10 }) +
    vol('M78 84L82 14L136 48Z', '#e8583a', { w: 7 }) + vol('M214 84L210 14L156 48Z', '#e8583a', { w: 7 }) + vol(el(146, 104, 74, 70), '#ffd05a', { w: 11 }) + dot(120, 98, 9, '#5b3a52') + dot(172, 98, 9, '#5b3a52') + dot(123, 95, 3, '#fff') + dot(175, 95, 3, '#fff') + vol('M136 116H156L146 128Z', '#ff7eb0', { w: 3, sw: 4 }) + line('M146 128V136M146 136Q134 148 124 138M146 136Q158 148 168 138M58 112L92 116M60 134L92 128M234 112L200 116M232 134L200 128', '#5b3a52', 4) +
    vol(box(92, 236, 34, 34, 5), '#8cc152', { w: 5 }) + vol(box(166, 236, 34, 34, 5), '#8cc152', { w: 5 }),
  // sklenice s vodou a rozpitá skvrna
  water: () => `<path d="M22 216Q8 168 58 160Q72 118 118 138Q160 118 176 160Q216 172 196 216Q190 258 132 248Q92 276 66 250Q30 252 22 216Z" fill="#f29bb8" opacity=".55"/><path d="M46 212Q40 178 80 174Q104 146 134 164Q170 168 164 204Q160 236 118 232Q62 246 46 212Z" fill="#a070e0" opacity=".5"/><path d="M80 206Q84 184 110 184Q140 186 136 206Q124 222 102 220Q84 220 80 206Z" fill="#5a7fe0" opacity=".55"/>` + dot(28, 138, 9, '#f29bb8', 0.6) + dot(48, 116, 6, '#a070e0', 0.6) + dot(208, 258, 8, '#f29bb8', 0.6) +
    turn(196, 196, 20, 0.94, brush('#a070e0')) + vol('M138 104H270L258 256Q204 270 150 256Z', '#e4f3fb', { w: 9, tex: `<path d="M130 150Q170 138 204 150T280 148V280H130Z" fill="#8cc8f0" opacity=".8"/><path d="M176 280Q168 210 196 190Q226 176 222 224Q220 250 240 280Z" fill="#a070e0" opacity=".45"/>` }) + line('M144 150Q174 140 204 150T264 148', '#fff', 5, 0.9) + shine('M156 122L162 226', 7, 0.7),
  // strom z barevných teček
  dots: () => { const c = []; const P = ['#8cc152', '#5fae5a', '#f2c84e', '#f29a3c', '#e8583a', '#bfe07a']; let k = 0;
    for (let r = 0; r < 5; r++) for (let i = 0; i < (r ? r * 6 : 1); i++) { const a = (i / (r * 6 || 1)) * 6.283 + r * 0.5; c.push(dot(150 + Math.cos(a) * r * 24, 118 + Math.sin(a) * r * 21, 9.5 - (k % 3), P[(k * 5 + r) % 6])); k++; }
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) c.push(dot(138 + x * 13 + (y % 2) * 3, 206 + y * 12, 6.5, ['#9a6238', '#c98f62', '#7a4a2e'][(x + y) % 3]));
    for (let i = 0; i < 22; i++) c.push(dot(40 + i * 10.6, 266 + (i % 3) * 7 - 5, 7, ['#6bb56e', '#8cc152', '#4b9a5c'][i % 3])); for (const [x, y] of [[36, 44], [56, 30], [250, 40], [268, 60], [32, 74], [262, 26]]) c.push(dot(x, y, 7, '#8fc8f0')); c.push(dot(52, 246, 8, '#f29bb8'), dot(246, 242, 8, '#a070e0')); return c.join(''); },
  // zrcátko, ze kterého se směje obličej
  faces: () => shadow(150, 282, 70, 10) + turn(150, 150, 14, 1, vol(box(-15, 70, 30, 78, 13), '#c98f62', { w: 7 }) + vol(el(0, -28, 108, 112), '#e8a04a', { w: 10 }) + vol(el(0, -28, 86, 90), '#d6eefb', { w: 6 }) + `<path d="M-62-62Q-44-96-10-104" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".9"/>` +
    vol(el(0, -20, 62, 60), '#ffd45e', { w: 8, sw: 4 }) + dot(-23, -30, 8, '#5b3a52') + dot(23, -30, 8, '#5b3a52') + line('M-36-52Q-24-62-12-54M12-54Q24-62 36-52', '#5b3a52', 5) + `<path d="M-30 -4H30Q24 24 0 24T-30 -4Z" fill="#a8405a" stroke="#5b3a52" stroke-width="4" stroke-linejoin="round"/>` + dot(-44, -8, 8, '#f08a5a', 0.6) + dot(44, -8, 8, '#f08a5a', 0.6)),
  // list a jeho otisk
  print: () => { const leaf = 'M0 118Q-78 52-52-34Q-38-84 0-116Q38-84 52-34Q78 52 0 118Z'; const veins = 'M0 140V-96M0-54L-28-78M0-54L28-78M0-14L-46-46M0-14L46-46M0 30L-54-4M0 30L54-4M0 72L-40 42M0 72L40 42';
    return turn(98, 158, -16, 1, `<path d="${leaf}" fill="#8cc152" opacity=".55"/>` + line(veins, '#fffdf8', 6, 0.95) + [[-30, -20], [22, 10], [-14, 62], [30, -44], [-36, 24], [10, 92]].map(([x, y]) => dot(x, y, 5, '#fffdf8', 0.8)).join('')) + turn(200, 146, 18, 1, line('M0 110V150', '#2a2233', 13) + line('M0 110V150', '#5f8f3e', 6) + vol(leaf, '#58ad5a', { w: 13, tex: line(veins, '#2f7a43', 5, 0.75) }) + shine('M-36-14Q-34-52-10-80', 6, 0.5)); },
  // motýl, obě půlky stejné
  mirror: () => { const wing = vol('M8-6C22-96 118-116 122-48C124 4 66 22 8 8Z', '#f29bb8', { w: 12, tex: `<ellipse cx="86" cy="-52" rx="24" ry="20" fill="#ffd428"/><circle cx="86" cy="-52" r="10" fill="#e8583a"/><circle cx="44" cy="-20" r="9" fill="#fff" opacity=".85"/>` }) + vol('M8 10C70 12 112 48 88 88C62 116 16 74 8 18Z', '#a98be6', { w: 10, tex: '<circle cx="62" cy="62" r="15" fill="#8fd0f5"/><circle cx="34" cy="34" r="7" fill="#fff" opacity=".85"/>' });
    return line('M150 14V290', '#5b3a52', 5, 0.55).replace('<path', '<path stroke-dasharray="14 13"') + at(150, 154, 1.02, wing) + `<g transform="translate(150 154) scale(-1.02 1.02)">${wing}</g>` + vol('M150 100Q165 128 158 196Q150 230 142 196Q135 128 150 100Z', '#8a5632', { w: 6 }) + vol(el(150, 94, 15), '#8a5632', { w: 5 }) + line('M144 82Q132 56 114 54M156 82Q168 56 186 54', '#5b3a52', 5) + dot(114, 54, 6, '#5b3a52') + dot(186, 54, 6, '#5b3a52'); },
};
export const iconArt = Object.fromEntries(Object.entries(ICONS).map(([k, f]) => [k, () => draw('-10 -10 320 320', f)]));
