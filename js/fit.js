// Telefon: když se úkol nevejde mezi horní lištu a průvodce, zmenší se celý, ať nic nepřečnívá. Na iPadu se nic neděje.
const small = () => Math.min(innerWidth, innerHeight) <= 500;
const LEAST = 0.33; // menší už by nešlo přečíst ani trefit

function over(stage) { // kolikrát je obsah větší než místo
  const s = stage.getBoundingClientRect(); let l = 1e9; let t = 1e9; let r = -1e9; let b = -1e9;
  for (const e of stage.querySelectorAll('*')) {
    if (e.closest('.wpic, svg, .emoji, .pup') && !e.matches('.wpic, .emoji, .pup')) continue;
    const q = e.getBoundingClientRect(); if (!q.width || !q.height) continue; l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
  }
  if (r < l) return 0;
  const say = stage.parentElement?.querySelector(':scope > .guide .bubble')?.getBoundingClientRect(); const floor = Math.min(s.bottom, say?.height ? say.top : 1e9) + 2; // bublina průvodce může být vyšší než on
  const wide = s.width + 8; const high = floor - s.top; // pár bodů do stran nevadí
  return Math.max((r - l) / wide, (b - t) / high, (s.left - 8 - l) / wide + 1, (r - s.right - 8) / wide + 1, (s.top - t) / high + 1, (b - floor) / high + 1);
}
function fit(stage) {
  stage.style.zoom = ''; if (!small() || stage.querySelector('canvas:not(.pup canvas)')) return; // psaní počítá s polohou prstu
  for (let z = 1; z >= LEAST && over(stage) > 1.005; z -= 0.06) stage.style.zoom = z;
}
let waiting = 0; let late = 0;
const all = () => { for (const s of document.querySelectorAll('.stage')) fit(s); };
const soon = () => { if (!small()) return; cancelAnimationFrame(waiting); waiting = requestAnimationFrame(all); clearTimeout(late); late = setTimeout(all, 450); }; // podruhé, až doběhnou úvodní pohyby
new MutationObserver((l) => { if (small() && l.some((m) => m.target.closest?.('.stage, .guide') || [...m.addedNodes].some((n) => n.querySelector?.('.stage')))) soon(); }).observe(document.body, { childList: true, subtree: true });
addEventListener('resize', () => { cancelAnimationFrame(waiting); waiting = requestAnimationFrame(all); });
