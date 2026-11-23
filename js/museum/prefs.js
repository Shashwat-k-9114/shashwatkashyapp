/** Environment & preference detection, shared by every page. */
const mq = (q) => window.matchMedia(q);
export const prefs = {
  reducedMotion: mq('(prefers-reduced-motion: reduce)').matches,
  coarse: mq('(pointer: coarse)').matches,
  get compact() { return window.innerWidth < 820 || (this.coarse && window.innerWidth < 1100); },
};
mq('(prefers-reduced-motion: reduce)').addEventListener?.('change', (e) => { prefs.reducedMotion = e.matches; });

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch { return false; }
}
