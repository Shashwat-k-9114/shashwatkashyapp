/**
 * WORLD — a cathedral of systems, built in light.
 * No plaster gallery: black glass underfoot, architecture drawn with emissive lines,
 * and eight spaces that each show the work their own way — sculpture, monoliths on a timeline,
 * a ring of live sites, holographic system graphs, an orrery, a spiral archive, a sanctum, a scriptorium.
 * Bloom (fx.js) turns every value above ~1 into light, so "glow" here means HDR colour, not textures.
 */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { spaces, exhibits, stops } from './layout.js';
import { paint, paintFit, poster, spine } from './painters.js';
import { asset } from './paths.js';
import { identity, capabilities as CAP, practice, systems, research } from '../data/profile.js';

const TAU = Math.PI * 2, rad = (d) => (d * Math.PI) / 180;
const HDR = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const loader = new THREE.TextureLoader();
const F = { serif: 'Cinzel', sans: 'Manrope', mono: 'Manrope' };

// ── shared materials & textures ─────────────────────────────────────────
const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
let _radial, _beamUp, _beamDown, _grid;
function radialTex() {
  if (_radial) return _radial; const [c, g] = cnv(128, 128); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return (_radial = new THREE.CanvasTexture(c));
}
function beamTex(up = true) {
  if (up && _beamUp) return _beamUp; if (!up && _beamDown) return _beamDown;
  const [c, g] = cnv(8, 256), gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(up ? 1 : 0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.25)'); gr.addColorStop(up ? 0 : 1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 8, 256); const t = new THREE.CanvasTexture(c); return up ? (_beamUp = t) : (_beamDown = t);
}
function gridTex() { // blueprint floor of the Laboratory
  if (_grid) return _grid; const [c, g] = cnv(512, 512); g.strokeStyle = 'rgba(120,160,255,.55)'; g.lineWidth = 2; g.strokeRect(1, 1, 510, 510);
  g.strokeStyle = 'rgba(120,160,255,.18)'; g.lineWidth = 1; for (let i = 64; i < 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return (_grid = t);
}
const glow = (hex, k = 2.2) => new THREE.MeshBasicMaterial({ color: HDR(hex, k), toneMapped: false });
const additive = (hex, k, opacity, map) => new THREE.MeshBasicMaterial({ color: HDR(hex, k), map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
const lineMat = (hex, k = 1.6, opacity = 1) => new THREE.LineBasicMaterial({ color: HDR(hex, k), toneMapped: false, transparent: opacity < 1, opacity });

/** One line of text on a transparent canvas → { texture, aspect }. */
function textTex(text, { font = `700 44px ${F.mono}`, color = '#dfe7ff', track = 6, pad = 16, upper = true } = {}) {
  const t = upper ? String(text).toUpperCase() : String(text); const [c0, g0] = cnv(8, 8); g0.font = font; if ('letterSpacing' in g0) g0.letterSpacing = `${track}px`;
  const size = parseInt(font.match(/(\d+)px/)[1], 10), w = Math.ceil(g0.measureText(t).width + pad * 2), h = Math.ceil(size * 1.5);
  const [c, g] = cnv(w, h); g.font = font; if ('letterSpacing' in g) g.letterSpacing = `${track}px`; g.fillStyle = color; g.textBaseline = 'middle'; g.fillText(t, pad, h / 2);
  return { texture: tex(c), aspect: w / h, canvas: c };
}
function textMesh(text, height, opts = {}, k = 1) {
  const { texture, aspect } = textTex(text, opts);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(height * aspect, height), new THREE.MeshBasicMaterial({ map: texture, color: HDR('#ffffff', k), transparent: true, depthWrite: false, toneMapped: false }));
  return m;
}
function textSprite(text, height, opts = {}, k = 1) {
  const { texture, aspect } = textTex(text, opts);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, color: HDR('#ffffff', k), transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(height * aspect, height, 1); return s;
}
/** Arched opening as an outer contour (no holes, so triangulation stays clean). */
function archPoints(ow, oh, n = 20) {
  const pts = [V3(-ow / 2, 0, 0), V3(-ow / 2, oh - ow / 2, 0)];
  for (let i = 1; i < n; i++) { const a = Math.PI - (i / n) * Math.PI; pts.push(V3(Math.cos(a) * ow / 2, oh - ow / 2 + Math.sin(a) * ow / 2, 0)); }
  pts.push(V3(ow / 2, oh - ow / 2, 0), V3(ow / 2, 0, 0)); return pts;
}
const polar = (sp, deg, r, y = 0) => V3(sp.center[0] + Math.sin(rad(deg)) * r, y, sp.center[1] - Math.cos(rad(deg)) * r);
const rand = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

export class World {
  constructor(scene, renderer, { compact = false, reflect = true, reduced = false } = {}) {
    this.scene = scene; this.renderer = renderer; this.compact = compact; this.reflect = reflect && !compact; this.reduced = reduced;
    this.pickables = []; this.canvases = new Map(); this.groups = new Map(); this.loaders = new Map();
    this.anims = []; this.hl = new Map(); this.active = new Set(spaces.map((s) => s.id));
    this.presence = []; this.builds = []; this.scrolls = []; this.enter = new Map(); this.current = null; this.intro = 1; this.still = false; this.cam = null;
    const pm = new THREE.PMREMGenerator(renderer); this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.wall = new THREE.MeshStandardMaterial({ color: '#090b14', roughness: 0.9, metalness: 0.05, envMap: this.env, envMapIntensity: 0.04, side: THREE.DoubleSide });
    this.stone = new THREE.MeshStandardMaterial({ color: '#0d0f18', roughness: 0.3, metalness: 0.4, envMap: this.env, envMapIntensity: 0.35 });
    this.gold = new THREE.MeshStandardMaterial({ color: '#e7b864', metalness: 1, roughness: 0.18, envMap: this.env, envMapIntensity: 1.6 });
    this.marble = new THREE.MeshStandardMaterial({ color: '#15161c', metalness: 0.2, roughness: 0.12, envMap: this.env, envMapIntensity: 0.7 });
    this.glass = new THREE.MeshStandardMaterial({ color: '#0c1430', metalness: 0.4, roughness: 0.08, envMap: this.env, envMapIntensity: 0.9, transparent: true, opacity: 0.55, depthWrite: false });
  }

  // ── plumbing ───────────────────────────────────────────────────────────
  group(id) { if (!this.groups.has(id)) { const g = new THREE.Group(); g.name = id; this.scene.add(g); this.groups.set(id, g); } return this.groups.get(id); }
  defer(room, fn) { if (!this.loaders.has(room)) this.loaders.set(room, []); this.loaders.get(room).push(fn); }
  loadRoom(id) { const f = this.loaders.get(id); if (!f) return Promise.resolve(); this.loaders.delete(id); return Promise.all(f.map((x) => x())); }
  anim(room, fn) { this.anims.push({ room, fn }); }
  pickable(mesh, id) { mesh.userData.exhibit = id; this.pickables.push(mesh); return mesh; }
  proxy(g, w, h, d, y, id) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false })); m.position.y = y; g.add(m); return this.pickable(m, id); }
  /** Boards brighten as you approach: far 30 %, near 100 % (only once their picture has arrived). */
  present(obj, mats, full = null) { this.presence.push({ obj, p: 0.3, pos: null, mats: mats.map((m) => ({ m, full: (full || m.color).clone() })) }); }
  onEnter(room, fn) { if (!this.enter.has(room)) this.enter.set(room, []); this.enter.get(room).push(fn); }
  register(id, obj, mats = []) { this.hl.set(id, { obj, k: 0, target: 0, mats: mats.map((m) => ({ m, base: m.color.clone() })), s0: obj.scale.x }); }
  image(url, m) { return new Promise((res) => loader.load(asset(url), (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; m.map = t; m.color.copy(HDR('#ffffff', 0.92)); m.needsUpdate = true; res(t); }, undefined, () => res(null))); }
  /** A live site that scrolls: a 3-screen capture viewed through a 16:10 window, drifting down and back. */
  tallImage(e, m, obj) {
    return new Promise((res) => loader.load(asset(e.tall), (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
      const ratio = Math.min(1, (t.image.width * 0.625) / t.image.height); t.repeat.set(1, ratio); t.offset.set(0, 1 - ratio);
      m.map = t; m.color.copy(HDR('#ffffff', 0.92)); m.needsUpdate = true;
      this.scrolls.push(ratio < 0.98 ? { room: e.room, t, ratio, obj, ph: Math.random() * 10 } : { room: e.room, t, push: true, ph: Math.random() * 10 });
      res(t);
    }, undefined, () => this.image(e.img, m).then(res)));
  }
  paintTo(m, c) { const t = tex(c); m.map = t; m.needsUpdate = true; return t; }
  /** Only the current space and its neighbours are drawn (and reflected). */
  setActive(id) {
    const i = spaces.findIndex((s) => s.id === id); this.active = new Set(spaces.filter((_, k) => Math.abs(k - i) <= 1).map((s) => s.id));
    for (const [gid, g] of this.groups) if (gid !== 'shell') g.visible = this.active.has(gid);
    for (const b of this.builds) if (!this.active.has(b.room)) b.reset();
    if (id !== this.current) { this.current = id; for (const f of this.enter.get(id) || []) f(); }
  }

  build() {
    this.floor();
    for (const sp of spaces) { this[sp.type](sp); this.dust(sp); }
    for (const e of exhibits) this.mount(e);
  }

  // ── the ground: black glass that holds the light ─────────────────────────
  floor() {
    const g = this.group('shell'), W = 44, L = 190, cz = -80;
    if (this.reflect) {
      const dpr = Math.min(devicePixelRatio, 1.5);
      const ref = new Reflector(new THREE.PlaneGeometry(W, L), { textureWidth: innerWidth * dpr * 0.5, textureHeight: innerHeight * dpr * 0.5, color: 0x8a8a96, clipBias: 0.003 });
      ref.rotation.x = -Math.PI / 2; ref.position.set(0, 0, cz); g.add(ref); this.reflector = ref;
    }
    const top = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshStandardMaterial({ color: '#04050a', roughness: 0.35, metalness: 0.3, envMap: this.env, envMapIntensity: 0.02, transparent: this.reflect, opacity: this.reflect ? 0.8 : 1 }));
    top.rotation.x = -Math.PI / 2; top.position.set(0, 0.002, cz); g.add(top); this.floorTop = top;
  }
  pool(g, x, z, r, hex, op = 0.35, y = 0.006) { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), additive(hex, 1, op, radialTex())); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); g.add(m); return m; }
  tube(g, pts, r, mat, closed = false) { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed, 'catmullrom', 0.01), Math.max(8, pts.length * 3), r, 6, closed), mat); g.add(m); return m; }
  bar(g, w, h, d, x, y, z, mat) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; }

  /** A wall across the walk with an arched door, its edge drawn in light. */
  portal(g, z, W, H, ow, oh, hex, facing = 1) {
    const s = new THREE.Shape(); s.moveTo(-W / 2, 0);
    if (ow) archPoints(ow, oh).forEach((p) => s.lineTo(p.x, p.y)); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 24), this.wall); m.position.z = z; if (facing < 0) m.rotation.y = Math.PI; g.add(m);
    if (ow) { const pts = archPoints(ow, oh).map((p) => V3(p.x, p.y, z + facing * 0.02)); this.tube(g, pts, 0.022, glow(hex, 2.6)); this.pool(g, 0, z + facing * 0.6, 1.8, hex, 0.18); }
  }

  /** Long rooms: Nave, Corridor, Laboratory, Scriptorium. */
  hall(sp, { entry = true, exit = true, ow = 3.0, oh = 4.0 } = {}) {
    const g = this.group(sp.id), { width: W, height: H, z0, z1 } = sp, L = z0 - z1, cz = (z0 + z1) / 2;
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(L, H), this.wall); w.rotation.y = -s * Math.PI / 2; w.position.set(s * W / 2, H / 2, cz); g.add(w); }
    const c = new THREE.Mesh(new THREE.PlaneGeometry(W, L), this.wall); c.rotation.x = Math.PI / 2; c.position.set(0, H, cz); g.add(c);
    if (entry) this.portal(g, z0, W, H, sp.id === 'nave' ? 0 : ow, oh, sp.color, -1);
    if (exit) this.portal(g, z1, W, H, ow, oh, sp.color, 1);
    return { g, W, H, L, cz };
  }

  /** Round rooms: the cylinder wall, open at the entry (south) and the exit (north). */
  ring(sp, H, { ribs = 12, ribHex = sp.color, ribK = 1.2 } = {}) {
    const g = this.group(sp.id), r = sp.radius, gh = rad(sp.gap / 2), [cx, cz] = sp.center;
    for (const [a, b] of [[gh, Math.PI - gh], [Math.PI + gh, TAU - gh]]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, H, 72, 1, true, a, b - a), this.wall); m.position.set(cx, H / 2, cz); g.add(m);
    }
    const ribMat = glow(ribHex, ribK), half = sp.gap / 2 + 3;
    for (let d = -180 + ribs; d < 180; d += ribs) { if (Math.abs(d) < half || Math.abs(d) > 180 - half) continue; const p = polar(sp, d, r - 0.04); this.bar(g, 0.035, H, 0.035, p.x, H / 2, p.z, ribMat); }
    for (const d of [sp.gap / 2, -sp.gap / 2, 180 - sp.gap / 2, -180 + sp.gap / 2]) { const p = polar(sp, d, r); this.bar(g, 0.05, H, 0.05, p.x, H / 2, p.z, glow(sp.color, 2.6)); }
    const top = new THREE.Mesh(new THREE.TorusGeometry(r - 0.05, 0.025, 6, 160), glow(sp.color, 2)); top.rotation.x = Math.PI / 2; top.position.set(cx, H, cz); g.add(top);
    return { g, r, cx, cz };
  }
  ringLine(g, sp, r, hex, k = 1.4, y = 0.008, w = 0.03) { const m = new THREE.Mesh(new THREE.RingGeometry(r - w / 2, r + w / 2, 160), new THREE.MeshBasicMaterial({ color: HDR(hex, k), toneMapped: false, transparent: true, opacity: 0.8, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(sp.center[0], y, sp.center[1]); g.add(m); return m; }
  domeCap(g, sp, y0, { start = 0, squash = 0.75, lines = true } = {}) {
    const r = sp.radius, cap = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 24, 0, TAU, start, Math.PI / 2 - start), this.wall);
    cap.scale.y = squash; cap.position.set(sp.center[0], y0, sp.center[1]); g.add(cap);
    if (!lines) return cap;
    const pos = [], th0 = Math.max(start, 0.08);
    for (let k = 0; k < 16; k++) { const ph = (k / 16) * TAU; for (let i = 0; i < 18; i++) { const a = th0 + (i / 18) * (Math.PI / 2 - th0), b = th0 + ((i + 1) / 18) * (Math.PI / 2 - th0); for (const t of [a, b]) pos.push(Math.sin(t) * Math.cos(ph) * (r - 0.05), Math.cos(t) * (r - 0.05) * squash, Math.sin(t) * Math.sin(ph) * (r - 0.05)); } }
    for (const t of [0.5, 0.85, 1.2]) { if (t < th0) continue; for (let k = 0; k < 64; k++) { const a = (k / 64) * TAU, b = ((k + 1) / 64) * TAU; pos.push(Math.sin(t) * Math.cos(a) * (r - 0.05), Math.cos(t) * (r - 0.05) * squash, Math.sin(t) * Math.sin(a) * (r - 0.05), Math.sin(t) * Math.cos(b) * (r - 0.05), Math.cos(t) * (r - 0.05) * squash, Math.sin(t) * Math.sin(b) * (r - 0.05)); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const ls = new THREE.LineSegments(geo, lineMat(sp.color, 1.1, 0.55)); ls.position.copy(cap.position); g.add(ls); return cap;
  }

  // ── 00 · THE NAVE ─────────────────────────────────────────────────────────
  nave(sp) {
    const { g, W, H } = this.hall(sp, { ow: 3.2, oh: 4.6 });
    const pil = glow('#ffe3ad', 1.5), rib = glow('#f0cf8e', 0.85);
    for (let z = 3; z >= -21; z -= 3) {
      for (const s of [-1, 1]) {
        this.bar(g, 0.55, H, 0.55, s * (W / 2 - 0.4), H / 2, z, this.stone);
        this.bar(g, 0.04, H - 0.4, 0.04, s * (W / 2 - 0.69), H / 2, z, pil);
        this.pool(g, s * (W / 2 - 0.9), z, 1.1, '#f0cf8e', 0.28);
      }
      const arc = []; for (let i = 0; i <= 24; i++) { const a = Math.PI - (i / 24) * Math.PI; arc.push(V3(Math.cos(a) * (W / 2 - 0.69), H - 2.2 + Math.sin(a) * 2.1, z)); }
      this.tube(g, arc, 0.018, rib);
    }
    for (const x of [-1.25, 1.25]) this.bar(g, 0.025, 0.004, 28, x, 0.006, -9, glow('#f0cf8e', 1.6));
    // the name, in light
    const [c, x] = cnv(2400, 1260); x.textBaseline = 'alphabetic';
    if ('letterSpacing' in x) x.letterSpacing = '22px'; x.font = `700 40px ${F.mono}`; x.fillStyle = '#f0cf8e'; x.textAlign = 'center';
    x.fillText('THE HALL OF FAME  ·  A CATHEDRAL OF SYSTEMS', 1200, 70); if ('letterSpacing' in x) x.letterSpacing = '0px';
    { const fit = (t, max, w0, wt) => { let f = max; do { x.font = `${wt} ${f}px ${F.serif}`; f -= 6; } while (x.measureText(t).width > w0 && f > 60); };
      if ('letterSpacing' in x) x.letterSpacing = '18px';
      x.shadowColor = 'rgba(255,214,140,.55)'; x.shadowBlur = 40; x.fillStyle = '#fff6e6'; fit((identity.first || 'Shashwat').toUpperCase(), 330, 2250, 500); x.fillText((identity.first || 'Shashwat').toUpperCase(), 1200, 470);
      x.fillStyle = '#e8c587'; fit((identity.last || 'Kashyap').toUpperCase(), 330, 2250, 600); x.fillText((identity.last || 'Kashyap').toUpperCase(), 1200, 820); x.shadowBlur = 0; if ('letterSpacing' in x) x.letterSpacing = '0px'; }
    if ('letterSpacing' in x) x.letterSpacing = '10px'; x.fillStyle = '#dbe3ff'; if ('letterSpacing' in x) x.letterSpacing = '6px'; const dl = identity.disciplines.map((d) => d.label).join('  ·  ').toUpperCase(); let fs = 40; do { x.font = `700 ${fs}px ${F.mono}`; fs -= 2; } while (x.measureText(dl).width > 2250 && fs > 18);
    x.fillText(dl, 1200, 960);
    x.fillStyle = '#aab6d8'; x.fillText(`${identity.certified}  ·  ${identity.location}`.toUpperCase(), 1200, 1030);
    x.fillStyle = '#f0cf8e'; x.fillRect(1120, 1080, 160, 3); x.font = `500 72px ${F.serif}`; if ('letterSpacing' in x) x.letterSpacing = '10px'; x.fillStyle = '#fff1d6'; x.fillText('SYSTEMS, IN LIGHT.', 1200, 1195);
    const name = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 7.4 * 1260 / 2400), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, color: HDR('#ffffff', 1.25), toneMapped: false }));
    name.position.set(0, 4.9, -11); g.add(name); this.nameMat = name.material;
    { const sw = 7.4, sh = 7.4 * 1260 / 2400, d = x.getImageData(0, 0, 2400, 1260).data, tgt = [], src = [], r = rand(11);
      for (let yy = 0; yy < 1260; yy += 9) for (let xx = 0; xx < 2400; xx += 9) if (d[(yy * 2400 + xx) * 4 + 3] > 150 && r() < 0.55) tgt.push((xx / 2400 - 0.5) * sw, (0.5 - yy / 1260) * sh, 0);
      for (let i = 0; i < tgt.length; i += 3) { const a = r() * TAU, rr = 3 + r() * 9; src.push(Math.cos(a) * rr, (r() - 0.4) * 8, Math.sin(a) * rr + 6); }
      const geo = new THREE.BufferGeometry(), pos = new Float32Array(tgt.length); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: HDR('#ffe2a8', 2.2), size: 0.05, map: radialTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      pts.position.copy(name.position); g.add(pts); const T = new Float32Array(tgt), S = new Float32Array(src);
      this.anim('nave', () => {
        const k = this.intro; if (k >= 1 && !pts.visible) return;
        const e = 1 - Math.pow(1 - Math.min(1, k / 0.85), 3);
        for (let i = 0; i < pos.length; i++) pos[i] = S[i] + (T[i] - S[i]) * e;
        geo.attributes.position.needsUpdate = true;
        pts.material.opacity = k < 0.8 ? 1 : Math.max(0, 1 - (k - 0.8) / 0.2); pts.visible = pts.material.opacity > 0.01;
        name.material.opacity = THREE.MathUtils.smoothstep(k, 0.62, 0.98); halo.material.visible = k > 0.5;
      });
      if (this.reduced) pts.visible = false; }
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(11, 7), additive('#f0b860', 0.6, 0.22, radialTex())); halo.position.set(0, 4.9, -12.4); g.add(halo);
    this.anim('nave', (dt, t) => { halo.material.opacity = 0.2 + Math.sin(t * 0.6) * 0.04; });
  }

  // ── 01 · THE CORRIDOR OF TIME ─────────────────────────────────────────────
  corridor(sp) {
    const { g, W, H, L, cz } = this.hall(sp, { entry: false, ow: 3, oh: 3.9 });
    this.bar(g, 0.05, 0.006, L - 1, 0, 0.008, cz, glow('#f0cf8e', 1.4)); // the line of time
    this.bar(g, 0.04, 0.02, L, 0, H - 0.02, cz, glow('#cfd9ff', 0.95));
    for (const s of [-1, 1]) { this.bar(g, 0.02, 0.02, L, s * (W / 2 - 0.02), 0.35, cz, glow('#7b9bff', 1.3)); for (let z = sp.z0 - 2; z > sp.z1; z -= 2.5) this.bar(g, 0.012, H - 0.8, 0.012, s * (W / 2 - 0.02), H / 2 + 0.2, z, glow('#7b9bff', 0.45)); }
    const marks = [];
    for (const [yr, z] of [['2023', -26.6], ['2024', -31.6], ['2025', -34.4], ['2026', -44.2], ['NOW', -53.2]]) {
      const bm = glow('#f0cf8e', 1.2); this.bar(g, 0.5, 0.006, 0.03, 0, 0.01, z, bm);
      const t = textMesh(yr, 0.26, { font: `500 110px ${F.serif}`, color: '#f0cf8e', track: 8 }, 0.7); t.rotation.x = -Math.PI / 2; t.position.set(0.62, 0.012, z); g.add(t);
      marks.push({ z, bm, tm: t.material, k: 0 });
    }
    // a pulse of light that walks the line of time a little ahead of you
    const runner = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 2.4), additive('#ffe2a8', 1.6, 0.9, radialTex())); runner.rotation.x = -Math.PI / 2; runner.position.set(0, 0.012, sp.z0); g.add(runner);
    this.anim('time', (dt, t) => {
      const cz = this.cam ? this.cam.position.z : sp.z0, target = THREE.MathUtils.clamp(cz - 2.6 - (Math.sin(t * 1.4) * 0.5 + 0.5) * 1.2, sp.z1 + 1, sp.z0 - 0.5);
      runner.position.z += (target - runner.position.z) * Math.min(1, dt * 3); runner.material.opacity = 0.55 + Math.sin(t * 3) * 0.2;
      for (const m of marks) { const lit = cz < m.z + 2.5 ? 1 : 0; m.k += (lit - m.k) * Math.min(1, dt * 2.5); m.bm.color.copy(HDR('#f0cf8e', 1.2 + m.k * 2.4)); m.tm.color.setScalar(0.7 + m.k * 0.9); }
    });
  }

  // ── 02 · THE AMPHITHEATRE ─────────────────────────────────────────────────
  rotunda(sp) {
    const { g, cx, cz } = this.ring(sp, sp.height, { ribs: 9, ribK: 0.9 });
    const lid = new THREE.Mesh(new THREE.RingGeometry(3.2, sp.radius, 96), this.wall); lid.rotation.x = Math.PI / 2; lid.position.set(cx, sp.height, cz); g.add(lid);
    const oc = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.03, 6, 120), glow('#9fb6ff', 2.4)); oc.rotation.x = Math.PI / 2; oc.position.set(cx, sp.height, cz); g.add(oc);
    this.ringLine(g, sp, 7.6, '#7b9bff', 1.0); this.ringLine(g, sp, 9.2, '#7b9bff', 0.6, 0.008, 0.015);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, sp.height, 48, 1, true), additive('#7b9bff', 0.5, 0.06, beamTex(false))); beam.position.set(cx, sp.height / 2, cz); g.add(beam);
  }

  // ── 03 · THE LABORATORY ───────────────────────────────────────────────────
  lab(sp) {
    const { g, W, H, L, cz } = this.hall(sp, { ow: 3.2, oh: 3.9 });
    const gt = gridTex().clone(); gt.needsUpdate = true; gt.repeat.set(W / 2, L / 2);
    const grid = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshBasicMaterial({ map: gt, color: HDR('#5d86ff', 1.2), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    grid.rotation.x = -Math.PI / 2; grid.position.set(0, 0.007, cz); g.add(grid);
    for (let z = sp.z0 - 2.5; z > sp.z1 + 1; z -= 3.5) for (const x of [-4.5, 0, 4.5]) this.bar(g, 2.6, 0.02, 0.05, x, H - 0.02, z, glow('#cfe0ff', 1.5));
    for (const s of [-1, 1]) for (const y of [0.3, H - 0.6]) this.bar(g, 0.02, 0.02, L, s * (W / 2 - 0.02), y, cz, glow('#5d86ff', 1.4));
  }

  // ── 04 · THE ORRERY ───────────────────────────────────────────────────────
  dome(sp) {
    const wallH = 3.4, { g, cx, cz } = this.ring(sp, wallH, { ribs: 15, ribK: 1.1 });
    this.domeCap(g, sp, wallH, { squash: 0.72 });
    this.ringLine(g, sp, 5.2, '#f2a65a', 1.2); this.ringLine(g, sp, 2.2, '#f2a65a', 0.8);
    // the result, as a sculpture: the hybrid curve with its scatter, inside orbit rings
    const S = new THREE.Group(); S.position.set(cx, 4.9, cz); g.add(S);
    const pts = []; for (let i = 0; i <= 60; i++) { const u = -2.2 + (i / 60) * 4.4; pts.push(V3(u * 0.85, Math.tanh(u * 1.3) * 0.95, 0)); }
    this.tube(S, pts, 0.03, glow('#ffd29a', 3));
    const r = rand(7), n = 54, inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 10, 8), glow('#9fb6ff', 2.4), n), m4 = new THREE.Matrix4();
    for (let i = 0; i < n; i++) { const u = -2.1 + r() * 4.2; m4.setPosition(u * 0.85, Math.tanh(u * 1.3) * 0.95 + (r() - 0.5) * 0.34, (r() - 0.5) * 0.4); inst.setMatrixAt(i, m4); } S.add(inst);
    const rings = [[1.7, 0.35], [2.1, -0.5], [2.5, 1.15]].map(([R, tilt], i) => { const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.012, 6, 180), glow(i === 1 ? '#9fb6ff' : '#f2a65a', 2)); t.rotation.set(Math.PI / 2 + tilt * 0.3, tilt, 0); S.add(t);
      const moon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), glow('#fff1d6', 3)); moon.position.x = R; t.add(moon); return t; });
    this.anim('orrery', (dt, t) => { S.rotation.y = Math.sin(t * 0.12) * 0.5; rings.forEach((x, i) => (x.rotation.z += dt * (0.12 + i * 0.05) * (i % 2 ? -1 : 1))); });
  }

  // ── 05 · THE VAULT ────────────────────────────────────────────────────────
  tower(sp) {
    const { g, cx, cz } = this.ring(sp, sp.height, { ribs: 10, ribK: 0.8 });
    for (const y of [3.4, 6.8, 10.2]) { const t = new THREE.Mesh(new THREE.TorusGeometry(sp.radius - 0.05, 0.012, 6, 140), glow(sp.color, 1.3)); t.rotation.x = Math.PI / 2; t.position.set(cx, y, cz); g.add(t); }
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, sp.height, 16), glow('#dfe8ff', 1.7)); core.position.set(cx, sp.height / 2, cz); g.add(core);
    const sheath = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, sp.height, 32, 1, true), additive('#9fb6ff', 0.5, 0.05)); sheath.position.copy(core.position); g.add(sheath);
    this.pool(g, cx, cz, 2.4, '#9fb6ff', 0.4);
    const helix = []; for (let i = 0; i <= 120; i++) { const a = 120 + (i / 120) * 22 * 13.4; helix.push(polar(sp, a, 2.95, 0.55 + (i / 120) * 13.4 * 0.4)); }
    this.tube(g, helix, 0.012, glow('#9fb6ff', 1.6));
    // floating glass steps under the visitor as the archive rises
    for (const s of stops.filter((x) => x.room === 'vault' && x.lift)) {
      const d = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.04, 40), this.glass); d.position.set(s.pos[0], s.lift, s.pos[2]); g.add(d);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.012, 6, 64), glow('#9fb6ff', 2.2)); rim.rotation.x = Math.PI / 2; rim.position.copy(d.position); g.add(rim);
    }
    this.anim('vault', (dt, t) => { sheath.material.opacity = 0.05 + Math.sin(t * 1.3) * 0.015; });
  }

  // ── 06 · THE SANCTUM ──────────────────────────────────────────────────────
  sanctum(sp) {
    const wallH = 5.2, { g, cx, cz } = this.ring(sp, wallH, { ribs: 20, ribHex: '#ffd58a', ribK: 1.8 });
    this.domeCap(g, sp, wallH, { start: 0.2, squash: 0.68 });
    const ocY = wallH + Math.cos(0.2) * sp.radius * 0.68, ocR = Math.sin(0.2) * sp.radius;
    const oc = new THREE.Mesh(new THREE.TorusGeometry(ocR, 0.04, 8, 64), glow('#fff1d6', 3.2)); oc.rotation.x = Math.PI / 2; oc.position.set(cx, ocY, cz); g.add(oc);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(ocR, 2.6, ocY, 48, 1, true), additive('#ffe2a8', 0.9, 0.2, beamTex(false))); beam.position.set(cx, ocY / 2, cz); g.add(beam);
    this.pool(g, cx, cz, 3.2, '#ffd58a', 0.55);
    this.ringLine(g, sp, 2.2, '#ffd58a', 1.6); this.ringLine(g, sp, 7.0, '#ffd58a', 1.0); this.ringLine(g, sp, 4.6, '#ffd58a', 0.5, 0.008, 0.012);
    for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU, p0 = V3(cx + Math.sin(a) * 2.4, 0.009, cz - Math.cos(a) * 2.4), p1 = V3(cx + Math.sin(a) * 6.8, 0.009, cz - Math.cos(a) * 6.8);
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints([p0, p1]), lineMat('#ffd58a', 0.9, 0.5)); g.add(l); }
    const sweep = new THREE.Mesh(new THREE.PlaneGeometry(1.2, ocY), additive('#fff1d6', 1.1, 0, beamTex(false))); sweep.position.set(cx, ocY / 2, cz); g.add(sweep);
    let sw = -1; this.onEnter('sanctum', () => { sw = 0; this.onSanctum?.(); });
    this.anim('sanctum', (dt, t) => {
      beam.material.opacity = 0.18 + Math.sin(t * 0.7) * 0.04;
      if (sw >= 0) { sw += dt / 3.2; const a = -0.9 + sw * 1.8; sweep.position.set(cx + Math.sin(a) * 2.2, ocY / 2, cz - Math.cos(a) * 2.2); sweep.lookAt(this.cam ? this.cam.position.x : cx, ocY / 2, this.cam ? this.cam.position.z : cz + 9); sweep.material.opacity = Math.sin(Math.min(1, sw) * Math.PI) * 0.55; if (sw >= 1) { sw = -1; sweep.material.opacity = 0; } }
    });
  }

  // ── 07 · THE SCRIPTORIUM & THE WAY OUT ────────────────────────────────────
  scriptorium(sp) {
    const { g, W, H, L, cz } = this.hall(sp, { ow: 3.4, oh: 4.3 });
    // beyond the door: a chamber of pure light (no fog, no edges) — the end of the walk
    const chamber = new THREE.Mesh(new THREE.SphereGeometry(9, 48, 24), new THREE.MeshBasicMaterial({ color: HDR('#fff0d8', 1.05), side: THREE.BackSide, fog: false, toneMapped: false })); chamber.position.set(0, 2, sp.z1 - 9.2); g.add(chamber);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshBasicMaterial({ color: HDR('#f6e7cc', 0.95), fog: false, toneMapped: false })); ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0.02, sp.z1 - 9.2); g.add(ground);
    const ringL = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.02, 8, 120), glow('#e8b766', 2.2)); ringL.rotation.x = Math.PI / 2; ringL.position.set(0, 0.03, sp.z1 - 7.5); g.add(ringL);
    // the unmarked door — barely there
    const sd = new THREE.Group(); sd.position.set(W / 2 - 0.03, 0, -165.2); sd.rotation.y = -Math.PI / 2; g.add(sd);
    this.tube(sd, archPoints(1.1, 2.3).map((p) => V3(p.x, p.y, 0.01)), 0.008, glow('#ffcf96', 0.55));
    // the reading room, through the wall: small, warm, quiet
    const rr = new THREE.Group(); g.add(rr); const rx = 12, rz = -164, rw = 6, rl = 8, rh = 3.6;
    for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(rl, rh), this.wall); w.rotation.y = -sx * Math.PI / 2; w.position.set(rx + sx * rw / 2, rh / 2, rz); rr.add(w); }
    for (const sz of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), this.wall); if (sz > 0) w.rotation.y = Math.PI; w.position.set(rx, rh / 2, rz + sz * rl / 2); rr.add(w); }
    const rc = new THREE.Mesh(new THREE.PlaneGeometry(rw, rl), this.wall); rc.rotation.x = Math.PI / 2; rc.position.set(rx, rh, rz); rr.add(rc);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), glow('#ffd9a0', 3)); lamp.position.set(rx - 1.6, 2.6, rz - 1.4); rr.add(lamp);
    this.pool(rr, rx - 1.6, rz - 1.4, 2.6, '#ffcf96', 0.5); this.pool(rr, rx, rz - 3, 2.2, '#ffcf96', 0.35);
    for (let k = 0; k < 4; k++) this.bar(rr, 1.4, 0.03, 0.26, rx + 2.6, 0.5 + k * 0.62, rz - 1 - k * 0.2, this.stone);
    const flare = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), additive('#ffd7a0', 0.7, 0.12, radialTex())); flare.position.set(0, 2.2, sp.z1 + 0.3); g.add(flare);
    this.pool(g, 0, sp.z1 + 2.2, 3, '#ffd7a0', 0.3);
    for (const s of [-1, 1]) for (let z = sp.z0 - 1.5; z > sp.z1 + 0.5; z -= 2.2) this.bar(g, 0.03, H - 1, 0.03, s * (W / 2 - 0.02), H / 2, z, glow('#ffcf96', 1));
    const t1 = textMesh('Systems that hold.', 0.34, { font: `500 130px ${F.serif}`, color: '#fff3dc', track: 14 }, 1.1); t1.position.set(0, 4.85, sp.z1 + 0.05); g.add(t1);
    // reading tables
    for (const [x, z] of [[-2.6, -158], [2.9, -158.4], [-3.1, -162.6]]) { this.bar(g, 1.5, 0.05, 0.8, x, 0.82, z, this.stone); this.bar(g, 0.1, 0.8, 0.1, x, 0.4, z, this.stone); this.bar(g, 1.5, 0.006, 0.006, x, 0.85, z + 0.4, glow('#ffcf96', 2)); }
  }

  // ── Exhibits ──────────────────────────────────────────────────────────────
  mount(e) {
    const fn = { emblem: this.emblem, door: this.door, strata: this.strata, monolith: this.monolith, screen: this.screen, hologram: this.hologram, lectern: this.lectern, metric: this.metric, card: this.card, parchment: this.parchment, trophy: this.trophy, stele: this.stele, books: this.books, floorhub: this.floorhub }[e.mount];
    fn.call(this, e);
  }
  place(e, y = 0) { const g = new THREE.Group(); g.position.set(e.pos[0], y || e.pos[1] || 0, e.pos[2]); this.group(e.room).add(g); if (e.face) g.lookAt(e.face[0], g.position.y, e.face[1]); return g; }
  space(e) { return spaces.find((s) => s.id === e.room); }

  /** A firm's mark, standing in light: the logo glowing on glass, its name beneath. */
  emblem(e) {
    const g = this.place(e), cy = 1.95;
    const slab = this.bar(g, 1.25, 1.9, 0.06, 0, cy, -0.05, this.glass);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), lineMat('#ffb59a', 1.6)); edge.position.copy(slab.position); g.add(edge);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), additive('#7fb8ff', 0.7, 0.35, radialTex())); halo.position.set(0, cy + 0.25, -0.1); g.add(halo);
    const mark = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, color: HDR('#ffffff', 1.35), depthWrite: false });
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), mark); logo.position.set(0, cy + 0.3, 0.01); g.add(logo); this.pickable(logo, e.id);
    const img = new Image(); img.onload = () => { const [c, x] = cnv(512, 512); x.drawImage(img, 0, 0, 512, 512); mark.map = tex(c); mark.needsUpdate = true; const [d, y] = cnv(1200, 800); y.fillStyle = '#05070f'; y.fillRect(0, 0, 1200, 800); y.drawImage(img, 400, 150, 400, 400); y.fillStyle = '#f4efe6'; y.textAlign = 'center'; y.font = `600 64px ${F.serif}`; if ('letterSpacing' in y) y.letterSpacing = '10px'; y.fillText('CONVO & CONNECT', 600, 650); y.font = `700 26px ${F.mono}`; y.fillStyle = '#ffb59a'; y.fillText('CONVOANDCONNECT.COM', 600, 710); this.canvases.set(e.id, d); this.canvases.set('practice-logo', d); }; img.src = asset(e.logo);
    const nm = textMesh('Convo & Connect', 0.11, { font: `600 80px ${F.serif}`, color: '#f4efe6', track: 10 }, 1.1); nm.position.set(0, cy - 0.42, 0.01); g.add(nm);
    const sub = textMesh('convoandconnect.com', 0.055, { font: `700 44px ${F.mono}`, color: '#ffb59a', track: 10 }, 1.15); sub.position.set(0, cy - 0.62, 0.01); g.add(sub);
    this.bar(g, 1.4, 0.18, 0.4, 0, 0.09, 0, this.stone); this.pool(g, 0, 0.5, 1.4, '#7fb8ff', 0.4);
    this.register(e.id, g, [edge.material]); this.proxy(g, 1.3, 2, 0.3, cy, e.id);
    this.anim(e.room, (dt, t) => { logo.position.y = cy + 0.3 + Math.sin(t * 0.8) * 0.02; halo.material.opacity = 0.3 + Math.sin(t * 1.1) * 0.06; });
  }

  door(e) { const g = this.place(e); const hit = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), new THREE.MeshBasicMaterial({ visible: false })); hit.rotation.y = -Math.PI / 2; hit.position.y = 1.2; g.add(hit); this.pickable(hit, e.id); }

  /** Motes in the light — each space its own colour; in the Vault they rise. */
  dust(sp) {
    const n = this.compact ? 90 : 260, r = rand(sp.id.length * 97), pos = new Float32Array(n * 3), vel = new Float32Array(n);
    const round = !!sp.center, H = sp.height || 5, [cx, cz] = round ? sp.center : [0, (sp.z0 + sp.z1) / 2], ex = round ? sp.radius * 0.85 : sp.width / 2 - 0.3, ez = round ? sp.radius * 0.85 : (sp.z0 - sp.z1) / 2;
    for (let i = 0; i < n; i++) { pos[i * 3] = cx + (r() * 2 - 1) * ex; pos[i * 3 + 1] = 0.3 + r() * (H - 0.6); pos[i * 3 + 2] = cz + (r() * 2 - 1) * ez; vel[i] = 0.5 + r(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: HDR(sp.color, 1.6), size: 0.035, map: radialTex(), transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    this.group(sp.id).add(pts); (this.dusts ||= []).push(pts); const rise = sp.id === 'vault' ? 0.22 : 0.03;
    this.anim(sp.id, (dt, t) => {
      for (let i = 0; i < n; i++) { const k = i * 3; pos[k] += Math.sin(t * 0.3 + i) * 0.0015; pos[k + 1] += dt * rise * vel[i] + Math.sin(t * 0.5 + i * 1.7) * 0.0008; pos[k + 2] += Math.cos(t * 0.27 + i * 0.6) * 0.0015; if (pos[k + 1] > H - 0.2) pos[k + 1] = 0.2; }
      geo.attributes.position.needsUpdate = true;
    });
  }

  /** Quality steps (see main.js): turn the mirror floor and the motes off on devices that struggle. */
  setReflect(on) { if (!this.reflector) return; this.reflector.visible = on; const m = this.floorTop.material; m.transparent = on; m.opacity = on ? (this.mode === 'dawn' ? 0.86 : 0.8) : 1; m.needsUpdate = true; this.reflect = on; }
  setDust(on) { for (const p of this.dusts || []) p.visible = on; }
  /** Night (default) or dawn: the same hall in daylight. */
  setMode(mode) {
    const dawn = mode === 'dawn'; this.mode = mode;
    this.wall.color.set(dawn ? '#8f8b86' : '#090b14'); this.wall.envMapIntensity = dawn ? 0.5 : 0.04;
    this.stone.color.set(dawn ? '#a7a29a' : '#0d0f18'); this.marble.color.set(dawn ? '#d9d3c7' : '#15161c');
    this.floorTop.material.color.set(dawn ? '#cdc6b9' : '#04050a'); this.floorTop.material.opacity = this.reflect && this.reflector?.visible !== false ? (dawn ? 0.86 : 0.8) : 1;
  }

  strata(e) {
    const st = stops.find((x) => x.caption.startsWith('Capabilities')), g = this.place(e), cam = V3(...st.pos), colors = { Applied: '#f0cf8e', Application: '#9fb6ff', Foundation: '#7be0ff' };
    const layers = CAP.layers.map((L) => ({ L, c: poster({ w: 1400, h: 520, theme: 'glass', p: { kicker: `${L.name} layer`, lines: L.codes.map((k) => CAP.groups[k].title), foot: false }, valign: 'center' }) }));
    let top = 3.2; const pw = 2.6; let ti = 0; const n = layers.length;
    layers.forEach(({ L, c }, i) => {
      const ph = pw * c.height / c.width, y = top - ph / 2; top -= ph + 0.08;
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, toneMapped: false, color: HDR('#ffffff', 0.95), side: THREE.DoubleSide, depthWrite: false }));
      pane.position.set(1.75, y, 0.3); pane.lookAt(cam.clone().sub(g.position).setY(y)); g.add(pane); this.pickable(pane, e.id);
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(pw, ph)), lineMat(colors[L.name], 1.8)); edge.position.copy(pane.position); edge.quaternion.copy(pane.quaternion); g.add(edge);
      // the slab
      const sw = [2.5, 2.95, 3.4][i] ?? 3.4, sd = sw * 0.62, sy = y;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(sw, 0.06, sd), this.glass); slab.position.set(-1.35, sy, 0); g.add(slab);
      const ed = new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), lineMat(colors[L.name], 2.4)); ed.position.copy(slab.position); g.add(ed);
      const count = L.codes.reduce((a, k) => a + CAP.groups[k].items.length, 0), cols = Math.ceil(Math.sqrt(count * sw / sd)), rows = Math.ceil(count / cols), pos = [];
      for (let k = 0; k < count; k++) { const cx = k % cols, cy = Math.floor(k / cols); pos.push(-sw / 2 + (cx + 0.5) * sw / cols, 0.06, -sd / 2 + (cy + 0.5) * sd / rows); }
      const ptsGeo = new THREE.BufferGeometry(); ptsGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const dots = new THREE.Points(ptsGeo, new THREE.PointsMaterial({ color: HDR(colors[L.name], 3), size: 0.07, map: radialTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); dots.position.copy(slab.position); g.add(dots);
      const link = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(-1.35 + sw / 2, sy, 0), V3(1.75 - pw / 2 * 0.97, y, 0.3)]), lineMat(colors[L.name], 1.6, 0.8)); g.add(link);
      const sl = textSprite(`${L.name}`, 0.13, { font: `700 48px ${F.mono}`, color: colors[L.name] }, 1.2); sl.position.set(-1.35 - sw / 2 - 0.1, sy + 0.16, 0); sl.center.set(0, 0.5); g.add(sl);
      if (i === 0) this.register(e.id, g, [edge.material, ed.material]); ti++;
      this.anim('nave', (dt, t) => { dots.position.y = sy + Math.sin(t * 0.8 + i) * 0.03; });
    });
    this.pool(g, -1.35, 0, 2.2, '#9fb6ff', 0.35);
    this.proxy(g, 3.6, 3.2, 2.4, 1.7, e.id).position.x = -1.35;
    this.canvases.set(e.id, paint({ w: 1600, h: 1500, theme: 'navy', blocks: [{ t: 'kicker', text: 'Capabilities · three layers' }, ...CAP.layers.flatMap((L) => [{ t: 'sub', text: `${L.name} layer`, color: colors[L.name], size: 0.9 }, { t: 'rows', items: L.codes.map((k) => [`${k} · ${CAP.groups[k].title}`, CAP.groups[k].items.join(' · ')]), size: 0.82 }])] }));
  }

  monolith(e) {
    const g = this.place(e), { w, h } = e, y0 = 0.22, sp = this.space(e);
    this.bar(g, w + 0.24, y0, 0.36, 0, y0 / 2, 0, this.stone);
    this.bar(g, w + 0.24, 0.008, 0.008, 0, y0, 0.18, glow('#f0cf8e', 2.2));
    const slab = this.bar(g, w, h, 0.07, 0, y0 + h / 2, 0, this.glass);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(slab.geometry), lineMat('#cfdcff', 1.9)); edge.position.copy(slab.position); g.add(edge);
    const face = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, color: HDR('#ffffff', 0.95), depthWrite: false });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.96, h * 0.96), face); plane.position.set(0, y0 + h / 2, 0.037); g.add(plane); this.pickable(plane, e.id);
    this.pool(g, 0, 0.6, Math.max(w, 1.4), '#9fb6ff', 0.3);
    this.register(e.id, g, [edge.material]); this.present(g, [face], HDR('#ffffff', 0.95));
    const px = 1000; this.defer(e.room, () => { const c = poster({ w: px, h: Math.round(px * h / w), theme: 'glass', p: e.poster }); this.canvases.set(e.id, c); this.paintTo(face, c); });
  }

  screen(e) {
    const sp = this.space(e), g = this.place(e), w = e.w, h = w * 0.625, cy = e.lift || 1.78;
    const inner = new THREE.Group(); inner.position.y = cy; g.add(inner);
    const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.03), this.stone); back.position.z = -0.02; inner.add(back);
    const img = new THREE.MeshBasicMaterial({ color: HDR('#1a2040', 1), toneMapped: false });
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), img); inner.add(plane); this.pickable(plane, e.id);
    const fm = glow(sp.color, 1.7), t = 0.008;
    for (const [bw, bh, x, y] of [[w + 0.04, t, 0, h / 2 + 0.02], [w + 0.04, t, 0, -h / 2 - 0.02], [t, h + 0.04, -w / 2 - 0.02, 0], [t, h + 0.04, w / 2 + 0.02, 0]]) this.bar(inner, bw, bh, t, x, y, 0, fm);
    const bh = cy - h / 2 - 0.05;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.28, w * 0.42, bh, 32, 1, true), additive(sp.color, 0.9, 0.1, beamTex(true))); beam.position.y = bh / 2; g.add(beam);
    this.pool(g, 0, 0, w * 0.55, sp.color, 0.5);
    const disc = new THREE.Mesh(new THREE.TorusGeometry(w * 0.42, 0.01, 6, 64), glow(sp.color, 2.2)); disc.rotation.x = Math.PI / 2; disc.position.y = 0.01; g.add(disc);
    if (e.label) {
      const lc = cnv(1024, 150), [lcv, lg] = lc; if ('letterSpacing' in lg) lg.letterSpacing = '8px'; lg.font = `700 40px ${F.mono}`; lg.fillStyle = '#f0cf8e'; lg.fillText(String(e.label[0]).toUpperCase(), 0, 50);
      lg.font = `400 70px ${F.serif}`; if ('letterSpacing' in lg) lg.letterSpacing = '0px'; lg.fillStyle = '#eef2ff'; lg.fillText(e.label[1], 0, 130);
      const lp = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.7, w * 0.7 * 150 / 1024), new THREE.MeshBasicMaterial({ map: tex(lcv), transparent: true, depthWrite: false, toneMapped: false })); lp.position.set(-w * 0.15, cy - h / 2 - 0.16, 0.01); g.add(lp);
    }
    this.register(e.id, inner, [fm]); this.present(inner, [img], HDR('#ffffff', 0.92));
    const ph = (e.pos[0] * 1.7 + e.pos[2]) % 6;
    this.anim(e.room, (dt, tt) => { inner.position.y = cy + Math.sin(tt * 0.9 + ph) * 0.025; });
    this.defer(e.room, () => (e.tall ? this.tallImage(e, img, inner) : this.image(e.img, img).then((t) => t && this.scrolls.push({ room: e.room, t, push: true, ph: Math.random() * 10 }))));
  }

  hologram(e) {
    const sp = this.space(e), g = this.place(e), small = !!e.small, R = small ? 0.42 : 0.55, top = small ? 0.95 : 0.85, span = small ? 1.25 : 1.9, hex = sp.color;
    const table = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.8, top, 48), this.stone); table.position.y = top / 2; g.add(table);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.012, 6, 96), glow(hex, 2.6)); rim.rotation.x = Math.PI / 2; rim.position.y = top; g.add(rim);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(R * 0.85, 48), additive(hex, 1, 0.5, radialTex())); lens.rotation.x = -Math.PI / 2; lens.position.y = top + 0.005; g.add(lens);
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(span * 0.6, R * 0.8, 1.1, 40, 1, true), additive(hex, 0.6, 0.07, beamTex(true))); cone.position.y = top + 0.55; g.add(cone);
    this.pool(g, 0, 0, R * 2.2, hex, 0.35);
    // the graph
    const graph = new THREE.Group(); graph.position.y = top + (small ? 0.55 : 0.62); g.add(graph);
    const n = e.nodes.length, P = e.nodes.map((_, i) => V3(n === 1 ? 0 : -span / 2 + (i / (n - 1)) * span, Math.sin(i * 1.25) * (small ? 0.12 : 0.2), Math.cos(i * 1.7) * 0.22));
    const nodeMat = glow('#eaf0ff', 2.6), lastMat = glow('#ffd58a', 3);
    P.forEach((p, i) => {
      const m = new THREE.Mesh(new THREE.OctahedronGeometry(small ? 0.035 : 0.045), i === n - 1 ? lastMat : nodeMat); m.position.copy(p); graph.add(m);
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.16), additive(i === n - 1 ? '#ffd58a' : hex, 0.8, 0.5, radialTex())); halo.position.copy(p); graph.add(halo); this.anim(e.room, () => halo.quaternion.copy(this.camQ || halo.quaternion));
      const lbl = textSprite(e.nodes[i], small ? 0.07 : 0.085, { font: `700 44px ${F.mono}`, color: i === n - 1 ? '#ffd58a' : '#cfdcff', track: 3 }, 1.15); lbl.position.copy(p).add(V3(0, i % 2 ? -0.13 : 0.13, 0)); graph.add(lbl);
    });
    const pulses = [], nodesObj = graph.children.slice(), edgeObjs = [];
    for (const [a, b] of e.edges) {
      const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([P[a], P[b]]), lineMat(hex, 2, 0.9)); graph.add(ln);
      const pm = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), glow('#ffffff', 4)); graph.add(pm); pulses.push([pm, P[a], P[b], Math.random()]); edgeObjs.push([ln, pm, b]);
    }
    // assembly order: node, its outgoing edge, the next node …  (3 objects per node: mesh, halo, label)
    const seq = []; for (let i = 0; i < n; i++) { seq.push(nodesObj.slice(i * 3, i * 3 + 3)); for (const [ln, pm, b] of edgeObjs.filter((x) => x[2] === i + 1)) seq.push([ln, pm]); }
    for (const grp of seq) for (const o of grp) o.userData.s0 = o.scale.clone();
    const build = { room: e.room, g, t: -1, seq, reset() { this.t = -1; for (const grp of seq) for (const o of grp) { o.visible = false; o.scale.copy(o.userData.s0).multiplyScalar(0.001); } } };
    if (!this.reduced) { build.reset(); this.builds.push(build); }
    if (!small) { // title card
      const c = poster({ w: 1300, h: 560, theme: 'holo', p: { kicker: `${e.year} · ${e.status}`, title: e.title, sub: e.kind, titleLines: 1, foot: false } });
      const cw = 1.7, card = new THREE.Mesh(new THREE.PlaneGeometry(cw, cw * c.height / c.width), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, toneMapped: false, color: HDR('#ffffff', 1.05), side: THREE.DoubleSide }));
      card.position.y = top + 1.0 + (cw * c.height / c.width) / 2; g.add(card);
    } else {
      const s = textSprite(e.title, 0.09, { font: `400 64px ${F.serif}`, color: '#ffffff', track: 0, upper: false }, 1.2); s.position.y = top + 1.02; g.add(s);
    }
    this.proxy(g, span + 0.4, 1.8, 0.9, top + 0.8, e.id);
    this.register(e.id, graph, [nodeMat, rim.material]);
    this.anim(e.room, (dt, t) => { graph.rotation.y = Math.sin(t * 0.35 + e.pos[2]) * 0.22; for (const p of pulses) { p[3] = (p[3] + dt * 0.45) % 1; p[0].position.lerpVectors(p[1], p[2], p[3]); } });
    this.canvases.set(e.id, paint({ w: 1600, h: 1000, theme: 'blueprint', blocks: [{ t: 'kicker', text: e.kind }, { t: 'title', text: e.title }, ...(e.stack ? [{ t: 'mono', text: e.stack }] : []), { t: 'rule' }, { t: 'flow', items: e.nodes, caption: 'Architecture — as projected in the hall' }, ...(e.detail?.bullets ? [{ t: 'bullets', items: e.detail.bullets.slice(0, 2), size: 0.95 }] : [])] }));
  }

  lectern(e) {
    const g = this.place(e); g.lookAt(e.pos[0], 0, e.pos[2] + 5);
    this.bar(g, 0.12, 0.95, 0.12, 0, 0.475, 0, this.stone); this.bar(g, 0.6, 0.04, 0.4, 0, 0.02, 0, this.stone);
    const desk = new THREE.Group(); desk.position.y = 1.0; desk.rotation.x = 0.55; g.add(desk);
    this.bar(desk, 1.58, 0.03, 1.16, 0, -0.02, 0, this.stone);
    const face = new THREE.MeshBasicMaterial({ color: HDR('#ffffff', 0.95), toneMapped: false });
    const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.07), face); paper.rotation.x = -Math.PI / 2; paper.position.y = 0.002; desk.add(paper); this.pickable(paper, e.id);
    this.bar(desk, 1.58, 0.006, 0.006, 0, 0.0, 0.58, glow('#f2a65a', 2.4));
    this.pool(g, 0, 0, 1.4, '#f2a65a', 0.5);
    this.register(e.id, desk, [face]);
    this.defer(e.room, () => { const c = poster({ w: 1400, h: 1000, theme: 'paper', p: { kicker: 'Best Paper · ICIEM 2026', title: 'Adaptive carbon estimation & ESG benchmarking', titleLines: 2, stats: research.metrics, foot: '◇  Read the paper' } }); this.canvases.set(e.id, c); this.paintTo(face, c); });
  }

  metric(e) {
    const g = this.place(e, e.pos[1]);
    const [c, x] = cnv(1200, 640); x.textAlign = 'center'; x.shadowColor = 'rgba(255,190,110,.6)'; x.shadowBlur = 30; x.fillStyle = '#ffe6c2'; x.font = `400 330px ${F.serif}`; x.fillText(e.value, 600, 360);
    x.shadowBlur = 0; if ('letterSpacing' in x) x.letterSpacing = '10px'; x.font = `700 44px ${F.mono}`; x.fillStyle = '#f2a65a'; x.fillText(e.label.toUpperCase(), 600, 480);
    x.fillStyle = 'rgba(242,166,90,.7)'; x.fillRect(540, 520, 120, 3);
    const mat = new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, toneMapped: false, color: HDR('#ffffff', 1.35) });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.96), mat); g.add(p); this.pickable(p, e.id);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.006, 6, 96), glow('#f2a65a', 1.6)); ring.position.z = -0.05; g.add(ring);
    this.register(e.id, g, [mat]); this.present(g, [mat]); this.canvases.set(e.id, c);
    const y0 = e.pos[1]; this.anim(e.room, (dt, t) => { g.position.y = y0 + Math.sin(t * 0.7 + e.pos[0]) * 0.06; ring.rotation.z += dt * 0.3; });
  }

  card(e) {
    const sp = this.space(e), g = this.place(e, e.pos[1]); const out = V3(e.pos[0] * 2 - sp.center[0], e.pos[1], e.pos[2] * 2 - sp.center[1]); g.lookAt(out);
    const w = 0.82, h = 1.02, face = new THREE.MeshBasicMaterial({ color: HDR('#ffffff', 0.74), toneMapped: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), face); g.add(p); this.pickable(p, e.id);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, h * 1.6), additive('#9fb6ff', 0.5, 0.12, radialTex())); back.position.z = -0.03; g.add(back);
    const fm = glow('#9fb6ff', 2.2); for (const [bw, bh, x, y] of [[w, 0.006, 0, h / 2], [w, 0.006, 0, -h / 2]]) this.bar(g, bw, bh, 0.006, x, y, 0.002, fm);
    this.register(e.id, g, [fm]); this.present(g, [face]);
    this.defer(e.room, () => { const c = poster({ w: 820, h: 1020, theme: 'card', p: e.poster }); this.canvases.set(e.id, c); this.paintTo(face, c); });
  }

  parchment(e) {
    const g = this.place(e, e.pos[1]), { w, h } = e, face = new THREE.MeshBasicMaterial({ color: HDR('#ffffff', 0.92), toneMapped: false, side: THREE.DoubleSide });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), face); g.add(p); this.pickable(p, e.id);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.7, h * 1.7), additive('#ffcf96', 0.6, 0.3, radialTex())); back.position.z = -0.04; g.add(back);
    const fm = glow('#ffcf96', 2); this.bar(g, w, 0.006, 0.006, 0, -h / 2 - 0.02, 0, fm);
    this.register(e.id, g, [fm]); this.present(g, [face]);
    const y0 = e.pos[1]; this.anim(e.room, (dt, t) => { g.position.y = y0 + Math.sin(t * 0.6 + e.pos[2]) * 0.03; });
    this.defer(e.room, () => { const c = poster({ w: 1100, h: Math.round(1100 * h / w), theme: e.theme || 'paper', p: e.poster }); this.canvases.set(e.id, c); this.paintTo(face, c); });
  }

  trophy(e) {
    const sp = this.space(e), g = this.place(e); g.lookAt(sp.center[0], 0, sp.center[1] + 9);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 1.05, 48), this.marble); plinth.position.y = 0.525; g.add(plinth);
    const ringM = glow('#ffd58a', 2.4); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.01, 6, 64), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = 1.05; g.add(ring);
    const cup = new THREE.Group(); cup.position.y = 1.07;
    if (e.variant === 2) { for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.012, 0.26), this.gold); p.position.set(s * 0.095, 0.1, 0); p.rotation.z = -s * 0.18; cup.add(p); } const st = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.09, 32), this.gold); st.position.y = 0.045; cup.add(st); }
    else { const tall = e.variant === 0 ? 1.15 : 0.9; const pts = [[0, 0], [0.1, 0], [0.1, 0.03], [0.04, 0.05], [0.025, 0.16], [0.03, 0.2], [0.11, 0.26], [0.14, 0.36], [0.145, 0.42], [0.13, 0.42], [0.125, 0.36], [0.1, 0.27], [0, 0.25]].map(([a, b]) => new THREE.Vector2(a, b * tall));
      cup.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 64), this.gold)); for (const s of [-1, 1]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 12, 32, Math.PI), this.gold); hd.position.set(s * 0.145, 0.34 * tall, 0); hd.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; cup.add(hd); } }
    g.add(cup);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), additive('#ffd58a', 0.9, 0.45, radialTex())); halo.position.set(0, 1.35, -0.25); g.add(halo);
    const lbl = textSprite(e.title.length > 34 ? e.title.slice(0, 32) + '…' : e.title, 0.07, { font: `400 60px ${F.serif}`, color: '#fff1d6', track: 0, upper: false }, 1.1); lbl.position.y = 1.82; g.add(lbl);
    const tag = textSprite(e.kind, 0.045, { font: `700 40px ${F.mono}`, color: '#ffd58a', track: 6 }, 1.2); tag.position.y = 1.72; g.add(tag);
    this.proxy(g, 0.8, 1.9, 0.8, 0.95, e.id); this.register(e.id, cup, [ringM]);
    this.anim(e.room, (dt) => { cup.rotation.y += dt * 0.25; });
  }

  stele(e) {
    const g = this.place(e), { w, h } = e, cy = 1.62;
    this.bar(g, w + 0.24, h + 0.9, 0.22, 0, (h + 0.9) / 2, -0.12, this.marble);
    const cap = this.bar(g, w + 0.24, 0.012, 0.012, 0, h + 0.9, -0.01, glow('#ffd58a', 2.6)); cap.material = cap.material;
    const face = new THREE.MeshBasicMaterial({ color: HDR('#ffffff', 0.9), toneMapped: false });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), face); p.position.set(0, cy, 0.005); g.add(p); this.pickable(p, e.id);
    this.pool(g, 0, 0.6, 1.3, '#ffd58a', 0.35);
    this.register(e.id, g, [cap.material]); this.present(g, [face]);
    this.defer(e.room, () => { const c = poster({ w: 1000, h: Math.round(1000 * h / w), theme: e.theme, p: e.poster }); this.canvases.set(e.id, c); this.paintTo(face, c); });
  }

  books(e) {
    const g = this.place(e); const titles = [['Be Limitless', '#3a2a7a'], ['Chromatic Currents V3', '#7a2a3a'], ['Golden Realms V4', '#7a5a1e']]; const bs = [];
    titles.forEach(([t, col], i) => {
      const b = new THREE.Group(); b.position.set((i - 1) * 0.42, 1.25 + i * 0.08, 0); g.add(b);
      const sp = new THREE.MeshBasicMaterial({ map: tex(spine(t, col)), color: HDR('#ffffff', 0.95), toneMapped: false }), cov = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5, metalness: 0.2, envMap: this.env, envMapIntensity: 0.6 }), pg = new THREE.MeshStandardMaterial({ color: '#e9e1cf', roughness: 0.9 });
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.34), [sp, pg, pg, pg, cov, cov]); b.add(m);
      const hal = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), additive('#ffcf96', 0.6, 0.3, radialTex())); hal.position.z = -0.25; b.add(hal);
      bs.push(b);
    });
    this.proxy(g, 1.6, 1.0, 0.8, 1.3, e.id); this.register(e.id, g, []);
    this.anim(e.room, (dt, t) => bs.forEach((b, i) => { b.rotation.y = -0.9 + Math.sin(t * 0.4 + i) * 0.35; b.position.y = 1.25 + i * 0.08 + Math.sin(t * 0.8 + i * 2) * 0.04; }));
  }

  floorhub(e) {
    const sp = this.space(e), g = this.place(e), n = practice.sectors.length, r0 = 1.15, r1 = 2.75, hues = ['#7b9bff', '#9fb6ff', '#7be0ff', '#a98bff', '#f0cf8e', '#ffd58a', '#7b9bff', '#9fb6ff', '#f2a65a', '#ffb59a', '#7fd8c0', '#c9a8ff'];
    const total = practice.sectors.reduce((a, s) => a + s.ids.length, 0); let a = 0;
    practice.sectors.forEach((s, i) => {
      const len = (s.ids.length / total) * TAU, gap = 0.035;
      const arc = new THREE.Mesh(new THREE.RingGeometry(r0, r0 + 0.25 + s.ids.length * 0.22, 48, 1, a + gap, len - gap * 2), additive(hues[i], 0.9, 0.2)); arc.rotation.x = -Math.PI / 2; arc.position.y = 0.01; g.add(arc);
      const mid = a + len / 2, rr = r0 + 0.25 + s.ids.length * 0.22 + 0.32, lx = Math.cos(mid) * rr, lz = -Math.sin(mid) * rr;
      const t = textMesh(`${s.name} · ${s.ids.length}`, 0.12, { font: `700 44px ${F.mono}`, color: hues[i], track: 4 }, 1.25); t.rotation.x = -Math.PI / 2; t.position.set(lx, 0.012, lz); g.add(t);
      a += len;
    });
    const title = textMesh('Convo & Connect', 0.26, { font: `500 120px ${F.serif}`, color: '#ffffff', track: 0, upper: false }, 1.2); title.rotation.x = -Math.PI / 2; title.position.set(0, 0.012, 0.05); g.add(title);
    { const fm = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, color: HDR('#ffffff', 1.3), depthWrite: false }), fl = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), fm); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.013, -0.55); g.add(fl);
      const im = new Image(); im.onload = () => { const [c, x] = cnv(512, 512); x.drawImage(im, 0, 0, 512, 512); fm.map = tex(c); fm.needsUpdate = true; }; im.src = asset(practice.firm.logo); }
    const sub = textMesh(`Independent practice · ${practice.period}`, 0.075, { font: `700 40px ${F.mono}`, color: '#cfdcff' }, 1.1); sub.rotation.x = -Math.PI / 2; sub.position.set(0, 0.012, 0.36); g.add(sub);
    const crown = new THREE.Group(); crown.position.y = 3.0; g.add(crown);
    for (const [R, k] of [[0.9, 2.4], [0.7, 1.4]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(R, 0.01, 6, 96), glow('#9fb6ff', k)); t.rotation.x = Math.PI / 2; crown.add(t); }
    this.anim(e.room, (dt, t) => { crown.rotation.y += dt * 0.2; crown.rotation.x = Math.sin(t * 0.5) * 0.15; });
    const hit = new THREE.Mesh(new THREE.CircleGeometry(r1 + 0.6, 40), new THREE.MeshBasicMaterial({ visible: false })); hit.rotation.x = -Math.PI / 2; hit.position.y = 0.02; g.add(hit); this.pickable(hit, e.id);
    this.register(e.id, crown, []);
    this.canvases.set(e.id, paintFit({ w: 1600, theme: 'blueprint', blocks: [{ t: 'kicker', text: `${practice.period} · Independent practice` }, { t: 'title', text: 'Convo & Connect' }, { t: 'sub', text: `${practice.role} — ${practice.founder}` }, { t: 'rule' }, { t: 'rows', items: practice.sectors.map((s) => [s.name, `Clients ${s.ids.join(' · ')}`]) }] }));
  }

  // ── per-frame ────────────────────────────────────────────────────────────
  update(dt, t, camera) {
    this.camQ = camera?.quaternion; this.cam = camera;
    for (const a of this.anims) if (this.active.has(a.room)) a.fn(dt, t);
    if (!camera) return;
    const cp = camera.position;
    for (const b of this.builds) {
      if (!this.active.has(b.room)) continue; const wp = b.g.getWorldPosition(V3(0, 0, 0)), d = wp.distanceTo(cp);
      if (b.t < 0 && d < 7.5) b.t = 0; if (b.t < 0) continue; b.t += dt;
      b.seq.forEach((grp, i) => { const k = THREE.MathUtils.clamp((b.t - i * 0.16) / 0.35, 0, 1); for (const o of grp) { o.visible = k > 0; o.scale.copy(o.userData.s0).multiplyScalar(0.001 + (1 - Math.pow(1 - k, 3)) * 0.999); } });
    }
    for (const s of this.scrolls) {
      if (!this.active.has(s.room)) continue;
      if (s.push) { // one-screen apps: a slow camera push-in and drift across the page
        const z = 1.04 + 0.1 * (0.5 - 0.5 * Math.cos(t * 0.16 + s.ph)), r = 1 / z, sl = 1 - r;
        s.t.repeat.set(r, r); s.t.offset.set(sl * (0.5 + 0.45 * Math.sin(t * 0.11 + s.ph)), sl * (0.5 + 0.45 * Math.cos(t * 0.09 + s.ph * 1.3)));
        continue;
      }
      const ph = (t * 0.085 + s.ph) % 2, u = ph < 1 ? ph : 2 - ph, e = u * u * (3 - 2 * u);
      s.t.offset.y = (1 - s.ratio) * (1 - THREE.MathUtils.smoothstep(e, 0.06, 0.94));
    }
  }
  /** Distance-driven brightness of every board (runs even with reduced motion — it isn't motion). */
  light(camera, dt) {
    const cp = camera.position; let busy = false;
    for (const pr of this.presence) {
      pr.pos ||= pr.obj.getWorldPosition(V3(0, 0, 0)); const d = pr.pos.distanceTo(cp);
      const target = 0.32 + 0.68 * (1 - THREE.MathUtils.smoothstep(d, 4.2, 11)); if (Math.abs(target - pr.p) < 0.002) continue;
      busy = true; pr.p += (target - pr.p) * Math.min(1, dt * 3);
      for (const { m, full } of pr.mats) if (m.map) m.color.copy(full).multiplyScalar(pr.p);
    }
    return busy;
  }
  highlight(id, on) { const h = this.hl.get(id); if (h) h.target = on ? 1 : 0; }
  tick(dt) {
    let busy = false;
    for (const h of this.hl.values()) {
      if (Math.abs(h.target - h.k) < 0.001) continue; busy = true; h.k += (h.target - h.k) * Math.min(1, dt * 8);
      h.obj.scale.setScalar(h.s0 * (1 + 0.03 * h.k)); for (const { m, base } of h.mats) m.color.copy(base).multiplyScalar(1 + 0.9 * h.k);
    }
    return busy;
  }
}
