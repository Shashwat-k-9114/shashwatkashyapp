/**
 * THE HALL OF FAME — entry point.
 * Fonts → build the cathedral → the Nave and the Corridor → prelude → Enter.
 * Spaces further along load as the visitor approaches; only the current space and its neighbours are drawn.
 * Rendering: bloom + depth of field (fx.js). Interface: chapter spine, plate, map, search & skill spotlight,
 * hover previews, dawn/night, the light chamber at the end, and an unmarked door for the curious.
 */
import * as THREE from 'three';
import { World } from './world.js';
import { FX } from './fx.js';
import { CameraRig } from './camera.js';
import { rooms, stops, exhibits, roomStops, LAST_PUBLIC } from './layout.js';
import { identity } from '../data/profile.js';
import { prefs, hasWebGL } from './prefs.js';
import { initCursor } from './cursor.js';
import { sound } from './sound.js';
import { openDetail } from './detail.js';
import { esc } from './dialog.js';

const $ = (s) => document.querySelector(s);
const body = document.body;
const baseTitle = document.title;
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

$('#how').textContent = prefs.coarse ? 'Swipe up to walk. Swipe sideways to look. Tap anything that glows.' : 'Scroll or arrow keys to walk · drag to look · click anything that glows';
if (!hasWebGL()) { $('#enter-status').textContent = 'This browser can’t show the 3D hall — the index has everything.'; $('#enter').hidden = true; throw new Error('No WebGL2'); }
if (prefs.reducedMotion) body.classList.add('no-prelude');

// ── Renderer, scene, light ──────────────────────────────────────────────
const canvas = $('#stage');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, prefs.compact ? 1.25 : 1.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#020309'); scene.fog = new THREE.FogExp2('#020309', 0.03);
const hemi = new THREE.HemisphereLight('#c9d4ff', '#0a0c18', 0.55); scene.add(hemi);
const key = new THREE.DirectionalLight('#ffe7c4', 0.6); key.position.set(3, 10, 4); scene.add(key);
const camera = new THREE.PerspectiveCamera(52, 1, 0.05, 120);
const world = new World(scene, renderer, { compact: prefs.compact, reflect: !prefs.compact, reduced: prefs.reducedMotion });
const fx = new FX(renderer, scene, camera, { compact: prefs.compact, reduced: prefs.reducedMotion });
let rig, current = 0, entered = false, dirty = true;

// Atmosphere: night / dawn, and the light chamber at the very end. Everything eases.
const MODES = { night: { bg: '#020309', fog: 0.03, hemi: 0.55, key: 0.6, exp: 1.12 }, dawn: { bg: '#d8d2c7', fog: 0.022, hemi: 1.9, key: 1.5, exp: 1.0 } };
const LIGHT = { bg: '#f4e9d4', fog: 0.012 };
let mode = store.get('sk-mode') === 'dawn' ? 'dawn' : 'night', inLight = false, exposure = 0.03;
const atmo = { bg: new THREE.Color(MODES[mode].bg), fog: MODES[mode].fog };
function applyMode(m) {
  mode = m; store.set('sk-mode', m); world.setMode(m); fx.setMode(m === 'dawn');
  body.classList.toggle('is-dawn', m === 'dawn'); const b = $('#mode'); b.setAttribute('aria-pressed', String(m === 'dawn')); b.querySelector('.mode__text').textContent = m === 'dawn' ? 'Dawn' : 'Night';
  dirty = true;
}
function atmosphere(dt) {
  const M = MODES[mode], tb = inLight ? LIGHT.bg : M.bg, tf = inLight ? LIGHT.fog : M.fog, k = Math.min(1, dt * 1.6);
  atmo.bg.lerp(new THREE.Color(tb), k); atmo.fog += (tf - atmo.fog) * k;
  scene.background.copy(atmo.bg); scene.fog.color.copy(atmo.bg); scene.fog.density = atmo.fog;
  hemi.intensity += (M.hemi - hemi.intensity) * k; key.intensity += (M.key - key.intensity) * k;
  return Math.abs(atmo.fog - tf) > 0.0003;
}

function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); fx.setSize(w, h); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 72 : prefs.compact ? 62 : 52; camera.updateProjectionMatrix(); dirty = true; }
addEventListener('resize', resize);

const status = $('#enter-status'), enterBtn = $('#enter');
const setProgress = (p, t) => { enterBtn.style.setProperty('--p', p); if (t) status.textContent = t; };

async function boot() {
  setProgress(0.12, 'Opening the doors');
  await Promise.race([Promise.all(['500 64px Cinzel', '600 64px Cinzel', '500 20px Manrope', '700 20px Manrope', '400 20px Manrope'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]);
  setProgress(0.35, 'Raising the light');
  world.build(); world.onSanctum = () => sound.chime?.(); applyMode(mode); resize(); if (quality) setQuality(quality);
  rig = new CameraRig(camera, canvas, { onStop, onFade: (on) => $('#fade').classList.toggle('is-on', on) }); rig.max = LAST_PUBLIC;
  const deep = rooms.findIndex((r) => r.id === location.hash.slice(1));
  world.setActive(rooms[Math.max(0, deep)].id);
  renderer.compile(scene, camera); loop();
  setProgress(0.7, 'Lighting the Nave');
  await Promise.race([Promise.all([world.loadRoom('nave'), world.loadRoom('time')]), new Promise((r) => setTimeout(r, 6000))]);
  dirty = true; setProgress(1, 'The hall is open'); enterBtn.disabled = false; body.classList.add('is-ready');
  if (deep > 0) { status.textContent = `Opening at ${rooms[deep].title}`; enter(roomStops[deep]); }
  for (const r of rooms) { await world.loadRoom(r.id); dirty = true; }
}

function enter(at = 1) {
  if (entered) return; entered = true; nameT = 1;
  body.classList.add('is-entered'); body.classList.remove('is-entrance'); $('#hud').hidden = false; rig.enabled = true;
  if (at > 1) rig.go(at, { instant: true }); else rig.go(at);
  onStop(rig.stop); canvas.setAttribute('tabindex', '-1'); canvas.focus({ preventScroll: true });
  if (!prefs.coarse) body.classList.add('has-cursor');
}
enterBtn.addEventListener('click', () => enter(1));

// ── HUD ───────────────────────────────────────────────────────────────────
const rail = $('#rail');
rail.innerHTML = rooms.map((r, i) => `<li><button type="button" data-room="${i}" aria-label="${r.numeral} — ${esc(r.title)}"><span class="ch__n">${r.numeral}</span><span class="ch__name">${esc(r.title.replace(/^The /, ''))}</span></button></li>`).join('')
  + `<li><button type="button" data-contact aria-label="The way out — contact"><span class="ch__n">✦</span><span class="ch__name">The way out</span></button></li>`;
rail.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; rig.go(b.dataset.contact != null ? LAST_PUBLIC : roomStops[+b.dataset.room]); });
$('#prev').onclick = () => rig.step(-1); $('#next').onclick = () => rig.step(1);
const hint = $('#hint'); hint.textContent = prefs.coarse ? 'Swipe up to walk' : 'Scroll to walk · drag to look · click what glows · M for the map · / to search';
const worksPanel = $('#works-panel'), worksBtn = $('#works-toggle');
const setWorks = (open) => { worksPanel.hidden = !open; worksBtn.setAttribute('aria-expanded', String(open)); body.classList.toggle('works-open', open); };
worksBtn.onclick = () => { const open = worksPanel.hidden; setWorks(open); if (open) worksPanel.querySelector('button')?.focus(); };
worksPanel.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setWorks(false); worksBtn.focus(); } });
$('#works-close').onclick = () => { setWorks(false); worksBtn.focus(); };
const publicEx = exhibits.filter((e) => !e.secret);
const roomExhibits = (id, secret = false) => exhibits.filter((e) => e.room === id && (secret ? e.secret && e.mount !== 'door' : !e.secret));

let lastRoom = null, chapterT = 0, threshT = 0;
function chapterCard(r) {
  if (!entered) return;
  $('#ch-num').textContent = `Chapter ${r.numeral}`; $('#ch-title').textContent = r.title; $('#ch-line').textContent = r.line || '';
  body.classList.add('is-chapter'); clearTimeout(chapterT); chapterT = setTimeout(() => body.classList.remove('is-chapter'), 2600);
  // crossing a threshold: the light swells in the new space's colour
  fx.pulse(1); body.classList.remove('is-threshold'); void body.offsetWidth; body.classList.add('is-threshold'); clearTimeout(threshT); threshT = setTimeout(() => body.classList.remove('is-threshold'), 1400);
  sound.step?.();
}
function onStop(i) {
  const s = stops[i], r = rooms.find((x) => x.id === s.room), ri = rooms.indexOf(r);
  if (r.id !== lastRoom) { if (lastRoom !== null) chapterCard(r); lastRoom = r.id; document.title = r.id === 'nave' ? baseTitle : `${r.numeral} · ${r.title} — Shashwat Kashyap · Hall of Fame`; }
  if (i !== current && i > 0) hint.classList.add('is-gone');
  if (i !== current && entered && prefs.coarse && !prefs.reducedMotion) navigator.vibrate?.(8);
  current = i;
  $('#hud-num').textContent = s.secret ? '✦' : `${r.numeral} / 07`;
  $('#hud-title').textContent = s.secret ? 'The Reading Room' : r.title; $('#hud-caption').textContent = s.caption;
  $('#hud-count').textContent = s.secret ? 'off the map' : `${String(i + 1).padStart(2, '0')} — ${LAST_PUBLIC + 1}`;
  $('#hud-progress').style.setProperty('--p', Math.min(1, i / LAST_PUBLIC).toFixed(3));
  document.documentElement.style.setProperty('--room', r.color);
  rail.querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', String(b.dataset.contact != null ? !!s.contact : +b.dataset.room === ri && !s.contact)));
  $('#prev').disabled = i === 0; $('#next').disabled = i >= LAST_PUBLIC;
  const list = roomExhibits(r.id, !!s.secret);
  $('#works-head').textContent = s.secret ? '✦ · The Reading Room' : `${r.numeral} · ${r.title}`; $('#works-count').textContent = `${list.length} ${list.length === 1 ? 'exhibit' : 'exhibits'}`;
  $('#works-list').innerHTML = list.map((e, k) => `<li><button type="button" data-ex="${e.id}"><span class="wp__i">${String(k + 1).padStart(2, '0')}</span><span class="wp__t">${esc(e.title)}</span><span class="wp__k">${esc(e.kind || '')}</span></button></li>`).join('');
  worksBtn.hidden = !list.length;
  body.classList.toggle('at-contact', !!s.contact); body.classList.toggle('in-light', !!s.light); inLight = !!s.light;
  const cc = $('#contact-card');
  if (s.contact) { cc.hidden = false; requestAnimationFrame(() => cc.classList.add('is-on')); } else { cc.classList.remove('is-on'); setTimeout(() => { if (!stops[current].contact) cc.hidden = true; }, 700); }
  if (s.secret && !found) { found = true; sound.chime?.(); }
  sound.mood?.(r.mood);
  world.setActive(r.id); dirty = true;
  world.loadRoom(r.id).then(() => (dirty = true)); if (rooms[ri + 1]) world.loadRoom(rooms[ri + 1].id).then(() => (dirty = true));
  history.replaceState(null, '', r.id === 'nave' ? location.pathname : `#${r.id}`);
  drawMap();
}
let found = false;
$('#works-list').addEventListener('click', (e) => { const b = e.target.closest('[data-ex]'); if (b) { setWorks(false); openExhibit(b.dataset.ex); } });

$('#cc-email').href = identity.contact[0].href; $('#cc-email').textContent = identity.contact[0].v;
$('#cc-links').innerHTML = identity.contact.slice(1).map((c) => `<li><a href="${c.href}" ${c.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>${esc(c.k)}${c.href.startsWith('http') ? ' ↗' : ''}</a></li>`).join('')
  + `<li><a href="${identity.pdf}" download>Profile PDF ↓</a></li><li><a href="profile.html">Index</a></li>`;
$('#share').onclick = async () => { const data = { title: document.title, text: 'Walk through Shashwat Kashyap’s Hall of Fame — a cathedral of systems.', url: location.origin + location.pathname };
  try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(data.url); $('#share').firstChild.textContent = 'Link copied '; } } catch {} };
const sBtn = $('#sound'); sBtn.onclick = () => sound.toggle();
sound.onChange((on) => { sBtn.setAttribute('aria-pressed', String(on)); sBtn.querySelector('.sound__text').textContent = on ? 'Sound on' : 'Sound off'; });
$('#mode').onclick = () => applyMode(mode === 'dawn' ? 'night' : 'dawn');

// ── Where an exhibit is best seen from ───────────────────────────────────
function stopFor(e) {
  let best = roomStops[rooms.findIndex((r) => r.id === e.room)], bs = -Infinity; const P = new THREE.Vector3(e.pos[0], e.mount === 'screen' ? 1.8 : 1.5, e.pos[2]);
  stops.forEach((s, i) => { if (s.room !== e.room || s.secret !== e.secret && !(e.secret && s.secret)) return; const o = new THREE.Vector3(...s.pos), dir = new THREE.Vector3(...s.look).sub(o).normalize(), to = P.clone().sub(o); const d = to.length(); const sc = dir.dot(to.normalize()) - d * 0.05; if (sc > bs) { bs = sc; best = i; } });
  return best;
}

// ── The map ───────────────────────────────────────────────────────────────
const mapEl = $('#map'), mapSvg = $('#map-svg');
function drawMap() {
  if (mapEl.hidden) return; const portrait = innerWidth < innerHeight;
  const T = (x, z) => (portrait ? [x, -z] : [-z, -x]); // portrait: walk goes down; landscape: walk goes right
  const vb = portrait ? '-17 -9 34 196' : '-9 -17 196 34';
  const here = T(camera.position.x, camera.position.z), cur = stops[current].room;
  const shapes = rooms.map((r, i) => {
    const on = r.id === cur, col = r.color;
    let shape, lab;
    if (r.center) { const [cx, cy] = T(r.center[0], r.center[1]); shape = `<circle cx="${cx}" cy="${cy}" r="${r.radius}" />`; lab = [cx, cy]; }
    else { const [x0, y0] = T(-r.width / 2, r.z0), [x1, y1] = T(r.width / 2, r.z1); shape = `<rect x="${Math.min(x0, x1)}" y="${Math.min(y0, y1)}" width="${Math.abs(x1 - x0)}" height="${Math.abs(y1 - y0)}" rx="0.6" />`; lab = [(x0 + x1) / 2, (y0 + y1) / 2]; }
    return `<g class="map__room${on ? ' is-here' : ''}" style="--c:${col}" role="button" tabindex="0" data-room="${i}" aria-label="Go to ${r.numeral} — ${esc(r.title)}">${shape}<text x="${lab[0]}" y="${lab[1]}" class="map__n">${r.numeral}</text><text x="${lab[0]}" y="${lab[1] + 2.6}" class="map__t">${esc(r.title.replace(/^The /, ''))}</text></g>`;
  }).join('');
  const walk = stops.filter((s) => !s.secret).map((s) => T(s.pos[0], s.pos[2]).join(',')).join(' ');
  mapSvg.setAttribute('viewBox', vb);
  mapSvg.innerHTML = `<polyline class="map__walk" points="${walk}" />${shapes}<g class="map__you" transform="translate(${here[0]} ${here[1]})"><circle r="2.2" class="map__ping" /><circle r="0.9" /></g>`;
}
function setMap(open) { mapEl.hidden = !open; $('#map-toggle').setAttribute('aria-expanded', String(open)); if (open) { drawMap(); mapSvg.querySelector('.is-here')?.focus(); } dirty = true; }
$('#map-toggle').onclick = () => setMap(mapEl.hidden);
$('#map-close').onclick = () => setMap(false);
mapSvg.addEventListener('click', (e) => { const g = e.target.closest('[data-room]'); if (g) { setMap(false); rig.go(roomStops[+g.dataset.room]); } });
mapSvg.addEventListener('keydown', (e) => { const g = e.target.closest('[data-room]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setMap(false); rig.go(roomStops[+g.dataset.room]); } });
mapEl.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMap(false); });

// ── Search & skill spotlight ──────────────────────────────────────────────
const flat = (o) => (o == null ? '' : typeof o === 'string' ? o : Array.isArray(o) ? o.map(flat).join(' ') : typeof o === 'object' ? Object.values(o).map(flat).join(' ') : String(o));
const index = publicEx.map((e) => ({ e, text: `${e.title} ${e.kind} ${flat(e.detail)} ${flat(e.poster)} ${flat(e.nodes)} ${e.stack || ''}`.replace(/<[^>]+>/g, '').toLowerCase() }));
function find(q) {
  q = q.trim().toLowerCase(); if (q.length < 2) return [];
  let hits = index.filter((x) => x.text.includes(q));
  if (!hits.length) { const words = q.split(/[^a-z0-9.+#]+/).filter((w) => w.length > 3); hits = index.filter((x) => words.some((w) => x.text.includes(w))); }
  return hits.map((x) => x.e);
}
const searchEl = $('#search'), sInput = $('#search-input'), sList = $('#search-list'); let spot = null;
function setSearch(open) { searchEl.hidden = !open; if (open) { sInput.value = spot?.q || ''; renderSearch(); requestAnimationFrame(() => sInput.focus()); } }
function renderSearch() {
  const hits = find(sInput.value);
  sList.innerHTML = sInput.value.trim().length < 2 ? '<li class="search__empty">Try “Salesforce”, “React”, “FastAPI”, “education”…</li>'
    : hits.length ? hits.map((e) => { const r = rooms.find((x) => x.id === e.room); return `<li><button type="button" data-ex="${e.id}" style="--c:${r.color}"><span class="search__room">${r.numeral}</span><span class="search__t">${esc(e.title)}</span><span class="search__k">${esc(e.kind || '')}</span></button></li>`; }).join('')
    : '<li class="search__empty">Nothing in the hall mentions that.</li>';
  $('#search-count').textContent = hits.length ? `${hits.length} in the hall` : ''; $('#search-light').disabled = !hits.length;
}
sInput.addEventListener('input', renderSearch);
sList.addEventListener('click', (e) => { const b = e.target.closest('[data-ex]'); if (!b) return; setSearch(false); visit(b.dataset.ex); });
$('#search-light').onclick = () => { spotlight(sInput.value); setSearch(false); };
$('#search-close').onclick = () => setSearch(false);
searchEl.addEventListener('keydown', (e) => { if (e.key === 'Escape') setSearch(false); if (e.key === 'Enter' && e.target === sInput) { e.preventDefault(); spotlight(sInput.value); setSearch(false); } });
$('#search-toggle').onclick = () => setSearch(true);
function visit(id, open = true) {
  const e = exhibits.find((x) => x.id === id); if (!e) return; const si = stopFor(e);
  if (si === current) { if (open) openExhibit(id); return; }
  rig.go(si, { fade: Math.abs(si - current) > 1 }); if (open) setTimeout(() => openExhibit(id), Math.abs(si - current) > 1 ? 900 : 1700);
}
/** Light up every exhibit that mentions a skill, and step through them. */
function spotlight(q) {
  clearSpot(); const hits = find(q); if (!hits.length) return;
  spot = { q: q.trim(), hits, i: -1 }; hits.forEach((e) => world.highlight(e.id, true));
  $('#spot-q').textContent = spot.q; $('#spot-n').textContent = `${hits.length} exhibit${hits.length > 1 ? 's' : ''}`; $('#spot').hidden = false; stepSpot(1); dirty = true;
}
function stepSpot(d) { if (!spot) return; spot.i = (spot.i + d + spot.hits.length) % spot.hits.length; const e = spot.hits[spot.i]; $('#spot-at').textContent = `${spot.i + 1}/${spot.hits.length} · ${e.title}`; visit(e.id, false); }
function clearSpot() { if (spot) spot.hits.forEach((e) => world.highlight(e.id, false)); spot = null; $('#spot').hidden = true; dirty = true; }
$('#spot-prev').onclick = () => stepSpot(-1); $('#spot-next').onclick = () => stepSpot(1); $('#spot-close').onclick = clearSpot;
$('#spot-open').onclick = () => spot && openExhibit(spot.hits[spot.i].id);

addEventListener('keydown', (e) => {
  if (!entered || dialogOpen || e.target.closest?.('input, textarea')) return;
  if (e.key === '/') { e.preventDefault(); setSearch(true); }
  else if (e.key === 'm' || e.key === 'M') setMap(mapEl.hidden);
});

// ── Picking & hover previews ──────────────────────────────────────────────
const cursor = initCursor();
const peek = $('#peek');
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(); let hovered = null, pointerIn = false, downAt = null, dialogOpen = false, px = 0, py = 0;
canvas.addEventListener('pointermove', (e) => { ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); pointerIn = true; dirty = true; px = e.clientX; py = e.clientY; if (hovered) placePeek(); });
canvas.addEventListener('pointerleave', () => { pointerIn = false; setHover(null); });
canvas.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (!entered || !downAt) return; const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]); downAt = null; if (moved > 8) return;
  ndc.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); const h = pick(); if (h) openExhibit(h);
});
function pick() {
  ray.setFromCamera(ndc, camera);
  const vis = world.pickables.filter((m) => world.active.has(exhibits.find((x) => x.id === m.userData.exhibit)?.room));
  const h = ray.intersectObjects(vis, false).find((x) => x.distance < 16); return h ? h.object.userData.exhibit : null;
}
function placePeek() { const w = peek.offsetWidth, h = peek.offsetHeight; let x = px + 26, y = py + 18; if (x + w > innerWidth - 12) x = px - w - 20; if (y + h > innerHeight - 12) y = py - h - 14; peek.style.transform = `translate3d(${x}px, ${y}px, 0)`; }
function setHover(id) {
  if (id === hovered) return; if (hovered && !spot?.hits.some((x) => x.id === hovered)) world.highlight(hovered, false); hovered = id; if (id) world.highlight(id, true);
  const e = id && exhibits.find((x) => x.id === id); cursor.set(e ? (e.mount === 'screen' ? 'VISIT' : e.mount === 'door' ? '?' : 'VIEW') : ''); dirty = true;
  if (e && e.mount !== 'door') {
    const r = rooms.find((x) => x.id === e.room);
    peek.style.setProperty('--c', r.color); $('#peek-k').textContent = e.secret ? 'The reading room' : `${r.numeral} · ${r.title}`; $('#peek-t').textContent = e.title; $('#peek-s').textContent = e.kind || '';
    $('#peek-a').textContent = e.mount === 'screen' ? 'Click — the record & the live site' : 'Click — open the record'; peek.hidden = false; placePeek(); requestAnimationFrame(() => peek.classList.add('is-on'));
  } else { peek.classList.remove('is-on'); peek.hidden = true; }
}
const detailEl = $('#detail');
function openExhibit(id) {
  if (id === 'secret-door') { setHover(null); rig.go(stops.length - 1, { fade: true }); return; }
  const e = exhibits.find((x) => x.id === id); if (!e) return;
  rig.enabled = false; dialogOpen = true; cursor.set(''); peek.hidden = true;
  const siblings = roomExhibits(e.room, !!e.secret);
  detailEl._open = (n) => openDetail(detailEl, n, { siblings, canvas: world.canvases.get(n.id), room: rooms.find((r) => r.id === n.room), onClose: done, onSkill: (s) => { detailEl.querySelector('.detail__close')?.click(); setTimeout(() => spotlight(s), 350); } });
  const done = () => { rig.enabled = entered; dialogOpen = false; canvas.focus({ preventScroll: true }); };
  detailEl._open(e);
}

// ── Prelude: three lines while the name gathers out of the light ─────────
let nameT = prefs.reducedMotion ? 1 : 0;

// ── Automatic quality: if frames run slow, step down quietly — never up mid-visit ──
// 0 full · 1 no depth of field · 2 no mirror floor · 3 lower resolution, no motes · 4 no bloom
const qParam = new URLSearchParams(location.search).get('q');
let quality = 0; try { quality = qParam != null ? Math.max(0, Math.min(4, +qParam)) : +(sessionStorage.getItem('sk-q') || 0) || 0; } catch {}
const autoQ = qParam == null; let qWin = 0, qFrames = 0, qSlow = 0, qTold = false;
function setQuality(l, announce = false) {
  quality = l; try { sessionStorage.setItem('sk-q', String(l)); } catch {}
  if (l >= 1) { fx.dofOK = false; fx.apTarget = 0; fx.ap = 0; if (fx.bokeh) fx.bokeh.enabled = false; }
  if (l >= 2) world.setReflect(false);
  if (l >= 3) { renderer.setPixelRatio(1); world.setDust(false); resize(); }
  if (l >= 4) fx.bloom.enabled = false;
  if (announce && !qTold) { qTold = true; const el = $('#toast'); el.textContent = 'Lighter mode — for smoother walking on this device'; el.hidden = false; requestAnimationFrame(() => el.classList.add('is-on')); setTimeout(() => { el.classList.remove('is-on'); setTimeout(() => (el.hidden = true), 600); }, 3600); }
  dirty = true;
}
let qLast = 0; const qBoot = performance.now();
function watchFrames(dt, rendered) {
  const now = performance.now(), real = qLast ? (now - qLast) / 1000 : 0; qLast = now; // wall-clock: the animation clock is clamped
  if (!autoQ || quality >= 4 || !rendered || document.hidden || dialogOpen || now - qBoot < 5000 || real > 1) return;
  qWin += real; qFrames++;
  if (qWin >= 2) { const fps = qFrames / qWin; qWin = 0; qFrames = 0; qSlow = fps < 36 ? qSlow + 1 : 0; if (qSlow >= 2) { qSlow = 0; setQuality(quality + 1, true); } }
}

// ── Loop ────────────────────────────────────────────────────────────────
const clock = new THREE.Clock(); let t = 0, introStart = 0, rest = 0;
const ease = (x) => 1 - Math.pow(1 - x, 3), look = new THREE.Vector3();
function loop() {
  requestAnimationFrame(loop); const dt = Math.min(clock.getDelta(), 0.05); t += dt; if (document.hidden) return;
  const moving = rig.update(dt);
  // the opening: exposure rises, the camera drifts in, the name gathers (time-based, never stalls)
  let opening = false;
  if (!prefs.reducedMotion && (exposure < MODES[mode].exp - 0.001 || nameT < 1)) {
    introStart ||= performance.now(); const u = (performance.now() - introStart) / 1000;
    const e = ease(Math.min(1, u / 3.6)); exposure = 0.03 + e * (MODES[mode].exp - 0.03);
    if (!entered) { nameT = Math.min(1, u / 5.2); camera.translateZ((1 - e) * 2.2); camera.translateY((1 - e) * -0.4); }
    opening = true;
  } else exposure += (MODES[mode].exp - exposure) * Math.min(1, dt * 2);
  renderer.toneMappingExposure = exposure; world.intro = nameT;
  const air = atmosphere(dt);
  if (!prefs.reducedMotion) world.update(dt, t, camera); else world.cam = camera;
  const lit = world.light(camera, dt), hl = world.tick(dt);
  // depth of field: focus racks onto the view once you've come to rest
  rest = moving ? 0 : rest + dt;
  const s = stops[current]; if (s) { look.set(...s.look); fx.focus(entered && rest > 0.5 && !prefs.reducedMotion && !s.light, camera.position.distanceTo(look)); }
  const lens = fx.step(dt);
  if (entered && pointerIn && !dialogOpen && !prefs.coarse) setHover(pick());
  if (dialogOpen && !dirty) return; // the scene is behind a dialog — rest
  const draw = moving || dirty || hl || lit || lens || air || opening || !prefs.reducedMotion;
  if (draw) { fx.render(dt); dirty = false; }
  watchFrames(dt, draw);
}
console.log('%cSystems that hold.%c\nYou read source code — so do I. Let’s build something: kashyapshashwat77@gmail.com · shashwatkashyap.com', 'font: 600 24px Georgia, serif; color: #e8c587; text-shadow: 0 0 12px rgba(232,197,135,.6)', 'font: 12px monospace; color: #a7baf3');
boot().catch((err) => { console.error(err); status.textContent = 'Something went wrong — the index has everything.'; });
window.__gallery = { fx, quality: (l) => (l == null ? quality : setQuality(l)), go: (i) => rig?.go(i, { instant: true }), cam: () => [camera.position.toArray().map((v) => +v.toFixed(2)), rig.p, rig.target], enter, stops, open: openExhibit, spotlight, map: setMap, search: setSearch, mode: applyMode, hover: setHover, get ready() { return !enterBtn.disabled; } };
