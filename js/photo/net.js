// Kreslicí síť (Informative Drawings, licence MIT ve vendor/kresba/): z fotky udělá kresbu tužkou, 1 = papír, 0 = čára.
// Běží v iPadu přes ONNX Runtime Web, nic nikam neposílá.
const HOME = new URL('../../vendor/kresba/', import.meta.url);
let ready = null;
export const loadNet = () => (ready ||= (async () => {
  const ort = await import(new URL('ort.js', HOME).href); ort.env.wasm.numThreads = 1; ort.env.wasm.simd = true; ort.env.wasm.wasmPaths = { 'ort-wasm-simd.wasm': new URL('ort-wasm-simd.wasm', HOME).href };
  const r = await fetch(new URL('kresba.onnx', HOME)); if (!r.ok) throw new Error('kresba ' + r.status);
  const s = await ort.InferenceSession.create(new Uint8Array(await r.arrayBuffer()), { executionProviders: ['wasm'] });
  return async (rgb, w, h) => { const o = await s.run({ input: new ort.Tensor('float32', rgb, [1, 3, h, w]) }); return o[s.outputNames[0]].data; };
})().catch((e) => { ready = null; throw e; }));
