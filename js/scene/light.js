/**
 * THE LIGHT — one field of particles that re-forms itself for every chapter.
 *  0 Halo      — the core and its orbits (opening, contact)
 *  1 Strata    — three layers: foundation, application, applied (capabilities)
 *  2 Beam      — a helix along a timeline (experience)
 *  3 Sectors   — nine constellations around one practice (client systems)
 *  4 Lattice   — structure, schema, architecture (engineering)
 *  5 Curve     — a fitted surface and its scatter (research)
 *  6 Galaxy    — a spiral of many small works (archive)
 *  7 Pillars   — two columns of light (education & credentials)
 *  8 Sunburst  — rays, for recognition
 * Morphs are time-based (not scroll-scrubbed): calm, cinematic, and identical on every device.
 */
import * as THREE from 'three';

const TAU = Math.PI * 2;

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
function gauss(r) { return (r() + r() + r() - 1.5) / 1.5; }

function shapes(N) {
  const r = rng(7);
  const S = Array.from({ length: 9 }, () => new Float32Array(N * 3));
  for (let i = 0; i < N; i++) {
    const u = i / N, a = r(), b = r(), c = r();
    const set = (k, x, y, z) => S[k].set([x, y, z], i * 3);

    // 0 — Halo: dense core, three tilted orbits, sparse dust
    if (u < 0.18) { const rr = Math.pow(a, 2.2) * 0.9, th = b * TAU, ph = Math.acos(2 * c - 1); set(0, rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)); }
    else if (u < 0.78) {
      const ring = Math.floor(a * 3), R = [2.0, 2.9, 3.8][ring], th = b * TAU, tilt = [0.35, -0.55, 1.15][ring], spin = [0, 0.9, 2.1][ring];
      let x = Math.cos(th) * R, y = gauss(r) * 0.04, z = Math.sin(th) * R;
      const y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
      const x3 = x * Math.cos(spin) - z2 * Math.sin(spin), z3 = x * Math.sin(spin) + z2 * Math.cos(spin);
      set(0, x3, y2, z3);
    } else { const R = 4.5 + a * 5, th = b * TAU, ph = Math.acos(2 * c - 1); set(0, R * Math.sin(ph) * Math.cos(th), R * Math.cos(ph) * 0.6, R * Math.sin(ph) * Math.sin(th)); }

    // 1 — Strata: three stacked discs (foundation widest, applied smallest)
    { const L = u < 0.45 ? 0 : u < 0.78 ? 1 : 2, R = [3.4, 2.6, 1.8][L] * Math.sqrt(a), th = b * TAU, gridSnap = (v) => Math.round(v * 6) / 6;
      set(1, gridSnap(Math.cos(th) * R), -1.5 + L * 1.5 + gauss(r) * 0.03, gridSnap(Math.sin(th) * R)); }

    // 2 — Beam: a double helix along x (a timeline), with a bright spine
    { const x = (a - 0.5) * 11, strand = b < 0.5 ? 0 : Math.PI, th = x * 1.25 + strand, R = u < 0.15 ? 0.05 : 0.85;
      set(2, x, Math.cos(th) * R + gauss(r) * 0.05, Math.sin(th) * R + gauss(r) * 0.05); }

    // 3 — Sectors: nine constellations on a ring, linked to a central practice
    { const k = Math.floor(a * 10); if (k === 9) { set(3, gauss(r) * 0.25, gauss(r) * 0.25, gauss(r) * 0.25); }
      else { const th = (k / 9) * TAU, R = 3.2, cx = Math.cos(th) * R, cy = Math.sin(th) * R * 0.62;
        if (b < 0.25) { const t = c; set(3, cx * t, cy * t, 0); } // the thread back to the centre
        else set(3, cx + gauss(r) * 0.32, cy + gauss(r) * 0.32, gauss(r) * 0.3); } }

    // 4 — Lattice: points on the edges of a 5×5×5 grid (architecture)
    { const g = 5, s = 1.15, axis = Math.floor(a * 3), i1 = Math.floor(b * g), i2 = Math.floor(c * g), t = r() * (g - 1);
      const p = [0, 0, 0]; p[axis] = t; p[(axis + 1) % 3] = i1; p[(axis + 2) % 3] = i2;
      set(4, (p[0] - 2) * s, (p[1] - 2) * s, (p[2] - 2) * s); }

    // 5 — Curve: a fitted surface (dense) and its residual scatter
    { const x = (a - 0.5) * 8, z = (b - 0.5) * 4, y = Math.tanh(x * 0.45) * 1.6 + Math.sin(z * 1.2) * 0.15;
      set(5, x, y + (u > 0.7 ? gauss(r) * 0.35 : 0), z); }

    // 6 — Galaxy: logarithmic spiral, four arms
    { const arm = Math.floor(a * 4), R = Math.pow(b, 0.7) * 4.6, th = arm * TAU / 4 + R * 0.9 + gauss(r) * 0.25;
      set(6, Math.cos(th) * R, gauss(r) * 0.12 * (1.2 - R / 4.6), Math.sin(th) * R); }

    // 7 — Pillars: two columns of stacked light rings (two degrees)
    { const col = a < 0.5 ? -1.6 : 1.6, y = (b - 0.5) * 6, th = c * TAU, R = 0.55 + (Math.round(y * 2) % 2 ? 0.08 : 0);
      set(7, col + Math.cos(th) * R, y, Math.sin(th) * R); }

    // 8 — Sunburst: 48 rays from a radiant core
    { const ray = Math.floor(a * 48), th = ray / 48 * TAU + gauss(r) * 0.01, R = 0.6 + Math.pow(b, 0.8) * 4.8;
      set(8, Math.cos(th) * R, Math.sin(th) * R, gauss(r) * 0.15); }
  }
  return S;
}

const vert = /* glsl */`
  attribute vec3 s1; attribute vec3 s2; attribute vec3 s3; attribute vec3 s4;
  attribute vec3 s5; attribute vec3 s6; attribute vec3 s7; attribute vec3 s8;
  attribute vec4 aRand;
  uniform float uFrom, uTo, uMix, uTime, uSize, uPixel;
  varying float vTone; varying float vAlpha;
  vec3 shape(float k) {
    if (k < 0.5) return position; if (k < 1.5) return s1; if (k < 2.5) return s2; if (k < 3.5) return s3;
    if (k < 4.5) return s4; if (k < 5.5) return s5; if (k < 6.5) return s6; if (k < 7.5) return s7; return s8;
  }
  void main() {
    float t = clamp(uMix * 1.7 - aRand.x * 0.7, 0.0, 1.0);
    t = t * t * (3.0 - 2.0 * t);
    vec3 a = shape(uFrom), b = shape(uTo);
    // particles travel on a gentle arc, not a straight line
    vec3 p = mix(a, b, t) + vec3(0.0, sin(t * 3.14159) * (aRand.y - 0.5) * 1.6, 0.0);
    p += 0.035 * vec3(sin(uTime * (0.4 + aRand.y) + aRand.z * 6.28), cos(uTime * (0.3 + aRand.z) + aRand.y * 6.28), sin(uTime * 0.5 + aRand.w * 6.28));
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.45 + aRand.w * 1.1) * uPixel / -mv.z;
    vTone = aRand.w;
    vAlpha = 0.55 + 0.45 * sin(uTime * (0.8 + aRand.y * 1.5) + aRand.z * 40.0);
  }`;
const frag = /* glsl */`
  uniform vec3 uGold, uBlue, uWhite; uniform float uWarm, uOpacity;
  varying float vTone; varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5; float d = length(c);
    float m = smoothstep(0.5, 0.0, d); m *= m;
    vec3 col = mix(uBlue, uGold, step(1.0 - uWarm, vTone));
    col = mix(col, uWhite, smoothstep(0.85, 1.0, vTone) * 0.7);
    gl_FragColor = vec4(col, m * vAlpha * uOpacity);
  }`;

function raysTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d');
  const r = rng(3); g.translate(512, 512);
  for (let i = 0; i < 90; i++) {
    const th = r() * TAU, w = 0.004 + r() * 0.02, len = 300 + r() * 220, a = 0.05 + r() * 0.12;
    const gr = g.createLinearGradient(0, 0, Math.cos(th) * len, Math.sin(th) * len);
    gr.addColorStop(0, `rgba(255,236,200,${a})`); gr.addColorStop(1, 'rgba(255,236,200,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, len, th - w, th + w); g.closePath(); g.fill();
  }
  const core = g.createRadialGradient(0, 0, 0, 0, 0, 260);
  core.addColorStop(0, 'rgba(255,246,225,.95)'); core.addColorStop(0.08, 'rgba(255,226,170,.55)'); core.addColorStop(0.35, 'rgba(233,190,120,.12)'); core.addColorStop(1, 'rgba(233,190,120,0)');
  g.fillStyle = core; g.beginPath(); g.arc(0, 0, 260, 0, TAU); g.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Light {
  constructor(canvas, { compact = false, reduced = false } = {}) {
    this.reduced = reduced; this.compact = compact;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, compact ? 1.5 : 1.75));
    this.renderer.setClearColor('#05070f');
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2('#05070f', 0.045);
    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
    this.camera.position.set(0, 0.4, 10);
    this.root = new THREE.Group(); this.scene.add(this.root);

    const N = compact ? 5000 : 11000;
    const S = shapes(N), geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(S[0], 3));
    for (let k = 1; k < 9; k++) geo.setAttribute(`s${k}`, new THREE.BufferAttribute(S[k], 3));
    const rand = new Float32Array(N * 4), r = rng(42); for (let i = 0; i < rand.length; i++) rand[i] = r();
    geo.setAttribute('aRand', new THREE.BufferAttribute(rand, 4));
    this.u = {
      uFrom: { value: 0 }, uTo: { value: 0 }, uMix: { value: 1 }, uTime: { value: 0 },
      uSize: { value: compact ? 22 : 30 }, uPixel: { value: this.renderer.getPixelRatio() },
      uGold: { value: new THREE.Color('#f0cf8e') }, uBlue: { value: new THREE.Color('#6f93ff') }, uWhite: { value: new THREE.Color('#fff6e6') },
      uWarm: { value: 0.6 }, uOpacity: { value: 0 },
    };
    this.points = new THREE.Points(geo, new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.root.add(this.points);

    // god-rays: two counter-rotating ray planes behind the core
    const rt = raysTexture();
    this.rays = [0, 1].map((i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshBasicMaterial({ map: rt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }));
      m.position.z = -1.5 - i * 0.6; m.rotation.z = i * 1.3; this.scene.add(m); return m;
    });
    // blueprint orbit lines (the resume's figure language)
    this.lines = new THREE.Group();
    [2.0, 2.9, 3.8, 5.2].forEach((R, i) => {
      const pts = Array.from({ length: 257 }, (_, k) => new THREE.Vector3(Math.cos(k / 256 * TAU) * R, 0, Math.sin(k / 256 * TAU) * R));
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#5d7fe8', transparent: true, opacity: 0, fog: false }));
      l.rotation.x = [0.35, -0.55, 1.15, 0.1][i]; l.rotation.y = [0, 0.9, 2.1, 0.4][i]; this.lines.add(l);
    });
    this.root.add(this.lines);

    this.state = { scene: 0, queued: null, mixStart: 0, mixDur: 1.8, opacity: 1, rays: 1, lines: 1, warm: 0.6, offsetX: 0 };
    this.target = { opacity: 1, rays: 1, lines: 1, warm: 0.6, offsetX: 0, tiltX: 0.15 };
    this.mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    this.scroll = 0;
    addEventListener('pointermove', (e) => { this.mouse.x = e.clientX / innerWidth - 0.5; this.mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });
    addEventListener('resize', () => this.resize()); this.resize();
    this.clock = new THREE.Clock(); this.t = 0; this.intro = 0;
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h, false); this.camera.aspect = w / h;
    this.camera.fov = w / h < 0.8 ? 68 : 50; this.camera.updateProjectionMatrix();
  }

  /** Move to a chapter's figure. look = { warm, rays, lines, opacity, offsetX } */
  go(scene, look = {}) {
    Object.assign(this.target, { opacity: 1, rays: 0.25, lines: 0.15, warm: 0.5, offsetX: 0, tiltX: 0.15 }, look);
    if (scene === this.u.uTo.value && this.u.uMix.value >= 1) return;
    if (this.u.uMix.value < 1) { this.state.queued = scene; return; }
    this.u.uFrom.value = this.u.uTo.value; this.u.uTo.value = scene; this.u.uMix.value = 0; this.state.mixStart = this.t;
  }

  frame() {
    const dt = Math.min(this.clock.getDelta(), 0.05); this.t += dt;
    const u = this.u, s = this.state, tg = this.target, k = Math.min(1, dt * 1.6);
    if (!this.reduced) u.uTime.value = this.t;
    // morph progress (time based)
    if (u.uMix.value < 1) {
      u.uMix.value = this.reduced ? 1 : Math.min(1, (this.t - s.mixStart) / s.mixDur);
      if (u.uMix.value >= 1 && s.queued !== null) { const q = s.queued; s.queued = null; this.go(q, tg); }
    }
    // the opening: light gathers from nothing
    this.intro = Math.min(1, this.intro + dt / (this.reduced ? 0.01 : 3.2));
    const ie = 1 - Math.pow(1 - this.intro, 3);
    s.opacity += (tg.opacity - s.opacity) * k; s.rays += (tg.rays - s.rays) * k; s.lines += (tg.lines - s.lines) * k;
    s.warm += (tg.warm - s.warm) * k; s.offsetX += (tg.offsetX - s.offsetX) * k;
    u.uOpacity.value = s.opacity * ie; u.uWarm.value = s.warm;
    this.rays.forEach((m, i) => { m.material.opacity = s.rays * ie * (i ? 0.55 : 0.8); if (!this.reduced) m.rotation.z += dt * (i ? -0.012 : 0.018); m.scale.setScalar(0.7 + ie * 0.3); });
    this.lines.children.forEach((l, i) => { l.material.opacity = s.lines * ie * (0.22 - i * 0.03); });
    // camera: slow orbit, a breath of parallax, and a slight drift with scroll
    this.mouse.sx += (this.mouse.x - this.mouse.sx) * Math.min(1, dt * 2); this.mouse.sy += (this.mouse.y - this.mouse.sy) * Math.min(1, dt * 2);
    const par = this.reduced ? 0 : 1;
    this.root.rotation.y = (this.reduced ? 0 : this.t * 0.04) + this.mouse.sx * 0.35 * par;
    this.root.rotation.x = tg.tiltX + this.mouse.sy * 0.18 * par;
    this.root.position.x = s.offsetX;
    this.rays.forEach((m) => { m.position.x = s.offsetX; });
    this.camera.position.z = 10 - ie * 0.8 + Math.sin(this.scroll * 0.0006) * 0.4 * par;
    this.renderer.render(this.scene, this.camera);
  }
}
