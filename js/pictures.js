// Obrázky z Kouzelné galerie. Ukládají se jen v iPadu (IndexedDB), nikam se neposílají.
// Obrázek: { id, blob (PNG v plné velikosti), thumb (malý JPEG na stěnu), made, at, page (omalovánka ze hry) nebo lines + photo (obrysy z fotky jako PNG a číslo té omalovánky), gone (kdy šel do koše) }
const DB = 'kouzelna-galerie';
const memory = new Map(); // náhradní úložiště, když prohlížeč IndexedDB nedovolí (soukromé okno, náhled)
let opened = null;

function db() {
  opened ||= new Promise((res) => {
    try {
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore('pics', { keyPath: 'id' });
      r.onsuccess = () => { r.result.onclose = () => { opened = null; }; res(r.result); };
      r.onerror = () => res(null);
    } catch (e) { res(null); }
  });
  return opened;
}
// Spustí dotaz; vrátí výsledek, až když je opravdu uložený. Chyba (třeba plný iPad) se hlásí dál.
async function run(mode, ask, spare) {
  const d = await db(); if (!d) return spare();
  return new Promise((res, rej) => {
    const tx = d.transaction('pics', mode); const r = ask(tx.objectStore('pics'));
    tx.oncomplete = () => res(r.result); tx.onerror = tx.onabort = () => rej(tx.error || new Error('Obrázek se neuložil'));
  });
}

let asked = false; // jednou požádá, aby prohlížeč obrázky sám nemazal, když dochází místo
const persist = () => { if (!asked) { asked = true; navigator.storage?.persist?.().catch(() => {}); } };
const put = (pic) => run('readwrite', (s) => s.put(pic), () => { memory.set(pic.id, pic); });
// Když v iPadu dojde místo, ustoupí nejdřív nejstarší obrázky z koše.
export async function savePic(pic) {
  persist();
  for (;;) {
    try { return await put(pic); } catch (e) {
      const old = (await listGone().catch(() => [])).filter((p) => p.id !== pic.id).pop(); if (!old) throw e;
      await deletePic(old.id);
    }
  }
}
export const getPic = (id) => run('readonly', (s) => s.get(id), () => memory.get(id));
export const deletePic = (id) => run('readwrite', (s) => s.delete(id), () => { memory.delete(id); });
const everything = () => run('readonly', (s) => s.getAll(), () => [...memory.values()]);
// Od nejnovějšího. Pořadí drží den vzniku, aby se obrázky na stěně nestěhovaly, když se domalují.
export const listPics = async () => (await everything()).filter((p) => !p.gone).sort((a, b) => b.made - a.made);

// ---- Koš: vyhozený obrázek má gone = kdy ho Bibi vyhodila, a po 30 dnech zmizí. ----
const DAY = 86400000; export const KEEP = 30;
export const daysLeft = (p) => Math.max(1, Math.ceil(KEEP - (Date.now() - p.gone) / DAY));
export async function listGone() {
  const out = [];
  for (const p of await everything()) if (p.gone) { if (Date.now() - p.gone > KEEP * DAY) await deletePic(p.id); else out.push(p); }
  return out.sort((a, b) => b.gone - a.gone);
}
export async function throwPic(id) { const p = await getPic(id); if (p) await put({ ...p, gone: Date.now() }); }
export async function returnPic(id) { const p = await getPic(id); if (p) { const { gone, ...rest } = p; await put(rest); } }
