/**
 * DETAIL — the close look. Left: the exhibit itself (the live-site screenshot, or the painted board
 * at full resolution). Right: the complete content from the data layer — nothing summarised away.
 */
import { asset } from './paths.js';
import { openDialog, esc } from './dialog.js';
import { leadership } from '../data/profile.js';

const link = (l) => l ? `<a class="btn btn--ghost" href="${l.href}" ${l.href.startsWith('http') ? 'target="_blank" rel="noopener"' : 'download'}><span>${esc(l.label)}</span><span class="arrow" aria-hidden="true">${l.href.startsWith('http') ? '↗' : '↓'}</span></a>` : '';

export function openDetail(el, exhibit, { siblings = [], canvas, room, onClose, onSkill } = {}) {
  if (room) el.style.setProperty('--room', room.color);
  const d = exhibit.detail || {}, idx = siblings.findIndex((s) => s.id === exhibit.id);
  let stage;
  if (exhibit.large) stage = `<img class="detail__img" src="${asset(exhibit.large)}" alt="${esc(exhibit.title)} — screenshot of the live site">`;
  else if (canvas) stage = `<img class="detail__img" src="${canvas.toDataURL('image/jpeg', 0.92)}" alt="${esc(exhibit.title)} — exhibit panel">`;
  else stage = `<div class="detail__trophy"><span aria-hidden="true">✦</span><p class="label">${esc(exhibit.kind || '')}</p></div>`;

  const body = [];
  if (d.meta) body.push(`<dl class="detail__meta">${d.meta.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>`);
  (d.paras || []).forEach((p) => body.push(`<p class="detail__note">${esc(p)}</p>`));
  if (d.timeline) body.push(`<ol class="d-tl">${d.timeline.map(([a, b]) => `<li><span class="label">${esc(a)}</span>${esc(b)}</li>`).join('')}</ol>`);
  if (d.roles) d.roles.forEach((r) => body.push(`<div class="d-role"><p class="label">${esc(r.period)}</p><h3>${esc(r.title)}</h3><ul class="d-bul">${r.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul></div>`));
  if (d.bullets) body.push(`<ul class="d-bul">${d.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>`);
  if (d.flow) body.push(`<ol class="d-flow" aria-label="Flow">${d.flow.map((f) => `<li>${esc(f)}</li>`).join('')}</ol>`);
  if (d.figures) body.push(`<dl class="detail__meta">${d.figures.map(([n, l]) => `<dt>${esc(l)}</dt><dd>${esc(n)}</dd>`).join('')}</dl>`);
  if (d.groups) d.groups.forEach((G) => body.push(`<div class="d-role"><p class="label">${esc(G.name)}</p>${G.items.map(([code, title, items]) => `<h3><span class="d-code">${code}</span> ${esc(title)}</h3><ul class="d-skills">${items.map((it) => `<li><button type="button" class="d-skill" data-skill="${esc(String(it).split(' (')[0])}" title="Light up every exhibit that uses this">${esc(it)}</button></li>`).join('')}</ul>`).join('')}</div>`));
  if (d.groups) body.push('<p class="detail__note d-skills__hint">Tap a skill to light up every exhibit in the hall that uses it.</p>');
  if (d.rows) body.push(`<ol class="d-rows">${d.rows.map(([a, b, c, l]) => `<li><p class="label">${esc(a)}</p><p><strong>${esc(b)}</strong>${c ? ` — ${esc(c)}` : ''} ${l ? `<a class="link" href="${l.href}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>` : ''}</p></li>`).join('')}</ol>`);
  if (d.leadership) body.push(`<ol class="d-rows">${leadership.rows.map((r) => `<li><p class="label">${r.on.map((o, i) => o ? leadership.remit[i] : null).filter(Boolean).join(' · ')}</p><p><strong>${esc(r.role)}</strong> — ${esc(r.text)}</p></li>`).join('')}<li><p class="label">Sports</p><p><strong>Gold</strong> — ${leadership.sports.gold.join(', ')}; <strong>Silver</strong> — ${leadership.sports.silver.join(', ')} (${esc(leadership.sports.note)})</p></li></ol>`);

  el.innerHTML = `
    <div class="detail__stage" data-cursor="ZOOM">
      ${siblings.length > 1 ? `<p class="detail__count label">${idx + 1} / ${siblings.length}</p>` : ''}
      ${stage}
      ${siblings.length > 1 ? `<div class="detail__arrows"><button type="button" data-step="-1" aria-label="Previous exhibit">←</button><button type="button" data-step="1" aria-label="Next exhibit">→</button></div>` : ''}
    </div>
    <div class="detail__side">
      <div class="detail__top"><p class="detail__room">${room ? `${room.numeral} · ${esc(room.title)}` : ''}</p><button class="detail__close" type="button" data-autofocus aria-label="Close">✕</button></div>
      <p class="label detail__project">${esc(d.kicker || exhibit.kind || '')}</p>
      <h2 class="detail__title" id="detail-title">${esc(d.title || exhibit.title)}</h2>
      ${body.join('')}
      <div class="detail__nav">${(d.links || []).map(link).join('')}</div>
    </div>`;

  const img = el.querySelector('.detail__img');
  if (img) {
    const ok = () => img.classList.add('is-loaded'); if (img.complete) ok(); else img.addEventListener('load', ok);
    const st = el.querySelector('.detail__stage');
    const at = (e) => { const r = img.getBoundingClientRect(); img.style.setProperty('--ox', `${((e.clientX - r.left) / r.width) * 100}%`); img.style.setProperty('--oy', `${((e.clientY - r.top) / r.height) * 100}%`); };
    st.addEventListener('click', (e) => { if (e.target.closest('button')) return; at(e); st.classList.toggle('is-zoomed'); });
    st.addEventListener('pointermove', (e) => { if (st.classList.contains('is-zoomed')) at(e); });
  } else el.querySelector('.detail__stage').removeAttribute('data-cursor');

  const close = el.hidden ? openDialog(el, { onClose }) : el._close; el._close = close;
  el.querySelector('.detail__close').onclick = close;
  el.querySelectorAll('[data-skill]').forEach((b) => (b.onclick = () => onSkill?.(b.dataset.skill)));
  el.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => {
    const n = siblings[(idx + Number(b.dataset.step) + siblings.length) % siblings.length];
    el._open(n); el.querySelector(`[data-step="${b.dataset.step}"]`)?.focus();
  }));
  el.onkeydown = (e) => { if (siblings.length < 2) return; if (e.key === 'ArrowRight') el.querySelector('[data-step="1"]')?.click(); if (e.key === 'ArrowLeft') el.querySelector('[data-step="-1"]')?.click(); };
  return close;
}
