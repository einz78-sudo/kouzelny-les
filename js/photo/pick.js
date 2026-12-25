// Výběr věci na fotce: ťuknutí najde celou věc (MediaPipe magic_touch, licence Apache 2.0 ve vendor/vyber/),
// obtažení dokola vybere, co je uvnitř. Vše běží v iPadu. Verze 0.10.21 nic nikam nehlásí; novější MediaPipe ano, proto ji neaktualizovat.
import { parts } from './lines.js';

const HOME = new URL('../../vendor/vyber/', import.meta.url);
let tool = null;
export const loadPicker = () => (tool ||= (async () => {
  const { InteractiveSegmenter } = await import(new URL('vision.js', HOME).href);
  return InteractiveSegmenter.createFromOptions({ wasmLoaderPath: new URL('vision_wasm_internal.js', HOME).href, wasmBinaryPath: new URL('vision_wasm_internal.wasm', HOME).href },
    { baseOptions: { modelAssetPath: new URL('magic_touch.tflite', HOME).href, delegate: 'CPU' }, outputCategoryMask: false, outputConfidenceMasks: true });
})().catch((e) => { tool = null; throw e; }));

function span(m, w) { let x0 = w; let y0 = 1e9; let x1 = 0; let y1 = 0; for (let i = 0; i < m.length; i++) if (m[i]) { const x = i % w; const y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return [x0, y0, x1, y1]; }
const area = (m) => { let s = 0; for (let i = 0; i < m.length; i++) s += m[i]; return s; };
// Věc pod bodem (podíly 0–1) jako maska 0/1; null = splývá s okolím.
function at(seg, canvas, x, y) {
  const r = seg.segment(canvas, { keypoint: { x, y } }); const c = r.confidenceMasks[0]; const w = c.width; const h = c.height; const m = Uint8Array.from(c.getAsFloat32Array(), (v) => (v > 0.5 ? 1 : 0)); r.close();
  let rim = 0; for (let i = 0; i < w; i++) rim += m[i] + m[(h - 1) * w + i]; for (let i = 0; i < h; i++) rim += m[i * w] + m[i * w + w - 1];
  const s = area(m) / m.length; return s < 0.002 || (s > 0.4 && rim / (2 * (w + h)) > 0.3) ? null : m;
}
export async function pickAt(canvas, x, y) { return at(await loadPicker(), canvas, x, y); }

// Obtažená smyčka: když uvnitř leží jasně ohraničená věc, vezme se přesně ona, jinak celý vnitřek smyčky.
export async function pickInside(canvas, loop) {
  const w = canvas.width; const h = canvas.height; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true });
  x.beginPath(); loop.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * w, b * h)); x.closePath(); x.fill();
  const d = x.getImageData(0, 0, w, h).data; const L = new Uint8Array(w * h); let cx = 0; let cy = 0; for (let i = 0; i < L.length; i++) if (d[i * 4 + 3] > 127) { L[i] = 1; cx += i % w; cy += (i / w) | 0; }
  const n = area(L); if (n < w * h * 0.003) return null; cx /= n; cy /= n;
  const seg = await loadPicker().catch(() => null); L.loose = true; // obrys je jen tak přesný, jak se obtáhl
  if (!seg) return L;
  const U = new Uint8Array(w * h);
  const seeds = [[cx, cy], ...[0.125, 0.375, 0.625, 0.875].map((t) => { const p = loop[Math.floor(t * loop.length)]; return [(p[0] * w + cx) / 2, (p[1] * h + cy) / 2]; })];
  for (const [a, b] of seeds) { const q = Math.round(b) * w + Math.round(a); if (!L[q] || U[q]) continue; const m = at(seg, canvas, a / w, b / h); if (!m) continue; let out = 0; let all = 0; for (let i = 0; i < m.length; i++) if (m[i]) { all++; if (!L[i]) out++; } if (out < all * 0.2) for (let i = 0; i < m.length; i++) U[i] |= m[i]; }
  // Největší souvislý kus musí smyčku skoro vyplnit; kdyby z věci chyběla půlka (bílá hračka na bílé dece), platí smyčka.
  const p = parts(U, w, h); let big = 0; p.size.forEach((s, i) => { if (s > (p.size[big] || 0)) big = i; }); if (!big) return L;
  const B = new Uint8Array(w * h); for (let i = 0; i < B.length; i++) B[i] = p.lab[i] === big ? 1 : 0;
  const [a, b, c1, d1] = span(B, w); const [e, f, g, k] = span(L, w); return p.size[big] > n * 0.45 && (c1 - a) > (g - e) * 0.8 && (d1 - b) > (k - f) * 0.8 ? B : L;
}
