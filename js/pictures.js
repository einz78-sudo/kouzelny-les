// Obrázky z Kouzelné galerie. Ukládají se jen v iPadu (IndexedDB), nikam se neposílají.
// Obrázek: { id, blob (PNG v plné velikosti), thumb (malý JPEG na stěnu), made, at, page (omalovánka ze hry) nebo lines + photo (obrysy z fotky jako PNG a číslo té omalovánky) }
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
export const savePic = (pic) => { persist(); return run('readwrite', (s) => s.put(pic), () => { memory.set(pic.id, pic); }); };
export const getPic = (id) => run('readonly', (s) => s.get(id), () => memory.get(id));
export const deletePic = (id) => run('readwrite', (s) => s.delete(id), () => { memory.delete(id); });
// Od nejnovějšího. Pořadí drží den vzniku, aby se obrázky na stěně nestěhovaly, když se domalují.
export const listPics = async () => (await run('readonly', (s) => s.getAll(), () => [...memory.values()])).sort((a, b) => b.made - a.made);
