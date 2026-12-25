// Pracovní listy v Rodičovském koutku: výběr, náhled a uložení nebo tisk PDF.
import { h, show } from './ui.js';
import { sfx } from './speech.js';
import { nav } from './nav.js';
import { today } from './state.js';
import { SHEETS, sheetById, isReady, suggest, render } from './sheets.js';
import { SUBJECTS } from './overview.js';
import { makePdf } from './pdf.js';

export function sheetPanel() {
  const open = (list) => { sfx.tap(); sheetScreen(list); };
  const card = (s) => h('button.sh-card', { onclick: () => open([{ id: s.id, focus: [] }]) }, h('b', s.name), h('span', s.about));
  const group = (list) => ['Psaní', 'Čtení', 'Počítání'].filter((x) => SUBJECTS.includes(x)).map((sub) => { const mine = list.filter((s) => s.subject === sub); return mine.length ? h('div.ov-subject', h('div.ov-label', sub), h('div.sh-cards', ...mine.map(card))) : null; }).filter(Boolean);
  const ready = SHEETS.filter(isReady); const later = SHEETS.filter((s) => !isReady(s));
  return h('div.panel',
    h('div.sh-top', h('button.btn.green', { onclick: () => open(suggest().map((x) => ({ id: x.sheet.id, focus: x.focus }))) }, '📝 Tři listy na míru'), h('span', 'Jeden na psaní, jeden na čtení a jeden na počítání podle toho, co se právě plete.')),
    ...(ready.length ? group(ready) : [h('div', 'Listy se tu budou objevovat podle toho, co už {jmeno} v lese prošla.')]),
    later.length ? h('details.sh-later', h('summary', 'Listy na později'), h('div.ov-sub', 'Tohle učivo v lese teprve přijde.'), ...group(later)) : null);
}

// wanted = [{ id, focus }]
export async function sheetScreen(wanted) {
  const pages = h('div.sh-pages'); const bar = h('div.sh-top');
  const back = h('button.btn', { onclick: () => nav.parent() }, '← Rodičovský koutek');
  const screen = h('div.screen.parent.sheetscr', h('div.topbar', back, h('div.spacer'), h('div', { style: 'font-size:20px;font-weight:800' }, 'Pracovní listy')),
    h('div.content', h('div.panel', bar, h('div.ov-sub', 'V okně, které se otevře, zvolte Tisk nebo Uložit do Souborů. Tisknout na A4 ve skutečné velikosti.')), pages));
  show(screen);
  const save = h('button.btn.green', '💾 Vytisknout nebo uložit PDF'); const again = h('button.btn', '🔁 Jiné zadání'); bar.append(save, again);
  let file = null; let round = 0;
  async function draw() {
    const mine = ++round; file = null; save.disabled = again.disabled = true; pages.replaceChildren(h('div', 'Kreslím listy…'));
    try {
      const out = []; const views = [];
      for (const { id, focus } of wanted) {
        const s = sheetById(id); const canvas = await render(s.make(focus)); const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.9));
        out.push({ jpeg: new Uint8Array(await blob.arrayBuffer()), w: canvas.width, h: canvas.height }); canvas.width = 0; // Safari drží paměť plátna
        if (mine !== round || !screen.isConnected) return;
        const url = URL.createObjectURL(blob); views.push(h('img.sh-page', { src: url, alt: s.name, onload: () => URL.revokeObjectURL(url) }));
      }
      file = new File([makePdf(out, wanted.map((w) => sheetById(w.id).name).join(', '))], `pracovni-listy-${today()}.pdf`, { type: 'application/pdf' });
      pages.replaceChildren(...views); save.disabled = false;
    } catch (e) { pages.replaceChildren(h('div', 'List se nepodařilo nakreslit. Zkuste to prosím znovu.')); }
    again.disabled = false;
  }
  again.addEventListener('click', () => { sfx.tap(); draw(); });
  // PDF předá systému: na iPadu nabídka Sdílet s tiskem, jinde stažení souboru.
  save.addEventListener('click', async () => {
    if (!file) return;
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const url = URL.createObjectURL(file); h('a', { href: url, download: file.name }).click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
  await draw();
}
