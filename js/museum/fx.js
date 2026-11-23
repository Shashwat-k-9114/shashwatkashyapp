/**
 * FX — light that behaves like light, and a lens that behaves like a lens.
 * Scene → bloom (only HDR values above the threshold glow) → depth of field (only at rest, desktop) → tone map.
 * pulse() swells the bloom when you cross a threshold; focus() racks focus onto what you're looking at.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export class FX {
  constructor(renderer, scene, camera, { compact = false, reduced = false } = {}) {
    const pr = renderer.getPixelRatio(), rt = new THREE.WebGLRenderTarget(innerWidth * pr, innerHeight * pr, { type: THREE.HalfFloatType, samples: compact ? 0 : 4 });
    this.composer = new EffectComposer(renderer, rt);
    this.composer.addPass(new RenderPass(scene, camera));
    this.base = compact ? 0.6 : 0.68;
    this.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), this.base, 0.5, 0.95);
    this.composer.addPass(this.bloom);
    this.dofOK = !compact;
    if (this.dofOK) {
      this.bokeh = new BokehPass(scene, camera, { focus: 5, aperture: 0, maxblur: 0.008 }); this.bokeh.enabled = false; this.composer.addPass(this.bokeh);
      // the depth pass re-renders the scene: keep mirrors from re-rendering (and capturing the depth image) during it
      const render = this.bokeh.render.bind(this.bokeh), mirrors = [];
      this.bokeh.render = (...a) => { if (!mirrors.length) scene.traverse((o) => { if (o.isReflector) mirrors.push(o); }); const saved = mirrors.map((m) => m.onBeforeRender); mirrors.forEach((m) => (m.onBeforeRender = () => {})); render(...a); mirrors.forEach((m, i) => (m.onBeforeRender = saved[i])); };
      this.mirrors = mirrors;
    }
    this.composer.addPass(new OutputPass());
    this.compact = compact; this.reduced = reduced; this.surge = 0; this.ap = 0; this.apTarget = 0; this.focusD = 5; this.mode = 1;
  }
  setSize(w, h) { this.composer.setSize(w, h); if (this.compact) this.bloom.resolution.set(w / 2, h / 2); }
  /** Light swells through a doorway. */
  pulse(k = 1) { if (!this.reduced) this.surge = Math.max(this.surge, k); }
  /** Rack focus: on = settled at a view with something to look at. */
  focus(on, dist) { if (!this.dofOK) return; this.apTarget = on ? 0.0022 : 0; if (dist) this.focusD = dist; }
  setMode(dawn) { this.mode = dawn ? 0.45 : 1; this.bloom.threshold = dawn ? 1.15 : 0.95; }
  /** returns true while something is still easing (keeps the render loop awake) */
  step(dt) {
    let busy = false;
    if (this.surge > 0.001) { this.surge *= Math.exp(-dt * 1.8); busy = true; } else this.surge = 0;
    this.bloom.strength = this.base * this.mode * (1 + this.surge * 1.4);
    if (this.bokeh) {
      this.ap += (this.apTarget - this.ap) * Math.min(1, dt * 2.5); if (Math.abs(this.apTarget - this.ap) > 0.00002) busy = true;
      const u = this.bokeh.uniforms; u.aperture.value = this.ap; u.focus.value += (this.focusD - u.focus.value) * Math.min(1, dt * 4);
      this.bokeh.enabled = this.ap > 0.00005;
    }
    return busy;
  }
  render(dt) { this.composer.render(dt); }
}
