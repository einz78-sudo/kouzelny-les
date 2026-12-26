// Lekce Vodovky má tři části: kolik vody, mokré do mokrého, obrázek po vrstvách.
// Podle Montessori: Bibi vidí sama, co voda s barvou udělá. Krása se nehodnotí, stačí postup vyzkoušet do konce.
import { h, wait } from '../ui.js';
import { sfx } from '../speech.js';
import { partsLesson } from '../parts.js';
import { waterSet, washPad } from '../watercolor.js';
import { COLORS } from './paint.js';
import { box } from '../art.js';

const INK = '#5b3a52'; const C = Object.fromEntries(['cervena', 'oranzova', 'zluta', 'svetlezelena', 'zelena', 'svetlemodra', 'modra', 'fialova', 'ruzova'].map((k, i) => [k, COLORS[i][0]])); const NAME = Object.fromEntries(COLORS.map(([c, n]) => [c, n]));
const svg = (w, ht, body) => `<svg viewBox="0 0 ${w} ${ht}" width="100%" height="100%" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`; const lines = (list) => list.map((d) => `<path d="${d}"/>`).join('');
const drop = (x) => `M${x} 14C${x + 16} 56 ${x + 48} 76 ${x + 48} 112A48 48 0 0 1 ${x - 48} 112C${x - 48} 76 ${x - 16} 56 ${x} 14Z`; const DROPS = [64, 192, 320, 448, 576].map(drop);
const WINGS = { left: 'M306 156C250 60 110 30 60 82C34 120 90 176 306 176ZM306 196C200 196 90 230 96 282C110 328 230 300 306 222Z', right: 'M334 156C390 60 530 30 580 82C606 120 550 176 334 176ZM334 196C440 196 550 230 544 282C530 328 410 300 334 222Z' };
const FLY = `<g fill="#8fd6c8"><path d="M320 128Q340 160 330 230L324 380Q320 392 316 380L310 230Q300 160 320 128Z"/><circle cx="320" cy="112" r="24"/></g><g fill="${INK}" stroke="none"><circle cx="308" cy="106" r="7"/><circle cx="332" cy="106" r="7"/></g>`;
const POND = 'M70 210C60 110 190 62 330 70C480 60 600 120 580 220C570 320 440 348 310 340C170 350 80 310 70 210Z'; const REEDS = '<path d="M46 330Q60 220 40 150M70 340Q84 250 78 190M600 340Q590 250 612 170"/><g fill="#a9744f"><rect x="30" y="112" width="20" height="50" rx="10"/><rect x="68" y="152" width="20" height="48" rx="10"/><rect x="602" y="132" width="20" height="48" rx="10"/></g>';
const CLOUD = 'M120 210C70 210 60 140 118 134C116 76 200 58 226 104C256 60 340 78 332 136C392 138 390 210 336 210Z';
const FRAME = box(0, 0, 640, 400, 0); const FAR = 'M4 250Q110 150 220 214T420 196T636 226V396H4Z'; const NEAR = 'M4 330Q150 240 330 310T636 290V396H4Z'; const WAVES = 'M4 226Q60 200 116 226T228 226T340 226T452 226T564 226T636 220V396H4Z';
const sweep = (x1, y1, x2, y2, gap) => { const out = []; let flip = false; for (let y = y1; y <= y2; y += gap) { for (let i = 0; i <= 16; i++) { const t = flip ? 1 - i / 16 : i / 16; out.push([x1 + (x2 - x1) * t, y]); } flip = !flip; } return out; };

export const waterLesson = () => partsLesson({
  id: 'water', names: ['Kolik vody?', 'Mokré do mokrého', 'Obrázek po vrstvách'], state: {},
  learned: 'Lekce je hotová. V editoru teď najdeš vodovky, kelímek a sluníčko.', again: 'Víc vody, světlejší barva. A další vrstva až na suché.',
  exits: [['voda', 'water', 'Malovat vodovkami']],
}, (L) => {
  const { st, doll, room, say, hint, keep, present, offer, passed, tips } = L; let pad = null;
  // Barvy, kelímek a tlačítka vedle papíru
  function table(colors, use = ['cup', 'drop', 'light']) {
    const set = waterSet({ color: C[colors[0]], sun: () => pad.shine(), onChange: () => face() }); const inks = colors.map((k) => h('button.pt-ink', { 'aria-label': NAME[C[k]], title: NAME[C[k]], style: `--c:${C[k]}`, onclick: () => { sfx.tap(); set.pick(C[k]); face(); } }));
    const face = () => inks.forEach((b, i) => b.classList.toggle('on', !set.S.clean && set.S.color === C[colors[i]])); face();
    const again = h('button.mx-wash', { onclick: () => { sfx.pop(); again.act?.(); } }, 'Nový papír');
    return { set, again, el: h('div.wt-table', h('div.wt-inks', ...inks), h('div.wt-tools', set.load, ...use.map((k) => set[k]), again)) };
  }

  // ---- 1. Kolik vody? ----
  function water(again) {
    const demo = () => {
      const T = table(['ruzova'], ['cup']); const one = [drop(100), drop(260)]; pad = washPad(360, 176, svg(360, 176, lines(one)), { set: T.set, locked: () => true }); room.replaceChildren(h('div.wt-sheet.small', pad.el), T.el, L.foot); const m = one.map((d) => pad.wash.cells(d));
      present([() => say('Naberu růžovou a namaluju kapku.', 'maluje'), (on) => pad.auto(C.ruzova, 0, 16, sweep(58, 20, 142, 160, 13), on, m[0]), () => say('Teď štětec namočím v kelímku.', 'postoj'), async () => { T.set.cup.click(); await wait(500); T.set.cup.click(); await wait(500); T.set.cup.click(); }, (on) => pad.auto(C.ruzova, 3, 16, sweep(218, 20, 302, 160, 13), on, m[1]), () => say('Vody je víc a barva je světlejší.', 'napad'), () => wait(700)], () => { st.water = 1; keep(0); free(); });
    };
    function free() { // nejdřív volné zkoušení
      const T = table(['modra', 'zelena', 'fialova'], ['cup']); const used = new Set(); pad = washPad(640, 240, svg(640, 240, lines([box(4, 4, 632, 232, 14)])), { set: T.set, size: 22, locked: () => L.locked, onStroke: () => { used.add(T.set.S.dip); if (used.size > 2) offer('Malovat kapky ➜', () => { L.run++; L.hideNext(); five(); }); else if (used.size === 1 && !L.told) { L.told = 1; say('A teď štětec namoč v kelímku a zkus to vedle.', 'postoj'); } } }); T.again.act = () => { pad.wash.clear(); pad.wash.render(); };
      room.replaceChildren(h('div.wt-sheet', pad.el), T.el, L.foot); L.told = 0; say('Teď ty. Vyber barvu a maluj. Co udělá voda z kelímku?', 'postoj'); tips(['Co se stane s barvou, když přidáš vodu?', () => ['Namaluj čáru, ťukni na kelímek a namaluj další vedle.', T.set.cup], () => ['Zkus tři různé čáry. Před každou další ťukni na kelímek.', T.set.cup]]);
    }
    function five() {
      const T = table(['modra', 'zelena', 'fialova'], ['cup']); const how = DROPS.map(() => null); let now = -1; let masks = null; let ok = false; let tries = 0;
      pad = washPad(640, 176, svg(640, 176, lines(DROPS)), {
        set: T.set, size: 17, locked: () => L.locked,
        begin: (x) => { now = Math.min(4, Math.floor(x / 128)); const key = T.set.S.color + T.set.S.dip; if (how[now]?.key !== key) { pad.wash.wipe(masks[now]); how[now] = { key, dip: T.set.S.dip }; } return masks[now]; }, // jedna kapka = jedno nabrání, znovu se dá přemalovat
        onStroke: check,
      });
      masks = DROPS.map((d) => pad.wash.cells(d)); T.again.act = () => { how.fill(null); pad.wash.clear(); pad.wash.render(); ok = false; };
      function check() {
        const done = how.map((q, i) => q && pad.wash.painted(masks[i]) > 0.55); const n = done.filter(Boolean).length; if (!st.part) keep(0.2 + n * 0.14); if (n < 5) { const gap = how.findIndex((q, i) => q && !done[i]); if (gap >= 0 && how.filter(Boolean).length > n + (now === gap ? 1 : 0)) hint('Některá kapka je ještě napůl prázdná. Vybarvi ji celou.', 'premysli'); else if (n === 4 && how.every(Boolean)) hint('Vybarvi ještě poslední kapku celou.', 'premysli'); return; }
        if (how.every((q, i) => !i || q.dip > how[i - 1].dip)) { if (ok) return; ok = true; doll.react(); passed(1); offer('Další část ➜'); say('Z jedné barvy je pět odstínů, a stačila na to voda.', 'napad'); } else { ok = false; L.hideNext(); if (tries++ % 2 === 0) hint('Porovnej kapky vedle sebe. Je každá o kousek světlejší než ta před ní? Kterou chceš, můžeš přemalovat.', 'premysli'); }
      }
      room.replaceChildren(h('div.wt-sheet', pad.el), T.el, L.foot); say('Namaluj pět kapek. První nejsytější a každou další o kousek světlejší.', 'postoj');
      tips(['Ve které kapce bude vody nejvíc?', () => ['Před každou další kapkou ťukni na kelímek.', T.set.cup], () => { const i = how.findIndex((q, n) => !q || pad.wash.painted(masks[n]) <= 0.55 || (n && q.dip <= (how[n - 1]?.dip ?? -1))); return i < 1 ? 'První kapku vybarvi celou, bez vody.' : [`${['Druhá', 'Třetí', 'Čtvrtá', 'Pátá'][i - 1]} kapka potřebuje víc vody než ta před ní. Namoč štětec a vybarvi ji celou.`, T.set.cup]; }]);
    }
    if (st.water && !again) free(); else demo();
  }

  // ---- 2. Mokré do mokrého ----
  function wetWet(again) {
    const demo = () => {
      const T = table(['oranzova', 'ruzova'], ['drop']); pad = washPad(450, 260, svg(450, 260, lines([CLOUD])), { set: T.set, locked: () => true }); const m = pad.wash.cells(CLOUD); room.replaceChildren(h('div.wt-sheet.small', pad.el), T.el, L.foot);
      present([() => say('Mráček nejdřív natřu čistou vodou.', 'maluje'), (on) => { T.set.drop.click(); return pad.auto(null, 0, 30, sweep(60, 70, 390, 215, 26), on, m); }, () => say('Papír se leskne, je mokrý. Teď kápnu barvy.', 'postoj'), (on) => { T.set.pick(C.oranzova); return pad.auto(C.oranzova, 0, 26, [[150, 170], [180, 160], [200, 170]], on, m); }, (on) => { T.set.pick(C.ruzova); return pad.auto(C.ruzova, 0, 26, [[260, 130], [290, 140], [310, 170]], on, m); }, () => wait(1500), () => say('Barvy se rozpíjejí samy.', 'napad'), () => wait(1200)], () => { st.wet = 1; keep(0); fly(); });
    };
    // Puntíky pod papírem ukazují, kolik barev už na každé straně je
    const tally = (n) => h('div.wt-tally', ...Array.from({ length: n }, (_, k) => h('span', ...[0, 1].map(() => h('i')), k || n === 1 ? 'mokrý papír' : 'suchý papír')));
    const fill = (el, ...sets) => sets.forEach((q, k) => [...el.children[k].children].forEach((d, i) => { const c = [...q][i]; d.classList.toggle('on', !!c); d.style.setProperty('--c', c || 'transparent'); }));
    function fly() {
      const T = table(['zluta', 'modra', 'fialova', 'svetlezelena'], ['drop', 'light']); const count = tally(2); let dry = new Set(); let wet = new Set(); let masks = null; let ok = false;
      const need = (q) => (q.size ? 'ještě jednu barvu' : 'dvě barvy vedle sebe');
      pad = washPad(640, 400, svg(640, 400, lines([WINGS.left, WINGS.right]) + FLY), {
        set: T.set, size: 24, locked: () => L.locked, begin: () => masks.all,
        // Na pořadí stran nezáleží. Rozhoduje, jestli byl papír mokrý přímo pod štětcem.
        onStroke: () => {
          const { S } = T.set; const l = pad.wash.onWet(masks.left); const r = pad.wash.onWet(masks.right); if (l < 0 && r < 0) return;
          if (!S.clean) { if (l >= 0 && l < 0.5) dry.add(S.color); if (r > 0.3) wet.add(S.color); fill(count, dry, wet); if (st.part < 2) keep(Math.min(0.5, (Math.min(2, dry.size) + Math.min(2, wet.size)) * 0.12)); }
          if (ok) return; if (dry.size > 1 && wet.size > 1) { ok = true; doll.react(); say('Podívej se na obě strany. Co udělaly barvy na suchém papíře a co na mokrém?', 'napad'); offer('Malovat rybník ➜', () => { L.run++; L.hideNext(); pond(); }); return; }
          if (S.clean) hint(l >= 0 && r < 0 ? 'Levá křídla mají být suchá. Přisviť na ně sluníčkem. Vodu dej na pravá.' : `Papír je mokrý. Teď na pravá křídla kápni ${need(wet)}.`, 'premysli');
          else if (r >= 0 && r <= 0.3 && wet.size < 2) hint('Tady je papír suchý. Vezmi čistou vodu, natři pravá křídla a hned přidej barvu.', 'premysli');
          else if (l >= 0.5 && dry.size < 2) hint('Levá křídla jsou ještě mokrá. Přisviť na ně sluníčkem a pak přidej barvu.', 'premysli');
          else if (wet.size > 1) hint(`Pravá křídla jsou hotová. Teď na levá, suchá, namaluj ${need(dry)}.`, 'postoj');
          else if (dry.size > 1) hint(wet.size ? 'Na pravá křídla přidej ještě jednu barvu, dokud jsou mokrá.' : 'Levá křídla jsou hotová. Pravá nejdřív natři čistou vodou a pak přidej dvě barvy.', 'postoj');
          else hint(r >= 0 ? 'Na pravá křídla přidej ještě jednu barvu, dokud jsou mokrá.' : 'Vedle přidej na levá křídla ještě jednu barvu.', 'postoj');
        },
      });
      masks = { left: pad.wash.cells(WINGS.left), right: pad.wash.cells(WINGS.right) }; masks.all = masks.left.map((v, i) => v | masks.right[i]); T.again.act = () => { pad.wash.clear(); pad.wash.render(); if (!ok) { dry = new Set(); wet = new Set(); fill(count, dry, wet); } };
      room.replaceChildren(h('div.wt-sheet', pad.el), count, T.el, L.foot); say('Teď ty. Levá křídla vážky vymaluj na suchém papíře dvěma barvami vedle sebe.', 'postoj'); tips(['Která křídla mají být suchá a která mokrá?', () => ['Levá nech suchá. Pravá nejdřív natři čistou vodou.', T.set.drop], () => (dry.size < 2 ? 'Vyber dvě barvy a namaluj je vedle sebe na levá křídla.' : ['Ťukni na kapku vody, natři pravá křídla a hned přidej dvě barvy.', T.set.drop])]);
    }
    function pond() {
      const T = table(['svetlemodra', 'modra', 'zelena', 'fialova'], ['drop', 'light']); const count = tally(1); let mask = null; let wet = new Set(); let ok = false; let dryTries = 0;
      pad = washPad(640, 400, svg(640, 400, lines([POND]) + REEDS), { set: T.set, size: 30, locked: () => L.locked, begin: () => mask, onStroke: () => {
        const { S } = T.set; const on = pad.wash.onWet(mask); if (on < 0 || S.clean || ok) return;
        if (on > 0.3) { wet.add(S.color); fill(count, wet); if (wet.size < 2) return void hint('Ještě jednu barvu, dokud je rybník mokrý.', 'postoj'); }
        else return void hint(dryTries++ ? 'Vezmi kapku čisté vody, natři rybník a hned přidej barvu.' : 'Tady se barva nerozpila. Co papíru chybí?', 'premysli');
        ok = true; doll.react(); passed(2); offer('Další část ➜'); say('Voda v rybníku se maluje sama. Můžeš přidat další barvy, nebo jít dál.', 'napad');
      } });
      mask = pad.wash.cells(POND); T.again.act = () => { pad.wash.clear(); pad.wash.render(); if (!ok) { wet = new Set(); fill(count, wet); } }; room.replaceChildren(h('div.wt-sheet', pad.el), count, T.el, L.foot); say('Teď rybník. Jak to uděláš, aby se v něm barvy samy rozpily?', 'postoj'); tips(['Kdy se barvy na křídlech rozpily?', 'Rybník musí být mokrý.', () => ['Ťukni na kapku vody, natři rybník a hned přidej dvě barvy.', T.set.drop]]);
    }
    if (st.wet && !again) fly(); else demo();
  }

  // ---- 3. Obrázek po vrstvách ----
  function layers(again) {
    const demo = () => {
      const T = table(['svetlemodra', 'modra'], ['cup', 'light']); pad = washPad(640, 400, '', { set: T.set, locked: () => true }); const m = [pad.wash.cells(FRAME), pad.wash.cells(WAVES)]; room.replaceChildren(h('div.wt-sheet', pad.el), T.el, L.foot);
      present([() => say('Namaluju moře. Nejdřív celé nebe, světle.', 'maluje'), (on) => { T.set.pick(C.svetlemodra); T.set.cup.click(); T.set.cup.click(); return pad.auto(C.svetlemodra, 2, 34, sweep(20, 24, 620, 394, 44), on, m[0]); }, () => say('Teď to musí uschnout. Přisvítím sluníčkem.', 'postoj'), async (on) => { T.set.light.click(); while (on() && pad.wash.wet) await wait(100); }, () => say('Na suché nebe přidám tmavší vlny.', 'maluje'), (on) => { T.set.pick(C.modra); return pad.auto(C.modra, 1, 34, sweep(20, 226, 620, 390, 40), on, m[1]); }, () => say('Kraj vln je ostrý, protože nebe bylo suché.', 'napad'), () => wait(700)], () => { st.layers = 1; keep(0); land(); });
    };
    function land() {
      const T = table(['svetlemodra', 'ruzova', 'zluta', 'svetlezelena', 'zelena', 'fialova'], ['cup', 'drop', 'light']); const plan = [
        ['Namaluj krajinu s kopci. Začni nebem přes celý papír. Přidej hodně vody, ať je světlé.', FRAME, ''],
        ['Nebe je suché. Teď vzdálené kopce, o kousek tmavší.', FAR, lines([FAR])], ['A nakonec blízké kopce. Ty jsou nejtmavší.', NEAR, lines([FAR, NEAR])],
      ]; let k = 0; let mask = null; let full = false; let strokes = 0; const count = h('div.wc-count', ...plan.map(() => h('i')));
      pad = washPad(640, 400, '', { set: T.set, size: 32, locked: () => L.locked, begin: () => mask, onStroke: () => check(), onDry: () => dried() }); const over = pad.el.querySelector('.hl-over');
      function begin() { mask = pad.wash.cells(plan[k][1]); full = false; strokes = 0; over.innerHTML = svg(640, 400, plan[k][2]); if (!k) over.innerHTML = svg(640, 400, `<g opacity=".25">${lines([FAR, NEAR])}</g>`); say(plan[k][0], 'postoj'); tips([() => (full ? 'Je papír už suchý?' : 'Co je v krajině nejdál a co nejblíž?'), () => (full ? ['Počkej chvilku, nebo přisviť sluníčkem.', T.set.light] : ['Barvu zesvětlíš vodou z kelímku.', T.set.cup]), () => (full ? ['Ťukni na sluníčko.', T.set.light] : k ? 'Vymaluj celé kopce, až k dolnímu okraji.' : 'Vymaluj celé nebe, od kraje ke kraji.')]); }
      const cover = () => { let n = 0; for (let i = 0; i < mask.length; i++) if (mask[i] && done[i] === k + 1) n++; return n / mask.count; }; const done = new Uint8Array(pad.wash.n);
      function check() {
        for (let i = 0; i < done.length; i++) if (pad.wash.s[i] > 0.3) done[i] = k + 1; if (full) return; if (cover() < 0.6) { if (++strokes % 3 === 0) hint(k ? 'Vymaluj ještě zbytek kopců.' : 'Vymaluj ještě bílá místa na nebi.', 'premysli'); return; } full = true; count.children[k].classList.add('on'); if (st.part < 3) keep((k + 1) / 3.2);
        if (k === 2) { doll.react(); offer('Mám hotovo'); say('Tři vrstvy a krajina je hluboká. Můžeš ještě přidat, nebo skončit.', 'napad'); } else hint(k ? 'Počkej, až kopce uschnou, nebo přisviť sluníčkem.' : 'Než přijdou kopce, musí nebe uschnout. Počkej, nebo přisviť sluníčkem.', 'premysli');
      }
      function dried() { if (!full || k === 2) return; k++; T.set.S.dip = 0; T.set.face(); begin(); }
      T.again.act = () => { L.hideNext(); pad.wash.clear(); pad.wash.render(); done.fill(0); k = 0; [...count.children].forEach((c) => c.classList.remove('on')); begin(); };
      room.replaceChildren(h('div.wt-sheet', pad.el), T.el, count, L.foot); begin();
    }
    if (st.layers && !again) land(); else demo();
  }
  return [water, wetWet, layers];
});
