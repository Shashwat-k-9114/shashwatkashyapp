/**
 * Sound — OFF by default. Everything is synthesised with Web Audio (no audio files,
 * no licensing): a quiet room tone, a soft paper rustle and a low transition swell.
 * State persists per browser (try/catch: storage can be unavailable).
 */
let ctx = null, master = null, room = null, enabled = false;
const listeners = new Set();

function store(v) { try { localStorage.setItem('sk-sound', v ? '1' : '0'); } catch {} }

function noiseBuffer(seconds = 2, brown = true) {
  const len = ctx.sampleRate * seconds, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; } else d[i] = w;
  }
  return buf;
}

function ensure() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  // Room tone: filtered brown noise, very low — the hum of a quiet gallery
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(4, true); src.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  room = ctx.createGain(); room.gain.value = 0.22;
  src.connect(lp).connect(room).connect(master); src.start();
}

export const sound = {
  get on() { return enabled; },
  toggle() { this.set(!enabled); },
  set(v) {
    enabled = !!v;
    if (enabled) { ensure(); ctx.resume(); master.gain.setTargetAtTime(0.5, ctx.currentTime, 0.6); }
    else if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    store(enabled); listeners.forEach((f) => f(enabled));
  },
  onChange(f) { listeners.add(f); },
  /** room character: 0 = dry plaster, 1 = hushed night room */
  mood(m) { if (ctx && room) room.gain.setTargetAtTime(0.16 + m * 0.12, ctx.currentTime, 1.2); },
  paper() {
    if (!enabled || !ctx) return;
    const s = ctx.createBufferSource(); s.buffer = noiseBuffer(0.35, false);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2600; bp.Q.value = 0.7;
    const g = ctx.createGain(); const t = ctx.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 0.04); g.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    s.connect(bp).connect(g).connect(master); s.start(t);
  },
  /** a soft glass bell — the oculus light, a door found */
  chime() {
    if (!enabled || !ctx) return; const t = ctx.currentTime;
    [523.25, 783.99, 1046.5].forEach((f, i) => { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f; const g = ctx.createGain();
      g.gain.setValueAtTime(0, t + i * 0.09); g.gain.linearRampToValueAtTime(0.06 / (i + 1), t + i * 0.09 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 2.6);
      o.connect(g).connect(master); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 2.7); });
  },
  step() {
    if (!enabled || !ctx) return;
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 110;
    const g = ctx.createGain(); const t = ctx.currentTime;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.05, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    o.frequency.exponentialRampToValueAtTime(82, t + 1.4);
    o.connect(g).connect(master); o.start(t); o.stop(t + 1.5);
  },
};
