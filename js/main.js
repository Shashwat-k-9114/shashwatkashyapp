/**
 * Shashwat Kashyap — Systems, in light.
 * Renders every chapter from js/data/profile.js, then wires the light, the rail,
 * reveals, counters, filters, cursor and sound. No framework, no build step.
 */
import * as D from './data/profile.js';
import { initCursor } from './core/cursor.js';
import { sound } from './core/sound.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const compact = innerWidth < 820;
const ext = (l, cls = 'ext') => l ? `<a class="${cls}" href="${l.href}" target="_blank" rel="noopener" data-cursor="OPEN">${l.label}<span aria-hidden="true"> ↗</span></a>` : '';
const chip = (c) => `<span class="code">${c}</span>`;
const count = (n, suffix = '', plain = false) => `<span class="num" data-count="${n}" data-suffix="${suffix}" ${plain ? 'data-plain' : ''}>${plain ? n : 0}${suffix}</span>`;
const fig = (n, label, steps, opts = '') => steps ? `<figure class="fig ${opts}" aria-label="${label}: ${steps.join(' → ')}">
  <figcaption class="mono"><b>Fig. ${n}</b> ${label}</figcaption>
  <ol class="fig__flow">${steps.map((s, i) => `<li style="--i:${i}"><span>${s}</span></li>`).join('')}</ol></figure>` : '';
let figN = 0; const nextFig = () => String(++figN).padStart(2, '0');

// ── Opening ────────────────────────────────────────────────────────────────
const I = D.identity;
$('#edition').textContent = I.edition;
$('#loc').textContent = I.location;
$('#disciplines').innerHTML = I.disciplines.map((d) => `<li><span class="mono">${d.key}</span>${d.label}</li>`).join('');
$('#certified').textContent = I.certified;
$('#stats').innerHTML = I.stats.map((s) => `<div><dt class="mono">${s.label}</dt><dd>${count(s.n, s.suffix, s.plain)}</dd></div>`).join('');
$('#summary-text').textContent = I.summary;
$('#contactline').innerHTML = I.contact.map((c) => `<li><span class="mono">${c.k}</span><a class="u" href="${c.href}" ${c.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${c.v}</a></li>`).join('');

// ── Chapter shells ─────────────────────────────────────────────────────────
const plateLook = (o = {}) => JSON.stringify({ opacity: 0.42, rays: 0.12, lines: 0.12, warm: 0.5, offsetX: compact ? 0 : 2.8, ...o });
const cardLook = (o = {}) => JSON.stringify({ opacity: 1, rays: 0.28, lines: 0.3, warm: 0.55, offsetX: 0, ...o });
const looks = {
  capabilities: { warm: 0.35 }, experience: { warm: 0.45, tiltX: 0.05 }, clients: { warm: 0.5, tiltX: 0 }, engineering: { warm: 0.25, tiltX: 0.45 },
  research: { warm: 0.85, tiltX: 0.2 }, archive: { warm: 0.4, tiltX: 0.55 }, credentials: { warm: 0.75 }, recognition: { warm: 0.95, rays: 0.5 }, contact: { warm: 0.65, rays: 1, lines: 1 },
};
const body = {};

body.capabilities = () => {
  const C = D.capabilities;
  return `<div class="plate">
    <p class="mono plate__kicker">Capabilities · ${C.note}</p>
    <div class="strata">${C.layers.map((L, li) => `
      <div class="stratum" style="--l:${li}">
        <p class="stratum__name mono"><span>${['III', 'II', 'I'][li]}</span>${L.name} layer</p>
        <div class="stratum__groups">${L.codes.map((c) => { const g = C.groups[c]; return `
          <article class="cap"><h3>${chip(c)} ${g.title}</h3><ul>${g.items.map((x) => `<li>${x}</li>`).join('')}</ul></article>`; }).join('')}
        </div></div>`).join('')}
    </div></div>`;
};

body.experience = () => {
  const [mq, aa] = D.experience, E = D.earlier;
  const block = (x, inner, side) => `<article class="xp plate">
    <div class="xp__side"><p class="mono xp__period">${x.period}</p><p class="mono xp__place">${x.place}</p><p class="xp__type">${x.type}</p>${side || ''}</div>
    <div class="xp__main"><h3 class="xp__org">${x.org}</h3><p class="xp__role">${x.role}</p>${inner}</div></article>`;
  const timeline = `<ol class="tl" aria-label="AA2IT engagement timeline">${aa.timeline.map(([d, r], i) => `<li style="--i:${i}"><span class="mono">${d}</span><b>${r}</b></li>`).join('')}</ol>`;
  return `
    ${block(mq, `<ul class="bul">${mq.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`, fig(nextFig(), mq.fig, mq.flow, 'fig--v'))}
    ${block(aa, `${timeline}${aa.roles.map((r) => `<div class="xp__sub"><p class="mono xp__subperiod">${r.period}</p><h4>${r.title}</h4><ul class="bul">${r.bullets.map((b) => `<li>${b}</li>`).join('')}</ul></div>`).join('')}`)}
    <div class="plate earlier">
      <p class="mono plate__kicker">${E.period} · Earlier experience</p>
      <ol class="earlier__list">${E.items.map((x) => `<li><div class="mono earlier__when">${x.period}<span>${x.tag}</span></div>
        <div><h4>${x.role} <em>· ${x.org}</em></h4><p>${x.text} ${ext(x.link)}</p></div></li>`).join('')}</ol>
    </div>`;
};

body.clients = () => {
  const P = D.practice;
  const card = (c) => `<article class="client" data-id="${c.id}">
    <header><span class="client__id">${c.id}</span>${chip(c.code)}<p class="mono client__sector">${c.sector}</p></header>
    <h3>${c.name}</h3>
    ${c.status ? `<ul class="status">${c.status.map(([k, v]) => `<li><b class="mono">${k}</b><span class="mono ${v === 'Live' ? 'is-live' : ''}">${v}</span></li>`).join('')}</ul>` : ''}
    ${c.tags ? `<p class="mono client__tags">${c.tags}</p>` : ''}
    ${(Array.isArray(c.text) ? c.text : [c.text]).map((t) => `<p>${t}</p>`).join('')}
    <p class="client__links">${ext(c.link)} ${ext(c.extra)}</p></article>`;
  return `<div class="plate practice">
      <div class="practice__head">
        <div><p class="mono plate__kicker">${P.period} · Independent practice</p><h3 class="practice__role">${P.role}</h3><p class="practice__founder">${P.founder}</p></div>
        <dl class="stats stats--sm">${P.stats.map((s) => `<div><dt class="mono">${s.label}</dt><dd>${count(s.n, s.suffix, s.plain)}</dd></div>`).join('')}</dl>
      </div>
      ${P.text.map((t) => `<p class="practice__text">${t}</p>`).join('')}
      <figure class="sectormap"><figcaption class="mono"><b>Fig. ${nextFig()}</b> Client system map — sector → engagement index. Numbers refer to the client index that follows; select a sector to light its engagements.</figcaption>
        <div class="sectormap__grid"><a class="sectormap__hub" href="${P.firm.link.href}" target="_blank" rel="noopener"><img class="sectormap__logo" src="${P.firm.logo}" alt="Convo &amp; Connect logo" width="64" height="64"><span class="mono">Independent practice</span><b>Convo &amp; Connect</b><span class="sectormap__site">${P.firm.link.label} ↗</span></a>
        <ul class="sectormap__list" role="group" aria-label="Filter clients by sector">
          <li><button type="button" class="sector is-on" data-ids="*" aria-pressed="true"><span>All sectors</span><span class="mono">${D.clients.length + D.institutional.items.length}</span></button></li>
          ${P.sectors.map((s) => `<li><button type="button" class="sector" data-ids="${s.ids.join(',')}" aria-pressed="false"><span>${s.name}</span><span class="mono">${s.ids.join(' ')}</span></button></li>`).join('')}
        </ul></div></figure>
    </div>
    <p class="mono index-head">Selected index · Client delivery</p>
    <div class="clients">${D.clients.map(card).join('')}</div>
    <p class="mono index-head">${D.institutional.heading}</p>
    <div class="clients clients--inst">${D.institutional.items.map(card).join('')}</div>`;
};

body.engineering = () => `<p class="mono index-head">System index · Built 2024 – 2026</p>
  ${D.systems.map((s, i) => `<article class="sys plate">
    <div class="sys__side"><p class="sys__year">${s.year}</p><p class="mono sys__status">${s.status}</p>${ext(s.link)}</div>
    <div class="sys__main">
      <p class="mono sys__n">S.${String(i + 1).padStart(2, '0')} · ${s.kind}</p>
      <h3 class="sys__name">${s.name}</h3>
      <p class="mono sys__stack">${s.stack}</p>
      ${s.tags ? `<p class="mono sys__tags">${s.tags}</p>` : ''}
      <ul class="bul">${s.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
      ${s.figures ? `<dl class="figs">${s.figures.map(([n, l]) => `<div><dd>${count(n)}</dd><dt class="mono">${l}</dt></div>`).join('')}</dl>` : ''}
      ${fig(nextFig(), s.name + ' — flow', s.flow)}
    </div></article>`).join('')}`;

body.research = () => {
  const R = D.research;
  return `<article class="plate paper">
    <div class="paper__head">
      <p class="mono plate__kicker">${R.venue}</p>
      <ul class="awards-inline">${R.awards.map((a) => `<li class="mono">${a}</li>`).join('')}</ul>
    </div>
    <h3 class="paper__title">${R.title}</h3>
    <p class="paper__conf">${R.conference}</p>
    <dl class="metrics">${R.metrics.map(([v, l]) => `<div><dd>${metric(v)}</dd><dt class="mono">${l}</dt></div>`).join('')}</dl>
    ${fig(nextFig(), 'Adaptive blend, benchmark, deployment', R.flow, 'fig--warm')}
    <div class="paper__method"><p class="mono">Method &amp; results</p><ul class="bul">${R.method.map((m) => `<li>${m}</li>`).join('')}</ul>
    <p class="paper__app">${ext(R.app, 'btn btn--gold')}</p></div>
  </article>`;
};
function metric(v) { const m = String(v).match(/^([\d.,]+)(%?)$/); if (!m) return v; const dec = (m[1].split('.')[1] || '').length; return `<span class="num" data-count="${m[1]}" data-dec="${dec}" data-suffix="${m[2]}">${m[1]}${m[2]}</span>`; }

body.archive = () => {
  const codes = ['All', ...new Set(D.archive.map((a) => a.code))];
  return `<div class="plate">
    <div class="archive__head"><p class="mono plate__kicker">Code · Project / Stack · Year</p>
      <div class="filters" role="group" aria-label="Filter archive by code">${codes.map((c, i) => `<button type="button" class="mono" data-code="${c}" aria-pressed="${!i}">${c}</button>`).join('')}</div></div>
    <ol class="archive">${D.archive.map((a) => `<li data-code="${a.code}"><article>
      <header>${chip(a.code)}<span class="mono">${a.year}</span></header><h3>${a.name}</h3><p class="mono archive__stack">${a.stack}</p><p>${a.text}</p>${ext(a.link)}</article></li>`).join('')}</ol>
    <p class="mono index-head index-head--in">Also built</p>
    <ul class="also">${D.alsoBuilt.map((a) => `<li>${chip(a.code)}<b>${a.name}</b><span class="mono">${a.stack}</span></li>`).join('')}</ul>
    <p class="mono index-head index-head--in">Additional web experiences</p>
    <div class="webx">${D.webExperiences.map((a) => `<article>${chip(a.code)}<span class="mono">${a.year}</span><h3>${a.name}</h3><p class="mono archive__stack">${a.stack}</p>${a.tags ? `<p class="mono client__tags">${a.tags}</p>` : ''}<p>${a.text}</p></article>`).join('')}</div>
  </div>`;
};

body.credentials = () => {
  const C = D.certification, T = D.trailhead;
  return `<div class="creds">
    <div class="plate"><p class="mono plate__kicker">Education</p>
      <ol class="edu">${D.education.map((e) => `<li><p class="mono">${e.period}</p><h3>${e.degree}</h3><p>${e.school}</p><p class="edu__grade">${e.grade}</p></li>`).join('')}</ol></div>
    <div class="plate cert"><p class="mono plate__kicker">Certifications · Credential record</p>
      <div class="cert__card"><span class="cert__seal" aria-hidden="true"></span><h3>${C.title}</h3>
        <dl><div><dt class="mono">Issuer</dt><dd>${C.issuer}</dd></div><div><dt class="mono">Issued</dt><dd>${C.issued}</dd></div><div><dt class="mono">Credential ID</dt><dd>${C.id}</dd></div></dl></div>
      <p class="mono plate__kicker" style="margin-top:28px">Salesforce Trailhead · ${T.rank}</p>
      <dl class="stats stats--sm stats--four">${T.stats.map(([n, l]) => `<div><dt class="mono">${l}</dt><dd>${count(n.replace(',', ''), '', false)}</dd></div>`).join('')}</dl>
    </div></div>`;
};

body.recognition = () => {
  const L = D.leadership;
  return `<div class="plate"><p class="mono plate__kicker">Awards &amp; scholarships</p>
      <div class="awards">${D.awards.map((a, i) => `<article class="award" style="--i:${i}"><p class="mono award__tag">${a.tag}</p><h3>${a.title}</h3><p>${a.text}</p></article>`).join('')}</div></div>
    <div class="plate"><p class="mono plate__kicker">Leadership &amp; activities</p>
      <div class="matrix-wrap"><table class="matrix"><thead><tr><th class="mono" scope="col">Role</th><th class="mono" scope="col">Remit</th>${L.remit.map((r) => `<th class="mono dotcol" scope="col">${r}</th>`).join('')}</tr></thead>
      <tbody>${L.rows.map((r) => `<tr><th scope="row">${r.role}</th><td>${r.text}</td>${r.on.map((o, i) => `<td class="dotcol" data-r="${L.remit[i]}"><span class="dot ${o ? 'is-on' : ''}" role="img" aria-label="${L.remit[i]}: ${o ? 'yes' : 'no'}"></span></td>`).join('')}</tr>`).join('')}
      <tr><th scope="row">Sports</th><td colspan="6"><span class="medal medal--gold mono">Gold</span> ${L.sports.gold.join(' · ')} &nbsp; <span class="medal mono">Silver</span> ${L.sports.silver.join(' · ')}<br><small>${L.sports.note}</small></td></tr></tbody></table></div></div>
    <div class="plate book"><p class="mono plate__kicker">Publications &amp; writing</p>
      <ol class="writing">${D.writing.map((w) => `<li><p class="mono">${w.when}<span>${w.kind}</span></p><p class="writing__text">${w.text}</p></li>`).join('')}</ol></div>`;
};

body.contact = () => `<div class="contact">
    <p class="contact__lede">Systems that hold — scoped, built and shipped end to end.<br><em>Write, call, or read the code.</em></p>
    <ul class="contact__list">${I.contact.map((c) => `<li><span class="mono">${c.k}</span><a href="${c.href}" ${c.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} data-cursor="${c.k === 'Mail' ? 'WRITE' : 'OPEN'}">${c.v}</a></li>`).join('')}</ul>
    <p><a class="btn btn--gold" href="${I.pdf}" download><span>Download the master profile (PDF)</span><span aria-hidden="true">↓</span></a></p>
  </div>`;

$('#chapters').innerHTML = D.chapters.map((c) => `
  <section class="chapter" id="${c.id}" aria-labelledby="h-${c.id}">
    <header class="card" data-scene="${c.scene}" data-look='${cardLook(looks[c.id])}'>
      <p class="mono card__n"><span>SK / ${c.n}</span><span>${c.full}</span></p>
      <h2 class="card__title" id="h-${c.id}">${c.title}</h2>
      <p class="card__line">${c.line}</p>
    </header>
    <div class="plates" data-scene="${c.scene}" data-look='${c.id === 'contact' ? cardLook({ ...looks.contact, offsetX: compact ? 0 : 3.4, opacity: 0.9, rays: 0.7 }) : plateLook({ warm: looks[c.id].warm, tiltX: looks[c.id].tiltX ?? 0.15 })}'>${body[c.id]()}</div>
  </section>`).join('');

$('#rail').innerHTML = `<li><a href="#top" data-for="top"><span class="mono">—</span><b>Opening</b></a></li>` + D.chapters.map((c) => `<li><a href="#${c.id}" data-for="${c.id}"><span class="mono">${c.n}</span><b>${c.title}</b></a></li>`).join('');

// ── Interactions: filters ──────────────────────────────────────────────────
$$('.sector').forEach((b) => b.addEventListener('click', () => {
  $$('.sector').forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
  const ids = b.dataset.ids === '*' ? null : b.dataset.ids.split(',');
  $$('.client').forEach((c) => c.classList.toggle('is-dim', !!ids && !ids.includes(c.dataset.id)));
}));
$$('.filters button').forEach((b) => b.addEventListener('click', () => {
  $$('.filters button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  $$('.archive li').forEach((li) => { li.hidden = b.dataset.code !== 'All' && li.dataset.code !== b.dataset.code; });
}));

// ── Reveals & counters ────────────────────────────────────────────────────
const animateCount = (el) => {
  const target = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suf = el.dataset.suffix || '';
  if (el.hasAttribute('data-plain')) { el.textContent = el.dataset.count + suf; return; }
  if (reduced) { el.textContent = (dec ? target.toFixed(dec) : Math.round(target).toLocaleString('en-IN')) + suf; return; }
  const t0 = performance.now(), dur = 1600;
  const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4), v = target * e;
    el.textContent = (dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN')) + suf; if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
};
$$('.plate, .card, .client, .sys, .archive li, .award, .stats, .xp, .summary__grid, .contact').forEach((n) => n.classList.add('rv'));
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return; e.target.classList.add('is-in');
  $$('[data-count]', e.target).forEach((c) => { if (!c.dataset.done) { c.dataset.done = 1; animateCount(c); } });
  io.unobserve(e.target);
}), { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
$$('.rv').forEach((n) => io.observe(n));

// ── The light ─────────────────────────────────────────────────────────────
let light = null;
const loaderStart = performance.now();
async function startLight() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) throw 0;
    const { Light } = await import('./scene/light.js');
    light = new Light($('#light'), { compact, reduced });
    const loop = () => { if (!document.hidden) light.frame(); requestAnimationFrame(loop); };
    loop();
  } catch { document.body.classList.add('no-webgl'); }
}

// which chapter figure should the light hold? — the [data-scene] element nearest the viewport centre
const scenes = $$('[data-scene]'); let current = null;
const railLinks = $$('#rail a');
function pick() {
  const mid = innerHeight * 0.62; let best = null, bestD = Infinity;
  for (const el of scenes) { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) continue;
    const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid)); if (d < bestD) { bestD = d; best = el; } }
  if (best && best !== current) {
    current = best; light?.go(+best.dataset.scene, JSON.parse(best.dataset.look || '{}'));
    const sec = best.closest('section'); const id = sec?.id === 'summary' ? 'top' : sec?.id;
    railLinks.forEach((a) => a.toggleAttribute('aria-current', a.dataset.for === id));
    sound.mood(+best.dataset.scene);
  }
  if (light) light.scroll = scrollY;
  $('#bar').classList.toggle('is-scrolled', scrollY > 40);
}
addEventListener('scroll', pick, { passive: true }); addEventListener('resize', pick);

// ── Loader → opening ─────────────────────────────────────────────────────
const lc = $('#loader-count');
function finishLoader() {
  const elapsed = performance.now() - loaderStart, wait = reduced ? 0 : Math.max(0, 1500 - elapsed);
  let n = 0; const tick = setInterval(() => { n = Math.min(100, n + 7); lc.textContent = String(n).padStart(3, '0'); if (n >= 100) clearInterval(tick); }, 60);
  setTimeout(() => { document.body.classList.add('is-ready'); pick(); setTimeout(() => $('#loader').remove(), 1400); }, wait);
}
Promise.all([document.fonts.ready, startLight()]).then(finishLoader);

// ── Sound & cursor ───────────────────────────────────────────────────────
const sb = $('#sound');
sb.onclick = () => sound.toggle();
sound.onChange((on) => { sb.setAttribute('aria-pressed', String(on)); sb.querySelector('span').textContent = on ? 'Sound on' : 'Sound off'; });
if (!coarse) initCursor();
