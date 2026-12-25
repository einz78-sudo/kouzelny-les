// Počítá obrysy mimo hlavní vlákno, aby se obrazovka nezasekla.
import { convert } from './convert.js';
import { loadNet } from './net.js';
self.onmessage = async (e) => {
  if (e.data.warm) { loadNet().catch(() => {}); return; } // síť se načte předem, než si dítě vybere, co chce malovat
  try { const r = await convert(e.data); self.postMessage({ n: e.data.n, r }, r.ink ? [r.ink.a.buffer] : []); } catch (err) { self.postMessage({ n: e.data.n, error: String(err) }); }
};
