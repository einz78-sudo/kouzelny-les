// Diplom, společný pro všechny moduly. Dostane se za celou cestu, ne za body, a datum si pamatuje z prvního dne.
import { h } from './ui.js';
import { S, save } from './state.js';
import { doll } from './puppet.js';

// id = za co je (uloží se do s.diplomas), text = co dítě umí („umí …“), sign = kdo se podepsal,
// who = postavičky po stranách: jména pro doll(), nebo hotové prvky (třeba průvodce jiného modulu).
export function diploma({ id, title, text, sign, who = [] }) {
  const s = S(); s.diplomas ||= {}; if (!s.diplomas[id]) { s.diplomas[id] = new Date().toISOString(); save(); }
  return h('div.diploma',
    ...who.slice(0, 2).map((w, k) => h('div.dp-who' + (k ? '.dp-right' : ''), typeof w === 'string' ? doll(w, 'raduje') : w)),
    h('div.dp-title', title), h('div.dp-name', s.name || 'Prvňáček'), h('div.dp-text', text),
    h('div.dp-sign', `${sign} · ${new Date(s.diplomas[id]).toLocaleDateString('cs-CZ')}`));
}
