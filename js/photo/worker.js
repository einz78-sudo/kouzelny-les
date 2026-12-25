// Počítá obrysy mimo hlavní vlákno, aby se obrazovka nezasekla.
import { convert } from './convert.js';
self.onmessage = async (e) => {
  try { const r = await convert(e.data); self.postMessage({ n: e.data.n, r }, [r.ink.a.buffer]); } catch (err) { self.postMessage({ n: e.data.n, error: String(err) }); }
};
