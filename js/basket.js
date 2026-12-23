// Košík z lesa: za každé cvičení si dítě přinese kousek materiálu a z něj se pak v dílně vyrábí.
// Nejsou to body: počítání dává dřevo, čtení látku a psaní barvu, takže věc vznikne z toho, co dítě udělalo.
import { S, save } from './state.js';

export const GOODS = { math: 'drevo', reading: 'latka', writing: 'barva' };
export const KIND = Object.fromEntries(Object.entries(GOODS).map(([k, v]) => [v, k]));
export const MISSING = {
  drevo: 'Na tohle nám chybí dřevo. Přineseš si ho z lesa za počítání.',
  latka: 'Na tohle nám chybí látka. Přineseš si ji z lesa za čtení.',
  barva: 'Na tohle nám chybí barva. Přineseš si ji z lesa za psaní.',
};
// Z čeho se co vyrábí, vždy ze dvou kousků. Co tu není, je ze dřeva a barvy.
const NEEDS = {
  latka2: ['hamaka', 'stanek', 'gauc', 'medvidek'],
  drevolatka: ['postel', 'palanda', 'kreslo', 'divadlo', 'zidlicka', 'drak', 'lodka', 'buben'],
  drevo2: ['krb', 'klada', 'ohnik', 'klavir', 'vlacek', 'kostky', 'udice', 'stromecek'],
  latkabarva: ['darek', 'dort', 'muffin', 'susenky', 'pernicek', 'palacinky', 'burty', 'kakao', 'limonada', 'tulipany', 'lampion', 'lucerna', 'svetylka', 'kocicka', 'sova', 'zabka'],
};
const SET = { latka2: ['latka', 'latka'], drevolatka: ['drevo', 'latka'], drevo2: ['drevo', 'drevo'], latkabarva: ['latka', 'barva'] };
export const needs = (id) => SET[Object.keys(NEEDS).find((k) => NEEDS[k].includes(id))] || (id.startsWith('tapeta') ? ['barva', 'barva'] : ['drevo', 'barva']);

// Na začátek jsou v košíku od každého dva kousky, ať se dá hned něco vyrobit.
export const basket = () => (S().basket ||= { drevo: 2, latka: 2, barva: 2 });
export const count = (g) => basket()[g] || 0;
// Které kousky ještě chybí (každý kousek zvlášť).
export function missing(id) { const left = { ...basket() }; return needs(id).filter((g) => (left[g] > 0 ? (left[g]--, false) : true)); }
export function use(id) { const b = basket(); for (const g of needs(id)) b[g] = Math.max(0, (b[g] || 0) - 1); save(); }
export function gather(kind) { const g = GOODS[kind]; if (!g) return null; basket()[g] = count(g) + 1; save(); return g; }
