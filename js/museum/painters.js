/**
 * PAINTERS — every non-photographic exhibit is drawn from the data layer onto canvas:
 * interpretive wall panels, blueprints, catalogue cards, diplomas and boards.
 * One flow-layout engine (blocks stacked top-to-bottom with wrapping) serves them all.
 * Fonts: Cinzel (display) · Manrope (everything else) (loaded before painting).
 */

const THEMES = {
  navy:      { bg: '#0e1530', ink: '#ece6d8', mute: '#9aa3bd', accent: '#f0cf8e', line: 'rgba(140,165,255,.28)', blue: '#86a4ff', grid: null },
  blueprint: { bg: '#123076', ink: '#f2f5ff', mute: '#b7c6f5', accent: '#f0cf8e', line: 'rgba(220,230,255,.35)', blue: '#ffffff', grid: 'rgba(200,215,255,.10)' },
  paper:     { bg: '#f3eee3', ink: '#1d1a15', mute: '#6b6255', accent: '#9a6a14', line: 'rgba(40,30,10,.18)', blue: '#2c4fd6', grid: null },
  card:      { bg: '#f4efe2', ink: '#1f1c17', mute: '#6d6456', accent: '#b8321f', line: 'rgba(60,90,200,.22)', blue: '#2c4fd6', grid: 'ruled' },
  ivory:     { bg: '#f6f1e4', ink: '#211c12', mute: '#6d6352', accent: '#a37a2c', line: 'rgba(163,122,44,.45)', blue: '#2c4fd6', grid: null, border: 'diploma' },
  glass:     { bg: 'rgba(8,14,34,0.78)', ink: '#eef2ff', mute: '#9fb0dc', accent: '#f0cf8e', line: 'rgba(150,180,255,.30)', blue: '#9fb6ff', grid: null },
  holo:      { bg: 'rgba(0,0,0,0)', ink: '#eaf0ff', mute: '#a8bcf0', accent: '#ffd58a', line: 'rgba(140,170,255,.45)', blue: '#9fb6ff', grid: null },
  marble:    { bg: '#121214', ink: '#efe7d4', mute: '#a39a88', accent: '#e8c47f', line: 'rgba(232,196,127,.3)', blue: '#86a4ff', grid: null },
};

const F = { serif: 'Cinzel', sans: 'Manrope', mono: 'Manrope' };

function wrap(g, text, maxW) {
  const words = String(text).split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function spaced(g, text, x, y, px) { if ('letterSpacing' in g) { g.letterSpacing = px + 'px'; g.fillText(text, x, y); g.letterSpacing = '0px'; } else g.fillText(text, x, y); }

/**
 * paint({ w, h, theme, blocks }) → canvas. Units: px. Blocks:
 *  kicker · title · sub · text · bullets · flow · stats · chips · rule · timeline · matrix · rows · seal · spacer
 */
export function paint({ w = 1600, h = 1000, theme = 'navy', pad, scale = 1, blocks = [] }) {
  const T = THEMES[theme], c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); const P = pad ?? Math.round(w * 0.06); const W = w - P * 2; const u = (w / 1600) * scale; // scale unit
  g.clearRect(0, 0, w, h); g.fillStyle = T.bg; g.fillRect(0, 0, w, h);
  if (theme === 'glass') { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(120,150,255,.10)'); gr.addColorStop(0.3, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  if (T.grid === 'ruled') { g.strokeStyle = T.line; g.lineWidth = 1.5 * u; for (let y = P * 1.6; y < h - P * 0.4; y += 44 * u) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } g.strokeStyle = 'rgba(184,50,31,.45)'; g.beginPath(); g.moveTo(P * 0.7, 0); g.lineTo(P * 0.7, h); g.stroke(); }
  else if (T.grid) { g.strokeStyle = T.grid; g.lineWidth = 1; for (let x = 0; x < w; x += 40 * u) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 40 * u) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }
  if (T.border === 'diploma') { g.strokeStyle = T.accent; g.lineWidth = 6 * u; g.strokeRect(26 * u, 26 * u, w - 52 * u, h - 52 * u); g.lineWidth = 1.5 * u; g.strokeRect(40 * u, 40 * u, w - 80 * u, h - 80 * u); }
  if (theme === 'navy' || theme === 'marble') { g.strokeStyle = T.accent; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(18 * u, 60 * u); g.lineTo(18 * u, 18 * u); g.lineTo(60 * u, 18 * u); g.stroke(); }
  // light vignette for depth
  if (theme !== 'holo' && theme !== 'glass') { const vg = g.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75); vg.addColorStop(0, 'rgba(255,255,255,0.03)'); vg.addColorStop(1, 'rgba(0,0,0,0.12)'); g.fillStyle = vg; g.fillRect(0, 0, w, h); }

  let y = P; const center = blocks.center;
  const X = (tw) => (center ? (w - tw) / 2 : P);
  for (const b of blocks) {
    const s = (b.size || 1) * u;
    switch (b.t) {
      case 'kicker': { g.font = `700 ${26 * s}px ${F.mono}`; g.fillStyle = b.color || T.accent; const tx = b.text.toUpperCase(); const tw = g.measureText(tx).width + tx.length * 3 * s; spaced(g, tx, X(tw), y + 26 * s, 3 * s); y += 54 * s; break; }
      case 'title': { g.font = `500 ${92 * s}px ${F.serif}`; g.fillStyle = b.color || T.ink; for (const l of wrap(g, b.text, W)) { g.fillText(l, X(g.measureText(l).width), y + 80 * s); y += 88 * s; } y += 14 * s; break; }
      case 'sub': { g.font = `500 ${34 * s}px ${F.sans}`; g.fillStyle = b.color || T.blue; for (const l of wrap(g, b.text, W)) { g.fillText(l, X(g.measureText(l).width), y + 32 * s); y += 44 * s; } y += 10 * s; break; }
      case 'mono': { g.font = `700 ${24 * s}px ${F.mono}`; g.fillStyle = b.color || T.mute; for (const l of wrap(g, b.text.toUpperCase(), W)) { g.fillText(l, X(g.measureText(l).width), y + 24 * s); y += 34 * s; } y += 8 * s; break; }
      case 'text': { g.font = `${b.serif ? `400 ${40 * s}px ${F.serif}` : `400 ${29 * s}px ${F.sans}`}`; g.fillStyle = b.color || T.ink; for (const l of wrap(g, b.text, W)) { g.fillText(l, X(g.measureText(l).width), y + (b.serif ? 38 : 28) * s); y += (b.serif ? 50 : 42) * s; } y += 14 * s; break; }
      case 'bullets': { g.font = `400 ${27 * s}px ${F.sans}`; for (const it of b.items) { const ls = wrap(g, it, W - 40 * s); g.fillStyle = T.accent; g.fillRect(P, y + 19 * s, 22 * s, 2 * s); g.fillStyle = T.ink; ls.forEach((l, i) => g.fillText(l, P + 40 * s, y + 28 * s + i * 38 * s)); y += ls.length * 38 * s + 14 * s; } y += 6 * s; break; }
      case 'rule': { g.fillStyle = b.color || T.line; g.fillRect(P, y + 6 * s, W, 2 * s); y += 26 * s; break; }
      case 'spacer': y += (b.h || 20) * s; break;
      case 'chips': { g.font = `400 ${24 * s}px ${F.sans}`; let x = P; const hgt = 44 * s;
        for (const it of b.items) { const tw = g.measureText(it).width + 30 * s; if (x + tw > P + W) { x = P; y += hgt + 10 * s; }
          g.strokeStyle = T.line; g.lineWidth = 2 * s; roundRect(g, x, y, tw, hgt, hgt / 2); g.stroke(); g.fillStyle = T.ink; g.fillText(it, x + 15 * s, y + 30 * s); x += tw + 10 * s; }
        y += hgt + 22 * s; break; }
      case 'flow': { // boxes and arrows, wrapping to new rows
        g.font = `700 ${24 * s}px ${F.mono}`; const bh = 60 * s, gap = 46 * s; let x = P; const rows = [[]];
        for (const st of b.items) { const bw = g.measureText(st).width + 36 * s; if (x + bw > P + W && rows.at(-1).length) { rows.push([]); x = P; } rows.at(-1).push([st, bw, x]); x += bw + gap; }
        rows.forEach((row, ri) => { row.forEach(([st, bw, bx], i) => {
          const last = ri === rows.length - 1 && i === row.length - 1;
          g.fillStyle = theme === 'blueprint' ? 'rgba(10,30,90,.55)' : 'rgba(0,0,0,.04)'; g.fillRect(bx, y, bw, bh);
          g.strokeStyle = last ? T.accent : T.line; g.lineWidth = (last ? 3 : 2) * s; g.strokeRect(bx, y, bw, bh);
          g.fillStyle = last ? T.accent : T.ink; g.fillText(st, bx + 18 * s, y + 39 * s);
          if (i < row.length - 1) { const ax = bx + bw + 6 * s, ay = y + bh / 2; g.strokeStyle = T.blue; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + gap - 14 * s, ay); g.stroke(); g.beginPath(); g.moveTo(ax + gap - 14 * s, ay - 7 * s); g.lineTo(ax + gap - 4 * s, ay); g.lineTo(ax + gap - 14 * s, ay + 7 * s); g.fill(); }
        }); y += bh + 26 * s; });
        if (b.caption) { g.font = `700 ${20 * s}px ${F.mono}`; g.fillStyle = T.mute; g.fillText(b.caption.toUpperCase(), P, y + 10 * s); y += 36 * s; }
        y += 10 * s; break; }
      case 'stats': { const n = b.items.length, cw = W / n;
        b.items.forEach(([v, l], i) => { const x = P + i * cw; g.fillStyle = T.line; g.fillRect(x, y, cw - 24 * s, 2 * s);
          g.font = `400 ${(b.big ? 112 : 84) * s}px ${F.serif}`; g.fillStyle = b.color || T.accent; g.fillText(v, x, y + (b.big ? 112 : 88) * s);
          g.font = `700 ${21 * s}px ${F.mono}`; g.fillStyle = T.mute; wrap(g, l.toUpperCase(), cw - 30 * s).forEach((ln, k) => g.fillText(ln, x, y + (b.big ? 150 : 124) * s + k * 28 * s)); });
        y += (b.big ? 210 : 180) * s; break; }
      case 'timeline': { const n = b.items.length, cw = W / (n - 1 || 1); g.strokeStyle = T.accent; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(P, y + 20 * s); g.lineTo(P + W, y + 20 * s); g.stroke();
        b.items.forEach(([d, r], i) => { const x = P + i * cw; g.beginPath(); g.arc(x, y + 20 * s, 12 * s, 0, 7); g.fillStyle = i === n - 1 ? T.accent : T.bg; g.fill(); g.stroke();
          g.textAlign = i === 0 ? 'left' : i === n - 1 ? 'right' : 'center'; g.font = `700 ${22 * s}px ${F.mono}`; g.fillStyle = T.mute; g.fillText(d.toUpperCase(), x, y + 74 * s);
          g.font = `500 ${28 * s}px ${F.sans}`; g.fillStyle = T.ink; g.fillText(r, x, y + 112 * s); g.textAlign = 'left'; });
        y += 150 * s; break; }
      case 'rows': { // two-column rows: label | text  (e.g. earlier experience, writing)
        for (const [k, v, sub] of b.items) { g.font = `700 ${22 * s}px ${F.mono}`; g.fillStyle = T.accent; const kl = wrap(g, k.toUpperCase(), W * 0.28);
          kl.forEach((l, i) => g.fillText(l, P, y + 26 * s + i * 30 * s));
          if (sub) { g.font = `700 ${19 * s}px ${F.mono}`; g.fillStyle = T.mute; g.fillText(sub.toUpperCase(), P, y + 26 * s + kl.length * 30 * s); }
          g.font = `${b.serif ? `400 ${36 * s}px ${F.serif}` : `400 ${27 * s}px ${F.sans}`}`; g.fillStyle = T.ink; const vl = wrap(g, v, W * 0.68);
          vl.forEach((l, i) => g.fillText(l, P + W * 0.32, y + 28 * s + i * (b.serif ? 44 : 38) * s));
          y += Math.max(kl.length * 30 + (sub ? 30 : 0), vl.length * (b.serif ? 44 : 38)) * s + 22 * s; g.fillStyle = T.line; g.fillRect(P, y - 10 * s, W, 1.5 * s); }
        y += 6 * s; break; }
      case 'matrix': { const cols = b.cols, cw0 = W * 0.42, cw = (W - cw0) / cols.length;
        g.font = `700 ${20 * s}px ${F.mono}`; g.fillStyle = T.mute; cols.forEach((cName, i) => { g.textAlign = 'center'; g.fillText(cName.toUpperCase(), P + cw0 + cw * i + cw / 2, y + 22 * s); }); g.textAlign = 'left'; y += 44 * s;
        for (const r of b.rows) { g.fillStyle = T.line; g.fillRect(P, y, W, 1.5 * s); g.font = `500 ${26 * s}px ${F.sans}`; g.fillStyle = T.ink; const rl = wrap(g, r.role, cw0 - 20 * s); rl.forEach((l, i) => g.fillText(l, P, y + 36 * s + i * 34 * s));
          r.on.forEach((o, i) => { const cx = P + cw0 + cw * i + cw / 2, cy = y + 30 * s; g.beginPath(); g.arc(cx, cy, 10 * s, 0, 7); if (o) { g.fillStyle = T.accent; g.shadowColor = T.accent; g.shadowBlur = 14 * s; g.fill(); g.shadowBlur = 0; } else { g.strokeStyle = T.mute; g.lineWidth = 2 * s; g.stroke(); } });
          y += Math.max(1, rl.length) * 34 * s + 26 * s; }
        break; }
      case 'seal': { const r = 70 * s, cx = w - P - r, cy = P + r; g.strokeStyle = T.accent; g.lineWidth = 3 * s; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
        for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78); g.lineTo(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92); g.stroke(); }
        g.font = `700 ${22 * s}px ${F.mono}`; g.fillStyle = T.accent; g.textAlign = 'center'; g.fillText(b.text || 'SK', cx, cy + 8 * s); g.textAlign = 'left'; break; }
      case 'footer': { g.font = `700 ${21 * s}px ${F.mono}`; g.fillStyle = T.mute; g.fillText(b.text.toUpperCase(), P, h - P * 0.7); break; }
    }
  }
  c.flowH = y + P * 0.8;
  return c;
}
/** Paint once tall, measure, and repaint at the height the content needs. */
export function paintFit(o) { const probe = paint({ ...o, h: o.w * 3 }); return paint({ ...o, h: Math.max(o.minH || 0, Math.ceil(probe.flowH)) }); }
function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/** Spine texture for a book on the shelf. */
export function spine(title, color, ink = '#f3e9cf') {
  const c = document.createElement('canvas'); c.width = 128; c.height = 1024; const g = c.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, 128, 1024);
  g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 0, 10, 1024); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(118, 0, 10, 1024);
  g.strokeStyle = ink; g.lineWidth = 2; g.strokeRect(14, 40, 100, 944);
  g.save(); g.translate(78, 512); g.rotate(Math.PI / 2); g.fillStyle = ink; g.font = `400 54px ${F.serif}`; g.textAlign = 'center'; g.fillText(title, 0, 0); g.restore();
  return c;
}

/**
 * POSTER — the in-hall voice. Cinema first, text later: a spaced kicker, a serif title fitted to the board,
 * a gold rule, one subtitle, then at most a few large lines or big numerals, and an invitation to open.
 * The full record lives in the close look (detail.js). Sizes come from the board itself so a 0.8 m card and
 * a 2.7 m monolith read alike from their viewing distance.
 * p = { kicker, title, sub, lines:[str|[k,v]], stats:[[value,label]], foot }
 */
const POSTER = {
  glass:  { bg: 'rgba(6,10,28,0.70)', ink: '#ffffff', sub: '#c9d6ff', mute: '#93a2cc', accent: '#f6d596', rule: 'rgba(246,213,150,.85)', glow: 'rgba(170,195,255,.35)' },
  holo:   { bg: 'rgba(0,0,0,0)', ink: '#ffffff', sub: '#d2ddff', mute: '#a8bcf0', accent: '#ffd58a', rule: 'rgba(255,213,138,.9)', glow: 'rgba(150,180,255,.55)' },
  marble: { bg: '#0e0e12', ink: '#fbf3e2', sub: '#e8cf9a', mute: '#a99f8b', accent: '#f0c877', rule: 'rgba(240,200,119,.8)', glow: 'rgba(240,200,119,.35)' },
  ivory:  { bg: '#f5efe0', ink: '#1c170d', sub: '#5b4a28', mute: '#7b6f58', accent: '#a37a2c', rule: 'rgba(163,122,44,.8)', glow: null, border: true },
  paper:  { bg: '#f3eee3', ink: '#17140f', sub: '#4f463a', mute: '#776d5e', accent: '#9a6a14', rule: 'rgba(154,106,20,.75)', glow: null },
  card:   { bg: '#f4efe2', ink: '#17140f', sub: '#3c4f9e', mute: '#776d5e', accent: '#b8321f', rule: 'rgba(184,50,31,.7)', glow: null },
};
export function poster({ w = 1000, h = 1400, theme = 'glass', p, align = 'left', valign = 'center', k = 1 }) {
  const T = POSTER[theme] || POSTER.glass, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const U = (Math.sqrt(w * h) / 1000) * k, P = Math.round(Math.min(w, h) * 0.085), W = w - P * 2;
  g.clearRect(0, 0, w, h); g.fillStyle = T.bg; g.fillRect(0, 0, w, h);
  if (theme === 'glass') { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(140,170,255,.16)'); gr.addColorStop(0.35, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(240,200,120,.06)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
  if (T.border) { g.strokeStyle = T.accent; g.lineWidth = 5 * U; g.strokeRect(22 * U, 22 * U, w - 44 * U, h - 44 * U); g.lineWidth = 1.5 * U; g.strokeRect(36 * U, 36 * U, w - 72 * U, h - 72 * U); }
  const X = (tw) => (align === 'center' ? (w - tw) / 2 : P);
  const track = (px) => { if ('letterSpacing' in g) g.letterSpacing = px + 'px'; };
  const ops = []; let y = 0; // measure, then draw centred
  const wide = Math.max(1, Math.min(1.75, (w / h) / 1.25)), K = 30 * U * wide, S = 46 * U * wide, L = 40 * U * wide, N = 132 * U;
  if (p.kicker) { const t = p.kicker.toUpperCase(); let kk = K; do { g.font = `700 ${kk}px ${F.mono}`; track(kk * 0.16); } while (g.measureText(t).width > W && (kk *= 0.92) > K * 0.5); const tw = g.measureText(t).width; ops.push([y, () => { g.font = `700 ${kk}px ${F.mono}`; track(kk * 0.16); g.fillStyle = T.accent; g.fillText(t, X(tw), 0); }]); y += K * 2.1; track(0); }
  if (p.title) { // fit: largest size that keeps the title within maxLines and the width
    const maxL = p.titleLines || 3; let s = Math.min(170 * U, W * 0.17), lines;
    for (; s > 44 * U; s *= 0.94) { g.font = `500 ${s}px ${F.serif}`; lines = wrap(g, p.title, W); if (lines.length <= maxL && lines.every((l) => g.measureText(l).width <= W)) break; }
    const size = s, ls = lines.slice();
    ls.forEach((l, i) => { const tw = (g.font = `500 ${size}px ${F.serif}`, g.measureText(l).width); ops.push([y + size * 0.86 + i * size * 1.12, () => { g.font = `500 ${size}px ${F.serif}`; if (T.glow) { g.shadowColor = T.glow; g.shadowBlur = size * 0.35; } g.fillStyle = T.ink; g.fillText(l, X(tw), 0); g.shadowBlur = 0; }]); });
    y += size * (ls.length * 1.12) + size * 0.2;
  }
  if (p.title && (p.sub || p.lines || p.stats)) { const rw = 90 * U; ops.push([y + 14 * U, () => { g.fillStyle = T.rule; g.fillRect(align === 'center' ? (w - rw) / 2 : P, 0, rw, 3 * U); }]); y += 46 * U; }
  if (p.sub) { const SS = S * 0.82; g.font = `500 ${SS}px ${F.sans}`; const ls = wrap(g, p.sub, W); ls.forEach((l, i) => { const tw = g.measureText(l).width; ops.push([y + SS * 0.9 + i * SS * 1.4, () => { g.font = `500 ${SS}px ${F.sans}`; g.fillStyle = T.sub; g.fillText(l, X(tw), 0); }]); }); y += ls.length * SS * 1.4 + 26 * U; }
  if (p.lines) {
    for (const ln of p.lines) {
      const [k, v] = Array.isArray(ln) ? ln : [null, ln];
      if (k) { const kk = k.toUpperCase(); ops.push([y + K * 0.9, () => { g.font = `700 ${K * 0.92}px ${F.mono}`; track(K * 0.2); g.fillStyle = T.accent; g.fillText(kk, P, 0); track(0); }]); y += K * 1.5; }
      g.font = `400 ${L}px ${F.sans}`; const ls = wrap(g, v, W - (k ? 0 : 34 * U));
      ls.forEach((l, i) => ops.push([y + L * 0.85 + i * L * 1.25, () => { g.font = `400 ${L}px ${F.sans}`; g.fillStyle = T.ink; if (!k && i === 0) { g.fillStyle = T.accent; g.beginPath(); g.arc(P + 7 * U, -L * 0.3, 6 * U, 0, 7); g.fill(); g.fillStyle = T.ink; } g.fillText(l, P + (k ? 0 : 34 * U), 0); }]));
      y += ls.length * L * 1.25 + 22 * U;
    }
  }
  if (p.stats) {
    const cols = p.stats.length > 2 && w / h < 2 ? 2 : p.stats.length, cw = W / cols; let row = 0;
    const n = Math.min(N, (cw * 0.9) / Math.max(...p.stats.map(([v]) => String(v).length * 0.52)));
    p.stats.forEach(([v, l], i) => { const cx = P + (i % cols) * cw, ry = y + Math.floor(i / cols) * (n * 1.65); row = Math.floor(i / cols);
      ops.push([ry + n * 0.85, () => { g.font = `500 ${n}px ${F.serif}`; if (T.glow) { g.shadowColor = T.glow; g.shadowBlur = n * 0.3; } g.fillStyle = T.accent; g.fillText(v, cx, 0); g.shadowBlur = 0; }]);
      g.font = `700 ${K * 0.8}px ${F.mono}`; const lls = wrap(g, String(l).toUpperCase(), cw * 0.86);
      lls.forEach((ll, li) => ops.push([ry + n * 0.85 + K * 1.5 + li * K * 1.05, () => { g.font = `700 ${K * 0.8}px ${F.mono}`; track(K * 0.12); g.fillStyle = T.mute; g.fillText(ll, cx, 0); track(0); }])); });
    y += (row + 1) * n * 1.65 + K * 0.6;
  }
  const footH = p.foot === false ? 0 : 70 * U;
  if (y > h - P * 2 - footH && k > 0.55) return poster({ w, h, theme, p, align, valign, k: k * 0.9 });
  const top = valign === 'top' ? P : Math.max(P, (h - footH - y) / 2);
  for (const [yy, fn] of ops) { g.save(); g.translate(0, top + yy); fn(); g.restore(); }
  if (p.foot !== false) { const t = (p.foot || '◇  Open the record').toUpperCase(); g.font = `700 ${K * 0.8}px ${F.mono}`; track(K * 0.16); const tw = g.measureText(t).width; g.fillStyle = T.mute; g.fillText(t, align === 'center' ? (w - tw) / 2 : P, h - P * 0.7); track(0); }
  c.flowH = top + y + P; return c;
}
