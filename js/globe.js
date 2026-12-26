// Glóbus na plátně: koule, kterou jde otáčet prstem. Obrysy jsou v js/data/geo.js (zeměpisná délka a šířka).
import { h } from './ui.js';
import { GLOBE } from './data/geo.js';
import { PARTS } from './maps.js';

const RAD = Math.PI / 180; const INK = '#5b3a52';
const inside = (ring, x, y) => { let on = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = ring[i]; const [c, d] = ring[j]; if ((b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a) on = !on; } return on; };
// Na kterém světadílu bod leží; null = moře
export const partAt = (lon, lat) => Object.keys(GLOBE).find((k) => GLOBE[k].some((r) => inside(r, lon, lat) || inside(r, lon + 360, lat))) || null;

// colors = světadíly v barvách (jinak je pevnina zelená), tap(část nebo null, [délka, šířka]) = ťuknutí, moved(stupně) = kolik se otočilo
export function globe({ colors = false, tap = () => {}, moved = () => {}, start = [15, 25] } = {}) {
  const c = h('canvas', { width: 900, height: 900 }); const el = h('div.mj-globe', { role: 'img', 'aria-label': 'Glóbus' }, c, h('i.mj-axis')); const g = c.getContext('2d');
  let [lon, lat] = start; let speed = 0; let tick = 0; let marks = []; let glow = null; let wait = false; const R = 430; const M = 450;
  const place = (x, y) => { const a = (x - lon) * RAD; const b = y * RAD; const t = lat * RAD; const cb = Math.cos(b); return [cb * Math.sin(a), Math.sin(b) * Math.cos(t) - cb * Math.cos(a) * Math.sin(t), Math.sin(b) * Math.sin(t) + cb * Math.cos(a) * Math.cos(t)]; };
  function draw() {
    wait = false; g.clearRect(0, 0, 900, 900); g.save(); g.beginPath(); g.arc(M, M, R, 0, 7); g.clip();
    const sea = g.createRadialGradient(330, 300, 60, M, M, R); sea.addColorStop(0, '#b5e0ec'); sea.addColorStop(0.6, '#7dbdd3'); sea.addColorStop(1, '#4b8fb0'); g.fillStyle = sea; g.fillRect(0, 0, 900, 900);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; // síť poledníků a rovnoběžek
    for (let i = 0; i < 12; i++) { g.beginPath(); for (let y = -80; y <= 80; y += 8) { const p = place(i * 30, y); p[2] > 0 ? g.lineTo(M + p[0] * R, M - p[1] * R) : g.moveTo(M + p[0] * R, M - p[1] * R); } g.stroke(); }
    for (let y = -60; y <= 60; y += 30) { g.beginPath(); for (let x = 0; x <= 360; x += 6) { const p = place(x, y); p[2] > 0 ? g.lineTo(M + p[0] * R, M - p[1] * R) : g.moveTo(M + p[0] * R, M - p[1] * R); } g.stroke(); }
    const shapes = Object.entries(GLOBE).map(([k, rings]) => { const p = new Path2D(); for (const r of rings) { let seen = false; const pts = r.map(([x, y]) => { const q = place(x, y); if (q[2] >= 0) { seen = true; return q; } const n = Math.hypot(q[0], q[1]) || 1; return [q[0] / n, q[1] / n]; }); if (!seen) continue; pts.forEach((q, i) => (i ? p.lineTo(M + q[0] * R, M - q[1] * R) : p.moveTo(M + q[0] * R, M - q[1] * R))); p.closePath(); } return [k, p]; });
    g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 8; for (const [, p] of shapes) g.stroke(p); // nejdřív linka, potom výplň: hranice uvnitř zmizí
    for (const [k, p] of shapes) { const f = k === glow ? '#ffe37a' : colors ? PARTS[k].color : k === 'an' ? '#fbfdff' : '#8cc37b'; g.fillStyle = g.strokeStyle = f; g.lineWidth = 2; g.fill(p); g.stroke(p); }
    g.globalCompositeOperation = 'soft-light'; const light = g.createRadialGradient(300, 260, 30, M, M, R); light.addColorStop(0, 'rgba(255,255,255,.75)'); light.addColorStop(0.55, 'rgba(255,255,255,0)'); light.addColorStop(1, 'rgba(40,20,80,.6)'); g.fillStyle = light; g.fillRect(0, 0, 900, 900); g.restore();
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.arc(M, M, R, 0, 7); g.stroke();
    for (const [x, y, color] of marks) { const p = place(x, y); if (p[2] < 0.05) continue; const X = M + p[0] * R; const Y = M - p[1] * R; g.lineWidth = 7; g.beginPath(); g.moveTo(X, Y); g.lineTo(X, Y - 46); g.stroke(); g.fillStyle = color; g.beginPath(); g.arc(X, Y - 58, 20, 0, 7); g.fill(); g.stroke(); }
  }
  const redraw = () => { if (!wait) { wait = true; requestAnimationFrame(draw); } };
  let drag = null; const scale = () => 57 / (el.clientWidth * 0.478 || 1);
  el.addEventListener('pointerdown', (e) => { if (el.off) return; e.preventDefault(); drag = { id: e.pointerId, x: e.clientX, y: e.clientY, way: 0 }; if (!spinning) speed = 0; try { el.setPointerCapture(e.pointerId); } catch (err) { /* už je pryč */ } });
  el.addEventListener('pointermove', (e) => { if (!drag || drag.id !== e.pointerId || spinning) return; const dx = e.clientX - drag.x; const dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.way += Math.hypot(dx, dy); if (drag.way < 8) return; lon -= dx * scale(); lat = Math.max(-75, Math.min(75, lat + dy * scale())); speed = -dx * scale(); moved(Math.abs(dx * scale())); redraw(); });
  const up = (e) => { if (!drag || drag.id !== e.pointerId) return; const { way } = drag; drag = null; if (way >= 8 || e.type === 'pointercancel') { if (!spinning) coast(); return; } const at = unplace(e); if (at || spinning) tap(at && partAt(...at), at); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  function unplace(e) { const r = c.getBoundingClientRect(); const x = ((e.clientX - r.left) / r.width * 900 - M) / R; const y = -((e.clientY - r.top) / r.height * 900 - M) / R; const q = x * x + y * y; return q > 1 ? null : where(x, y, Math.sqrt(1 - q)); }
  function where(x, y, z) { const t = lat * RAD; const la = Math.asin(y * Math.cos(t) + z * Math.sin(t)); const lo = lon + Math.atan2(x, z * Math.cos(t) - y * Math.sin(t)) / RAD; return [((lo + 540) % 360 + 360) % 360 - 180, la / RAD]; }
  function coast() { const my = ++tick; const f = () => { if (my !== tick || drag || spinning || !el.isConnected || Math.abs(speed) < 0.05) return; lon += speed; moved(Math.abs(speed)); speed *= 0.95; redraw(); requestAnimationFrame(f); }; f(); }
  let spinning = false;
  redraw();
  return {
    el, redraw,
    get at() { return [((lon + 540) % 360 + 360) % 360 - 180, lat]; },
    colors(on) { colors = on; redraw(); }, glow(k) { glow = k; redraw(); }, marks(l) { marks = l; redraw(); },
    // točí se sám, dokud ho někdo nezastaví; stop() vrátí místo uprostřed
    spin(v = 5) { spinning = true; const my = ++tick; let last = performance.now(); const f = (t) => { if (my !== tick || !el.isConnected) return; lon += v * Math.min(3, (t - last) / 16.7); last = t; draw(); requestAnimationFrame(f); }; requestAnimationFrame(f); },
    stop() { spinning = false; tick++; speed = 0; lon = ((lon + 540) % 360 + 360) % 360 - 180; redraw(); return [lon, lat]; },
    set(x, y) { lon = x; lat = y; redraw(); },
    go(x, y, ms = 900) { const my = ++tick; spinning = false; speed = 0; const a = lon; const b = lat; const d = ((x - a + 540) % 360 + 360) % 360 - 180; const from = performance.now(); return new Promise((ok) => { const f = (t) => { if (my !== tick) return ok(false); const k = Math.max(0, Math.min(1, (t - from) / ms)); const q = k * k * (3 - 2 * k); lon = a + d * q; lat = b + (y - b) * q; draw(); if (k < 1 && el.isConnected) requestAnimationFrame(f); else ok(k >= 1); }; requestAnimationFrame(f); }); },
  };
}
