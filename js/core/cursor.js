/** A small gold point with weight; it opens into a labelled disc over links (OPEN, PDF, WRITE). */
export function initCursor() {
  const el = document.createElement('div'); el.className = 'cursor'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<span></span>';
  document.body.appendChild(el); const label = el.firstChild;
  let x = -99, y = -99, cx = x, cy = y;
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; x = e.clientX; y = e.clientY; el.classList.add('is-on'); }, { passive: true });
  document.addEventListener('pointerleave', () => el.classList.remove('is-on'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest?.('a, button'); const txt = t?.dataset.cursor || '';
    label.textContent = txt; el.classList.toggle('is-label', !!txt); el.classList.toggle('is-link', !!t && !txt);
  });
  (function loop() { cx += (x - cx) * 0.22; cy += (y - cy) * 0.22; el.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); })();
}
