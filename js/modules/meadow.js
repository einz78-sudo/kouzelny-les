// Palouček s mazlíčky: zachránění kamarádi, o které se dítě stará (hlazení, krmení, ozdoby).
// Zvířátka nikdy nestůňou a nesmutní, jen se na dítě těší. Žádný pocit viny.
import { h, show, guide, confetti, cheer, wiggle, pick, setRich } from '../ui.js';
import { S, save, today } from '../state.js';
import { PETS, FOODS, HATS, FEEDS_PER_DAY } from '../data/pets.js';
import { AREAS, CHAPTERS } from '../data/curriculum.js';
import { maxChapter, festivalOpen } from '../progress.js';
import { speak, sfx, stop } from '../speech.js';
import { nav } from '../nav.js';
import { atLeast } from '../plan.js';
import { planGlass } from './letter.js';
import { pic } from '../pics.js';
import { petDoll } from '../puppet.js';
import { MEADOW, MEADOW_W, MEADOW_OVER, MEADOW_AT } from '../scenes.js';
import { workshop } from './workshop.js';

// Kde které zvířátko bydlí, v procentech celé krajiny.
const HOME = Object.fromEntries(MEADOW.flatMap((pl) => Object.entries(pl.spots).map(([id, [x, y]]) => [id, { place: pl, x: ((pl.x + x) / MEADOW_W) * 100, y: y / 6.4 }])));
// Kde mají temeno, v procentech čtverce s obrázkem: tam se posadí ozdoba.
const HEAD = { leo: [56, 8], pepik: [47, 4], fanynka: [44, 15], zofka: [20, 25], aja: [54, 5], risa: [72, 33], verka: [37, 16], paja: [58, 5], sofie: [52, 5], kuba: [50, 26], dobik: [44, 9], tonda: [50, 5], jenik: [60, 23], misa: [47, 5], zuzka: [43, 11], emil: [37, 32], bara: [53, 16], cipik: [50, 9], olinka: [50, 4], gabinka: [48, 14] };
// Velikost zvířátek vůči sobě: žirafka je největší, včelka a kuřátko nejmenší (ale pořád na prst).
const BIG = { leo: 1.08, pepik: 0.92, fanynka: 0.95, zofka: 0.8, aja: 0.84, risa: 0.76, verka: 0.76, paja: 1.12, sofie: 0.84, kuba: 0.78, dobik: 0.74, tonda: 0.92, jenik: 1.08, misa: 1.16, zuzka: 1.2, emil: 0.72, bara: 0.68, cipik: 0.68, olinka: 1.02, gabinka: 1.42 };
const HAPPY = ['Jupí!', 'Mám tě rád!', 'To je príma!', 'Hihi, to lechtá!', 'Jsi nejlepší!'];
const YUM = ['Mňam mňam!', 'To je dobrota!', 'Děkuju!', 'Mňam, ještě!'];

// Mládě vyroste, když se otevře další kapitola lesa.
const grown = (p) => (p.ch === 3 ? festivalOpen() : maxChapter() > p.ch);

function hearts(n) { return '💗'.repeat(Math.min(5, n)) + '🤍'.repeat(Math.max(0, 5 - Math.min(5, n))); }

export function meadowScreen(focusId = null, tab = 'food') {
  stop();
  const s = S(); s.pets ||= {};
  const mine = PETS.filter((p) => s.pets[p.id]);
  if (!mine.length && tab === 'food') tab = 'waiting';
  const g = guide('posypka');
  const world = h('div.meadow-world', { style: `aspect-ratio:${MEADOW_W} / 640` },
    ...MEADOW.map((pl) => { const over = pl.x ? MEADOW_OVER : 0; return h('img.meadow-bg', { alt: '', draggable: 'false', src: `img/les/paloucek-${pl.id}.webp`, style: `left:${((pl.x - over) / MEADOW_W) * 100}%;width:calc(${((pl.w + over) / MEADOW_W) * 100}% + 2px)` }); }));
  const field = h('div.meadow', world);
  const here = MEADOW.find((pl) => pl.id === MEADOW_AT[CHAPTERS[(s.mapChapter || maxChapter()) - 1]?.season]) || MEADOW[1]; // roční období, ze kterého se přišlo
  let selected = focusId && s.pets[focusId] ? focusId : ((mine.find((p) => HOME[p.id].place === here) || mine[0])?.id || null);
  const els = {};

  const floatUp = (el, txt) => {
    const f = h('div.floaty', txt); el.append(f); setTimeout(() => f.remove(), 1200);
  };
  const petLove = (id, add) => { const r = s.pets[id]; r.love = Math.min(99, (r.love || 0) + add); save(); };

  mine.forEach((p) => {
    const rec = s.pets[p.id];
    const { x, y } = HOME[p.id];
    const hat = HATS.find((x) => x.id === rec.hat);
    const el = h('button.meadow-pet', { style: `left:${x}%;top:${y}%` },
      h('div.pe' + (grown(p) ? '' : '.baby'), { style: `font-size:${BIG[p.id]}em` }, petDoll(p.id, p.name), hat ? h('div.hat', { style: `left:${HEAD[p.id][0]}%;top:${HEAD[p.id][1]}%` }, pic('hat', hat.id)) : null),
      h('div.about', h('div.tag', p.name.split(' ')[1]), h('div.love', hearts(Math.ceil((rec.love || 0) / 3)))));
    el.addEventListener('click', () => {
      selected = p.id; [...field.querySelectorAll('.meadow-pet')].forEach((e) => e.classList.toggle('sel', e === el));
      sfx.tap(); cheer(el.firstChild); floatUp(el, '💗');
      if (rec.petted !== today()) { rec.petted = today(); petLove(p.id, 1); setRich(el.querySelector('.love'), hearts(Math.ceil(rec.love / 3))); }
      speak([pick(/a$/.test(p.name.split(' ')[0]) ? HAPPY.filter((x) => x !== 'Mám tě rád!') : HAPPY), 'Já jsem', `${p.name}.`], 'narrator');
      renderTray();
    });
    if (p.id === selected) el.classList.add('sel');
    els[p.id] = el;
    world.append(el);
  });

  // Zvířátka se sama procházejí, ale jen kousek kolem svého místa, takže se nepřekrývají.
  const wander = setInterval(() => {
    if (!document.body.contains(field)) return clearInterval(wander);
    const ids = Object.keys(els); if (!ids.length) return;
    const id = pick(ids); const home = HOME[id];
    els[id].style.left = `${home.x + (Math.random() * 60 - 30) / (MEADOW_W / 100)}%`;
    els[id].style.top = `${home.y + Math.random() * 2 - 1}%`;
  }, 1800);

  const tray = h('div.tray-content');
  const tabs = { food: '🍎 Krmení', hats: '🎀 Ozdoby', waiting: '🌿 Čekají na záchranu' };
  const tabBar = h('div.tray-tabs', ...Object.entries(tabs).map(([k, v]) => h('button.tab' + (k === tab ? '.on' : ''), { onclick: () => { tab = k; [...tabBar.children].forEach((b, i) => b.classList.toggle('on', Object.keys(tabs)[i] === k)); renderTray(); } }, v)));

  function renderTray() {
    tray.replaceChildren();
    const p = PETS.find((x) => x.id === selected); const rec = p && s.pets[p.id];
    if (tab === 'food') {
      if (!p) { tray.append(h('div.empty', 'Až zachráníš první zvířátko, můžeš ho tady krmit.')); return; }
      rec.fed ||= {}; const fedToday = rec.fed[today()] || 0;
      for (const f of FOODS) {
        const isTreat = f.id === 'pusinka';
        const card = h('button.shop-card' + ((isTreat ? rec.treat === today() : fedToday >= FEEDS_PER_DAY) ? '.owned' : '.can'), h('span.e', pic('food', f.id)), h('span.n', f.name), h('div.price', isTreat ? (rec.treat === today() ? '0×' : '1×') : `${Math.max(0, FEEDS_PER_DAY - fedToday)}×`));
        card.addEventListener('click', () => {
          const el = els[p.id];
          if (isTreat) {
            if (rec.treat === today()) { sfx.oops(); speak([`${p.name.split(' ')[1]}`, 'už má dneska plné bříško. Zítra si dá zase.'], 'narrator'); return; }
            rec.treat = today(); petLove(p.id, 3);
          } else {
            if (fedToday >= FEEDS_PER_DAY) { sfx.oops(); speak([`${p.name.split(' ')[1]}`, 'už má dneska plné bříško. Zítra si dá zase.'], 'narrator'); return; }
            rec.fed = { [today()]: fedToday + 1 }; petLove(p.id, 1);
          }
          save(); sfx.ok(); cheer(el.firstChild); floatUp(el, pic('food', f.id)); setTimeout(() => floatUp(el, '💗'), 300);
          setRich(el.querySelector('.love'), hearts(Math.ceil(rec.love / 3)));
          speak(pick(YUM), 'narrator');
          if (isTreat) confetti(['💗', '🍥', '✨']);
          renderTray();
        });
        tray.append(card);
      }
      tray.append(h('div.pet-info', h('b', p.name), h('span', `Láska: ${hearts(Math.ceil((rec.love || 0) / 3))}`), h('span', `Odměna ${p.why}`), h('span', grown(p) ? '⭐ Už vyrostlo!' : '🍼 Mládě. Vyroste, až se otevře další kapitola lesa.')));
    } else if (tab === 'hats') {
      if (!p) { tray.append(h('div.empty', 'Až zachráníš první zvířátko, můžeš mu tady vyrobit ozdobu.')); return; }
      s.hats ||= [];
      for (const hat of HATS) {
        const owned = s.hats.includes(hat.id); const on = rec.hat === hat.id;
        const card = h('button.shop-card' + (on ? '.on' : owned ? '' : '.can'), h('span.e', pic('hat', hat.id)), h('span.n', hat.name),
          h('div.price', on ? 'Sundat' : owned ? 'Nasadit' : '🔨 Vyrobit'));
        card.addEventListener('click', () => {
          const wear = () => {
            rec.hat = on ? '' : hat.id; save(); meadowScreen(p.id, 'hats');
            if (!on) { sfx.win(); confetti(['🌸', '✨']); speak([`${p.name.split(' ')[1]}`, 'vypadá úžasně!'], 'narrator'); }
          };
          if (owned) return wear();
          sfx.tap();
          workshop({ name: hat.name, e: () => pic('hat', hat.id), tiles: [() => pic('hat', hat.id), '✨', '🧵'], beads: false, word: hat.name.split(' ')[0].toLowerCase(), cta: 'Nasadit ➜' }, () => { s.hats.push(hat.id); atLeast('meadow', 60); wear(); }, () => meadowScreen(p.id, 'hats'));
        });
        tray.append(card);
      }
    } else {
      const waiting = PETS.filter((x) => !s.pets[x.id]);
      if (!waiting.length) tray.append(h('div.empty', 'Všechna zvířátka jsou zachráněná! 🎉'));
      for (const w of waiting) {
        const area = Object.values(AREAS).find((a) => a.nodes.some((n) => n.id === w.node));
        tray.append(h('div.shop-card.waiting', h('span.e', pic('pet', w.id)), h('span.n', area ? area.name : ''), h('span.n.small', w.why)));
        if (tray.children.length >= 8) break;
      }
    }
  }
  renderTray();

  // Místa: ťuknutím se tam krajina posune, jinak se posouvá prstem.
  const goTo = (pl, smooth = true, x = pl.x + pl.w / 2) => field.scrollTo({ left: (x / MEADOW_W) * world.offsetWidth - field.clientWidth / 2, behavior: smooth ? 'smooth' : 'instant' });
  const placeBar = h('div.places', ...MEADOW.map((pl) => h('button.place-tab' + (mine.some((p) => HOME[p.id].place === pl) ? '' : '.nobody'), { 'aria-label': pl.name, onclick: () => { sfx.tap(); goTo(pl); } }, pl.icon)));
  const mark = () => {
    const x = ((field.scrollLeft + field.clientWidth / 2) / world.offsetWidth) * MEADOW_W;
    MEADOW.forEach((pl, i) => placeBar.children[i].classList.toggle('on', x >= pl.x && x < pl.x + pl.w));
  };
  field.addEventListener('scroll', mark, { passive: true });

  const top = h('div.topbar', h('button.icon-btn', { onclick: () => nav.map() }, '🗺️'), h('div.chip', { style: 'font-size:26px' }, '🐾 Palouček'), h('div.spacer'), placeBar, h('div.spacer'), planGlass('meadow'));
  const screen = h('div.screen.housescr.meadowscr', top, field, h('div.tray', tabBar, tray), g.el);
  show(screen);
  const start = HOME[selected]; if (start && (focusId || start.place === here)) goTo(start.place, false, (start.x / 100) * MEADOW_W); else goTo(here, false); mark();
  setTimeout(() => g.el.classList.add('hide'), 6000);
  g.say(mine.length ? 'Mňau! Tady bydlí tvoji kamarádi! Pohlaď je a dej jim něco dobrého.' : 'Mrrr. Tady budou bydlet zvířátka, která zachráníš z trní. Podívej se, kdo na tebe čeká!');
}
