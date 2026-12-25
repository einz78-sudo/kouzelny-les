// Vodorovné pásy (cestičky, šuplík) nemají posuvnou lištu: prstem se posouvají samy, myší tažením nebo kolečkem.
const ROLLS = '.path-wrap, .tray-content, .gal-wall, .scene';
let hold = null; // { el, x, left, moved }

addEventListener('pointerdown', (e) => {
  hold = null; if (e.pointerType !== 'mouse' || e.button) return;
  const el = e.target.closest?.(ROLLS); if (el && el.scrollWidth > el.clientWidth + 2) hold = { el, x: e.clientX, left: el.scrollLeft, moved: false };
}, true);
addEventListener('pointermove', (e) => {
  if (!hold) return; if (!(e.buttons & 1)) { hold = null; return; }
  const d = e.clientX - hold.x; if (Math.abs(d) > 6) hold.moved = true;
  if (hold.moved) hold.el.scrollLeft = hold.left - d;
}, true);
// Po tažení se nic neotevře.
addEventListener('click', (e) => { if (hold?.moved) { e.stopPropagation(); e.preventDefault(); } hold = null; }, true);
addEventListener('dragstart', (e) => { if (e.target.closest?.(ROLLS)) e.preventDefault(); }, true);
addEventListener('wheel', (e) => {
  const el = e.target.closest?.(ROLLS); if (!el || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || el.scrollWidth <= el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) return;
  el.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 30 : 1);
}, { passive: true });
