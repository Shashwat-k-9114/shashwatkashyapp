/**
 * Sound — OFF by default; synthesised with Web Audio (no files, no licences).
 * A slow "choir of light": an open-fifth pad (A2 · E3 · B3 · C#4) through a breathing low-pass,
 * whose brightness shifts with each chapter.
 */
let ctx, master, filter, on = false; const fns = new Set();
function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0;
  filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900; filter.Q.value = 0.6;
  filter.connect(master).connect(ctx.destination);
  [110, 164.81, 246.94, 277.18].forEach((f, i) => [-6, 6].forEach((det) => {
    const o = ctx.createOscillator(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = det;
    const g = ctx.createGain(); g.gain.value = [0.09, 0.06, 0.035, 0.025][i];
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + i * 0.03; const lg = ctx.createGain(); lg.gain.value = g.gain.value * 0.6;
    lfo.connect(lg).connect(g.gain); o.connect(g).connect(filter); o.start(); lfo.start();
  }));
}
export const sound = {
  get on() { return on; },
  toggle() { this.set(!on); },
  set(v) { on = v; if (on) { if (!ctx) build(); ctx.resume(); master.gain.setTargetAtTime(0.35, ctx.currentTime, 1.2); } else if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.3); fns.forEach((f) => f(on)); },
  onChange(f) { fns.add(f); },
  mood(scene) { if (ctx) filter.frequency.setTargetAtTime(500 + (scene % 9) * 160, ctx.currentTime, 2); },
};
