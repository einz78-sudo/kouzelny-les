// Stavění mostu – hra Mostu přes desítku. Montessori červenomodré tyče naopak: délka je daná a dítě hledá, z čeho ji složit.
// Správných mostů je vždycky víc. Druhý most přes stejnou řeku musí být z jiných prken.
import { h, pickNew, rand, wait, wiggle, cheer } from '../ui.js';
import { runExercise } from '../engine.js';
import { speak, sfx } from '../speech.js';
import { rng } from '../art.js';
import { doll } from '../puppet.js';
import { NUM, range } from './math.js';

// Barvy podle montessori korálků: jednička červená, dvojka zelená, trojka růžová…
const COLOR = ['', '#f0564c', '#6cc25a', '#ff9cc4', '#ffd23f', '#7cc8f5', '#b48ae0', '#f4efe6', '#c08a5a', '#5a7fe0'];

function solutions(stock, n) { // různé součty (na pořadí nezáleží)
  const out = new Set();
  for (let m = 1; m < 1 << stock.length; m++) { const p = stock.filter((_, k) => m & (1 << k)); if (p.reduce((a, b) => a + b, 0) === n) out.add(key(p)); }
  return out;
}
const key = (p) => [...p].sort((a, b) => b - a).join('+');
// Šest prken, ze kterých jdou postavit aspoň tři různé mosty.
function lumber(n, seed) {
  const R = rng(seed); const top = Math.min(9, n - 1); let s;
  do { s = Array.from({ length: 6 }, () => 1 + Math.floor(R() * top)); } while (solutions(s, n).size < 3 || s.some((x) => s.filter((y) => y === x).length > 2));
  return s.sort((a, b) => b - a);
}

// before = most, který už přes tuhle řeku vedl
export function planksRound(stage, api, { n, seed, before = '' }) {
  return new Promise((resolve) => {
    const laid = []; let busy = false;
    const kumula = h('div.jumper.builder', doll('kumula'));
    const gorge = h('div.gorge', { style: `--n:${n}` }, h('div.bank.left'), h('div.water'), h('div.bank.right', h('b', String(n))),
      ...range(0, n).map((k) => h('i.tick' + (k % 5 ? '' : '.five'), { style: `--k:${k}` }, k === 0 || (k === 10 && n > 10) ? String(k) : '')), kumula);
    const sum = () => laid.reduce((a, p) => a + p.len, 0);
    const eq = h('div.eq.bridge-eq');
    const stand = (x) => { kumula.style.setProperty('--x', x); };
    const wood = (len) => ({ style: `--len:${len};--c:${COLOR[len]}`, 'aria-label': `Prkno ${len}` });
    const redraw = () => {
      gorge.querySelectorAll('.plank').forEach((p) => p.remove());
      let x = 0;
      for (const p of laid) {
        const b = h('button.plank', wood(p.len), h('b', String(p.len))); b.style.setProperty('--at', x); x += p.len;
        b.addEventListener('click', () => { if (busy) return; laid.splice(laid.indexOf(p), 1); p.el.classList.remove('used'); sfx.tap(); redraw(); });
        gorge.insertBefore(b, kumula);
      }
      eq.replaceChildren(...(laid.length ? [laid.length > 1 ? `${laid.map((p) => p.len).join(' + ')} = ${sum()}` : String(sum())] : ['…']));
    };
    const stock = h('div.lumber', { style: `--n:${n}` }, ...lumber(n, seed).map((len) => {
      const b = h('button.plank', wood(len), h('b', String(len))); const p = { len, el: b };
      b.addEventListener('click', () => {
        if (busy || b.classList.contains('used')) return;
        if (sum() + len > n) { wiggle(b); sfx.oops(); api.say('Tohle prkno je moc dlouhé. Zkus kratší, nebo nějaké vyměň.'); return; }
        laid.push(p); b.classList.add('used'); sfx.pop(); redraw();
      });
      return b;
    }));
    const go = h('button.btn.big.pink.make-go', 'Hop přes most ✔');
    go.addEventListener('click', async () => {
      if (busy) return;
      if (sum() === n && key(laid.map((p) => p.len)) === before) { wiggle(gorge); api.say('Takový most už jsme měli. Zkus jiná prkna.'); return; }
      busy = true; go.style.visibility = 'hidden';
      let x = 0;
      for (const p of laid) { // Kumula skáče po prknech a počítá, kde už je
        x += p.len; stand(x - (x === n ? 0 : 0.4)); cheer(kumula); sfx.pop();
        await Promise.all([wait(650), Promise.race([speak(`${NUM[x]}.`, 'kumula'), wait(1300)])]);
        if (!gorge.isConnected) return;
      }
      if (x === n) {
        stand(n + 1.4); cheer(kumula); await wait(500);
        await api.ok(`br:${n}`, 'Hop hop, jsem na druhé straně!', `${laid.map((p) => p.len).join(' + ')} = ${n}`); resolve(key(laid.map((p) => p.len))); return;
      }
      wiggle(kumula); api.miss(`br:${n}`, 'Jejda, most ještě nedosáhne na druhý břeh. Přidej prkno.');
      await wait(900); stand(-1.4); await wait(400); busy = false; go.style.visibility = '';
    });
    if (before) gorge.append(h('div.hint', `Tenhle už máme: ${before.replaceAll('+', ' + ')}`));
    stage.append(gorge, eq, stock, go);
    stand(-1.4); redraw();
    api.say(before ? 'A teď jinak! Postav stejně dlouhý most z jiných prken.' : ['Řeka je široká', `${NUM[n]}.`, 'Postav most!']);
  });
}
const river = (level) => ({ n: pickNew(level === 1 ? range(6, 10) : range(11, 20), (x) => `br:${x}`), seed: rand(1, 99999) });

export function planks(node) {
  let last = null; // řeka, přes kterou se staví dvakrát
  runExercise({
    area: node.area, node, rounds: 6, again: false,
    intro: node.level === 1 ? 'Vrrr! Voda odnesla most! Postavíme nový. Prkna musí být dohromady přesně tak dlouhá, jak je řeka široká.' : 'Hop hop! Teď je řeka širší než deset. Která prkna budeš potřebovat?',
    round: async (s, i, api) => {
      if (i % 2 && last?.i === i - 1) { await planksRound(s, api, last); return; }
      const me = { i, ...river(node.level) };
      const p = planksRound(s, { ...api, ok: (k, t, l) => { last = { ...me, before: key(l.split(' = ')[0].split(' + ').map(Number)) }; return api.ok(k, t, l); } }, me);
      await p;
    },
  });
}
