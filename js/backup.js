// Záloha pro rodiče: jeden soubor ZIP s postupem ve hře a se všemi obrázky z galerie, a vrácení zpátky.
// Nic se nikam neposílá, soubor si rodič uloží sám. ZIP je bez komprese, aby se obrázky daly otevřít i bez hry.
// Uvnitř: postup.json, obrazky.json (co ke kterému obrázku patří), obrazky/*.png hotové k prohlížení, data/* pro hru.
import { h, setRich } from './ui.js';
import { S, save, today, exportState, parseBackup, restoreState } from './state.js';
import { listPics, listGone, getPic, savePic } from './pictures.js';
import { nav } from './nav.js';

// ---- ZIP ----
const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
function crc32(bytes) { let c = -1; for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
const bytesOf = async (blob) => new Uint8Array(await blob.arrayBuffer());

// Obrázky se čtou po jednom a do souboru se skládají odkazem, ať iPadu nedojde paměť.
export async function zip(files, step = () => {}) {
  const now = new Date(); const time = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1); const day = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  const parts = []; const index = []; let at = 0;
  for (const [i, [name, blob]] of files.entries()) {
    const path = new TextEncoder().encode(name); const crc = crc32(await bytesOf(blob));
    const common = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 6, time, true); v.setUint16(o + 8, day, true); v.setUint32(o + 10, crc, true); v.setUint32(o + 14, blob.size, true); v.setUint32(o + 18, blob.size, true); v.setUint16(o + 22, path.length, true); };
    const head = new DataView(new ArrayBuffer(30)); head.setUint32(0, 0x04034b50, true); common(head, 4);
    const entry = new DataView(new ArrayBuffer(46)); entry.setUint32(0, 0x02014b50, true); entry.setUint16(4, 20, true); common(entry, 6); entry.setUint32(42, at, true);
    parts.push(head, path, blob); index.push(entry, path); at += 30 + path.length + blob.size; step(i + 1, files.length);
  }
  const size = index.reduce((n, p) => n + p.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, size, true); end.setUint32(16, at, true);
  return new Blob([...parts, ...index, end], { type: 'application/zip' });
}

// Vrátí Map název → funkce, která soubor přečte a ověří. Umí i ZIP, který Mac rozbalil a někdo ho zase zabalil (komprese, složka navíc).
export async function unzip(file) {
  const tail = await bytesOf(file.slice(Math.max(0, file.size - 65557))); const t = new DataView(tail.buffer);
  let e = tail.length - 22; while (e >= 0 && t.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) return null;
  const from = t.getUint32(e + 16, true); const dir = await bytesOf(file.slice(from, from + t.getUint32(e + 12, true))); const v = new DataView(dir.buffer);
  const out = new Map();
  for (let p = 0; p + 46 <= dir.length && v.getUint32(p, true) === 0x02014b50;) {
    const [method, crc, packed, len, extra, note, at] = [v.getUint16(p + 10, true), v.getUint32(p + 16, true), v.getUint32(p + 20, true), v.getUint16(p + 28, true), v.getUint16(p + 30, true), v.getUint16(p + 32, true), v.getUint32(p + 42, true)];
    const name = new TextDecoder().decode(dir.subarray(p + 46, p + 46 + len)); p += 46 + len + extra + note;
    if (name.includes('__MACOSX')) continue;
    out.set(name, async (type = '') => {
      const l = new DataView(await file.slice(at, at + 30).arrayBuffer()); const start = at + 30 + l.getUint16(26, true) + l.getUint16(28, true);
      let blob = file.slice(start, start + packed);
      if (method === 8) blob = await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
      const bytes = await bytesOf(blob); if (crc32(bytes) !== crc) throw new Error(`Poškozený soubor ${name}`);
      return new Blob([bytes], { type });
    });
  }
  return out;
}

// ---- Obrázky ----
const canvasBlob = (cv) => new Promise((res, rej) => { cv.toBlob((b) => (b ? res(b) : rej(new Error('Obrázek se nepovedlo převést'))), 'image/png'); });
const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
// Obrázek i s obrysy omalovánky, jak visí na stěně.
async function finished(pic) {
  if (!pic.page && !pic.lines) return pic.blob;
  const own = URL.createObjectURL(pic.blob); const lines = pic.lines ? URL.createObjectURL(pic.lines) : `img/omalovanky/${pic.page}.webp`;
  try {
    const [a, b] = await Promise.all([load(own), load(lines)]);
    const cv = h('canvas', { width: a.naturalWidth, height: a.naturalHeight }); const c = cv.getContext('2d');
    c.drawImage(a, 0, 0); c.globalCompositeOperation = 'multiply'; c.drawImage(b, 0, 0, cv.width, cv.height);
    const out = await canvasBlob(cv); cv.width = cv.height = 0; return out;
  } finally { URL.revokeObjectURL(own); if (pic.lines) URL.revokeObjectURL(lines); }
}
const dayOf = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const two = (n) => String(n).padStart(2, '0');
const json = (x) => new Blob([typeof x === 'string' ? x : JSON.stringify(x)], { type: 'application/json' });

export async function makeBackup(step) {
  const pics = (await listPics()).reverse(); const files = [['postup.json', json(exportState())]]; const list = [];
  for (const [i, p] of pics.entries()) {
    const n = two(i + 1); const rest = { ...p }; const kept = {};
    for (const k of ['blob', 'thumb', 'lines']) { if (p[k] instanceof Blob) { kept[k] = { file: `data/${n}-${k}`, type: p[k].type }; files.push([kept[k].file, p[k]]); } delete rest[k]; }
    list.push({ ...rest, files: kept });
    if (p.page || p.lines) { try { files.push([`obrazky/${n} ${dayOf(p.made)}.png`, await finished(p)]); } catch (e) { /* bez obrysů: v data/ obrázek je */ } }
    step?.(i + 1, pics.length);
  }
  // Obrázek bez obrysů stačí v souboru jednou, rovnou ve složce k prohlížení.
  for (const [i, p] of pics.entries()) if (!p.page && !p.lines) { const name = `obrazky/${two(i + 1)} ${dayOf(p.made)}.png`; files.find(([f]) => f === `data/${two(i + 1)}-blob`)[0] = name; list[i].files.blob.file = name; }
  files.splice(1, 0, ['obrazky.json', json({ version: 1, pics: list })]);
  return { blob: await zip(files), count: pics.length };
}

// Co v souboru je. Stará záloha (.json) má jen postup.
export async function readBackup(file) {
  if (/\.json$/i.test(file.name)) { const state = parseBackup(await file.text()); return state && { state, pics: [] }; }
  const all = await unzip(file); if (!all) return null;
  const root = [...all.keys()].find((k) => k === 'obrazky.json' || k.endsWith('/obrazky.json'))?.slice(0, -'obrazky.json'.length); if (root === undefined) return null;
  const read = (name, type) => { const f = all.get(root + name); if (!f) throw new Error(`Chybí ${name}`); return f(type); };
  const meta = JSON.parse(await (await read('obrazky.json')).text()); if (meta?.version !== 1 || !Array.isArray(meta.pics)) return null;
  let state = null; try { state = parseBackup(await (await read('postup.json')).text()); } catch (e) { /* jen obrázky */ }
  const pics = meta.pics.filter((p) => p?.id !== undefined && p.files?.blob).map(({ files, ...p }) => ({ id: p.id, at: p.at, get: async () => {
    const out = { ...p }; for (const k of ['blob', 'thumb', 'lines']) if (files[k]) out[k] = await read(files[k].file, /^image\//.test(files[k].type) ? files[k].type : 'image/png'); return out;
  } }));
  return { state, pics };
}
// Které obrázky ze zálohy v iPadu chybí nebo jsou tam starší. Novější se nikdy nepřepíšou a nic se nemaže.
export async function missing(pics) {
  const bin = new Map((await listGone()).map((p) => [p.id, p])); // co je v koši, vrátí se na stěnu, a to v novější podobě
  pics = pics.map((p) => { const b = bin.get(p.id); return b && (b.at || 0) > (p.at || 0) ? { ...p, get: async () => { const { gone, ...rest } = b; return rest; } } : p; });
  const here = new Map((await listPics()).map((p) => [p.id, p.at || 0])); return pics.filter((p) => !here.has(p.id) || here.get(p.id) < (p.at || 0)); }

// ---- Rodičovský koutek ----
// Na iPadu nabídne uložit do Fotek nebo Souborů, na počítači soubor stáhne. true = uloženo, false = zrušeno.
async function give(files) {
  if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files })) { try { await navigator.share({ files }); return true; } catch (e) { if (e.name === 'AbortError') return false; throw e; } }
  for (const f of files) { const a = h('a', { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); if (files.length > 1) await new Promise((r) => { setTimeout(r, 250); }); }
  return true;
}
const many = (n, one, few, lots) => `${n} ${n === 1 ? one : n > 1 && n < 5 ? few : lots}`;
const pictures = (n) => many(n, 'obrázek', 'obrázky', 'obrázků');
const size = (b) => (b < 1e6 ? `${Math.max(1, Math.round(b / 1e3))} kB` : `${Math.round(b / 1e6)} MB`);

// Příprava chvíli trvá a iPad dovolí uložit jen hned po ťuknutí, proto má tlačítko dva kroky: připravit a uložit.
function twoStep(label, prepare, done) {
  let ready = null; let busy = false; const b = h('button.btn'); const reset = () => { ready = null; setRich(b, label()); };
  b.addEventListener('click', async () => {
    if (busy) return; busy = true;
    try {
      if (ready) { if (await give(ready)) { done?.(); reset(); } } else {
        setRich(b, 'Připravuju…'); ready = await prepare((i, n) => setRich(b, `Připravuju ${i} z ${n}…`));
        setRich(b, `💾 Hotovo, uložit (${size(ready.reduce((s, f) => s + f.size, 0))})`);
      }
    } catch (e) { ready = null; setRich(b, 'Nepovedlo se. Zkusit znovu'); }
    busy = false;
  });
  reset(); return [b, reset];
}

export async function backupPanel() {
  const s = S(); const pics = await listPics().catch(() => []); const small = (...t) => h('p.bk-note', ...t);
  const last = h('b'); const showLast = () => { last.textContent = s.settings.backupAt ? new Date(`${s.settings.backupAt}T12:00`).toLocaleDateString('cs-CZ') : 'ještě nikdy'; }; showLast();
  const [all] = twoStep(() => '💾 Uložit zálohu', async (step) => { const { blob } = await makeBackup(step); return [new File([blob], `kouzelny-ostrov-${today()}.zip`, { type: 'application/zip' })]; },
    () => { s.settings.backupAt = today(); save(); showLast(); });

  // Vrácení: obrázky a postup zvlášť, ať si rodič kvůli obrázkům nepřepíše postup.
  const out = h('div.bk-found'); const file = h('input', { type: 'file', accept: '.zip,.json,application/zip,application/json' });
  file.addEventListener('change', async () => {
    const f = file.files[0]; if (!f) return; out.replaceChildren('Čtu zálohu…');
    const data = await readBackup(f).catch(() => null); if (!data) { out.replaceChildren('Tenhle soubor není záloha hry, nebo je poškozený.'); return; }
    const rows = []; const add = await missing(data.pics).catch(() => []);
    if (add.length) {
      const b = h('button.btn', { onclick: async () => {
        b.disabled = true; let ok = 0; let full = false;
        for (const [i, p] of add.entries()) {
          setRich(b, `Vracím ${i + 1} z ${add.length}…`);
          let pic = null; try { pic = await p.get(); } catch (e) { continue; } // poškozený obrázek se přeskočí
          try { await savePic(pic); ok++; } catch (e) { full = true; break; }
        }
        b.replaceWith(h('div', `Vráceno: ${pictures(ok)}. ${full ? 'Na další už v iPadu není místo.' : ok < add.length ? `Poškozené v záloze: ${add.length - ok}.` : 'Visí zase v galerii.'}`));
      } }, `Vrátit do galerie ${pictures(add.length)}`); rows.push(b);
    } else if (data.pics.length) rows.push(h('div', 'Všechny obrázky ze zálohy už v galerii jsou.'));
    if (data.state) {
      const n = Object.values(data.state.nodes).filter((x) => x.stars).length; let sure = false;
      const b = h('button.btn', { style: 'background:#ffd9d9', onclick: () => {
        if (!sure) { sure = true; b.textContent = 'Současný postup se ztratí. Přepsat?'; setTimeout(() => { sure = false; b.textContent = label; }, 5000); return; }
        restoreState(data.state); nav.start();
      } }); const label = `Přepsat postup zálohou (${many(n, 'splněný úkol', 'splněné úkoly', 'splněných úkolů')})`; b.textContent = label; rows.push(b);
    }
    out.replaceChildren(...rows);
  });

  // Jednotlivé obrázky do Fotek, na tisk nebo pro babičku.
  const chosen = new Set(); const nameOf = (p) => `obrazek-${dayOf(p.made)}-${two(pics.length - pics.indexOf(p))}.png`;
  const [one, resetOne] = twoStep(() => (chosen.size ? `💾 Uložit ${pictures(chosen.size)}` : 'Ťukněte na obrázky, které chcete uložit'), async (step) => {
    const files = []; const list = [...chosen]; for (const [i, p] of list.entries()) { files.push(new File([await finished((await getPic(p.id)) || p)], nameOf(p), { type: 'image/png' })); step(i + 1, list.length); } return files;
  });
  const sync = () => { resetOne(); one.disabled = !chosen.size; };
  const grid = h('div.bk-pics', ...pics.map((p) => {
    const url = URL.createObjectURL(p.thumb || p.blob); const img = h('img', { src: url, alt: '', onload: () => URL.revokeObjectURL(url) });
    const b = h('button', { 'aria-pressed': 'false', 'aria-label': `Obrázek z ${new Date(p.made).toLocaleDateString('cs-CZ')}`, onclick: () => { if (chosen.has(p)) chosen.delete(p); else chosen.add(p); b.setAttribute('aria-pressed', String(chosen.has(p))); sync(); } }, img); return b;
  })); sync();

  return [h('h3', 'Záloha'), h('div.panel',
    h('p', `V jednom souboru je postup ve hře${pics.length ? ` a ${pictures(pics.length)} z galerie` : ', obrázky v galerii zatím nejsou'}. Poslední záloha: `, last), all,
    small('Když se hra smaže z plochy iPadu, zmizí i postup a obrázky. Soubor si uložte třeba do Souborů, hra ho nikam neposílá. Nahrávky, diktáty a obrázky v koši v něm nejsou.'),
    h('label.bk-file', 'Vrátit ze zálohy:', file), out),
  ...(pics.length ? [h('h3', 'Obrázky z galerie'), h('div.panel', grid, one)] : [])];
}
