// Omalovánka z fotky: vyfotit věc, ťuknout na ni (nebo ji obtáhnout), vybrat z náhledů styl a malovat.
// Fotka zůstává jen v paměti téhle obrazovky: nikam se neposílá a ani neukládá, uloží se jen čáry.
import { h, show } from '../ui.js';
import { speak, sfx, stop } from '../speech.js';
import { nav } from '../nav.js';
import { puppet } from '../puppet.js';
import { academy } from '../academy.js';
import { save } from '../state.js';
import { SIDE, convert } from '../photo/convert.js';
import { mugDemo } from '../photo/demo.js';
import { INK, drawFace } from '../photo/face.js';
import { loadPicker, pickAt, pickInside } from '../photo/pick.js';

const W = 2048; const H = 1536; const EDGE = 80; // papír a volný okraj
const STYLES = ['Omalovánka', 'Kresba', 'Skica'];
const canvas = (w, ht) => h('canvas', { width: w, height: ht });

// Převod běží ve workeru; kde to nejde, spočítá se přímo tady.
function converter() {
  let w = null; const wait = new Map(); let n = 0;
  const here = async (job) => convert(job);
  const fail = () => { w = null; for (const [, [job, res, rej]] of wait) here(job).then(res, rej); wait.clear(); };
  try { w = new Worker(new URL('../photo/worker.js', import.meta.url), { type: 'module' }); w.onerror = fail; w.onmessage = (e) => { const q = wait.get(e.data.n); if (!q) return; wait.delete(e.data.n); if (e.data.error) q[2](new Error(e.data.error)); else q[1](e.data.r); }; } catch (e) { w = null; }
  return { run: (job) => (w ? new Promise((res, rej) => { job.n = ++n; wait.set(n, [job, res, rej]); w.postMessage(job); }) : here(job)), warm: () => w?.postMessage({ warm: true }), stop: () => { w?.terminate(); w = null; wait.clear(); } };
}

export function photoScreen() {
  stop();
  let photo = null; let small = null; // fotka (delší strana do 1600) a její zmenšenina pro výběr
  let picks = []; let face = []; let order = []; let busy = false; let round = 0; let conv = null;
  const doll = puppet('napad', 'Muchomůrka'); const text = h('span'); let last = '';
  const say = (pose, t) => { last = t; doll.pose(pose); text.textContent = t; doll.talk(true); return speak(t, 'muchomurka').then(() => { if (last === t) doll.talk(false); }); };
  const guide = h('div.ph-guide', h('button.ph-girl', { 'aria-label': 'Muchomůrka', onclick: () => { sfx.tap(); doll.react(); say('postoj', last); } }, doll.el), h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); say('postoj', last); } }, '🔊'), text));
  const stage = h('div.ph-stage'); const tools = h('div.ph-tools');
  const back = h('button.icon-btn', { 'aria-label': 'Zpět', onclick: () => { sfx.tap(); goBack(); } }, '⬅️'); let goBack = leave;
  const again = h('button.icon-btn.ph-again', { 'aria-label': 'Ukázat znovu', hidden: true, onclick: () => { sfx.tap(); demo(); } }, '🔁');
  const screen = h('div.screen.ptscr.phscr', h('div.ph-top', back, h('h2', 'Omalovánka z fotky'), again), stage, h('div.ph-side', guide, tools));
  function free() { for (const c of [photo, small]) if (c) c.width = c.height = 0; photo = small = null; picks = []; face = []; order = []; }
  function leave(go = nav.gallery) { round++; stop(); conv?.stop(); conv = null; free(); go(); }
  const alive = (r) => r === round && screen.isConnected;

  // ---- 1. Fotka ----
  // Poprvé to Muchomůrka předvede na svém hrnečku; přeskočit jde kdykoli a tlačítkem nahoře se pustí znovu.
  async function demo() {
    const r = ++round; stop(); again.hidden = true; goBack = leave;
    const done = () => { stop(); academy().photo = 1; save(); first(); };
    tools.replaceChildren(h('button.btn', { onclick: () => { sfx.tap(); done(); } }, 'Přeskočit ukázku ➜'));
    await mugDemo({ stage, say, alive: () => alive(r), names: STYLES }); if (alive(r)) done();
  }
  function first() {
    round++; again.hidden = false; busy = false; free(); goBack = leave;
    const input = (camera) => h('input', { type: 'file', accept: 'image/*', ...(camera ? { capture: 'environment' } : {}), hidden: '', onchange: (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) open(f); } });
    const big = (icon, label, camera) => { const i = input(camera); return h('div.ph-way', i, h('button.ph-big', { onclick: () => { sfx.tap(); i.click(); } }, h('i', icon), h('b', label))); };
    stage.replaceChildren(h('div.ph-ways', big('📷', 'Vyfotit', true), big('🖼️', 'Vybrat fotku', false))); tools.replaceChildren();
    say('napad', 'Teď ty! Vyfoť jednu věc, třeba hračku. Polož ji na něco, co má jinou barvu než ona.');
  }
  async function open(file) {
    const r = ++round; const u = URL.createObjectURL(file); const img = new Image();
    try {
      img.src = u; await img.decode(); if (!alive(r)) return;
      const k = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight)); free();
      photo = canvas(Math.round(img.naturalWidth * k), Math.round(img.naturalHeight * k)); const c = photo.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(img, 0, 0, photo.width, photo.height);
      const s = 1024 / Math.max(photo.width, photo.height); small = canvas(Math.round(photo.width * s), Math.round(photo.height * s)); const c2 = small.getContext('2d', { willReadFrequently: true }); c2.imageSmoothingQuality = 'high'; c2.drawImage(photo, 0, 0, small.width, small.height);
      choose();
    } catch (e) { if (alive(r)) say('premysli', 'Tuhle fotku se mi nepovedlo otevřít. Zkus jinou.'); } finally { URL.revokeObjectURL(u); }
  }

  // ---- 2. Co se má malovat: ťuknutí přidá celou věc, obtažení to, co je uvnitř ----
  function choose() {
    const r = ++round; busy = false; again.hidden = true; goBack = first; loadPicker().catch(() => {}); (conv ||= converter()).warm();
    const w = small.width; const ht = small.height; const view = canvas(w, ht); const c = view.getContext('2d'); view.className = 'ph-photo'; let loop = null; let id = null; let kind = null; let fresh = null;
    const undo = h('button.btn.ph-undo', { 'aria-label': 'O krok zpět', onclick: () => { if (busy) return; sfx.pop(); (order.pop() === 'face' ? face : picks).pop(); if (!picks.length) set(null); paint(); } }, '↩️');
    const next = h('button.btn.green', { onclick: () => { if (busy || !picks.length) return; sfx.tap(); lines(); } }, '✏️ Udělat obrysy');
    // Oči a čumák: ťuknutí je přidá, tažením od středu se zvětší.
    const eye = h('button.btn', { onclick: () => toggle('eye') }, '👀 Oči'); const nose = h('button.btn', { onclick: () => toggle('nose') }, '👃 Čumák');
    function set(k) { kind = k; eye.classList.toggle('on', k === 'eye'); nose.classList.toggle('on', k === 'nose'); }
    function toggle(k) { if (busy || !picks.length) return; sfx.tap(); set(kind === k ? null : k); if (kind) say('postoj', k === 'eye' ? 'Kde to má oči? Ťukni na každé oko.' : 'Kde to má čumák? Ťukni na něj.'); }
    let size = 0; // velikost vybrané věci
    function sum() { const m = new Uint8Array(w * ht); for (const p of picks) for (let i = 0; i < m.length; i++) m[i] |= p[i]; return m; }
    const veil = canvas(w, ht); const v = veil.getContext('2d');
    function paint() {
      if (picks.length) { const m = sum(); const d = v.createImageData(w, ht); let x0 = w; let x1 = 0; let y0 = ht; let y1 = 0; for (let i = 0; i < m.length; i++) if (m[i]) { const x = i % w; const y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } size = Math.max(x1 - x0, y1 - y0); for (let i = 0; i < m.length; i++) if (!m[i]) { d.data[i * 4] = 243; d.data[i * 4 + 1] = 230; d.data[i * 4 + 2] = 247; d.data[i * 4 + 3] = 205; } v.putImageData(d, 0, 0); } else v.clearRect(0, 0, w, ht);
      undo.disabled = next.disabled = eye.disabled = nose.disabled = !picks.length; draw();
    }
    function draw() {
      if (!photo) return; c.drawImage(small, 0, 0); c.drawImage(veil, 0, 0); for (const q of face) drawFace(c, q); if (!loop || loop.length < 2) return;
      c.lineJoin = c.lineCap = 'round'; for (const [col, s] of [['#fff', 14], ['#d9607f', 8]]) { c.strokeStyle = col; c.lineWidth = s; c.beginPath(); loop.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x * w, y * ht)); c.stroke(); }
    }
    const at = (e) => { const b = view.getBoundingClientRect(); return [Math.min(0.999, Math.max(0, (e.clientX - b.left) / b.width)), Math.min(0.999, Math.max(0, (e.clientY - b.top) / b.height))]; };
    view.addEventListener('pointerdown', (e) => { e.preventDefault(); if (busy || loop) return; id = e.pointerId; try { view.setPointerCapture(id); } catch (err) { /* prst už je pryč */ } if (kind) { const [x, y] = at(e); fresh = { kind, x: x * w, y: y * ht, r: size * 0.042 }; face.push(fresh); order.push('face'); sfx.pop(); draw(); return; } loop = [at(e)]; });
    view.addEventListener('pointermove', (e) => { if (fresh && e.pointerId === id) { const [x, y] = at(e); const l = Math.hypot(x * w - fresh.x, y * ht - fresh.y); if (l > size * 0.03) { fresh.r = Math.min(size * 0.16, l); draw(); } return; } if (!loop || e.pointerId !== id) return; loop.push(at(e)); draw(); });
    view.addEventListener('pointercancel', () => { loop = fresh = null; draw(); });
    view.addEventListener('pointerup', async (e) => {
      if (fresh && e.pointerId === id) { fresh = null; return; }
      if (!loop || e.pointerId !== id) return; const L = loop; const [x, y] = L[0]; const far = Math.max(...L.map(([a, b]) => Math.hypot((a - x) * w, (b - y) * ht)));
      busy = true; view.classList.add('busy'); const wait = setTimeout(() => { if (alive(r)) say('maluje', 'Chystám si tužku, chvilku počkej.'); }, 900);
      await new Promise((ok) => { setTimeout(ok, 30); });
      let m = null; let trouble = false;
      try { m = far < w * 0.035 ? await pickAt(small, x, y) : await pickInside(small, L); } catch (err) { trouble = true; }
      clearTimeout(wait); if (!alive(r)) return; loop = null; busy = false; view.classList.remove('busy');
      if (m) { picks.push(m); order.push('pick'); sfx.pop(); paint(); say('postoj', 'Vidím to! Má to oči? Ťukni na Oči a ukaž mi je. Nebo rovnou udělej obrysy.'); } else {
        draw(); say('premysli', trouble ? 'Teď to na ťuknutí nepoznám. Obtáhni to dokola prstem nebo tužkou.' : 'Tohle mi splývá s okolím. Obtáhni to dokola prstem nebo tužkou.');
      }
    });
    for (const t of ['touchstart', 'touchmove']) view.addEventListener(t, (e) => e.preventDefault(), { passive: false });
    stage.replaceChildren(view); tools.replaceChildren(h('div.ph-face', eye, nose, undo), next); paint();
    choose.mask = sum; say('postoj', picks.length ? 'Můžeš výběr ještě změnit.' : 'Ťukni na to, co chceš malovat. Nebo to obtáhni dokola.');
  }

  // ---- 3. Styl: tři náhledy vlastní fotky ----
  async function lines() {
    const r = ++round; goBack = choose; conv ||= converter();
    const m = choose.mask(); const w = small.width; const ht = small.height; let x0 = w; let y0 = ht; let x1 = 0; let y1 = 0;
    // smítka stranou nesmí výřez zvětšit: hranice se berou tam, kde je v řádku nebo sloupci víc bodů
    const col = new Uint32Array(w); const row = new Uint32Array(ht); for (let i = 0; i < m.length; i++) if (m[i]) { col[i % w]++; row[(i / w) | 0]++; }
    col.forEach((v, i) => { if (v > 5) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); } }); row.forEach((v, i) => { if (v > 5) { y0 = Math.min(y0, i); y1 = Math.max(y1, i); } });
    if (x1 <= x0 || y1 <= y0) { picks = []; face = []; order = []; choose(); return; }
    x0 = Math.max(0, x0 - 16); y0 = Math.max(0, y0 - 16); x1 = Math.min(w, x1 + 16); y1 = Math.min(ht, y1 + 16);
    const cw = x1 - x0; const ch = y1 - y0; const f = photo.width / w; const fit = Math.min((W - 2 * EDGE) / cw, (H - 2 * EDGE) / ch);
    const maskC = canvas(w, ht); const md = maskC.getContext('2d').createImageData(w, ht); for (let i = 0; i < m.length; i++) md.data[i * 4 + 3] = m[i] * 255; maskC.getContext('2d').putImageData(md, 0, 0);
    const done = []; const ready = []; let dots = []; let level = 0; // dots = tmavé oči hračky, najde je kresba a použije je i omalovánka
    const loose = picks.some((p) => p.loose);
    const sheet = canvas(W, H); sheet.className = 'ph-photo ph-paper'; const c = sheet.getContext('2d');
    const make = (l) => (done[l] ||= (async () => {
      const a = SIDE[l] / Math.max(cw, ch); const tw = Math.max(64, Math.floor((cw * a) / 8) * 8); const th = Math.max(64, Math.floor((ch * a) / 8) * 8);
      const t = canvas(tw, th); const q = t.getContext('2d', { willReadFrequently: true }); q.imageSmoothingQuality = 'high';
      q.drawImage(photo, x0 * f, y0 * f, cw * f, ch * f, 0, 0, tw, th); const rgba = q.getImageData(0, 0, tw, th).data;
      q.clearRect(0, 0, tw, th); q.drawImage(maskC, x0, y0, cw, ch, 0, 0, tw, th); const al = q.getImageData(0, 0, tw, th).data; const mask = new Float32Array(tw * th); for (let i = 0; i < mask.length; i++) mask[i] = al[i * 4 + 3] / 255;
      const k = (cw * fit) / tw; const zones = face.map((q) => [((q.x - x0) * tw) / cw, ((q.y - y0) * th) / ch, ((q.r * tw) / cw) * 1.4]); if (!l) for (const q of dots) zones.push([q.x / k, q.y / k, (Math.max(q.a, q.b) * 1.35) / k]);
      const { ink, lines: strokes, spots, edge } = await conv.run({ rgba, mask, w: tw, h: th, k, level: l, loose, zones });
      if (l === 1) dots = spots; const out = canvas(W, H); const o = out.getContext('2d'); const X = Math.round((W - tw * k) / 2); const Y = Math.round((H - th * k) / 2);
      if (ink) { const d = o.createImageData(ink.W, ink.H); for (let i = 0; i < ink.a.length; i++) { d.data[i * 4] = 74; d.data[i * 4 + 1] = 48; d.data[i * 4 + 2] = 66; d.data[i * 4 + 3] = ink.a[i]; } o.putImageData(d, X, Y); }
      const onPaper = face.map((q) => ({ kind: q.kind, x: (q.x - x0) * fit + X, y: (q.y - y0) * fit + Y, r: q.r * fit }));
      o.globalCompositeOperation = 'destination-out'; for (const q of onPaper) { o.beginPath(); o.arc(q.x, q.y, q.r * 1.3, 0, 7); o.fill(); } o.globalCompositeOperation = 'source-over';
      o.strokeStyle = INK; o.lineJoin = o.lineCap = 'round'; for (const [set, wide] of [[strokes || [], 9], [edge, ink ? 10 : 12]]) { o.lineWidth = wide; for (const p of set) { o.beginPath(); p.pts.forEach(([a1, b1], i) => o[i ? 'lineTo' : 'moveTo'](a1 + X, b1 + Y)); if (p.closed) o.closePath(); o.stroke(); } }
      if (l < 2) for (const q of dots) { o.fillStyle = INK; o.beginPath(); o.ellipse(X + q.x, Y + q.y, q.a, q.b, 0, 0, 7); o.fill(); o.fillStyle = '#fff'; o.beginPath(); o.arc(X + q.x - q.a * 0.3, Y + q.y - q.b * 0.35, Math.min(q.a, q.b) * 0.3, 0, 7); o.fill(); }
      for (const q of onPaper) drawFace(o, q);
      return out;
    })());
    const small3 = STYLES.map(() => canvas(480, 360));
    const btns = STYLES.map((name, l) => h('button.ph-style.wait', { 'aria-label': name, disabled: true, onclick: () => { sfx.tap(); pick(l); } }, small3[l], h('b', name)));
    const go = h('button.btn.green', { onclick: async () => {
      if (go.disabled) return; go.disabled = true; sfx.tap(); const out = ready[level]; const blob = await new Promise((res) => { out.toBlob(res, 'image/png'); });
      if (!alive(r)) return; if (!blob) { go.disabled = false; return; } leave(() => nav.paint(null, { lines: blob, photo: Date.now() }));
    } }, '🎨 Malovat');
    const blank = (x) => { x.fillStyle = '#fffdf8'; x.fillRect(0, 0, x.canvas.width, x.canvas.height); };
    function pick(l) { level = l; btns.forEach((b, i) => b.classList.toggle('on', i === l)); blank(c); c.drawImage(ready[l], 0, 0); sheet.classList.remove('busy'); go.disabled = false; }
    blank(c); sheet.classList.add('busy'); go.disabled = true; stage.replaceChildren(h('div.ph-pick', sheet, h('div.ph-styles', ...btns))); tools.replaceChildren(go);
    say('maluje', 'Kreslím ti tři obrázky.');
    for (const l of [1, 0, 2]) { // kresba první, najde oči i pro omalovánku
      try { const out = await make(l); if (!alive(r)) return; ready[l] = out; const x = small3[l].getContext('2d'); blank(x); x.imageSmoothingQuality = 'high'; for (const [dx, dy] of [[0, 0], [1.4, 0], [0, 1.4], [1.4, 1.4]]) x.drawImage(out, dx, dy, 480, 360); btns[l].disabled = false; btns[l].classList.remove('wait'); if (!l) pick(0); } catch (e) { if (!alive(r)) return; btns[l].hidden = true; }
    }
    if (!ready.some(Boolean)) { sheet.classList.remove('busy'); say('premysli', 'Tohle se mi nepovedlo nakreslit. Zkus jinou fotku.'); return; }
    if (!ready[level]) pick(ready.findIndex(Boolean));
    say('napad', 'Hotovo! Který se ti líbí? Ťukni na něj.');
  }

  show(screen); if (academy().photo) first(); else demo();
}
