// Plánovací tabulka: kartičky se ťuknutím nebo prstem skládají za sebe, hotové se odkládají na druhou stranu.
import { h, show, cheer, wiggle } from './ui.js';
import { S, save, today, limitReached } from './state.js';
import { speak, sfx, stop } from './speech.js';
import { nav } from './nav.js';
import { nextOf } from './modules/letter.js';
import { CARDS, TIMES, plan, put, takeOut, ready, begin, edit, canEdit, addPair, finished, nextCard, putAside, playState, startPlay, sand, inPlan, extraSlot } from './plan.js';
import { cardUrl, glassSvg } from './plan-art.js';

const SAY = {
  hello: 'Mňau! Co dnes budeme dělat? Vyber si tři kartičky a seřaď je, jak chceš.',
  weekend: 'Dnes je víkend. Jestli chceš, přidej si ještě jednu kartičku.',
  left: 'Minule ti něco zbylo. Kartička s lístečkem na tebe počkala.',
  pair: 'Vyber si jednu práci a jednu hru.',
  moved: 'Hraní přijde na řadu po první práci.',
  go: 'Plán je hotový! Ťukni na první kartičku.',
  next: 'Dál máš v plánu',
  wait: 'Na tuhle kartičku ještě nepřišla řada. Podívej se, co je v plánu před ní.',
  none: 'Tohle dnes v plánu ještě není. Podívej se na tabulku.',
  aside: 'Hotovo! Přesuň kartičku na druhou stranu.',
  still: 'Tahle kartička ještě čeká, až ji uděláš.',
  time: 'Jak dlouho si chceš hrát? Vyber si hodiny.',
  fun: 'Celý plán je hotový! Co tě dnes nejvíc bavilo?',
};

// why: proč se tabulka otevřela ('wait', 'none' nebo 'time'), k: které místo dítě chtělo, id: který domeček
export function planScreen({ why = '', k = '', id } = {}) {
  stop();
  const board = h('div.pln-board'); const text = h('span'); let last = '';
  const say = (t) => { last = t; text.textContent = [t].flat().join(' '); return speak(t, 'posypka'); };
  const cat = h('button.pln-cat', { 'aria-label': 'Posypka', onclick: () => { sfx.tap(); cheer(cat); speak(last, 'posypka'); } }, h('img', { src: 'img/postavy/posypka.webp', alt: '', draggable: 'false' }));
  const acts = h('div.pln-acts');
  const screen = h('div.screen.planscr',
    h('div.topbar', h('button.icon-btn', { 'aria-label': 'Mapa světa', onclick: () => { sfx.tap(); nav.world(); } }, '🌍'), h('div.chip', '🗓️ Můj plán'), h('div.spacer'), h('div.chip.pln-day', new Date().toLocaleDateString('cs-CZ', { weekday: 'long' }))),
    board, h('div.pln-foot', cat, h('div.bubble', h('button.say', { 'aria-label': 'Přečíst znovu', onclick: () => { sfx.tap(); speak(last, 'posypka'); } }, '🔊'), text), acts));
  screen.dataset.day = today();

  // Kartička. Ťuknutí i tažení prstem dělají totéž; onDrop dostane prvek, na který se kartička pustila.
  function card(c, { cls = '', tap, drop, extra }) {
    const el = h('button.pln-card' + (CARDS[c.k].work ? '.work' : '.free') + cls, { 'aria-label': CARDS[c.k].name }, h('img', { src: cardUrl(c.k), alt: '', draggable: 'false' }), h('b', CARDS[c.k].name), extra);
    let from = null; let ghost = null; let dragged = false;
    if (drop) {
      el.classList.add('grab');
      el.addEventListener('pointerdown', (e) => { if (!e.isPrimary) return; from = [e.clientX, e.clientY]; dragged = false; el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', (e) => {
        if (!from) return; const [dx, dy] = [e.clientX - from[0], e.clientY - from[1]];
        if (!ghost) {
          if (Math.hypot(dx, dy) < 10) return; dragged = true; const r = el.getBoundingClientRect();
          ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; screen.append(ghost); el.classList.add('away');
        }
        ghost.style.transform = `translate(${dx}px,${dy}px) rotate(-3deg)`;
      });
      const end = (e) => {
        from = null; if (!ghost) return; ghost.remove(); ghost = null; el.classList.remove('away');
        if (e.type === 'pointerup') drop(document.elementFromPoint(e.clientX, e.clientY));
      };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    }
    el.addEventListener('click', () => { if (dragged) { dragged = false; return; } tap?.(el); });
    return el;
  }

  // ---------- skládání plánu ----------
  function place(key, i) {
    const r = put(key, i); if (!r) { sfx.oops(); return draw(); }
    sfx.pop(); draw(); if (r === 'moved') { wiggle(board.querySelector(`[data-k="${key}"]`)); say(SAY.moved); } else { last = text.textContent = plan().round ? SAY.pair : SAY.hello; speak(`${CARDS[key].name}.`, 'posypka'); }
  }
  const slotOf = (el) => el?.closest?.('[data-slot]')?.dataset.slot;
  function drawEdit(p) {
    const slots = p.todo.map((c, i) => h('div.pln-slot' + (extraSlot(p) && !c && i === p.todo.length - 1 ? '.more' : ''), { 'data-slot': i }, c ? card(c, {
      tap: (el) => { if (takeOut(c.k)) { sfx.tap(); draw(); } else wiggle(el); },
      drop: (el) => { const i2 = slotOf(el); if (i2 !== undefined) place(c.k, Number(i2)); else if (el?.closest('.pln-shelf') && takeOut(c.k)) { sfx.tap(); draw(); } },
    }) : h('span', String(p.done.length + i + 1))));
    slots.forEach((el, i) => { if (p.todo[i]) el.firstChild.dataset.k = p.todo[i].k; });
    const shelf = h('div.pln-shelf', ...Object.keys(CARDS).map((k) => (inPlan(k) ? h('div.pln-gone') : card({ k }, {
      tap: () => place(k), drop: (el) => { const i = slotOf(el); if (i !== undefined) place(k, Number(i)); }, extra: p.old.includes(k) && !p.done.some((c) => c.k === k) ? h('i.pln-leaf', '🍃') : null,
    }))));
    board.replaceChildren(h('div.pln-main', h('div.pln-row', ...slots), shelf), ...(p.done.length ? [doneSide(p)] : []));
    acts.replaceChildren(...(ready() ? [h('button.btn.green.pop', { onclick: () => { sfx.ok(); begin(); draw(); say(SAY.go); } }, 'Mám naplánováno ➜')] : []));
  }

  // ---------- plán během dne ----------
  function aside(key) {
    if (!putAside(key)) { sfx.oops(); return say(SAY.still); }
    sfx.ok(); draw(); talk();
  }
  function go(c, el) {
    if (c.did) return aside(c.k);
    if (CARDS[c.k].work) { stop(); sfx.tap(); return limitReached() ? nav.enough() : nav.area(nextOf(c.k).area.id); }
    const st = playState(c.k);
    if (st === 'open') { stop(); sfx.tap(); return nav[c.k](); }
    if (st === 'time') return chooseTime(c.k);
    sfx.tap(); wiggle(el); say(SAY.wait);
  }
  function doneSide(p, pickFun = false) {
    return h('div.pln-done' + (pickFun ? '.asks' : ''), h('h3', '✓ Hotovo'), h('div.pln-stack', ...p.done.map((c, i) => card(c, { cls: '.small' + (p.fun === c.k ? '.fun' : ''), tap: pickFun ? () => { p.fun = c.k; save(); sfx.ok(); draw(); cheer(board.querySelectorAll('.pln-stack .pln-card')[i]); } : null, extra: p.fun === c.k ? h('i.pln-heart', '💛') : null }))));
  }
  function drawDay(p) {
    if (finished()) {
      board.replaceChildren(doneSide(p, true));
      acts.replaceChildren(...(limitReached() ? [] : [h('button.btn', { onclick: () => { sfx.tap(); addPair(); draw(); say(SAY.pair); } }, '➕ Ještě práci a hru')]), h('button.btn.green', { onclick: () => { sfx.tap(); nav.world(); } }, 'Na mapu ➜'));
      return;
    }
    const now = nextCard();
    const row = h('div.pln-row', ...p.todo.map((c) => h('div.pln-slot', card(c, {
      cls: (c.did ? '.did' : '') + (c === now && !p.todo.some((x) => x.did) ? '.now' : ''), tap: (el) => go(c, el),
      drop: (el) => { if (el?.closest('.pln-done')) aside(c.k); },
      extra: c.did ? h('i.pln-tick', '✓') : c.min ? h('i.pln-mini', { html: glassSvg(sand(c.k)) }) : null,
    }), c.min && !c.did ? h('button.pln-enough', { onclick: () => aside(c.k) }, 'Dohráno ✓') : null)));
    board.replaceChildren(h('div.pln-main', row), doneSide(p));
    acts.replaceChildren(...(canEdit() ? [h('button.btn', { onclick: () => { sfx.tap(); edit(); draw(); } }, '✏️ Změnit plán')] : []));
  }
  function draw() { const p = plan(); screen.classList.toggle('editing', !p.started); if (p.started) drawDay(p); else drawEdit(p); }

  // Čas na hraní si dítě zvolí předem, hodiny jsou různě velké.
  function chooseTime(key) {
    sfx.tap(); let gift = false; const bonus = S().bonus || 0;
    const close = () => { stop(); sfx.tap(); panel.remove(); };
    const start = (m) => { stop(); sfx.ok(); startPlay(key, m, gift); nav[key](key === 'house' ? id : undefined); };
    const extra = bonus ? h('button.btn.pln-gift', { onclick: () => { gift = !gift; sfx.tap(); extra.classList.toggle('on', gift); extra.textContent = `${gift ? '✓' : '🎁'} ${bonus} min navíc z dřívějška`; } }, `🎁 ${bonus} min navíc z dřívějška`) : null;
    const panel = h('div.mail', h('div.sheet', h('h2', `${CARDS[key].name}: jak dlouho?`),
      h('div.pln-times', ...TIMES.map((m, i) => h('button.pln-time', { style: `--g:${[0.62, 0.8, 1][i]}`, onclick: () => start(m) }, h('span', { html: glassSvg(1) }), h('b', `${m} minut`)))), extra, h('button.btn', { onclick: close }, 'Ještě ne')));
    screen.append(panel); say(SAY.time);
  }

  // Co Posypka řekne podle toho, kde plán zrovna je. Nic nehodnotí, jen připomene, co je dál.
  function talk() {
    const p = plan(); const n = nextCard();
    if (finished()) return say(SAY.fun);
    if (!p.started) return p.round ? say(SAY.pair) : say([SAY.hello, ...(p.old.length ? [SAY.left] : []), ...(extraSlot(p) ? [SAY.weekend] : [])]);
    if (p.todo.some((c) => c.did)) return say(SAY.aside);
    return say([SAY.next, `${CARDS[n.k].name}.`]);
  }

  draw(); show(screen);
  if (why === 'time') chooseTime(k); else if (why) { if (plan().begun) say(SAY[why]); else talk(); } else talk();
}
