// Poštovní věž – 3. kapitola psaní (průvodkyně Posypka).
// Spojování písmen do slov, opis slova a diktát. Montessori: kontrola chyby dělá dítě samo –
// po diktátu se ukáže vzor a hráčka sama porovná, jestli napsala slovo stejně.
import { h, pickNew, pick, wait } from '../ui.js';
import { WORDS } from '../data/letters.js';
import { CURSIVE } from '../data/cursive.js';
import { runExercise } from '../engine.js';
import { S, stat } from '../state.js';
import { speak, sfx } from '../speech.js';
import { saveRec } from '../rec.js';
import { writeLetter, composeWord, write, NAMES } from './writing.js';

const say = (t) => speak(t, 'posypka');
const SVGNS = 'http://www.w3.org/2000/svg';
const EXTRA_PICS = { 'čepice': '🧢', 'řeka': '🏞️', ahoj: '👋', pusinka: '🍥', Leo: '🦁', 'Líza': '🦊', Sofie: '🦉', Zuzka: '🦓', 'Míša': '🧸' };
const picOf = (w) => EXTRA_PICS[w] || (WORDS.find(([x]) => x === w) || [])[1] || '✉️';

// Volné psaní na linkách. Po „Hotovo“ se ukáže vzor a dítě samo rozhodne, jestli to má stejně.
function freeWrite(stage, word, api) {
  return new Promise((resolve) => {
    const L = composeWord(word);
    const pad = 30; const extra = 80;
    const vbW = L.w + pad * 2; const vbY = 15; const vbH = L.desc ? 275 : 235;
    const box = h('div.write-box');
    box.style.height = `${Math.min(window.innerHeight * 0.45, 420)}px`;
    box.style.width = `${Math.min(window.innerWidth - 80, 820)}px`;
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', `${-extra} ${vbY} ${vbW + extra * 2} ${vbH}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    const lines = [[30, '#c9d8f5'], [100, '#7fa4e8'], [200, '#3f6fd8']]; if (L.desc) lines.push([270, '#c9d8f5']);
    svg.innerHTML = lines.map(([y, c]) => `<line x1="${-extra}" x2="${vbW + extra}" y1="${y}" y2="${y}" stroke="${c}" stroke-width="3"/>`).join('');
    const model = document.createElementNS(SVGNS, 'g');
    model.setAttribute('transform', `translate(${pad} 0)`); model.style.display = 'none';
    model.innerHTML = L.strokes.map((s) => (typeof s === 'string' ? `<path d="${s}" fill="none" stroke="#5fae5a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>` : `<circle cx="${s.dot[0]}" cy="${s.dot[1]}" r="8" fill="#5fae5a" opacity=".55"/>`)).join('');
    svg.append(model);
    const ink = document.createElement('canvas');
    box.append(svg, ink);
    const ctx = ink.getContext('2d');
    requestAnimationFrame(() => { const r = ink.getBoundingClientRect(); const dpr = window.devicePixelRatio || 1; ink.width = r.width * dpr; ink.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); });
    let drawing = false; let last = null; let penSeen = false; let inkLen = 0;
    // Kolik čáry slovo potřebuje. Tečka nebo klikyhák nestačí, malé písmo ano.
    const enough = () => { const r = box.getBoundingClientRect(); return inkLen > 0.35 * Math.min(r.width / (vbW + extra * 2), r.height / vbH) * [...model.querySelectorAll('path')].reduce((a, p) => a + p.getTotalLength(), 0); };
    ink.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'pen') penSeen = true;
      if (S().settings.penOnly && penSeen && e.pointerType === 'touch') return;
      e.preventDefault(); drawing = true; ink.setPointerCapture(e.pointerId); last = [e.offsetX, e.offsetY];
    });
    ink.addEventListener('pointermove', (e) => {
      if (!drawing) return;
      ctx.strokeStyle = '#2a2233'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(e.offsetX, e.offsetY); ctx.stroke(); inkLen += Math.hypot(e.offsetX - last[0], e.offsetY - last[1]); last = [e.offsetX, e.offsetY];
    });
    const up = () => { drawing = false; };
    ink.addEventListener('pointerup', up); ink.addEventListener('pointercancel', up);
    const clear = h('button.btn', { onclick: () => { ctx.clearRect(0, 0, ink.width, ink.height); inkLen = 0; model.style.display = 'none'; } }, '🧽 Smazat');
    const done = h('button.btn.big.pink', 'Hotovo ✔');
    const row = h('div.row', clear, done);
    stage.append(box, row);
    done.addEventListener('click', async () => {
      if (!enough()) { api.guide.say('Nejdřív napiš slovo tužkou na linky.'); return; }
      sfx.tap(); model.style.display = '';
      api.guide.say('Podívej se na zelený vzor. Napsala jsi to stejně?');
      const yes = h('button.btn.big.green', '👍 Ano, stejně');
      const fix = h('button.btn.big', '✏️ Ještě jednou');
      row.replaceChildren(fix, yes);
      yes.addEventListener('click', () => {
        sfx.ok();
        ink.toBlob((b) => { if (b) saveRec(word, b).catch(() => {}); }); // ukáže se v rodičovském koutku
        resolve(true);
      });
      fix.addEventListener('click', () => {
        sfx.tap(); ctx.clearRect(0, 0, ink.width, ink.height); inkLen = 0; model.style.display = 'none';
        stat(`d:${word}`, false); row.replaceChildren(clear, done);
        api.guide.say(['Nevadí. Zkus to znovu:', `${word}.`], { hide: `${word}.` });
      });
    });
  });
}

async function traceWord(stage, api, word, mode) {
  const pic = picOf(word);
  stage.append(h('div.row', { style: 'align-items:center' }, h('button.pic', { onclick: () => say(`${word}.`) }, pic), h('div.card', { style: 'height:auto;padding:6px 26px;font-size:56px' }, h('span.letter', word))));
  const p = writeLetter(stage, word, mode, {
    onMiss: () => api.miss(`d:${word}`, 'Mňau, cestička utekla. Pokračuj od zelené tečky.'),
    onHint: (k) => api.guide.say(k === 'dot' ? 'Ťukni tužkou na tečku.' : 'Začni u zelené tečky.'),
  });
  const box = stage.querySelector('.write-box');
  stage.append(h('button.btn', { onclick: () => box.demo() }, '▶ Ukaž mi to'));
  await p; stat(`d:${word}`, true); await wait(300);
}

export function word(node) {
  runExercise({
    area: node.area, node, rounds: node.words.length,
    intro: 'Mňau! Vítej v poštovní věži! Písmenka se teď drží za ruce a dělají slova.',
    again: false,
    round: async (stage, i, api) => {
      const w = node.words[i];
      api.guide.say(['Napiš slovo', `${w}.`, 'Písmenka spoj jedním tahem.']);
      await traceWord(stage, api, w, i < 3 ? 'guide' : 'faint');
      await api.ok(null, null, w);
    },
  });
}

export function copy(node) {
  runExercise({
    area: node.area, node, rounds: node.words.length,
    intro: 'Prrr. Opiš tiskací slovo psacím písmem. Cestička je skoro neviditelná.',
    again: false,
    round: async (stage, i, api) => {
      const w = node.words[i];
      api.guide.say(['Opiš slovo', `${w}.`]);
      await traceWord(stage, api, w, 'faint');
      await api.ok(null, null, w);
    },
  });
}

export function dictate(node) {
  runExercise({
    area: node.area, node, rounds: node.words.length,
    intro: 'Mňau! Diktát! Já řeknu slovo a ty ho napíšeš úplně sama. Pak si to porovnáš se vzorem.',
    again: false,
    round: async (stage, i, api) => {
      const w = node.words[i];
      stage.append(h('div.row', { style: 'align-items:center' }, h('button.pic', { onclick: () => say(`${w}.`) }, picOf(w)), h('button.icon-btn', { onclick: () => say(`${w}.`) }, '🔊')));
      say(['Napiš:', `${w}.`]);
      await freeWrite(stage, w, api);
      stat(`d:${w}`, true);
      await api.ok(null, null, w);
    },
  });
}

// Velké písmeno bez cestičky
async function capitalRound(stage, api, node) {
  const l = pickNew(node.letters, (x) => `w:${x}`);
  api.guide.say(['Fičák odfoukl písmenko', `${NAMES[l]}.`, 'Napiš ho znovu!']);
  await writeLetter(stage, l, node.practice ? 'faint' : 'free', {
    onMiss: () => api.miss(`w:${l}`, 'Cestička utekla. Zkus to znovu od zelené tečky.'),
    onHint: () => api.guide.say('Začni u zelené tečky.'),
  });
  stat(`w:${l}`, true);
}

export const BOSS_MODES = ['dictate', 'copy', 'capital'];
export const towerBossRound = async (stage, api, node) => {
  const mode = node.type === 'boss' ? pick(node.modes || BOSS_MODES) : 'copy';
  if (mode === 'capital') { await capitalRound(stage, api, node); return api.ok(null); }
  const w = pickNew(node.words.filter((x) => [...x].every((c) => CURSIVE[c] || c === 'h')), (x) => `d:${x}`);
  if (mode === 'dictate') {
    stage.append(h('div.row', { style: 'align-items:center' }, h('button.pic', { onclick: () => say(`${w}.`) }, picOf(w)), h('button.icon-btn', { onclick: () => say(`${w}.`) }, '🔊')));
    api.guide.say(['Fičák odfoukl slovo', `${w}.`, 'Napiš ho sama.'], { hide: `${w}.` });
    await freeWrite(stage, w, api);
  } else {
    api.guide.say(node.practice ? ['Napiš slovo', `${w}.`] : node.type === 'rescue' ? ['Napiš slovo', `${w}.`, 'Ustřihneš šlahoun!'] : ['Fičák rozfoukal slovo', `${w}.`, 'Napiš ho znovu!']);
    await traceWord(stage, api, w, 'faint');
  }
  await api.ok(null);
};
export const TOWER = { word, copy, dictate, write };
