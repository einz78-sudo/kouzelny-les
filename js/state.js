// Uložený postup hry (v iPadu, localStorage). Žádné účty, nic se neposílá ven.
const KEY = 'kouzelny-les-v1';

const fresh = () => ({
  version: 1,
  name: '',
  nodes: {},          // id -> { stars, plays, firstAt }
  gifts: 0,           // věci do domečku, které si dítě může vzít bez vyrábění
  plan: null,         // dnešní plán (js/plan.js)
  planLog: [],        // minulé plány pro rodičovský koutek
  bonus: 0,           // minuty hraní nasbírané ještě před plánováním, nabídnou se jednou navíc
  album: [],          // emoji zvířátek, která v lese ožila
  badges: [],
  items: [],          // věci v domečku
  painting: '',       // obrázek na malířském stojanu (data URL)
  bosses: [],         // poražení strážci (stali se kamarády)
  stats: {},          // 'r:a' -> { ok, err, last, at }  (r = čtení, w = psaní, m = počítání)
  days: {},           // 'YYYY-MM-DD' -> sekundy hraní
  lastArea: null,
  resume: {},         // rozdělaná cvičení: id -> kolik kol je hotových
  settings: { limit: 15, penOnly: true, voice: '', unlockAll: false, extraToday: '' },
});

let state = load();

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.version === 1) {
      const f = fresh();
      const next = { ...f, ...s, settings: { ...f.settings, ...(s.settings || {}) } };
      // Dřív se platilo pusinkami a srdíčky. Kdo má něco našetřeno, vybere si za to dárky.
      if (s.gifts === undefined) next.gifts = Math.min(3, Math.ceil(((s.pusinky || 0) + (s.srdicka || 0)) / 8));
      // Věci, které už v domečku nejsou: kdo je měl, dostane za ně dárek.
      const gone = next.items.filter((i) => ['vana', 'stan', 'trampolina'].includes(i));
      if (gone.length) { next.items = next.items.filter((i) => !gone.includes(i)); next.gifts += gone.length; }
      delete next.pusinky; delete next.srdicka;
      return next;
    }
  } catch (e) { /* poškozená data: začneme znovu */ }
  return fresh();
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* plné úložiště */ }
}

export const S = () => state;

// Jméno se nezapisuje do kódu, zadává se až v iPadu (rodičovský koutek nebo úvodní obrazovka).
export const personalize = (t) => (typeof t === 'string' ? t.replaceAll('{jmeno}', state.name || 'kamarádko') : t);

export function resetAll() {
  state = fresh();
  save();
}

// Záloha postupu do souboru a zpět.
export const exportState = () => JSON.stringify(state);
export function parseBackup(text) {
  try { const s = JSON.parse(text); if (s?.version === 1 && s.nodes && typeof s.nodes === 'object' && Array.isArray(s.items)) return s; } catch (e) { /* není to záloha */ }
  return null;
}
export function restoreState(s) {
  localStorage.setItem(KEY, JSON.stringify(s));
  state = load();
  save();
}

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function stat(key, ok) {
  const s = (state.stats[key] ||= { ok: 0, err: 0 });
  if (ok) s.ok++; else s.err++;
  s.last = ((s.last || '') + (ok ? '1' : '0')).slice(-6); // poslední pokusy: starší chyby časem přestanou platit (js/overview.js)
  s.at = Date.now();
  save();
}

export function addTime(sec) {
  const d = today();
  state.days[d] = (state.days[d] || 0) + sec;
  save();
}

export function playedToday() { return state.days[today()] || 0; }

export function limitReached() {
  const lim = state.settings.limit;
  if (!lim) return false;
  // „+10 minut“ přidá 10 minut od chvíle, kdy ho rodič zmáčkl, i když už byl limit dávno přes.
  if (state.settings.extraToday === today()) return playedToday() >= Math.max(lim * 60, state.settings.extraFrom || 0) + 600;
  return playedToday() >= lim * 60;
}

export function hasBadge(id) { return state.badges.includes(id); }
export function giveBadge(id) {
  if (state.badges.includes(id)) return false;
  state.badges.push(id); save(); return true;
}
