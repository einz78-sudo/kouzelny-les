// Lekce Můj obchůdek: co zbude po prodeji, jakou cenu zvolit a celý den v obchodě. Vlastní cenu Bibi zkouší, dokud se jí nelíbí výsledek.
import { h, wait } from '../ui.js';
import { save } from '../state.js';
import { sfx } from '../speech.js';
import { puppet } from '../puppet.js';
import { partsLesson } from '../parts.js';
import { sparing, rounds } from '../musickit.js';
import { lesson, clink } from '../harbour.js';
import { korun } from '../coins.js';
import { ware, track, tray, auto, solved, btn, kc } from '../harbour-kit.js';

const LEFT = [['🍞', 5, 8], ['🎈', 9, 7], ['🧸', 8, 13], ['⚽', 12, 11]]; // [zboží, za kolik jsem koupila, za kolik prodala]
const GUESTS = [['🍪', 1, [['leo', 6], ['zofka', 5], ['kuba', 3]]], ['🍰', 3, [['misa', 4], ['olinka', 6], ['tonda', 5]]]]; // [zboží, co stojí vyrobit jeden kus, kdo přijde a kolik má u sebe]
const DAY = [['🍞', 3], ['🍓', 1], ['🍯', 4], ['🥛', 2]]; const DAYERS = [['verka', 6], ['pepik', 4], ['sofie', 7]];

export const shopLesson = () => partsLesson(lesson({
  id: 'obchudek', names: ['Co zbylo', 'Jakou dáš cenu', 'Celý den'], state: { lefts: 0, prices: 0, days: 0 },
  learned: 'Lekce je hotová. Na molu se otevřela tvoje cukrárna!', again: 'Obchod musí vydělat víc, než utratil.',
}), (L) => {
  const { st, room, present } = L; const say = sparing(L);

  function left(again) {
    const r = rounds(L, 0, 'lefts', LEFT.length); const deskEl = h('div.hb-trade'); const line = track(10); let now = LEFT[0]; let picked = null; const gap = () => Math.abs(now[2] - now[1]);
    const t = tray(L, auto(L, (_l, sum) => { if (sum < gap()) return; if (sum > gap()) return void L.write('To je moc. Porovnej obě řady korálků.', 'premysli'); const more = now[2] > now[1]; solved(L, say, r, deal, `${more ? 'Zbylo' : 'Chybí'} ${korun(sum)}.`.replace('Zbylo dvě', 'Zbyly dvě').replace('Zbylo tři', 'Zbyly tři'), 'Další část ➜', 'Když prodáš levněji, než jsi koupila, peníze ti ubudou.'); }));
    const picks = h('div.hb-line'); const money = h('div.hb-kasa', t.el, t.bank); room.replaceChildren(deskEl, picks, money, r.count, L.foot);
    const lay = (q) => { now = q; const rows = [['Koupila', q[1], '#f0958a'], ['Prodala', q[2], '#8cc152']].map(([n, v]) => { const l = track(v); l.set(0, v); return h('div', h('span', n), h('b', kc(v)), l); }); deskEl.replaceChildren(h('div.hb-item.emoji', q[0]), h('div.hb-rows', ...rows)); t.set([1, 2, 5]); };
    const choose = (yes) => { if (L.locked) return; sfx.tap(); if (yes !== (now[2] > now[1])) return void L.write('Porovnej řady. Které korálky jsou delší?', 'premysli'); picked = yes; picks.replaceChildren(h('b.hb-cash', yes ? 'Kolik zbylo?' : 'Kolik chybí?')); money.classList.remove('wait'); L.write(yes ? 'Ano, něco zbylo. Dej do misky kolik.' : 'Ano, tady peníze chybí. Dej do misky kolik.', 'postoj'); };
    const deal = () => { lay(LEFT[r.k]); picked = null; money.classList.add('wait'); picks.replaceChildren(btn('Něco zbylo', () => choose(true)), btn('Něco chybí', () => choose(false))); L.tips(['Porovnej, za kolik jsi koupila a za kolik prodala.', 'O kolik korálků se řady liší?', () => (picked === null ? ['Tohle je správně.', picks.children[now[2] > now[1] ? 0 : 1]] : [t.sum() < gap() ? 'Přidej tuhle minci.' : 'Uber minci.', t.next(gap(), [1, 2, 5])])]); say(r.k ? 'A co tenhle obchod?' : 'Teď ty. Zbylo po prodeji něco, nebo peníze chybí?', 'postoj'); };
    if (st.met1 && !again) return deal();
    lay(['🐟', 4, 6]); money.classList.add('wait'); picks.replaceChildren(); present([() => L.say('Rybu jsem koupila za čtyři koruny a prodala za šest.', 'postoj'), () => L.say('Druhá řada je delší. Zbyly mi dvě koruny.', 'napad'), () => wait(300)], () => { st.met1 = 1; save(); deal(); });
  }

  // Prodej: každý host koupí, když má u sebe dost. Vrací, kolik kusů se prodalo.
  async function sell(run, row, price) { let n = 0; for (const el of row.children) { const ok = +el.dataset.has >= price; await wait(420); if (!L.alive(run)) return -1; el.classList.add(ok ? 'yes' : 'no'); if (ok) { n++; clink(n); } else sfx.pop(); } await wait(400); return L.alive(run) ? n : -1; }
  const guests = (list) => h('div.hb-guests', ...list.map(([who, has]) => h('div', { 'data-has': has }, h('span', `má ${kc(has)}`), puppet(who).el)));
  const picker = (from, max, on) => { let n = from; const b = h('b', kc(n)); const step = (d) => h('button.icon-btn', { 'aria-label': d > 0 ? 'Dražší' : 'Levnější', onclick: () => { if (L.locked) return; sfx.tap(); n = Math.max(1, Math.min(max, n + d)); b.textContent = kc(n); on?.(n); } }, h('span', d > 0 ? '+' : '−')); const el = h('div.hb-pick', step(-1), b, step(1)); el.value = () => n; return el; };
  const rows = (cost, got) => h('div.hb-rows', ...[['Utraceno', cost], ['Vyděláno', got]].map(([n, v]) => { const l = track(v || 1); l.set(0, v); return h('div', h('span', n), h('b', kc(v)), l); }));

  function price() {
    const r = rounds(L, 1, 'prices', GUESTS.length); const box = h('div.hb-shopday'); room.replaceChildren(box, r.count, L.foot);
    const deal = () => {
      const [g, one, list] = GUESTS[r.k]; const cost = one * 3; const row = guests(list); const pick = picker(1, 6, () => reset()); const out = h('div.hb-out'); const open = btn('Otevřít obchod', () => { if (!L.locked) run(); }); const next = btn('Tahle cena se mi líbí ➜', () => { if (!L.locked) solved(L, say, r, deal, 'Dobře zvolená cena. Obchod vydělal víc, než utratil.', 'Další část ➜', 'Když je cena moc vysoká, nikdo nekoupí. Když je moc nízká, nic nezbude.'); }, '.green'); next.hidden = true;
      const reset = () => { [...row.children].forEach((e) => e.classList.remove('yes', 'no')); out.replaceChildren(); next.hidden = true; }; box.replaceChildren(row, h('div.hb-line', h('div.hb-item.emoji', g), pick, open), out, next);
      async function run() { reset(); sfx.tap(); const id = ++L.run; L.locked = true; const p = pick.value(); const n = await sell(id, row, p); if (n < 0) return; L.locked = false; out.replaceChildren(rows(cost, p * n)); const gain = p * n - cost; next.hidden = gain <= 0; L.write(gain > 0 ? `Obchodu zbylo ${kc(gain)}. Líbí se ti to, nebo zkusíš jinou cenu?` : n < list.length ? 'Moc lidí nekoupilo a peníze chybí. Zkus jinou cenu.' : 'Koupili všichni, ale nic nezbylo. Zkus jinou cenu.', gain > 0 ? 'napad' : 'premysli'); }
      L.tips(['Podívej se, kolik mají zákazníci u sebe.', `Vyrobit všechno stálo ${kc(cost)}. Tolik musíš aspoň vydělat a ještě něco navíc.`, () => ['Zkus cenu o kousek změnit a znovu otevři.', pick, open]]); say(r.k ? `Teď prodáváš dort. Tři dorty stály ${korun(cost)}.` : `Upekla jsi tři sušenky, stálo to ${korun(cost)}. Zvol cenu a otevři obchod.`, 'postoj');
    }; deal();
  }

  function day() {
    const r = rounds(L, 2, 'days', 1); const box = h('div.hb-shopday'); room.replaceChildren(box, L.foot);
    const deal = () => {
      const row = h('div.hb-wares', ...DAY.map(([g, n]) => ware(g, n, () => { if (L.locked) return; sfx.pop(); cook(g, n); }))); box.replaceChildren(row); L.tips(['Cena na cenovce je za jeden kus. Koupíš tři.', 'Vyber si, co chceš dnes prodávat.', () => ['Ťukni na některé zboží.', ...row.children]]); say('Dnes je obchod celý tvůj. Co nakoupíš na prodej?', 'postoj');
    };
    function cook(g, one) {
      const cost = one * 3; const row = guests(DAYERS); const pick = picker(one, 6, () => { [...row.children].forEach((e) => e.classList.remove('yes', 'no')); out.replaceChildren(); }); const out = h('div.hb-out'); const open = btn('Otevřít obchod', () => { if (!L.locked) run(); }); box.replaceChildren(row, h('div.hb-line', h('div.hb-item.emoji', g), pick, open, btn('Jiné zboží', () => { if (!L.locked) { sfx.tap(); deal(); } })), out);
      async function run() {
        [...row.children].forEach((e) => e.classList.remove('yes', 'no')); out.replaceChildren(); sfx.tap(); const id = ++L.run; L.locked = true; const p = pick.value(); const n = await sell(id, row, p); if (n < 0) return; L.locked = false; const gain = p * n - cost; if (gain <= 0) { out.replaceChildren(rows(cost, p * n)); return void L.write('Dnes nic nezbylo. Zkus jinou cenu a otevři znovu.', 'premysli'); }
        const t = tray(L, auto(L, (_l, sum) => { if (sum < gain) return; if (sum > gain) return void L.write('To je moc. Porovnej obě řady korálků.', 'premysli'); solved(L, say, r, deal, `Po celém dni ti zbylo ${kc(gain)}.`, 'Mám hotovo', 'Co zkusíš prodávat příště?'); })); t.set([1, 2, 5]);
        box.replaceChildren(row, out, h('div.hb-kasa', t.el, t.bank)); out.replaceChildren(rows(cost, p * n)); L.tips(['O kolik je druhá řada delší?', `Od ${cost} do ${p * n}. Kolik to je?`, () => [t.sum() < gain ? 'Přidej tuhle minci.' : 'Uber minci.', t.next(gain, [1, 2, 5])]]); L.write('Zavíráme! Spočítej, kolik ti zbylo, a dej to do misky.', 'postoj');
      }
      L.tips(['Kolik mají zákazníci u sebe?', `Nákup stál ${kc(cost)}. Aby něco zbylo, musíš vydělat víc.`, () => ['Zkus cenu o kousek zvednout.', pick]]); L.write(`Tři kusy tě stály ${kc(cost)}. Za kolik je budeš prodávat?`, 'postoj');
    }
    deal();
  }
  return [left, price, day];
});
