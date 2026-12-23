// "Oddball Hand": the channel's own stroke font, drawn in code.
// Monoline caps with ink-ball terminals, tilted crossbars and a slight bounce per letter.
// Every glyph is a list of strokes, so text can be *written on* stroke by stroke (prog 0..1).
// Glyph space: cap height 10, y down, baseline y=10. Lowercase maps to caps.

const R = Math.PI / 180;
const arc = (cx, cy, rx, ry, a0, a1, n) => {
  n = n || Math.max(8, Math.round(Math.abs(a1 - a0) / 10));
  return Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * R; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
};
// Catmull-Rom through points -> dense polyline
const sm = (p, k = 8) => {
  const o = [];
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t;
      o.push([0, 1].map(d => 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3))); }
  }
  o.push(p[p.length - 1]); return o;
};
const cat = (...a) => a.flat();
const DOT = 'dot';   // a stroke [DOT, x, y] is an ink blob

export const GLYPHS = {
  A: [8, [[[0, 10], [4, 0], [8, 10]], [[1.7, 6.3], [6.5, 5.5]]]],
  B: [7, [[[0, 10], [0, 0]], cat([[0, 0], [3.4, 0]], arc(3.4, 2.4, 2.6, 2.4, -90, 90), [[3.4, 4.8], [0.2, 4.8]]), cat([[0.2, 4.8], [3.8, 4.8]], arc(3.8, 7.4, 3, 2.6, -90, 90), [[3.8, 10], [0, 10]])]],
  C: [8, [arc(4.6, 5, 4.6, 5, -48, -312)]],
  D: [8, [cat([[0, 0], [0, 10], [2.8, 10]], arc(2.8, 5, 5, 5, 90, -90), [[2.8, 0], [0, 0]])]],
  E: [6, [[[6, 0], [0, 0], [0, 10], [6.2, 10]], [[0, 5], [4.8, 4.3]]]],
  F: [6, [[[6.2, 0], [0, 0], [0, 10]], [[0, 5], [4.6, 4.3]]]],
  G: [8.6, [cat(arc(4.6, 5, 4.6, 5, -48, -355)), [[9.1, 5.8], [5.2, 5.8]]]],
  H: [7, [[[0, 0], [0, 10]], [[7, 0], [7, 10]], [[0, 5.5], [7, 4.5]]]],
  I: [0.6, [[[0.3, 0], [0.3, 10]]]],
  J: [5.6, [cat([[5.6, 0], [5.6, 7.2]], arc(2.8, 7.2, 2.8, 2.8, 0, 180))]],
  K: [7, [[[0, 0], [0, 10]], [[6.8, 0], [0, 6.4]], [[2.4, 4.4], [7.2, 10]]]],
  L: [5.6, [[[0, 0], [0, 10], [5.8, 10]]]],
  M: [9.4, [[[0, 10], [0.6, 0], [4.7, 7.4], [8.8, 0], [9.4, 10]]]],
  N: [7, [[[0, 10], [0, 0], [7, 10], [7, 0]]]],
  O: [9.4, [arc(4.7, 5, 4.7, 5, -90, 270, 48)]],
  P: [6.6, [cat([[0, 10], [0, 0], [3.8, 0]], arc(3.8, 2.7, 2.8, 2.7, -90, 90), [[3.8, 5.4], [0, 5.4]])]],
  Q: [9.4, [arc(4.7, 5, 4.7, 5, -90, 270, 48), [[5.6, 6.8], [9.8, 10.6]]]],
  R: [7, [cat([[0, 10], [0, 0], [3.8, 0]], arc(3.8, 2.7, 2.8, 2.7, -90, 90), [[3.8, 5.4], [0, 5.4]]), [[3, 5.4], [7.2, 10]]]],
  S: [6.6, [sm([[6.2, 1.3], [4.6, 0], [2, 0], [0.4, 1.5], [0.8, 3.6], [3.4, 4.9], [5.9, 6.3], [6.3, 8.6], [4.5, 10], [1.8, 10], [0, 8.5]])]],
  T: [7.4, [[[0, 0.3], [7.4, -0.3]], [[3.7, 0], [3.7, 10]]]],
  U: [7, [cat([[0, 0], [0, 6.5]], arc(3.5, 6.5, 3.5, 3.5, 180, 0), [[7, 6.5], [7, 0]])]],
  V: [8, [[[0, 0], [4, 10], [8, 0]]]],
  W: [11.4, [[[0, 0], [2.7, 10], [5.7, 2.4], [8.7, 10], [11.4, 0]]]],
  X: [7.4, [[[0, 0], [7.4, 10]], [[7.4, 0], [0, 10]]]],
  Y: [7.4, [[[0, 0], [3.7, 5.2]], [[7.4, 0], [3.7, 5.2], [3.7, 10]]]],
  Z: [7, [[[0, 0.2], [7, 0], [0, 10], [7.2, 9.8]]]],
  0: [7, [arc(3.5, 5, 3.5, 5, -90, 270, 44)]],
  1: [3.4, [[[0, 2.2], [3.2, 0], [3.2, 10]]]],
  2: [6.6, [cat(sm([[0.2, 2.3], [1.7, 0.3], [4.1, 0.1], [6.1, 1.9], [5.4, 4.7], [0, 10]]), [[6.8, 10]])]],
  3: [6.4, [sm([[0.2, 1.4], [2.4, 0], [5, 0.4], [5.6, 2.6], [3.3, 4.6], [2, 4.7]]), sm([[3.3, 4.7], [6, 6], [6.2, 8.6], [3.8, 10], [1.2, 9.8], [0, 8.4]])]],
  4: [7, [[[5.2, 10], [5.2, 0], [0, 7], [7.2, 7]]]],
  5: [6.6, [cat([[6.2, 0], [1, 0], [0.5, 4.5]], sm([[0.5, 4.5], [3, 3.8], [6, 5.4], [6.3, 8.2], [4.1, 10], [1.2, 9.8], [0, 8.6]]))]],
  6: [6.6, [sm([[5.5, 0.6], [3.3, 0], [1, 1.6], [0, 5.5], [0.6, 9], [3.3, 10], [5.9, 8.8], [6.1, 6.2], [3.5, 4.8], [1, 5.6], [0.2, 7]])]],
  7: [6.6, [[[0, 0], [6.6, 0], [2.4, 10]]]],
  8: [6.6, [arc(3.3, 2.5, 2.6, 2.5, 90, 450, 36), arc(3.3, 7.4, 3.2, 2.6, -90, 270, 36)]],
  9: [6.6, [arc(3.2, 3.2, 3, 3.2, 0, 360, 36), sm([[6.2, 3.2], [6, 7], [4, 10], [1, 9.6]])]],
  '?': [5.6, [sm([[0, 2.2], [1.2, 0.2], [3.6, 0], [5.4, 1.6], [5, 3.8], [2.8, 5.4], [2.7, 7.3]]), [DOT, 2.7, 9.8]]],
  '!': [0.8, [[[0.4, 0], [0.4, 7]], [DOT, 0.4, 9.8]]],
  '.': [0.8, [[DOT, 0.4, 9.8]]],
  ',': [1.2, [[[0.8, 9.2], [0, 11.4]]]],
  "'": [0.8, [[[0.4, 0], [0.4, 2.8]]]],
  '-': [4.4, [[[0, 5.7], [4.4, 5.2]]]],
  ':': [0.8, [[DOT, 0.4, 3.4], [DOT, 0.4, 9.8]]],
  '+': [5.4, [[[0, 5.6], [5.4, 5.3]], [[2.8, 2.8], [2.6, 8.2]]]],
  '%': [7.4, [[[6.6, 0.4], [0.8, 9.8]], arc(1.6, 2, 1.5, 1.9, 0, 360), arc(5.8, 8, 1.5, 1.9, 0, 360)]],
  '×': [5, [[[0, 3], [5, 9]], [[5, 3], [0, 9]]]],
  ' ': [4, []],
};

const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

// Layout: returns list of {strokes (in px), len} for every glyph, plus total width.
export function layout(str, size, { track = 0.55, seed = 1, bounce = 1 } = {}) {
  const k = size / 10, out = []; let x = 0, i = 0;
  for (const ch0 of str.toUpperCase()) {
    const g = GLYPHS[ch0] || GLYPHS['?']; const [w, strokes] = g; i++;
    const rot = (hash(seed * 31 + i) - 0.5) * 6 * R * bounce, dy = (hash(seed * 17 + i * 3) - 0.5) * 0.9 * k * bounce, sc = 1 + (hash(seed + i * 7) - 0.5) * 0.06 * bounce;
    const cx = w / 2, cy = 5, c = Math.cos(rot), s = Math.sin(rot);
    const tf = ([px, py]) => { const ux = (px - cx) * sc, uy = (py - cy) * sc; return [x + (cx + ux * c - uy * s) * k, (cy + ux * s + uy * c) * k + dy - 10 * k]; };
    for (const st of strokes) out.push(st[0] === DOT ? { dot: tf([st[1], st[2]]) } : { pts: st.map(tf) });
    x += (w + (ch0 === ' ' ? 0 : track * 10 * 0.42)) * k + (ch0 === ' ' ? 0 : track * k * 2);
  }
  for (const o of out) { o.len = 0; if (o.pts) for (let j = 1; j < o.pts.length; j++) o.len += Math.hypot(o.pts[j][0] - o.pts[j - 1][0], o.pts[j][1] - o.pts[j - 1][1]); else o.len = size * 0.15; }
  return { strokes: out, width: x - track * k * 2.4 };
}

// Draw text. (x,y) = baseline anchor. opts: size, color, weight (fraction of size), prog 0..1 (write-on),
// align 'left'|'center'|'right', outline (color) + outlineW, boil (int: re-rolls the hand wobble, e.g. floor(t*12)), seed.
// Look: chisel-nib contrast (strokes along the nib are thin, across it thick) + slightly swollen ball tips.
const NIB = -38 * R;
function resample(pts, step) {
  const o = [pts[0]]; let carry = 0;
  for (let j = 1; j < pts.length; j++) { const a = pts[j - 1], b = pts[j], l = Math.hypot(b[0] - a[0], b[1] - a[1]); let d = step - carry;
    while (d <= l) { o.push([a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]); d += step; } carry = l - (d - step); }
  const last = pts[pts.length - 1], q = o[o.length - 1]; if (Math.hypot(last[0] - q[0], last[1] - q[1]) > step * 0.3) o.push(last); return o;
}
function ribbon(ctx, P, Wd, grow, tips) {
  const n = P.length; if (n < 2) return;
  const L = [], Rt = [];
  for (let j = 0; j < n; j++) { const a = P[Math.max(0, j - 1)], b = P[Math.min(n - 1, j + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
    const h = Wd[j] / 2 + grow; L.push([P[j][0] - dy * h, P[j][1] + dx * h]); Rt.push([P[j][0] + dy * h, P[j][1] - dx * h]); }
  ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]); for (const q of L) ctx.lineTo(q[0], q[1]); for (let j = n - 1; j >= 0; j--) ctx.lineTo(Rt[j][0], Rt[j][1]); ctx.closePath(); ctx.fill();
  const cap = (j, k) => { ctx.beginPath(); ctx.arc(P[j][0], P[j][1], Wd[j] / 2 * k + grow, 0, 7); ctx.fill(); };
  cap(0, tips ? 1.18 : 1); cap(n - 1, tips ? 1.18 : 1);
}
export function drawText(ctx, str, x, y, o = {}) {
  const size = o.size || 60, wgt = (o.weight || 0.12) * size, L = layout(str, size, o);
  const ox = x - (o.align === 'center' ? L.width / 2 : o.align === 'right' ? L.width : 0);
  const total = L.strokes.reduce((a, s) => a + s.len, 0); let budget = total * (o.prog ?? 1);
  const boil = o.boil || 0, amp = size * 0.0045;
  const paths = [];
  L.strokes.forEach((s, si) => {
    if (budget <= 0) return;
    if (s.dot) { paths.push({ dot: [s.dot[0] + ox, s.dot[1] + y] }); budget -= s.len; return; }
    let P = resample(s.pts, size * 0.012), keep = P.length;
    if (budget < s.len) keep = Math.max(2, Math.round(P.length * budget / s.len));
    budget -= s.len; const full = keep === P.length; P = P.slice(0, keep);
    const ph = hash(si * 3.1 + boil * 9.7) * 6.28, ph2 = hash(si * 5.3 + boil * 4.1) * 6.28;
    P = P.map(([a, b], j) => [a + ox + Math.sin(j * 0.045 + ph) * amp, b + y + Math.sin(j * 0.038 + ph2) * amp]);
    // width from direction vs nib, smoothed
    let Wd = P.map((_, j) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)]; const th = Math.atan2(b[1] - a[1], b[0] - a[0]); return wgt * (0.5 + 0.75 * Math.abs(Math.sin(th - NIB))); });
    for (let it = 0; it < 3; it++) Wd = Wd.map((w, j) => (Wd[Math.max(0, j - 1)] + w * 2 + Wd[Math.min(Wd.length - 1, j + 1)]) / 4);
    paths.push({ P, Wd, full });
  });
  ctx.save();
  const passes = o.outline ? [[o.outline, (o.outlineW || size * 0.09) / 2], [o.color || '#1f2f8a', 0]] : [[o.color || '#1f2f8a', 0]];
  for (const [col, grow] of passes) {
    ctx.fillStyle = col;
    for (const p of paths) {
      if (p.dot) { ctx.beginPath(); ctx.arc(p.dot[0], p.dot[1], wgt * 0.72 + grow, 0, 7); ctx.fill(); continue; }
      ribbon(ctx, p.P, p.Wd, grow, true);
    }
  }
  ctx.restore();
  return L.width;
}
export const textWidth = (str, size, o = {}) => layout(str, size, o).width;
