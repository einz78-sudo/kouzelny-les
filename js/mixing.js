// Míchání pastelek jako s opravdovými barvami: žlutá a modrá dají zelenou, červená a modrá fialovou, červená a žlutá oranžovou.
// Obyčejné prolínání obrazovky by dalo šedou nebo skoro černou, proto se odstín počítá v malířském kruhu (červená, žlutá, modrá).
const FRAG = `precision highp float; varying vec2 v; uniform sampler2D t; uniform vec3 ink;
float hi(vec3 c) { return max(c.r, max(c.g, c.b)); }
float lo(vec3 c) { return min(c.r, min(c.g, c.b)); }
vec3 toRyb(vec3 c) { float n = hi(c); if (n < .001) return vec3(0.); float y = min(c.r, c.g); vec3 p = vec3(c.r - y, y, c.b); float g = c.g - y;
  if (p.b > 0. && g > 0.) { p.b *= .5; g *= .5; } p.y += g; p.b += g; return p * n / max(hi(p), .001); }
vec3 toRgb(vec3 p) { float n = hi(p); if (n < .001) return vec3(1.); float g = min(p.y, p.b); vec3 c = vec3(p.r, g, p.b - g); float y = p.y - g;
  if (c.b > 0. && g > 0.) { c.b *= 2.; c.g *= 2.; } c.r += y; c.g += y; return c / max(hi(c), .001); }
void main() {
  vec3 a = texture2D(t, v).rgb; float da = 1. - lo(a); float db = 1. - lo(ink);
  float k = clamp((da - .04) / .96, 0., 1.); k = .5 * smoothstep(0., .55, k / max(db, .3)); // kolik barvy už na papíru je
  float ca = hi(a) - lo(a); float cb = hi(ink) - lo(ink);
  vec3 p = mix(toRyb(ink - lo(ink)), toRyb(a - lo(a)), k); float grey = lo(p); p -= grey;
  float c = mix(cb, ca, k); float mud = clamp(grey * 1.6 / max(c, .05), 0., 1.); // tři základní barvy dohromady dají hnědošedou
  float far = 1. - clamp(hi(p) / max(c, .05), 0., 1.);
  float val = pow(max(hi(ink), .02), 1. - k) * pow(max(hi(a), .02), k) * (1. - .28 * far * clamp(p.b / max(hi(p), .001), 0., 1.)) * (1. - .3 * mud) * (1. - .08 * k);
  float sat = min(c * (1. - .7 * mud) * (1. - .1 * min(far * 3., 1.)), val); if (k < .001) { val = hi(ink); sat = cb; }
  vec3 mixed = val - sat * (1. - toRgb(p));
  gl_FragColor = vec4(mix(ink, mixed, smoothstep(0., .1, k)), 1.);
}`;

let lab = null;
function open(w, ht) {
  if (lab === null) {
    const c = document.createElement('canvas'); const g = c.getContext('webgl', { alpha: false, antialias: false, depth: false }); if (!g) return (lab = false);
    const p = g.createProgram(); const add = (type, src) => { const s = g.createShader(type); g.shaderSource(s, src); g.compileShader(s); g.attachShader(p, s); };
    add(g.VERTEX_SHADER, 'attribute vec2 a; varying vec2 v; void main() { v = vec2(a.x, 1. - a.y); gl_Position = vec4(a * 2. - 1., 0., 1.); }'); add(g.FRAGMENT_SHADER, FRAG);
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return (lab = false);
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
    const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.NEAREST], [g.TEXTURE_MAG_FILTER, g.NEAREST]]) g.texParameteri(g.TEXTURE_2D, k, v);
    c.addEventListener('webglcontextlost', () => { lab = null; });
    lab = { c, g, ink: g.getUniformLocation(p, 'ink') };
  }
  if (lab.c.width !== w || lab.c.height !== ht) { lab.c.width = w; lab.c.height = ht; }
  return lab;
}

// Do `out` nakreslí, jak by papír `paper` vypadal celý přetřený barvou `color`. Tah pak tenhle obrázek jen odkrývá.
// area = [x, y, šířka, výška]: přepočítá se jen tenhle kousek, zbytek v `out` zůstane.
let piece = null;
export function overpaint(paper, out, color, area) {
  if (area) {
    const [x, y, w, ht] = area; piece ||= [0, 1].map(() => document.createElement('canvas').getContext('2d')); for (const p of piece) { p.canvas.width = w; p.canvas.height = ht; }
    piece[0].drawImage(paper, x, y, w, ht, 0, 0, w, ht); overpaint(piece[0].canvas, piece[1], color); out.globalCompositeOperation = 'source-over'; out.drawImage(piece[1].canvas, x, y); return;
  }
  const w = paper.width; const ht = paper.height; const L = open(w, ht); out.globalCompositeOperation = 'source-over';
  if (!L) { out.drawImage(paper, 0, 0); out.globalCompositeOperation = 'multiply'; out.fillStyle = color; out.fillRect(0, 0, w, ht); out.globalCompositeOperation = 'source-over'; return; }
  const { c, g, ink } = L; g.viewport(0, 0, w, ht); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, paper);
  g.uniform3f(ink, ...[1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); out.drawImage(c, 0, 0);
}
export function putAway() { if (piece) for (const p of piece) p.canvas.width = p.canvas.height = 1; piece = null; if (lab) lab.c.width = lab.c.height = 1; }
