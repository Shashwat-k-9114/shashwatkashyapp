/** Minimal accessible dialog behaviour: focus in, trap Tab, Esc to close, restore focus. */
export function openDialog(el, { onClose } = {}) {
  const prev = document.activeElement;
  el.hidden = false; document.body.classList.add('has-dialog');
  requestAnimationFrame(() => el.classList.add('is-on'));
  const focusables = () => [...el.querySelectorAll('a[href], button:not([disabled]), video[controls], [tabindex="0"]')].filter((n) => n.offsetParent !== null);
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    else if (e.key === 'Tab') {
      const f = focusables(); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  };
  el.addEventListener('keydown', onKey);
  setTimeout(() => (el.querySelector('[data-autofocus]') || focusables()[0])?.focus(), 30);
  let closed = false;
  function close() {
    if (closed) return; closed = true;
    el.classList.remove('is-on'); el.removeEventListener('keydown', onKey); document.body.classList.remove('has-dialog');
    setTimeout(() => { el.hidden = true; el.innerHTML = ''; onClose?.(); prev?.focus?.(); }, 420);
  }
  return close;
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
