/**
 * CAMERA RIG — the visitor's body.
 * Position and gaze each follow a centripetal Catmull-Rom spline through the stops.
 * Progress `p` (0…N−1) eases toward `target` with critically damped smoothing; the wheel
 * moves `target` continuously and settles on the nearest stop when the hand stops.
 * Drag (or swipe sideways) looks around; the gaze springs back to the composed view.
 * Jumps of more than two stops fade through black instead of flying through walls.
 */
import * as THREE from 'three';
import { stops } from './layout.js';
import { prefs } from './prefs.js';

const N = stops.length;
const v = (a) => new THREE.Vector3(...a);

export class CameraRig {
  constructor(camera, dom, { onStop, onFade } = {}) {
    this.camera = camera; this.dom = dom; this.onStop = onStop; this.onFade = onFade;
    // narrow portrait screens may use alternative framings (e.g. the exit wall)
    const alt = (s) => (prefs.compact && window.innerWidth < window.innerHeight && s.compact) ? s.compact : s;
    this.posCurve = new THREE.CatmullRomCurve3(stops.map((s) => v(alt(s).pos)), false, 'centripetal');
    this.lookCurve = new THREE.CatmullRomCurve3(stops.map((s) => v(alt(s).look)), false, 'centripetal');
    this.p = 0; this.target = 0; this.lastStop = 0;
    this.yaw = 0; this.pitch = 0; this.dragYaw = 0; this.dragPitch = 0; this.hoverX = 0; this.hoverY = 0;
    this.dragging = false; this.moved = 0; this.enabled = false; this.idle = 0; this.max = N - 1; // views past max are secret: reachable only by go()
    this._look = new THREE.Vector3();
    this.bind();
    this.apply();
  }

  get stop() { return Math.round(this.p); }

  bind() {
    const d = this.dom;
    d.addEventListener('wheel', (e) => {
      if (!this.enabled) return; e.preventDefault();
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      const dx = e.deltaMode === 1 ? e.deltaX * 32 : e.deltaX;
      const delta = Math.abs(dy) > Math.abs(dx) ? dy : dx;
      if (prefs.reducedMotion) { if (Math.abs(delta) > 18 && this.idle > 0.45) this.step(Math.sign(delta)); return; }
      this.target = THREE.MathUtils.clamp(this.target + delta * 0.0019, 0, this.lim());
      this.idle = 0;
    }, { passive: false });

    let sx = 0, sy = 0, lx = 0, ly = 0, touchMode = null;
    d.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      this.dragging = true; this.moved = 0; sx = lx = e.clientX; sy = ly = e.clientY; touchMode = null;
      d.setPointerCapture?.(e.pointerId);
    });
    d.addEventListener('pointermove', (e) => {
      const w = window.innerWidth, h = window.innerHeight;
      if (e.pointerType === 'mouse') { this.hoverX = (e.clientX / w) * 2 - 1; this.hoverY = (e.clientY / h) * 2 - 1; }
      if (!this.dragging) return;
      const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
      this.moved += Math.abs(dx) + Math.abs(dy);
      if (e.pointerType !== 'mouse') {
        // touch: decide once per gesture — vertical swipe walks, horizontal looks
        if (!touchMode && this.moved > 10) touchMode = Math.abs(e.clientX - sx) > Math.abs(e.clientY - sy) ? 'look' : 'walk';
        if (touchMode !== 'look') return;
      }
      this.dragYaw = THREE.MathUtils.clamp(this.dragYaw + dx * 0.0032, -1.1, 1.1);
      this.dragPitch = THREE.MathUtils.clamp(this.dragPitch + dy * 0.0024, -0.45, 0.45);
    });
    const end = (e) => {
      if (!this.dragging) return; this.dragging = false;
      if (e.pointerType !== 'mouse' && touchMode === 'walk') {
        const dy = e.clientY - sy; if (Math.abs(dy) > 40) this.step(dy < 0 ? 1 : -1);
      }
    };
    d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);

    window.addEventListener('keydown', (e) => {
      if (!this.enabled || e.defaultPrevented) return;
      if (e.target.closest?.('input, textarea, [role="dialog"]')) return;
      const k = e.key;
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(k)) { e.preventDefault(); this.step(1); }
      else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(k)) { e.preventDefault(); this.step(-1); }
      else if (k === 'Home') { e.preventDefault(); this.go(0); }
      else if (k === 'End') { e.preventDefault(); this.go(this.max); }
    });
  }

  lim() { return this.target > this.max + 0.5 ? N - 1 : this.max; }
  step(dir) { const c = Math.round(this.target); if (c > this.max) { if (dir < 0) this.go(this.max, { fade: true }); return; } this.go(THREE.MathUtils.clamp(c + dir, 0, this.max)); }

  /** Travel to a stop. Long or reduced-motion journeys cut through a dark fade. */
  go(i, { instant = false, fade = false } = {}) {
    i = THREE.MathUtils.clamp(i, 0, N - 1);
    const far = fade || Math.abs(i - this.p) > 2.2;
    if (instant) { this.p = this.target = i; this.dragYaw = this.dragPitch = 0; this.apply(); return; }
    if (far || prefs.reducedMotion) {
      this.onFade?.(true);
      clearTimeout(this._ft);
      this._ft = setTimeout(() => { this.p = this.target = i; this.dragYaw = this.dragPitch = 0; this.apply(); this.onFade?.(false); }, prefs.reducedMotion ? 160 : 380);
      this.idle = 0; return;
    }
    this.target = i; this.idle = 0;
  }

  update(dt) {
    this.idle += dt;
    // settle on the nearest composed view when the wheel rests
    if (this.idle > 0.32 && !this.dragging && Math.abs(this.target - Math.round(this.target)) > 0.001) {
      this.target += (Math.round(this.target) - this.target) * Math.min(1, dt * 4);
      if (Math.abs(this.target - Math.round(this.target)) < 0.002) this.target = Math.round(this.target);
    }
    const k = 1 - Math.exp(-dt * 2.6);
    this.p += (this.target - this.p) * k;
    if (Math.abs(this.target - this.p) < 0.0004) this.p = this.target;
    // gaze springs home when released
    if (!this.dragging) { const kb = 1 - Math.exp(-dt * 1.6); this.dragYaw -= this.dragYaw * kb; this.dragPitch -= this.dragPitch * kb; }
    const par = prefs.reducedMotion || prefs.coarse ? 0 : 1;
    this.yaw += ((this.dragYaw - this.hoverX * 0.045 * par) - this.yaw) * Math.min(1, dt * 5);
    this.pitch += ((this.dragPitch - this.hoverY * 0.03 * par) - this.pitch) * Math.min(1, dt * 5);
    this.apply();
    const s = this.stop; if (s !== this.lastStop) { this.lastStop = s; this.onStop?.(s); }
    return Math.abs(this.target - this.p) > 0.0005 || this.dragging || Math.abs(this.yaw) > 0.0005;
  }

  apply() {
    const t = this.p / (N - 1);
    this.posCurve.getPoint(t, this.camera.position);
    this.lookCurve.getPoint(t, this._look);
    // a barely-there walking bob while moving (none for reduced motion)
    const speed = Math.abs(this.target - this.p);
    if (!prefs.reducedMotion) this.camera.position.y += Math.sin(this.p * Math.PI * 2.0) * 0.012 * Math.min(1, speed * 4);
    this.camera.lookAt(this._look);
    this.camera.rotateOnWorldAxis(new THREE.Vector3(0, 1, 0), -this.yaw);
    this.camera.rotateX(-this.pitch);
  }
}
