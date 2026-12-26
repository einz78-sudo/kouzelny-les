// Předvedení nového postupu v lese: průvodce úlohu opravdu vyřeší (tlapka ťuká na skutečné korálky a tlačítka) a dítě pak dostane jiné.
// Příklad z předvedení se v cvičení neobjeví: id je stejné, jaké má úloha v pickNew.
// tape = co by se jinak vylosovalo (js/ui.js: deal), play(d) = kroky: d.asked otázka dořečená, d.say, d.tap, d.count
import { h, wait, deal } from './ui.js';
import { stop } from './speech.js';
import { NUM } from './words-num.js';

const lit = (d, sel) => [...d.stage.querySelectorAll(sel)];
const answer = (d, n) => lit(d, '.numrow button')[n];
const at = (d, n, lo) => answer(d, n - lo); // číslo v řadě, která začíná na lo
const DONE = 'A teď ty. Dostaneš jiné příklady.';

const SHOWS = {
  // ---------- Houbový kopec ----------
  split: ({ total: t }, total = [t].flat()[0]) => ({ tape: [2], id: `sp:${total}-2`, async play(d) {
    await d.asked; await d.say('Spočítám modré korálky.'); await d.count(lit(d, '.bead.blue')); await d.tap(at(d, total - 2, 0));
  } }),
  compare: () => ({ tape: [false, [6, 4]], id: 'cp:6,4', async play(d) {
    await d.asked; await d.say('Šest korálků je víc než čtyři. Zobáček otevřu k šestce.'); await d.tap(lit(d, 'button.sign')[2]);
  } }),
  add: () => ({ tape: [[3, 2]], id: 'ex:3+2', async play(d) {
    await d.asked; await d.say('Stojím na trojce a skočím dvakrát dopředu.'); await d.tap(lit(d, '.step')[4]); await d.pause(700); await d.tap(lit(d, '.step')[5]); await d.pause(700); await d.tap(lit(d, '.stay')[0]);
  } }),
  sub: () => ({ tape: [[6, 2]], id: 'ex:6-2', async play(d) {
    await d.asked; await d.say('Stojím na šestce a skočím dvakrát zpátky.'); await d.tap(lit(d, '.step')[5]); await d.pause(700); await d.tap(lit(d, '.step')[4]); await d.pause(700); await d.tap(lit(d, '.stay')[0]);
  } }),
  // ---------- Most přes desítku ----------
  teen: () => ({ tape: [13], id: 'm:13', async play(d) {
    await d.asked; await d.point(lit(d, '.tenbar')[0]); await d.say('Tyčinka je deset. Dál už počítám jen korálky.'); await d.count(lit(d, '.bead'), 10); await d.tap(at(d, 13, 11));
  } }),
  teenbuild: () => ({ tape: [12], id: 'm:12', async play(d) {
    await d.asked; await d.say('Mám deset. Přidám korálky, až jich bude dvanáct.');
    for (let k = 0; k < 2; k++) { await d.tap(lit(d, '.btn')[0]); await d.pause(700); }
    await d.tap(lit(d, '.btn')[1]);
  } }),
  compare20: () => ({ tape: [false, [13, 16]], id: 'cp:13,16', async play(d) {
    await d.asked; await d.say('Desítku mají obě čísla. Vpravo je víc korálků, tam zobáček otevřu.'); await d.tap(lit(d, 'button.sign')[0]);
  } }),
  add20: () => ({ tape: [[12, 3]], id: 'ex:12+3', async play(d) {
    await d.asked; await d.say('Desítku nechám být a počítám dál korálky.'); await d.count(lit(d, '.bead'), 10); await d.tap(at(d, 15, 11));
  } }),
  sub20: () => ({ tape: [[15, 2]], id: 'ex:15-2', async play(d) {
    await d.asked; await d.say('Desítka zůstává. Dál počítám korálky, které zůstaly.'); await d.count(lit(d, '.bead:not(.gone)'), 10); await d.tap(at(d, 13, 10));
  } }),
  make10: () => ({ tape: [7], id: 'ex:10-7', async play(d) {
    await d.asked; await d.say('Spočítám prázdná políčka.'); await d.count(lit(d, '.tenframe i:not(.pink)')); await d.tap(at(d, 3, 1));
  } }),
  cross: () => ({ tape: [[8, 4]], id: 'ex:8+4', async play(d) {
    await d.asked; await d.say('V rámečku chybí do desítky dva korálky. Přenesu je tam.');
    for (let k = 0; k < 2; k++) { await d.tap(lit(d, '.movable')[0]); await d.pause(600); }
    await d.say('Rámeček je plný, to je deset. A ještě dva, to je dvanáct.'); await d.tap(at(d, 12, 11));
  } }),
  crosssub: () => ({ tape: [[12, 5]], id: 'ex:12-5', async play(d) {
    await d.asked; await d.say('Nejdřív odeberu dva korálky a zbude deset.');
    for (let k = 0; k < 2; k++) { await d.tap(lit(d, '.movable')[0]); await d.pause(500); }
    await d.say('Mám odebrat pět, takže z desítky vezmu ještě tři.');
    for (let k = 0; k < 3; k++) { await d.tap(lit(d, '.movable')[0]); await d.pause(500); }
    await d.count(lit(d, '.tenbar i:not(.gone)')); await d.tap(at(d, 7, 1));
  } }),
  // ---------- Hodinářství ----------
  clock: () => ({ tape: [true, 4], id: 'ho:4', async play(d) {
    await d.asked; await d.point(lit(d, '.small-hand')[0]); await d.say('Malá červená ručička ukazuje na čtyřku. Jsou čtyři hodiny.'); await d.tap(at(d, 4, 1));
  } }),
  setclock: () => ({ tape: [7, 5], id: 'hn:7', async play(d) {
    await d.asked; const face = lit(d, '.clockface')[0]; await d.point(lit(d, '.small-hand')[0]); await d.say('Chytím malou ručičku a otočím ji k sedmičce.');
    for (let v = 5; v <= 7.01; v += 0.05) { face.set(v); await d.pause(35); }
    face.turned(7); await d.tap(lit(d, '.btn')[0]);
  } }),
  later: () => ({ tape: [[4, 2]], id: 'hz:4+2', async play(d) {
    await d.asked; await d.say('Začnu u čtyřky a skočím o dvě čísla dál.'); await d.tap(at(d, 6, 1));
  } }),
  // ---------- Kouzelná knihovna ----------
  phono: ({ set }) => ({ 1: [soft(['kotě', '🐱', 'tě', 'te'])], 2: [soft(['pěna', '🫧', 'pě', 'pje'], 'Píše se to jinak, než se to říká. Píšeme pě.')],
    3: [soft(['nit', '🧵', 'ni', 'ny'])],
    4: [soft(['růže', '🌹', 'ů', 'ú'], 'Uprostřed slova píšeme u s kroužkem.')] }[set]),
};
const soft = (row, rule = `Slyšíš to měkce. Píšeme ${row[2]}.`) => ({ tape: [row], id: `ph:${row[0]}`, async play(d) {
  await d.asked; await d.say(rule); await d.tap(lit(d, 'button.card.wide').find((b) => b.textContent === row[2]));
} });

export const showsFor = (node) => [SHOWS[node.type]?.(node) || []].flat();

const PAW = '<svg viewBox="0 0 80 90"><g stroke="#2a2233" stroke-width="4"><path d="M22 86Q14 58 24 46Q40 34 56 46Q66 58 58 86Z" fill="var(--fur)"/><ellipse cx="20" cy="34" rx="9" ry="12" fill="var(--fur)"/><ellipse cx="60" cy="34" rx="9" ry="12" fill="var(--fur)"/><ellipse cx="40" cy="20" rx="11" ry="16" fill="var(--fur)"/></g><ellipse cx="40" cy="58" rx="11" ry="9" fill="#ff9cc4"/></svg>';
const OVER = Symbol('konec');

// Přehraje předvedení na vlastním jevišti, rozdělaná úloha pod ním čeká. Vrátí se, když skončí nebo ho dítě přeskočí.
export function present(shows, { screen, stage, guide, who, round }) {
  return new Promise((resolve) => {
    let over = false; let last = null;
    const own = h('div.stage'); const paw = h('div.paw.' + who, { html: PAW });
    const skip = h('button.btn.show-skip', { onclick: () => { stop(); end(); } }, 'Přeskočit ukázku ➜');
    const end = () => { if (over) return; over = true; own.remove(); paw.remove(); skip.remove(); screen.classList.remove('showing'); if (screen.isConnected) resolve(); };
    const live = () => { if (over || !screen.isConnected) throw OVER; };
    const pause = async (ms) => { await wait(ms); live(); };
    const go = async (el) => { live(); const r = el.getBoundingClientRect(); paw.style.left = `${r.left + r.width / 2}px`; paw.style.top = `${r.top + r.height * 0.6}px`; paw.style.opacity = 1; await pause(650); };
    const say = async (t) => { live(); await guide.say(t); live(); };
    const d = {
      stage: own, say, pause, point: go,
      async tap(el) { await go(el); paw.classList.add('press'); el.click(); await pause(260); paw.classList.remove('press'); },
      async count(els, from = 0) { for (const [k, el] of els.entries()) { await go(el); el.classList.add('told'); await guide.say(`${NUM[from + k + 1]}.`); live(); } },
    };
    const api = { guide, stage: own, who, say: (t, o) => (d.asked = guide.say(t, o)), miss() {}, async ok(key, text) { guide.cheer(); await (last = guide.say(text || 'Ano!')); } };
    screen.classList.add('showing'); stage.after(own); screen.append(paw, skip);
    (async () => {
      for (const s of shows) { own.replaceChildren(); paw.style.opacity = 0; deal(() => round(own, 0, api), s.tape); await s.play(d); await last; await pause(900); }
      own.replaceChildren(); paw.style.opacity = 0; await say(DONE); end();
    })().catch((e) => { if (e !== OVER) { end(); throw e; } });
  });
}
