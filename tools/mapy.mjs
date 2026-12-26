// Připraví js/data/geo.js: obrysy světadílů pro mapu a glóbus a mapu Evropy. Data Natural Earth (volné dílo).
// Spuštění: node tools/mapy.mjs <složka, kde je npm install world-atlas@2 world-countries@5 topojson-client@3 d3-geo@3>
import { createRequire } from 'module'; import { writeFileSync } from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const need = createRequire(path.resolve(process.argv[2] || '.', 'x.js')); const load = (m) => import(pathToFileURL(need.resolve(m)));
const { merge, feature } = need('topojson-client'); const d3 = await load('d3-geo'); const info = need('world-countries');
const atlas = (n) => need(`world-atlas/countries-${n}.json`);

const part = (id) => { const c = info.find((q) => q.ccn3 === id); if (id === '643') return 'rusko'; if (id === '792') return 'as'; if (id === '196') return 'as'; if (id === '010') return 'an'; if (!c) return null;
  if (c.region === 'Americas') return c.subregion === 'South America' ? 'ja' : 'sa'; return { Europe: 'ev', Asia: 'as', Africa: 'af', Oceania: 'au', Antarctic: null }[c.region]; };
// Uříznutí mnohoúhelníku poledníkem (Rusko se dělí na Uralu)
const cut = (ring, x, side) => { const out = []; const ok = (p) => side * (p[0] - x) >= 0; ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length]; if (ok(p)) out.push(p); if (ok(p) !== ok(q)) { const k = (x - p[0]) / (q[0] - p[0]); out.push([x, p[1] + k * (q[1] - p[1])]); } }); if (out.length) out.push(out[0]); return out; };
const wa = atlas('110m'); const geos = wa.objects.countries.geometries; const NAMELESS = { Kosovo: 'ev', Somaliland: 'af', 'N. Cyprus': 'as' };
const of = (g) => part(g.id) || NAMELESS[g.properties.name];
const lost = geos.filter((g) => !of(g)).map((g) => g.properties.name); if (lost.length) console.log('bez světadílu:', lost.join(', '));
const polys = {}; for (const k of ['ev', 'as', 'af', 'sa', 'ja', 'au', 'an']) polys[k] = merge(wa, geos.filter((g) => of(g) === k)).coordinates.map((p) => p[0]);
const rus = merge(wa, geos.filter((g) => g.id === '643')).coordinates.map((p) => p[0].map(([x, y]) => [x < -100 ? x + 360 : x, y])); // Čukotka leží až za 180. poledníkem
for (const r of rus) { const e = cut(r, 60, 1); if (e.length > 3) polys.as.push(e); const w = cut(r, 60, -1); if (w.length > 3) polys.ev.push(w); }
const guyana = polys.ev.filter((r) => r.every((p) => p[0] < -40 && p[1] < 15)); polys.ev = polys.ev.filter((r) => !guyana.includes(r)); polys.ja.push(...guyana); // patří Francii, ale leží v Jižní Americe
const area = (r) => Math.abs(r.reduce((a, p, i) => { const q = r[(i + 1) % r.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0) / 2);
for (const k in polys) polys[k] = polys[k].filter((r) => area(r) > 2);

// Glóbus: souřadnice zaokrouhlené na desetiny stupně
const GLOBE = Object.fromEntries(Object.entries(polys).map(([k, l]) => [k, l.map((r) => r.map((p) => p.map((v) => Math.round(v * 10) / 10)))]));
// Mapa světa
const W = 1000; const H = 510; const proj = d3.geoEqualEarth().rotate([-11, 0]).fitExtent([[4, 4], [W - 4, H - 4]], { type: 'Sphere' }); const line = d3.geoPath(proj).digits(1);
const right = (r) => (d3.geoArea({ type: 'Polygon', coordinates: [r] }) > 2 * Math.PI ? [...r].reverse() : r);
const WORLD = { size: [W, H], sea: line({ type: 'Sphere' }), parts: {} };
for (const [k, l] of Object.entries(polys)) { const g = { type: 'MultiPolygon', coordinates: l.map((r) => [right(r)]) }; const [[x0, y0], [x1, y1]] = line.bounds(g); WORLD.parts[k] = { d: line(g), at: line.centroid(g).map(Math.round), box: [x0, y0, x1 - x0, y1 - y0].map(Math.round) }; }
// Evropa a kousek kolem ní
const crimea = (r) => r.every(([x, y]) => x > 32 && x < 37 && y > 44 && y < 46.6); // data ji kreslí k Rusku, podle Česka patří k Ukrajině
const lands = (atl) => { const all = atl.objects.countries.geometries.map((g) => { const f = feature(atl, g); f.geometry = { type: 'MultiPolygon', coordinates: f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates }; return { id: g.id, f }; }); const ru = all.find((q) => q.id === '643').f.geometry; const ua = all.find((q) => q.id === '804').f.geometry; ua.coordinates.push(...ru.coordinates.filter((q) => crimea(q[0]))); ru.coordinates = ru.coordinates.filter((q) => !crimea(q[0])); return all; };
const EW = 900; const EH = 760; const we = lands(atlas('50m')); const ep = d3.geoConicConformal().parallels([40, 58]).rotate([-13, 0]).center([0, 48.4]).scale(1400).translate([EW / 2, EH / 2]).clipExtent([[-6, -6], [EW + 6, EH + 6]]); const el = d3.geoPath(ep).digits(0);
const EUROPE = { size: [EW, EH], lands: we.map(({ id, f }) => { const d = el(f); if (!d || d.length < 30) return null; const [x, y] = el.centroid(f); return { id, d, at: [Math.round(x), Math.round(y)] }; }).filter(Boolean) };
// Česko a sousedé zvětšení
const near = d3.geoConicConformal().parallels([47, 52]).rotate([-15.3, 0]).center([0, 49.75]).scale(5200).translate([450, 300]).clipExtent([[-6, -6], [906, 606]]); const nl = d3.geoPath(near).digits(1);
const NEAR = { size: [900, 600], lands: we.map(({ id, f }) => { const d = nl(f); if (!d) return null; const [x, y] = nl.centroid(f); return { id, d, at: [Math.round(x), Math.round(y)] }; }).filter(Boolean) };
writeFileSync(new URL('../js/data/geo.js', import.meta.url), `// Obrysy světadílů a zemí. Vyrobil tools/mapy.mjs z dat Natural Earth (volné dílo), ručně neupravovat.\nexport const GLOBE = ${JSON.stringify(GLOBE)};\nexport const WORLD = ${JSON.stringify(WORLD)};\nexport const EUROPE = ${JSON.stringify(EUROPE)};\nexport const NEAR = ${JSON.stringify(NEAR)};\n`);
console.log(Object.fromEntries(Object.entries(GLOBE).map(([k, l]) => [k, l.length])), EUROPE.lands.length, NEAR.lands.map((l) => l.id + ':' + l.at));
