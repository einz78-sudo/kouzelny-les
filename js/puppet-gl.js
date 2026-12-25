// Kreslení postaviček přes WebGL. Běží stranou ve vlákně (js/puppet-worker.js), nebo přímo ve hře, když to zařízení neumí.
// Jedno společné plátno pro všechny (iPad jich moc nesnese); hotový snímek se překreslí do plátna postavičky.
export const N = 6; // nejvíc částí jedné pózy
const NX = 28; const NY = 36; const SHEET = 2048; const KEEP = 26; // kolik póz zůstane připravených

// make(šířka, výška) vrátí nové plátno. Vrací null, když WebGL není.
export function renderer(make) {
  const c = make(64, 64); const g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); if (!g) return null;
  const p = g.createProgram(); const sh = (t, src) => { const s = g.createShader(t); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); };
  sh(g.VERTEX_SHADER, `attribute vec2 a; varying vec2 v; uniform vec4 box; uniform float asp, breath, sway; uniform vec4 ell[${N}]; uniform vec3 rot[${N}]; uniform vec4 fix; uniform float hop;
    float inside(vec4 e) { return 1. - smoothstep(.62, 1.3, length((a - e.xy) / e.zw)); }
    void main() { v = a; vec2 q = a;
      for (int i = 0; i < ${N}; i++) { float w = inside(ell[i]) * rot[i].z; float s = sin(w), c = cos(w); vec2 d = q - rot[i].xy; d.x *= asp; d = vec2(c * d.x - s * d.y, s * d.x + c * d.y); d.x /= asp; q = rot[i].xy + d; }
      float up = 1. - a.y; float f = fix.z > 0. ? 1. - inside(fix) : 1.;
      q.y -= up * breath * f; q.x += up * up * sway * f; q.y -= hop;
      gl_Position = vec4((box.xy + q * box.zw) * vec2(2., -2.) + vec2(-1., 1.), 0., 1.); }`);
  // tint: rgb = ztmavení obrázku, a = 1 obyčejná kresba; při a < 1 se kreslí jen stín v barvě rgb a síle a
  sh(g.FRAGMENT_SHADER, 'precision mediump float; varying vec2 v; uniform sampler2D t; uniform vec4 tint; void main() { vec4 k = texture2D(t, v); gl_FragColor = tint.a < 1. ? vec4(tint.rgb, 1.) * tint.a * k.a : vec4(k.rgb * tint.rgb, k.a); }');
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
  g.useProgram(p); const grid = [];
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) grid.push((x + i) / NX, (y + j) / NY);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array(grid), g.STATIC_DRAW);
  const loc = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const u = {}; for (const n of ['box', 'asp', 'breath', 'sway', 'ell', 'rot', 'fix', 'hop', 'tint']) u[n] = g.getUniformLocation(p, n);
  let dead = false; c.addEventListener('webglcontextlost', () => { dead = true; });

  const skins = new Map(); // póza → { open, shut, used }
  const texture = (src) => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
  const open = (pose, img) => { const t = texture(img); skins.set(pose, { open: t, shut: t, used: performance.now() }); };
  // Dvojče obrázku se zavřenýma očima.
  function shut(pose, img, w, ht, def) {
    const s = skins.get(pose); if (!s || !def.eyes) return;
    const k = make(w, ht); const x = k.getContext('2d'); x.drawImage(img, 0, 0);
    for (const [cx, cy, rx, ry] of def.eyes) {
      let { lid } = def; // barva víčka: zadaná, nebo z kůže těsně nad okem
      if (!lid) { const q = x.getImageData(Math.round((cx - rx * 0.5) * w), Math.round(Math.max(0, cy - ry * 1.4) * ht), Math.max(1, Math.round(rx * w)), 2).data; const m = [0, 0, 0]; for (let i = 0; i < q.length; i += 4) for (let j = 0; j < 3; j++) m[j] += q[i + j] / (q.length / 4); lid = `rgb(${m.map(Math.round)})`; }
      x.fillStyle = lid; x.beginPath(); x.ellipse(cx * w, cy * ht, rx * w, ry * ht, 0, 0, 7); x.fill();
      x.strokeStyle = def.lash || '#4a3042'; x.lineWidth = w * 0.009; x.lineCap = 'round'; x.beginPath(); x.ellipse(cx * w, (cy + ry * 0.1) * ht, rx * w * 0.86, ry * ht * 0.5, 0, 0.12 * Math.PI, 0.88 * Math.PI); x.stroke();
    }
    s.shut = texture(k);
  }
  function draw(j, s) {
    g.bindTexture(g.TEXTURE_2D, j.shut ? s.shut : s.open);
    g.uniform1f(u.asp, j.asp); g.uniform1f(u.breath, j.breath); g.uniform1f(u.sway, j.sway); g.uniform4fv(u.ell, j.ell); g.uniform3fv(u.rot, j.rot); g.uniform4f(u.fix, ...j.fix); g.uniform1f(u.hop, j.hop);
    if (j.drop) { g.uniform4f(u.box, j.box[0], j.box[1] + j.drop, j.box[2], j.box[3]); g.uniform4f(u.tint, 42 / 255, 34 / 255, 51 / 255, 0.18); g.drawArrays(g.TRIANGLES, 0, grid.length / 2); }
    g.uniform4f(u.box, ...j.box); g.uniform4f(u.tint, j.dim, j.dim, j.dim, 1); g.drawArrays(g.TRIANGLES, 0, grid.length / 2);
  }
  // Nakreslí všechny najednou do společného plátna a rozdá je: vyzvednout z něj obraz je to nejdražší. of(id) vrátí 2D kontext postavičky.
  function frame(jobs, of) {
    const now = performance.now(); jobs = jobs.filter((j) => skins.has(j.pose));
    for (let from = 0; from < jobs.length;) { // rozložit vedle sebe; co se nevejde, jde v dalším kole
      let x = 0; let y = 0; let row = 0; let n = from;
      for (; n < jobs.length; n++) { const j = jobs[n]; if (x && x + j.W > SHEET) { x = 0; y += row; row = 0; } if (n > from && y + j.H > SHEET) break; j.x = x; j.y = y; x += j.W; row = Math.max(row, j.H); }
      const part = jobs.slice(from, n); from = n;
      const W = Math.max(...part.map((j) => j.x + j.W)); const H = Math.max(...part.map((j) => j.y + j.H)); if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
      g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      for (const j of part) { const s = skins.get(j.pose); s.used = now; g.viewport(j.x, c.height - j.y - j.H, j.W, j.H); draw(j, s); }
      for (const j of part) { const t = of(j.id); if (!t) continue; if (t.canvas.width !== j.W || t.canvas.height !== j.H) { t.canvas.width = j.W; t.canvas.height = j.H; } else t.clearRect(0, 0, j.W, j.H); t.drawImage(c, j.x, j.y, j.W, j.H, 0, 0, j.W, j.H); }
    }
  }
  // Pózy, které se dlouho neobjevily, uvolní paměť. Vrátí jejich jména.
  function tidy() {
    if (skins.size <= KEEP) return []; const old = [...skins].filter(([, s]) => performance.now() - s.used > 20000).sort((a, b) => a[1].used - b[1].used).slice(0, skins.size - KEEP);
    for (const [k, s] of old) { g.deleteTexture(s.open); if (s.shut !== s.open) g.deleteTexture(s.shut); skins.delete(k); }
    return old.map(([k]) => k);
  }
  return { open, shut, frame, tidy, get dead() { return dead || g.isContextLost(); } };
}
