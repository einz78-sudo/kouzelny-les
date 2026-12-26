// Potůček psaní – psací písmo (průvodkyně Posypka).
// Nejdřív obtahování prstem (jako smirková písmena), pak psaní Apple Pencil. Hra hlídá směr a pořadí tahů.
import { h, wait, wiggle, pickNew } from '../ui.js';
import { CURSIVE, DIGITS, CAPITALS } from '../data/cursive.js';
import { LETTER_INFO } from '../data/letters.js';
import { runExercise } from '../engine.js';
import { S, stat } from '../state.js';
import { sfx } from '../speech.js';
import { NUM } from '../words-num.js';

const SVGNS = 'http://www.w3.org/2000/svg';
const TOL = 24;      // jak blízko vodítka musí tah jít (v jednotkách písmene)
const OFF = 48;      // kdy už je tah mimo
let penSeen = false;

function samplePath(d) {
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden';
  const p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', d); svg.append(p); document.body.append(svg);
  const len = p.getTotalLength();
  const pts = [];
  for (let s = 0; s <= len; s += 5) { const q = p.getPointAtLength(s); pts.push([q.x, q.y]); }
  const e = p.getPointAtLength(len); pts.push([e.x, e.y]);
  svg.remove();
  return pts;
}

// Jedno políčko na psaní jednoho písmene. mode: 'demo' | 'finger' | 'guide' | 'faint' | 'free'
// Vrací Promise, která se splní po dopsání. onMiss se zavolá při vyjetí z cesty.
// Spojí psací písmena do slova: každé písmeno navazuje spojovacím tahem na konec předchozího.
// Tečky, háčky, čárky a příčky se píšou až po dopsání celého slova (jako ve škole).
const shift = (d, dx) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (m, x, y) => `${+x + dx} ${y}`);
const endOf = (d) => { const m = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].pop(); return [+m[1], +m[2]]; };
const startOf = (d) => { const m = d.match(/M (-?[\d.]+) (-?[\d.]+)/); return [+m[1], +m[2]]; };
export function tokenizeCursive(word) {
  const out = [];
  for (let i = 0; i < word.length; i++) { if (word[i] === 'c' && word[i + 1] === 'h') { out.push('c', 'h'); i++; } else out.push(word[i]); }
  return out;
}
export function composeWord(word) {
  const main = []; const extra = []; let dx = 0; let prevEnd = null; let desc = false;
  for (const l of tokenizeCursive(word)) {
    const L = CURSIVE[l]; if (!L) continue;
    desc ||= !!L.desc;
    const [first, ...rest] = L.strokes;
    let d = shift(first, dx);
    if (prevEnd) { const [sx, sy] = startOf(d); d = `M ${prevEnd[0]} ${prevEnd[1]} L ${sx} ${sy} ` + d.replace(/^M -?[\d.]+ -?[\d.]+ /, ''); }
    main.push(d); prevEnd = L.ends === false ? null : endOf(d);
    if (CAPITALS[l]) main.push(...rest.map((r) => shift(r, dx))); // velké písmeno se dopíše celé, než se jde dál
    else for (const r of rest) extra.push(typeof r === 'string' ? shift(r, dx) : { dot: [r.dot[0] + dx, r.dot[1]] });
    dx += L.w - 14;
  }
  return { w: dx + 14, desc, strokes: [...main, ...extra] };
}

export function writeLetter(stage, letter, mode, { onMiss, onHint } = {}) {
  return new Promise((resolve) => {
    const L = CURSIVE[letter] || composeWord(letter);
    const pad = 30;
    const vbW = L.w + pad * 2; const vbY = 15; const vbH = L.desc ? 275 : 235;
    const strokes = L.strokes.map((s) => (typeof s === 'string' ? { d: s, pts: samplePath(s) } : { dot: s.dot, pts: [s.dot] }));

    const box = h('div.write-box');
    const boxH = Math.min(window.innerHeight * 0.52, 470);
    box.style.height = `${boxH}px`;
    box.style.width = `${Math.min(window.innerWidth - 80, 760)}px`;
    const svg = document.createElementNS(SVGNS, 'svg');
    // Linkování: horní dotažnice, horní linka, účaří
    const extra = 80;
    svg.setAttribute('viewBox', `${-extra} ${vbY} ${vbW + extra * 2} ${vbH}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const lines = [[30, '#c9d8f5', 2], [100, '#7fa4e8', 3], [200, '#3f6fd8', 4]]
    if (L.desc) lines.push([270, '#c9d8f5', 2]);
    svg.innerHTML = lines.map(([y, c, w]) => `<line x1="${-extra}" x2="${vbW + extra}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="${w}" ${y === 30 || y === 270 ? 'stroke-dasharray="8 8"' : ''}/>`).join('');
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('transform', `translate(${pad} 0)`);
    svg.append(g);
    const guideOpacity = { demo: 0.35, finger: 0.35, guide: 0.3, faint: 0.12, free: 0 }[mode];
    // Ve slově je cestička tenčí, aby se oblouky (třeba u m) neslily.
    const guideW = mode === 'finger' || mode === 'demo' ? 26 : CURSIVE[letter] ? 16 : 9;
    strokes.forEach((s) => {
      if (s.d) {
        const p = document.createElementNS(SVGNS, 'path');
        p.setAttribute('d', s.d); p.setAttribute('fill', 'none'); p.setAttribute('stroke', mode === 'finger' ? '#b08a5a' : '#7a7390');
        p.setAttribute('stroke-width', guideW); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
        p.setAttribute('opacity', guideOpacity);
        g.append(p);
      } else {
        const c = document.createElementNS(SVGNS, 'circle');
        c.setAttribute('cx', s.dot[0]); c.setAttribute('cy', s.dot[1]); c.setAttribute('r', 9); c.setAttribute('fill', '#7a7390'); c.setAttribute('opacity', guideOpacity);
        g.append(c);
      }
    });
    // Postup (zelená) a startovní tečka
    const prog = document.createElementNS(SVGNS, 'path');
    prog.setAttribute('fill', 'none'); prog.setAttribute('stroke', '#2a2233'); prog.setAttribute('stroke-width', mode === 'finger' ? 14 : 7);
    prog.setAttribute('stroke-linecap', 'round'); prog.setAttribute('stroke-linejoin', 'round');
    g.append(prog);
    const start = document.createElementNS(SVGNS, 'circle');
    start.setAttribute('r', 13); start.setAttribute('fill', '#5fae5a'); start.setAttribute('stroke', '#2a2233'); start.setAttribute('stroke-width', 3);
    g.append(start);
    const arrow = document.createElementNS(SVGNS, 'circle');
    arrow.setAttribute('r', 10); arrow.setAttribute('fill', '#ffcf3a'); arrow.setAttribute('stroke', '#2a2233'); arrow.setAttribute('stroke-width', 3);
    arrow.style.display = 'none';
    g.append(arrow);
    box.append(svg);
    const ink = document.createElement('canvas');
    box.append(ink);
    stage.append(box);

    let slips = 0; // bez cestičky: po druhém sjetí se cestička slabě ukáže
    let si = 0; let idx = 0; let doneD = []; let curPts = [];
    const placeStart = () => {
      const s = strokes[si]; if (!s) { start.style.display = 'none'; return; }
      const [x, y] = s.pts[idx] || s.pts[0];
      start.setAttribute('cx', x); start.setAttribute('cy', y); start.style.display = '';
    };
    const drawProg = () => {
      const parts = [...doneD];
      if (curPts.length > 1) parts.push('M ' + curPts.map((p) => p.join(' ')).join(' L '));
      prog.setAttribute('d', parts.join(' '));
    };
    placeStart();

    // Ukázka: žlutá kulička projede písmeno
    async function demo() {
      arrow.style.display = '';
      for (const s of strokes) {
        for (let k = 0; k < s.pts.length; k += 2) {
          arrow.setAttribute('cx', s.pts[k][0]); arrow.setAttribute('cy', s.pts[k][1]);
          await wait(16);
        }
        await wait(250);
      }
      arrow.style.display = 'none';
    }
    box.demo = demo;

    const ctx = ink.getContext('2d');
    const fit = () => {
      const r = ink.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1;
      ink.width = r.width * dpr; ink.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    requestAnimationFrame(fit);

    // Převod bodu na obrazovce na souřadnice písmene
    const toLetter = (e) => {
      const r = ink.getBoundingClientRect(); // vnitřek bez rámečku: podle něj se kreslí cestička i inkoust
      const vbWidth = vbW + extra * 2;
      const scale = Math.min(r.width / vbWidth, r.height / vbH);
      const ox = (r.width - vbWidth * scale) / 2; const oy = (r.height - vbH * scale) / 2;
      return [(e.clientX - r.left - ox) / scale - extra - pad, (e.clientY - r.top - oy) / scale + vbY];
    };
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

    let drawing = false; let last = null;
    const clearInk = () => ctx.clearRect(0, 0, ink.width, ink.height);

    function resetStroke() {
      idx = 0; curPts = []; drawProg(); clearInk(); placeStart();
    }

    ink.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'pen') penSeen = true;
      if (mode !== 'finger' && S().settings.penOnly && penSeen && e.pointerType === 'touch') return; // dlaň opřená o displej
      e.preventDefault();
      const s = strokes[si]; if (!s) return;
      const p = toLetter(e);
      if (s.dot) {
        if (dist(p, s.dot) < TOL * 1.8) {
          sfx.pop(); doneD.push(`M ${s.dot[0] - 1} ${s.dot[1]} L ${s.dot[0] + 1} ${s.dot[1]}`); drawProg(); nextStroke();
        } else onHint?.('dot');
        return;
      }
      if (dist(p, s.pts[idx]) > TOL * 1.8) { onHint?.('start'); wiggle(box); return; }
      drawing = true; ink.setPointerCapture(e.pointerId);
      last = [e.clientX, e.clientY];
      if (!curPts.length) curPts.push(s.pts[idx]);
    });
    ink.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      const s = strokes[si];
      const r = ink.getBoundingClientRect();
      ctx.strokeStyle = 'rgba(63,111,216,.55)'; ctx.lineWidth = mode === 'finger' ? 18 : 8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(last[0] - r.left, last[1] - r.top); ctx.lineTo(e.clientX - r.left, e.clientY - r.top); ctx.stroke();
      last = [e.clientX, e.clientY];
      const p = toLetter(e);
      // posun vpřed po cestě (jen dopředu = správný směr tahu)
      // Postup jen k bodu, který je tužce/myši nejblíž, aby se písmeno samo „nedopisovalo“ dopředu.
      let best = idx; let bestD = Infinity;
      for (let j = idx; j < Math.min(s.pts.length, idx + 7); j++) { const d = dist(p, s.pts[j]); if (d < bestD) { bestD = d; best = j; } }
      if (bestD > TOL) best = idx;
      if (best > idx) { for (let j = idx + 1; j <= best; j++) curPts.push(s.pts[j]); idx = best; drawProg(); }
      // vyjetí mimo cestu
      let near = Infinity;
      for (let j = Math.max(0, idx - 6); j < Math.min(s.pts.length, idx + 12); j++) near = Math.min(near, dist(p, s.pts[j]));
      if (near > OFF) {
        drawing = false; onMiss?.(); wiggle(box);
        if (mode === 'free' && ++slips === 2) g.querySelectorAll('[opacity="0"]').forEach((p) => p.setAttribute('opacity', 0.12));
        resetStroke();
        return;
      }
      if (idx >= s.pts.length - 2) { drawing = false; strokeDone(); }
    });
    // Kdo zvedne tužku těsně před koncem, má tah dopsaný.
    const up = () => { if (!drawing) return; drawing = false; const n = strokes[si].pts.length; if (n > 12 && idx >= n - 4) strokeDone(); else placeStart(); };
    ink.addEventListener('pointerup', up);
    ink.addEventListener('pointercancel', up);

    function strokeDone() {
      sfx.pop();
      doneD.push('M ' + curPts.map((p) => p.join(' ')).join(' L '));
      curPts = []; clearInk(); drawProg(); nextStroke();
    }
    function nextStroke() {
      si++; idx = 0;
      if (si >= strokes.length) { start.style.display = 'none'; prog.setAttribute('stroke', '#3f6fd8'); resolve(); return; }
      placeStart();
    }
  });
}

const LONG_NAMES = { 'á': 'dlouhé á', 'é': 'dlouhé é', 'í': 'dlouhé í', 'ó': 'dlouhé ó', 'ú': 'ú s čárkou', 'ů': 'ů s kroužkem', 'ý': 'dlouhé ypsilon' };
export const NAMES = Object.fromEntries(Object.keys(CURSIVE).map((l) => [l, DIGITS[l] ? NUM[l] : CAPITALS[l] ? `velké ${l}` : LONG_NAMES[l] || LETTER_INFO[l]?.sound || l]));
const thing = (l) => (DIGITS[l] ? 'číslici' : 'písmenko');
const STEP_TEXT = {
  finger: (l) => [`Obtáhni prstem ${thing(l)}`, `${NAMES[l]}.`, 'Jako bys ho hladila. Začni u zelené tečky.'],
  guide: (l) => ['Teď vezmi tužku a napiš', `${NAMES[l]}.`, 'Jeď po šedé cestičce.'],
  faint: (l) => ['Výborně. Ještě jednou', `${NAMES[l]}.`, 'Cestička už je skoro neviditelná.'],
  free: (l) => ['A teď úplně sama', `${NAMES[l]}.`, 'Začni u zelené tečky.'],
};

export function write(node) {
  // Každé písmeno tři kroky s cestičkou, nakonec všechna ještě jednou úplně bez ní (jako u strážce).
  // Písmena s čárkou a háčkem už mají známý tvar, stačí jeden krok s cestičkou.
  const steps = node.letters.length > 3 ? ['guide'] : ['finger', 'guide', 'faint'];
  const plan = [...node.letters.flatMap((l) => steps.map((mode) => [l, mode])), ...node.letters.map((l) => [l, 'free'])];
  runExercise({
    area: node.area || 'writing', node, rounds: plan.length,
    intro: DIGITS[node.letters[0]] ? 'Mňau! Číslice už znáš, teď se je naučíme psát.' : CAPITALS[node.letters[0]] ? 'Mňau! Jména a začátky vět se píšou velkým písmenem. Naučíme se ho.' : node.area === 'mill' ? 'Mňau! Vítej v psacím mlýně! Naučíme se další psací písmenka.' : 'Mňau! Vítej u potůčku! Budeme psát psací písmenka, jako perem ve škole.',
    again: false,
    round: async (stage, i, api) => {
      const [l, mode] = plan[i];
      const big = h('div', { style: 'display:flex;gap:16px;align-items:center' });
      stage.append(big);
      const boxPromise = writeLetter(stage, l, mode, {
        onMiss: () => api.miss(`w:${l}`, 'Mňau, cestička utekla. Nevadí, začni znovu u zelené tečky.'),
        onHint: (k) => api.guide.say(k === 'dot' ? 'Ťukni tužkou na tečku nahoře.' : 'Začni u zelené tečky.'),
      });
      const box = stage.querySelector('.write-box');
      const replay = h('button.btn', { onclick: () => box.demo() }, '▶ Ukaž mi to');
      stage.append(replay);
      // Na dořečení pokynu se nečeká: kdo už napsal, jde dál. Ukázka jen když pokyn nic nepřerušilo.
      api.guide.say(STEP_TEXT[mode](l)).then((told) => { if (told && mode === 'finger') box.demo(); });
      await boxPromise;
      stat(`w:${l}`, true);
      await wait(300);
      await api.ok(null, null, l);
    },
  });
}

export const writingBossRound = async (stage, api, node) => {
  const l = pickNew(node.letters, (x) => `w:${x}`);
  const mode = node.practice ? 'faint' : 'free';
  api.guide.say(node.practice ? STEP_TEXT.faint(l) : node.type === 'rescue' ? [`Napiš ${thing(l)}`, `${NAMES[l]}.`, 'Ustřihneš jeden šlahoun!'] : node.area === 'mill' ? ['Myšák snědl písmenko', `${NAMES[l]}.`, 'Napiš ho znovu!'] : [`Vydra rozmazala ${thing(l)}`, `${NAMES[l]}.`, 'Napiš ho znovu!']);
  await writeLetter(stage, l, mode, {
    onMiss: () => api.miss(`w:${l}`, 'Cestička utekla. Zkus to znovu od zelené tečky.'),
    onHint: (k) => api.guide.say(k === 'dot' ? 'Nezapomeň na tečku!' : 'Začni u zelené tečky.'),
  });
  stat(`w:${l}`, true);
  await api.ok(null);
};
