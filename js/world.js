// Kouzelný ostrov na začátku hry: místa, na která se dá jít. Další místa zatím drží mlha.
// Kde co na obrázku leží, je v js/island.js. Nové místo = položka v PLACES tamtéž, vysvětlivka v ABOUT a funkce v js/nav.js.
import { h, show, cheer } from './ui.js';
import { puppet } from './puppet.js';
import { stop, speak, sfx } from './speech.js';
import { nav } from './nav.js';
import { parentGear } from './screens.js';
import { planOn, plan, picking, inPlan, toggle, askers } from './plan.js';
import { roads, mark, tripBar } from './trip.js';
import { questionFor } from './questions.js';
import { planBoard } from './plan-art.js';
import { areaOpen } from './progress.js';
import { AREAS } from './data/curriculum.js';
import { S, save, today } from './state.js';
import { GUIDES, AFTER, guideReady, kept } from './guides.js';
import { MAP, MIST, PLACES as WHOLE, places, PLAN, SMOKE, WINDOWS, LAMPS, BEAM, WAVES } from './island.js';

const PLUM = '#5b3a52';

// Kdo se na místě představí: dolls = postavičky na kartě, text = co se tam dělá, lines = [kdo, věta] nahlas.
const hello = (k) => ({ dolls: [GUIDES[k].who], text: GUIDES[k].about, lines: [[GUIDES[k].who, GUIDES[k].invite]] });
const ABOUT = {
  map: { dolls: ['posypka', 'kumula'], text: 'Posypka a Kumula tě vezmou do lesa. Čte se tam, píše a počítá.', lines: [['posypka', 'Mňau! Ahoj {jmeno}! Já jsem Posypka.'], ['kumula', 'Vrrr! A já jsem Kumula! Hop hop, pojď s námi do kouzelného lesa.']] },
  gallery: { dolls: ['postoj'], text: 'U Muchomůrky se maluje a kreslí. V Akademii umění ti ukáže, jak na to.', lines: [['muchomurka', 'Ahoj {jmeno}! Já jsem Muchomůrka. Pojď se mnou malovat. V Akademii umění ti ukážu, jak na to.']] },
  gazebo: { dolls: ['hranik'], text: 'Hraník má ocas jako xylofon. Můžeš si na něj hrát a v Hudební akademii zjistíš, jak hudba funguje.', lines: [['hranik', 'Ahoj {jmeno}! Já jsem Hraník. Pojď si se mnou zahrát. Můj ocas je xylofon!']] },
  harbour: { dolls: ['claudie'], text: 'Claudie připlula s lodí plnou zboží. Zjistíš u ní, k čemu jsou peníze, a otevřeš si stánek.', lines: [['claudie', 'Ahoj {jmeno}! Já jsem Claudie. Pojď se podívat, co jsem přivezla.']] },
  garden: hello('garden'),
  observatory: hello('observatory'),
  lighthouse: hello('lighthouse'),
  fog: { dolls: ['posypka'], text: 'Časem se tu něco otevře.', lines: [['posypka', 'Tohle místo je zatím v mlze. Časem se otevře.']] },
};
// Místo v mlze ukáže, který strážce ho otevře: [postavička, koho porazit]. V mlze i po otevření se říká celé jméno místa.
const GUARD = { gallery: ['chobotnicka', 'Vydru Kaňku'], gazebo: ['brucoun', 'Medvěda Bručouna'], garden: ['prehazal', 'Trpaslíka Přeházala'], harbour: ['mostnik', 'Trola Mostníka'], observatory: ['straka', 'Straku Blyštivku'], lighthouse: ['drak', 'Draka Zapomněnce'] };
const LAND = [, 'Podzimním lese', 'Zimním lese', 'Jarním lese']; const nameOf = (id) => WHOLE.find((s) => s.id === id).title;
const inFog = (id) => { const [doll, whom] = GUARD[id]; const title = `${nameOf(id)} je zatím v mlze`; const how = `až v ${LAND[AREAS[AFTER[id]].chapter]} porazíš ${whom}.`; return { title, dolls: ['posypka', doll], text: `Mlha se zvedne, ${how}`, lines: [['posypka', `${title}. Zvedne se, ${how}`]] }; };
const risen = (id) => `Mlha je pryč! ${nameOf(id)} je ${/a$|e$/.test(nameOf(id)) ? 'otevřená' : 'otevřený'}. Pojď se podívat!`;

const [MW, MH] = MAP.size; let PLACES = [];
const board = (x, y, t, sub, w = t.length > 15 ? 352 : 320) => `<g class="wm-sign"><rect x="${x - w / 2}" y="${y - 38}" width="${w}" height="84" rx="26" fill="#fdf1d6" stroke="${PLUM}" stroke-width="4"/><text x="${x}" y="${y}" font-size="32" font-weight="800">${t}</text><text x="${x}" y="${y + 29}" font-size="20" font-weight="700" opacity=".75">${sub}</text></g>`;
const riddle = (x, y) => `<g class="wm-sign"><circle cx="${x}" cy="${y}" r="36" fill="#fdf1d6" stroke="${PLUM}" stroke-width="4"/><text x="${x}" y="${y + 16}" font-size="46" font-weight="900">?</text></g>`;

// Kdo Bibi dlouho neviděl, má u hlavy bublinu, že by se rád na něco zeptal. Otazník mají místa v mlze.
const calling = () => askers(PLACES.filter((s) => s.go).map((s) => s.id));
const wonder = ([, x, y, ht]) => `<g class="wm-wonder" transform="translate(${x + 40} ${y - ht - 14})"><path d="M-16 20L-30 46L8 27Z" fill="#fff" stroke="${PLUM}" stroke-width="4" stroke-linejoin="round"/><circle r="29" fill="#fff" stroke="${PLUM}" stroke-width="4"/><path d="M-14 17L-25 38L4 23Z" fill="#fff"/>${[-13, 0, 13].map((d) => `<circle class="dot" cx="${d}" r="5"/>`).join('')}</g>`;

// Cedule, tabule s plánem a plochy na ťuknutí. Všechno ostatní jsou prvky pod nimi.
function signs() {
  const on = planOn(); const asks = calling();
  return `<svg xmlns="http://www.w3.org/2000/svg" class="wm" viewBox="0 0 ${MW} ${MH}" fill="${PLUM}" text-anchor="middle">` + PLACES.map((s) => { const [x, y, w, ht] = s.hit;
    return `<g class="wm-place${asks.includes(s.id) ? ' lure' : ''}" data-id="${s.id}" ${s.go ? `data-go="${s.go}" role="button" aria-label="${s.title}"` : 'data-fog="1" role="button" aria-label="Místo v mlze"'}>${s.go ? board(...s.sign, s.title, s.sub) : riddle(...s.sign)}${on && s.go ? mark(s.id, s.sign) : ''}${asks.includes(s.id) ? wonder(s.folk[0]) : ''}<rect x="${x}" y="${y}" width="${w}" height="${ht}" fill-opacity="0"/></g>`; }).join('') +
    (on ? `<g transform="translate(${PLAN.at.join(' ')}) scale(${PLAN.scale})">${planBoard(0, 0, plan().todo, plan().size)}</g>` : '') + '</svg>';
}

// Prvek se středem v bodě mapy; velikost v jednotkách mapy.
const spot = (cls, x, y, w, ht = w, more = '') => h(`i.${cls}`, { style: `left:${(x / MW) * 100}%;top:${(y / MH) * 100}%;width:${(w / MW) * 100}%;height:${(ht / MH) * 100}%;${more}` });
const life = () => [
  ...WAVES.map(([x, y], k) => spot('wm-wave', x, y, 84, 20, `animation-delay:-${k * 1.3}s`)),
  ...SMOKE.flatMap(([x, y, k]) => [0, 1, 2, 3].map((n) => spot('wm-smoke', x, y, 44 * k, 44 * k, `animation-delay:-${n * 1.5}s`))),
  ...WINDOWS.map(([x, y, w, ht]) => spot('wm-window', x, y, w, ht)), ...LAMPS.map(([x, y]) => spot('wm-lamp', x, y, 150)),
];
// Mlha: měkké chomáče a v nich malované mráčky, které se zvolna převalují.
const fogOver = (s) => h('div.wm-fog', { 'data-fog-of': s.id }, ...s.fog.map(([x, y, r], k) => spot('wm-haze', x, y, r * 2.5, r * 2.1, `animation-delay:-${k * 2.7}s`)),
  ...s.fog.map(([x, y, r], k) => spot('wm-puff', x + (k % 2 ? 24 : -24), y + r * 0.42, r * 1.7, r * 0.88, `animation-delay:-${k * 3.1}s`)));
const birds = () => h('div.wm-birds', ...[0, 1, 2].map((k) => h('i', { style: `left:${[0, 46, 20][k]}px;top:${[14, 0, 40][k]}px;animation-delay:-${k * 0.23}s` })));

// Večer podle hodin: přibližný východ a západ slunce v Česku po měsících (místní čas).
const RISE = [7.8, 7.1, 6.2, 6.1, 5.2, 4.9, 5.1, 5.8, 6.6, 7.3, 7.1, 7.8]; const SET = [16.5, 17.3, 18.1, 19.9, 20.6, 21.1, 21, 20.2, 19.1, 18, 16.3, 16];
export const isNight = (d = new Date()) => { const t = d.getHours() + d.getMinutes() / 60; return t < RISE[d.getMonth()] || t >= SET[d.getMonth()]; };

export function worldScreen() {
  stop(); PLACES = places(guideReady);
  const folk = PLACES.flatMap((s) => (s.folk || []).map(([p, x, y, height]) => { const doll = puppet(p); Object.assign(doll.el.style, { left: `${(x / MW) * 100}%`, top: `${(y / MH) * 100}%`, height: `${(height / MH) * 100}%` }); return { id: s.id, doll }; }));
  const clouds = [0, 1].map((k) => h('img.wm-cloud', { src: 'img/mrak.webp', alt: '', style: `top:${[2, 88][k]}%;width:${[130, 110][k]}px;animation-duration:${[110, 140][k]}s;animation-delay:-${[20, 95][k]}s` }));
  const trail = h('div'); // stopy výpravy vedou po zemi, postavičky a cedule jsou nad nimi
  const land = h('div.wm-land', h('img.wm-art', { src: MAP.src, alt: '', draggable: 'false' }), trail, ...life(), ...folk.map((f) => f.doll.el), ...PLACES.filter((s) => s.fog).map(fogOver), spot('wm-beam', ...BEAM, 420)); const boards = h('div'); land.append(boards);
  const redraw = () => { boards.innerHTML = signs(); trail.innerHTML = planOn() ? `<svg class="wm wm-trail" viewBox="0 0 ${MW} ${MH}">${roads()}</svg>` : ''; };
  const sea = h('div.wm-sea', land); let placed = false;
  // Celý ostrov naráz, na šířku i s kouskem moře navíc. Na úzkém displeji zůstane větší a posouvá se prstem.
  function fit() {
    const BAR = innerWidth <= 640 || innerHeight <= 500 ? 40 : 62; // výška nadpisu nad ostrovem
    const w = sea.clientWidth; const ht = sea.clientHeight - BAR; if (!w || ht <= 0) return; const [X, Y, W, H] = MAP.safe;
    const whole = Math.min(w / W, ht / H); const k = Math.max(whole, ht > w ? Math.min((ht * 0.86) / H, Math.max((w * 1.2) / W, 0.46)) : 0.42); const roam = k > whole * 1.02;
    const LW = MW * k; const LH = MH * k; const mid = (view, all, from, size) => (all * k <= view ? (view - all * k) / 2 : roam && size * k > view ? 0 : (view - size * k) / 2 - from * k);
    Object.assign(land.style, { width: `${LW}px`, height: `${LH}px`, left: `${mid(w, MW, X, W)}px`, top: `${BAR + mid(ht, MH, Y, H)}px` });
    sea.classList.toggle('roam', roam); if (roam && !placed) { sea.scrollLeft = w / k < 1250 ? 110 * k : (LW - w) / 2; } placed = true; // na telefonu začíná u lesa, ať je aspoň jedno místo vidět celé
  }
  // Vysvětlivka: ukáže se, až když se na místo ťukne nebo najede myší. Druhé ťuknutí (nebo tlačítko) vede dovnitř, při vybírání výpravy přidá zastávku.
  const card = h('div.wm-card'); let act = null; let shown = ''; let timer = 0; let calm = Date.now() + 1500; // po otevření mapy a chvilku po vybrání zastávky myš novou kartu neotevře, jinak by zakryla lištu
  function tell(id) {
    if (shown === id) return; land.querySelector('.wm-call')?.remove(); shown = id; const s = PLACES.find((q) => q.id === id); const who = s.go ? ABOUT[id] : AFTER[id] ? inFog(id) : ABOUT.fog; const dolls = who.dolls.map((d) => puppet(d));
    sea.querySelectorAll('.wm-place').forEach((p) => p.classList.toggle('picked', p.dataset.id === id)); folk.filter((f) => f.id === id).forEach((f) => f.doll.react());
    const met = (S().met ||= {}); // kdo na místě bydlí, se napoprvé představí, potom už se jen ptá
    // Otázkou láká jen místo, kde Bibi dlouho nebyla. Odpověď je v lekci, do které vede tlačítko.
    const q = s.go && calling().includes(id) ? questionFor(id) : null; const trip = s.go && picking() && !plan().todo.some((c) => c.k === id && c.did);
    const lines = q ? [...(met[id] ? [] : who.lines), [who.lines[0][0], q.text]] : who.lines; if (q && !met[id]) { met[id] = 1; save(); }
    const pickIt = () => { const r = toggle(id); if (r === 'full') { shut(); return bar.full(); } sfx.pop(); shut(); calm = Date.now() + 700; redraw(); bar.refresh(); };
    const into = h(`button.btn${q || trip ? '' : '.green'}`, { onclick: () => enter(id) }, 'Vejít ▶');
    card.replaceChildren(h('div.wm-who', ...dolls.map((d) => d.el)), h('div.wm-text', h('b', s.title || who.title || 'Tady je zatím mlha'), h(`p${q ? '.wm-ask' : ''}`, q ? q.text : who.text)),
      ...(s.go ? [h('div.wm-acts', trip ? h(`button.btn${inPlan(id) ? '' : '.green'}`, { onclick: pickIt }, inPlan(id) ? '✕ Vyndat' : '➕ Do výpravy') : q ? h('button.btn.green', { onclick: () => { stop(); sfx.tap(); q.go(); } }, 'Zjistit to ➜') : null, into)] : AFTER[id] && areaOpen(AFTER[id]) ? [h('div.wm-acts', h('button.btn.green', { onclick: () => { stop(); sfx.tap(); nav.map(AREAS[AFTER[id]].chapter); } }, 'Do lesa ➜'))] : [])); act = trip ? pickIt : null;
    card.classList.toggle('low', s.sign[1] < MH / 2); card.classList.add('on'); // karta nezakryje místo, o kterém mluví
    (async () => { for (const [k, t] of lines) { const d = dolls[Math.min(lines.findIndex((l) => l[0] === k), dolls.length - 1)]; d.talk(true); const ok = await speak(t, k); d.talk(false); if (!ok || shown !== id) return; } })();
  }
  // Po Posypce se jednou za den ozve ten, kdo Bibi neviděl nejdéle: řekne svou otázku a chvilku ji má v bublině.
  async function callOut() {
    const id = calling()[0]; const p = plan(); const s = PLACES.find((q) => q.id === id); const q = id && !p.called && picking() && questionFor(id); if (!q) return;
    const f = folk.find((x) => x.id === id); const r = f.doll.el.getBoundingClientRect(); if (r.left < 0 || r.right > innerWidth) return; // na telefonu může být mimo obraz
    p.called = true; save(); await bubble(s, f, q.text, ABOUT[id].lines[0][0]);
  }
  async function bubble(s, f, text, who) {
    const [, x, y, ht] = s.folk[0]; const say = h('div.wm-call', { style: `left:${(x / MW) * 100}%;top:${((y - ht) / MH) * 100}%` }, text); land.append(say);
    const half = say.offsetWidth / 2; const box = land.getBoundingClientRect(); const mid = box.left + (x / MW) * box.width; const by = Math.max(half + 8 - mid, Math.min(0, innerWidth - half - 8 - mid)); say.style.setProperty('--by', `${by}px`); // ať nevyčnívá z obrazovky
    const end = Date.now() + 7000; f.doll.talk(true); await speak(text, who); f.doll.talk(false); setTimeout(() => say.remove(), Math.max(0, end - Date.now()));
  }
  // Místo, které se právě otevřelo: mlha se před očima rozplyne a kdo tu bydlí, se ozve. Jen jednou.
  async function lift(id) {
    (S().clear ||= {})[id] = 1; save(); const fog = fogOver({ id, fog: MIST[id].fog }); land.append(fog); await new Promise((r) => setTimeout(r, 900)); fog.classList.add('lift'); setTimeout(() => fog.remove(), 3200);
    await new Promise((r) => setTimeout(r, 1600)); if (!sea.isConnected || shown) return; await bubble(PLACES.find((q) => q.id === id), folk.find((x) => x.id === id), risen(id), ABOUT[id].lines[0][0]);
  }
  const shut = () => { shown = ''; act = null; card.classList.remove('on'); sea.querySelector('.picked')?.classList.remove('picked'); stop(); };
  function enter(id) {
    const p = sea.querySelector(`[data-id=${id}]`); if (!p?.dataset.go || p.classList.contains('tapped')) return;
    sfx.tap(); p.classList.add('tapped'); setTimeout(() => { if (sea.isConnected) nav[p.dataset.go](); }, 380);
  }
  // Při vybírání druhé ťuknutí zastávku přidá nebo vyndá.
  sea.addEventListener('click', (e) => {
    const p = e.target.closest('.wm-place'); if (!p) return shut();
    if (!p.dataset.id) { sfx.tap(); shut(); bar.repeat(); return; } // tabule jen zopakuje, co je dál
    clearTimeout(timer); if (shown === p.dataset.id) { if (act) act(); else enter(shown); return; }
    if (p.dataset.fog) { cheer(p.querySelector('.wm-sign')); const f = sea.querySelector(`[data-fog-of=${p.dataset.id}]`); f.classList.remove('stir'); void f.offsetWidth; f.classList.add('stir'); } sfx.tap(); tell(p.dataset.id);
  });
  sea.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse' || Date.now() < calm) return; clearTimeout(timer); const p = e.target.closest('.wm-place'); if (p?.dataset.id) timer = setTimeout(() => { if (sea.isConnected) tell(p.dataset.id); }, 250); });
  const bar = planOn() ? tripBar({ ids: PLACES.filter((s) => s.go).map((s) => s.id), redraw, open: (id) => { shut(); const r = sea.querySelector(`[data-id=${id}] .wm-sign`).getBoundingClientRect(); sea.scrollBy({ left: r.left + r.width / 2 - innerWidth / 2, top: r.top - sea.clientHeight / 2, behavior: 'smooth' }); tell(id); } }) : null; redraw();
  const screen = h(`div.screen.worldscr${bar ? '.has-trip' : ''}`, { 'data-day': today(), style: `--sea:${MAP.sea}` }, h('div.wm-waves'), ...clouds, sea, birds(), h('div.wm-title', 'Kouzelný ostrov'), bar?.el, card, parentGear());
  const open = Object.keys(AFTER).filter((id) => guideReady(id) && !window.ukazkaMist && !S().clear?.[id]); for (const id of open.filter(kept)) (S().clear ||= {})[id] = 1; // co zůstalo otevřené z dřívějška, v mlze nikdy nebylo
  const fresh = open.filter((id) => !kept(id)); const reveal = async () => { for (const id of fresh) if (sea.isConnected) await lift(id); };
  const dusk = () => screen.classList.toggle('wm-night', isNight()); dusk(); show(screen); if (bar) { const room = () => screen.style.setProperty('--trip', `${bar.el.offsetHeight + 8}px`); room(); new ResizeObserver(room).observe(bar.el); if (Object.keys(S().nodes).length) { const said = fresh.length ? reveal().then(() => sea.isConnected && !shown && bar.start()) : bar.start(); setTimeout(async () => { await said; if (!fresh.length && sea.isConnected && !shown) callOut(); }, 900); } else reveal(); } else reveal();
  fit(); const ro = new ResizeObserver(() => { if (sea.isConnected) fit(); else ro.disconnect(); }); ro.observe(sea);
  const clock = setInterval(() => { if (sea.isConnected) dusk(); else clearInterval(clock); }, 60000);
}
