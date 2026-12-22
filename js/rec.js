// Nahrávky čtení. Ukládají se jen v iPadu (IndexedDB), nikam se neposílají.
const DB = 'kouzelny-les-nahravky';

function db() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('rec', { keyPath: 'id', autoIncrement: true });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}

export async function saveRec(word, blob) {
  const d = await db();
  return new Promise((res) => {
    const tx = d.transaction('rec', 'readwrite');
    tx.objectStore('rec').add({ word, blob, at: Date.now() });
    tx.oncomplete = () => res();
  });
}

export async function listRecs() {
  const d = await db();
  return new Promise((res) => {
    const r = d.transaction('rec').objectStore('rec').getAll();
    r.onsuccess = () => res(r.result.sort((a, b) => b.at - a.at));
    r.onerror = () => res([]);
  });
}

export async function deleteRec(id) {
  const d = await db();
  return new Promise((res) => {
    const tx = d.transaction('rec', 'readwrite');
    tx.objectStore('rec').delete(id);
    tx.oncomplete = () => res();
  });
}

export class Recorder {
  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.chunks = [];
    this.mr = new MediaRecorder(this.stream);
    this.mr.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.mr.start();
  }
  stop() {
    return new Promise((res) => {
      this.mr.onstop = () => {
        this.stream.getTracks().forEach((t) => t.stop());
        res(new Blob(this.chunks, { type: this.mr.mimeType || 'audio/mp4' }));
      };
      this.mr.stop();
    });
  }
}
