// Postavičky se kreslí tady, mimo hlavní vlákno hry, takže pohyb nikdy nezdrží ťuknutí ani posouvání.
import { renderer } from './puppet-gl.js';

const make = (w, h) => new OffscreenCanvas(w, h);
const targets = new Map(); let R = null;

async function load({ pose, src, def }) {
  try {
    const r = await fetch(src); if (!r.ok) throw new Error(r.status);
    const img = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'premultiply' });
    if (!R || R.dead) R = renderer(make);
    R.open(pose, img); R.shut(pose, img, img.width, img.height, def); img.close?.(); postMessage({ ready: pose });
  } catch { postMessage({ failed: pose }); }
}
// Zkouška nanečisto: umí tohle zařízení ve vlákně kreslit přes WebGL a přenést obraz do obyčejného plátna?
async function probe() {
  const dot = make(8, 8); const d = dot.getContext('2d'); d.fillStyle = '#f00'; d.fillRect(0, 0, 8, 8);
  const img = await createImageBitmap(await dot.convertToBlob({ type: 'image/png' }), { premultiplyAlpha: 'premultiply' });
  R = renderer(make); if (!R) return false;
  const x = make(8, 8).getContext('2d'); R.open('probe', img);
  R.frame([{ id: 0, pose: 'probe', W: 8, H: 8, box: [0, 0, 1, 1], asp: 1, breath: 0, sway: 0, hop: 0, dim: 1, fix: [0, 0, 0, 0], ell: new Float32Array(24).fill(0.1).map((v, i) => (i % 4 < 2 ? -9 : v)), rot: new Float32Array(18) }], () => x);
  const [r, , , a] = x.getImageData(4, 4, 1, 1).data; return r > 200 && a > 200;
}
onmessage = async ({ data: m }) => {
  if (m.probe) { let ok = false; try { ok = await probe(); } catch { /* neumí */ } postMessage({ probe: ok }); return; }
  if (m.canvas) { targets.set(m.id, m.canvas.getContext('2d')); return; }
  if (m.gone) { targets.delete(m.gone); return; }
  if (m.load) { load(m.load); return; }
  if (m.jobs) {
    if (!R || R.dead) { R = null; postMessage({ lost: true }); return; }
    R.frame(m.jobs, (id) => targets.get(id)); postMessage({ drawn: m.jobs.map((j) => j.id), dropped: R.tidy() });
  }
};
