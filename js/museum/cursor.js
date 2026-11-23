/**
 * Custom cursor: a small dot that expands into a labelled disc (VIEW / OPEN / DRAG / NEXT).
 * Only on fine pointers; the native cursor stays available for text and form fields.
 */
import { prefs } from './prefs.js';

export function initCursor({ labelsOnly = false } = {}) {
  if (prefs.coarse) return { set() {}, hide() {}, show() {} };
  const el = document.createElement('div');
  el.className = 'cursor is-hidden' + (labelsOnly ? ' labels-only' : '');
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<i class="cursor__ring"></i><span></span>';
  document.body.appendChild(el);
  const label = el.querySelector('span');
  let x = -100, y = -100, cx = x, cy = y, raf = 0;
  const k = prefs.reducedMotion ? 1 : 0.28; // slight lag = weight, not jelly
  let drag = false, sx = 1, ang = 0;
  const loop = () => {
    const vx = x - cx, vy = y - cy; cx += vx * k; cy += vy * k;
    // while dragging to look, the ring stretches along the direction of travel
    const sp = Math.min(1.9, 1 + Math.hypot(vx, vy) / 60); sx += ((drag ? sp : 1) - sx) * 0.25; if (Math.hypot(vx, vy) > 0.5) ang = Math.atan2(vy, vx);
    el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`; el.style.setProperty('--sx', sx.toFixed(3)); el.style.setProperty('--ang', `${ang}rad`);
    raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.1 || Math.abs(sx - 1) > 0.01 ? requestAnimationFrame(loop) : 0;
  };
  window.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { drag = true; el.classList.add('is-drag'); } });
  window.addEventListener('pointerup', () => { drag = false; el.classList.remove('is-drag'); if (!raf) raf = requestAnimationFrame(loop); });
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    x = e.clientX; y = e.clientY; el.classList.remove('is-hidden');
    if (!raf) raf = requestAnimationFrame(loop);
  }, { passive: true });
  document.addEventListener('pointerleave', () => el.classList.add('is-hidden'));
  // Declarative labels: any element with data-cursor="OPEN"
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest?.('[data-cursor]');
    api.set(t ? t.dataset.cursor : '');
  });
  const api = {
    set(text) { label.textContent = text || ''; el.classList.toggle('is-label', !!text); },
    hide() { el.classList.add('is-hidden'); },
    show() { el.classList.remove('is-hidden'); },
  };
  return api;
}
