import drawings from '@/data/drawings.json'
import { doodles } from './doodles'
import { TrailMascot } from '@/world/trail'

export interface Drawing { name: string; ai: number | null; s: number[][] }
export const DRAWINGS = drawings as Drawing[]
type C = CanvasRenderingContext2D
export interface Pointer { x: number; y: number; on: boolean }
export interface Scene { draw(c: C, w: number, h: number, t: number, p: Pointer): void; tap?(x: number, y: number, w: number, h: number): void; still: number }

export const INK = '#15171c', SOFT = '#6a7080', LINE = '#d5d9e2', BLUE = '#2440d8', YELLOW = '#ffd23f', RED = '#e0452f', GREEN = '#14915f'
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x) }
const seeded = (s: number) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
const font = (c: C, px: number, weight = 500) => { c.font = `${weight} ${px}px Figtree, system-ui, sans-serif` }

const lengths = new WeakMap<Drawing, number>()
export const inkOf = (d: Drawing) => {
  let n = lengths.get(d)
  if (n === undefined) { n = 0; for (const s of d.s) for (let i = 2; i < s.length; i += 2) n += Math.hypot(s[i] - s[i - 2], s[i + 1] - s[i - 1]); lengths.set(d, n) }
  return n
}
/** Draws the first `part` (0..1) of a drawing's ink into a size x size box. Returns where the pen is. */
export function sketch(c: C, d: Drawing, x: number, y: number, size: number, part: number, color = INK, width = 2.6) {
  let left = inkOf(d) * clamp(part); const k = size / 256; let px = 0, py = 0
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = c.lineJoin = 'round'
  for (const s of d.s) {
    if (left <= 0) break
    c.beginPath(); px = x + s[0] * k; py = y + s[1] * k; c.moveTo(px, py)
    for (let i = 2; i < s.length && left > 0; i += 2) {
      const dx = s[i] - s[i - 2], dy = s[i + 1] - s[i - 1], l = Math.hypot(dx, dy) || 1e-6, f = Math.min(1, left / l); left -= l
      px = x + (s[i - 2] + dx * f) * k; py = y + (s[i - 1] + dy * f) * k; c.lineTo(px, py)
    }
    c.stroke()
  }
  return [px, py] as const
}

/** The hero: a sheet of the model's drawings. Tap one and the model draws something else there. */
export function sheet(): Scene {
  let next = 9; const cells = Array.from({ length: 9 }, (_, i) => ({ d: i, born: -1 })); let now = 0
  const grid = (w: number, h: number) => { const cols = w > h * 1.6 ? 5 : 3, rows = cols === 5 ? 1 : 3, s = Math.min(w / cols, h / rows); return { cols, rows, s, ox: (w - cols * s) / 2, oy: (h - rows * s) / 2 } }
  return {
    still: 60,
    draw(c, w, h, t, p) {
      now = t; const g = grid(w, h)
      for (let i = 0; i < g.cols * g.rows; i++) {
        const cell = cells[i]; if (cell.born < 0) cell.born = t + 0.15 + i * 0.35
        const x = g.ox + (i % g.cols) * g.s, y = g.oy + Math.floor(i / g.cols) * g.s, over = p.on && p.x > x && p.x < x + g.s && p.y > y && p.y < y + g.s
        const part = (t - cell.born) / 2.6; if (part <= 0) continue
        const [px, py] = sketch(c, DRAWINGS[cell.d], x + g.s * 0.06, y + g.s * 0.06, g.s * 0.88, part, over ? BLUE : INK, Math.max(2, g.s / 62))
        if (part < 1) { c.fillStyle = BLUE; c.beginPath(); c.arc(px, py, 4, 0, 7); c.fill() }
      }
    },
    tap(x, y, w, h) {
      const g = grid(w, h), i = Math.floor((x - g.ox) / g.s) + g.cols * Math.floor((y - g.oy) / g.s)
      if (x < g.ox || x > g.ox + g.cols * g.s || !cells[i]) return
      while (cells.some((q) => q.d === next % DRAWINGS.length)) next++
      cells[i] = { d: next++ % DRAWINGS.length, born: now }
    },
  }
}

/** Cohesity: one API, five systems. Point at one to send work its way. */
function integrations(): Scene {
  const names = ['ServiceNow', 'Splunk', 'Terraform', 'VMware VCF', 'HPE Morpheus']
  return {
    still: 2.4,
    draw(c, w, h, t, p) {
      const cx = w * 0.2, cy = h / 2; let hot = -1; const y = (i: number) => h * (0.12 + 0.19 * i)
      if (p.on) names.forEach((_, i) => { if (Math.abs(p.y - y(i)) < h * 0.095) hot = i })
      names.forEach((n, i) => {
        const ex = w * 0.6, ey = y(i), mx = (cx + ex) / 2, at = (u: number) => { const v = 1 - u; return [v * v * v * cx + 3 * v * v * u * mx + 3 * v * u * u * mx + u * u * u * ex, v * v * v * cy + 3 * v * v * u * cy + 3 * v * u * u * ey + u * u * u * ey] }
        c.strokeStyle = hot === i ? BLUE : LINE; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); c.bezierCurveTo(mx, cy, mx, ey, ex, ey); c.stroke()
        for (let k = 0; k < (hot === i ? 4 : 1); k++) { const u = (t * 0.42 + i * 0.37 + k / 4) % 1, [x, yy] = at(ease(u)); c.fillStyle = BLUE; c.globalAlpha = Math.min(1, u * 8, (1 - u) * 8); c.beginPath(); c.arc(x, yy, 4.5, 0, 7); c.fill(); c.globalAlpha = 1 }
        c.fillStyle = hot === i ? BLUE : INK; font(c, 15, 600); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(n, ex + 12, ey + 1)
      })
      c.fillStyle = INK; c.beginPath(); c.roundRect(cx - 48, cy - 21, 96, 42, 8); c.fill()
      c.fillStyle = '#fff'; font(c, 15, 700); c.textAlign = 'center'; c.fillText('Cohesity', cx, cy + 1)
    },
  }
}

/** BNY: the model reads a check, gets one field wrong, and a person fixes it. */
function check(): Scene {
  return {
    still: 7.2,
    draw(c, w, h, time) {
      const t = time % 8.5, W = Math.min(w * 0.92, h * 1.62), H = W * 0.5, x = (w - W) / 2, y = (h - H) / 2 - 10, u = W / 400
      c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.roundRect(x, y, W, H, 6); c.fill(); c.stroke()
      const f: [string, string, number, number, number, number][] = [['Date', '14 March', 268, 18, 112, 0.9], ['Pay to', 'Asha Traders', 18, 66, 214, 1.7], ['Amount', '$1,250.00', 268, 66, 112, 1.7], ['Memo', 'Invoice 88', 18, 132, 150, 2.7]]
      c.textBaseline = 'alphabetic'; c.textAlign = 'left'
      const wrong = t > 1.7 && t < 5.2
      f.forEach(([label, text, fx, fy, fw, at], i) => {
        const X = x + fx * u, Y = y + fy * u, seen = t > at, bad = i === 2 && wrong, fixed = i === 2 && t >= 5.2
        c.fillStyle = SOFT; font(c, 11 * u + 1); c.fillText(label, X, Y + 8 * u)
        c.fillStyle = INK; c.font = `italic 500 ${19 * u}px "Bradley Hand", "Segoe Print", Figtree, cursive`; c.fillText(text, X, Y + 32 * u)
        c.strokeStyle = LINE; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, Y + 39 * u); c.lineTo(X + fw * u, Y + 39 * u); c.stroke()
        if (seen) { c.strokeStyle = bad ? RED : fixed ? GREEN : BLUE; c.lineWidth = 2; c.beginPath(); c.roundRect(X - 6, Y + 12 * u, fw * u + 8, 28 * u, 4); c.stroke() }
      })
      c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(x + (262 + i * 2.6) * u, y + (160 + Math.sin(i * 0.75) * (9 - i * 0.16)) * u); c.stroke()
      if (t < 3) { const sy = y + H * clamp(t / 2.9); c.fillStyle = BLUE; c.globalAlpha = 0.12; c.fillRect(x, sy - 24 * u, W, 24 * u); c.globalAlpha = 1; c.fillRect(x, sy, W, 2) }
      const say = t < 3 ? 'The model reads the check' : t < 5.2 ? 'It read that 1 as a 7. The low score flags it' : 'A person corrects it, and the fix tunes the prompts'
      c.fillStyle = t < 3 ? BLUE : t < 5.2 ? RED : GREEN; font(c, 14.5, 600); c.textAlign = 'center'; c.fillText(say, w / 2, y + H + 30)
      if (t > 3.6 && t < 6.6) { const k = ease((t - 3.6) / 1.4), X = x + W * (1.02 - 0.1 * k), Y = y + H * (1 - 0.38 * k); c.fillStyle = INK; c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, Y); c.lineTo(X, Y + 19); c.lineTo(X + 5, Y + 14.5); c.lineTo(X + 9, Y + 22); c.lineTo(X + 12, Y + 20.5); c.lineTo(X + 8.5, Y + 13.5); c.lineTo(X + 14.5, Y + 13); c.closePath(); c.fill(); c.stroke() }
    },
  }
}

/** ThoughtSpot: a storm of log lines folds into a few groups, and the odd one out is left standing. */
function logs(): Scene {
  const r = seeded(7), G = [[0.17, 0.32], [0.4, 0.68], [0.63, 0.3], [0.84, 0.66]]
  const dots = Array.from({ length: 420 }, (_, i) => { const a = i * 2.39996, q = Math.sqrt(i / 420) * 0.13; return { x: 0.04 + r() * 0.92, y: 0.05 + r() * 0.82, g: i % 4, a, q, d: r() * 0.8, w: r() * 7 } })
  return {
    still: 4.6,
    draw(c, w, h, time) {
      const t = time % 8, k = (d: number) => ease((t - 1 - d) / 1.5) * (1 - ease((t - 6.7) / 1))
      dots.forEach((d, i) => {
        const e = k(d.d), [gx, gy] = G[d.g], jx = Math.sin(time * 1.3 + d.w) * 3 * (1 - e), odd = i === 137
        const tx = odd ? 0.5 : gx, ty = odd ? 0.12 : gy, q = odd ? 0 : d.q * h * 0.95
        const x = (d.x * (1 - e) + tx * e) * w + Math.cos(d.a) * q * e + jx, y = (d.y * (1 - e) + ty * e) * h * 0.94 + Math.sin(d.a) * q * e
        c.fillStyle = odd && e > 0.5 ? RED : i % 4 === 0 ? BLUE : i % 4 === 1 ? '#8492ee' : i % 4 === 2 ? '#9aa1b1' : '#3a4050'
        c.beginPath(); c.arc(x, y, odd ? 2.6 + 6 * e : 2.6, 0, 7); c.fill()
      })
      const e = k(0.8); font(c, 14.5, 600); c.textAlign = 'center'; c.textBaseline = 'alphabetic'
      c.globalAlpha = e; c.fillStyle = RED; c.textAlign = 'left'; c.fillText('the one that matters', w * 0.5 + 16, h * 0.113 + 5); c.globalAlpha = 1
    },
  }
}

/** PlusCash: from identity check to first investment. */
function steps(): Scene {
  const S = ['Identity check', 'KYC approved', 'Account opened', 'First fund bought']
  return {
    still: 5.4,
    draw(c, w, h, time) {
      const t = time % 7, x = w * 0.3, y = (i: number) => h * (0.17 + i * 0.22); c.lineWidth = 3; c.lineCap = 'round'
      c.strokeStyle = LINE; c.beginPath(); c.moveTo(x, y(0)); c.lineTo(x, y(3)); c.stroke()
      const go = clamp((t - 0.4) / 4) * 3; c.strokeStyle = BLUE; c.beginPath(); c.moveTo(x, y(0)); c.lineTo(x, y(0) + (y(3) - y(0)) * go / 3); c.stroke()
      S.forEach((s, i) => {
        const e = ease((t - 0.4 - i * 4 / 3) / 0.35 + 0.01), on = t > 0.4 + i * 4 / 3
        c.fillStyle = on ? BLUE : '#fff'; c.strokeStyle = on ? BLUE : LINE; c.beginPath(); c.arc(x, y(i), 13 + 4 * Math.sin(e * Math.PI), 0, 7); c.fill(); c.stroke()
        if (on) { c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x - 5, y(i)); c.lineTo(x - 1.5, y(i) + 4); c.lineTo(x + 5.5, y(i) - 4.5); c.stroke() }
        c.fillStyle = on ? INK : SOFT; font(c, 16, 600); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(s, x + 32, y(i) + 1)
      })
    },
  }
}

/** ThinkTrail: Trail watches the pointer. Tap to change what you're doing. */
function trail(): Scene {
  const M: [string, string][] = [['idle', 'Hi, I’m Trail. Tap me.'], ['watching', 'Recording your session'], ['focused', 'On goal. Trail is meditating'], ['suspicious', 'Hmm. Is this part of the plan?'], ['angry', 'You’ve drifted. Back to your goal?'], ['happy', 'Nicely done. Here are your flashcards'], ['asleep', 'Paused. Trail is resting']]
  let i = 0, at = -9, now = 0
  return {
    still: 1,
    draw(c, w, h, t, p) {
      now = t; const X = w / 2, Y = h * 0.44, R = Math.min(w, h) * 0.25
      TrailMascot.draw(c, X, Y + Math.max(0, 1 - (t - at) * 4) * 5, { r: R, mood: M[i][0], t: t * 1000, look: p.on ? Math.atan2(p.y - Y, p.x - X) : null, blink: t % 4.2 < 0.13, squish: Math.max(0, 0.14 - (t - at) * 0.5) })
      c.fillStyle = INK; font(c, 16, 600); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(M[i][1], X, h * 0.89)
    },
    tap() { i = (i + 1) % M.length; at = now },
  }
}

/** The paper: a cautious agent settles on the near hill, a risk-seeking one keeps jumping until it finds the tall one. */
function risk(): Scene {
  const f = (x: number) => 0.34 * Math.exp(-((x - 0.24) ** 2) / 0.009) + 0.78 * Math.exp(-((x - 0.8) ** 2) / 0.0042) + 0.03
  const hops = [0.1, 0.2, 0.13, 0.3, 0.19, 0.42, 0.27, 0.57, 0.38, 0.7, 0.8]
  return {
    still: 8.2,
    draw(c, w, h, time) {
      const t = time % 10, base = h * 0.84, H = h * 0.76, px = (x: number) => w * (0.04 + 0.92 * x), py = (x: number) => base - f(x) * H
      c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 160; i++) c.lineTo(px(i / 160), py(i / 160)); c.stroke()
      const a = 0.06 + 0.18 * ease(t / 2.2); c.fillStyle = SOFT; c.beginPath(); c.arc(px(a), py(a) - 9, 9, 0, 7); c.fill()
      const u = clamp((t - 0.3) / 0.66, 0, hops.length - 1 - 1e-6), i = Math.floor(u), k = u - i, b = hops[i] + (hops[i + 1] - hops[i]) * k, lift = Math.sin(k * Math.PI) * h * 0.17
      const y = (py(hops[i]) * (1 - k) + py(hops[i + 1]) * k) - lift - 9; c.fillStyle = BLUE; c.beginPath(); c.arc(px(b), Math.min(y, py(b) - 9), 9, 0, 7); c.fill()
      font(c, 14.5, 600); c.textAlign = 'center'; c.textBaseline = 'alphabetic'
      c.fillStyle = SOFT; c.fillText('plays it safe', px(0.2), h * 0.95); c.fillStyle = BLUE; c.fillText('seeks the rare reward', px(0.76), h * 0.95)
    },
  }
}

/** Grow Simplee: stops are split between three vans, then each route is untangled. Tap to add a stop. */
function routes(): Scene {
  const r = seeded(21); interface P { x: number; y: number }
  const pts: P[] = Array.from({ length: 21 }, () => ({ x: 0.06 + r() * 0.88, y: 0.08 + r() * 0.72 })), D = { x: 0.5, y: 0.44 }, col = [BLUE, RED, GREEN]
  let tours: P[][] = [], last = 0, size = [1, 1]
  const d = (a: P, b: P) => Math.hypot((a.x - b.x) * size[0], (a.y - b.y) * size[1])
  const plan = () => { const s = [...pts].sort((a, b) => Math.atan2(a.y - D.y, a.x - D.x) - Math.atan2(b.y - D.y, b.x - D.x)), n = Math.ceil(s.length / 3); tours = [0, 1, 2].map((i) => { const q = s.slice(i * n, (i + 1) * n), m = seeded(i + 3); for (let j = q.length - 1; j > 0; j--) { const k = Math.floor(m() * (j + 1)); [q[j], q[k]] = [q[k], q[j]] } return q }) }
  const better = (q: P[]) => { const a = [D, ...q, D]; for (let i = 0; i < a.length - 2; i++) for (let j = i + 2; j < a.length - 1; j++) if (d(a[i], a[i + 1]) + d(a[j], a[j + 1]) > d(a[i], a[j]) + d(a[i + 1], a[j + 1]) + 1e-6) { const n = [...a.slice(0, i + 1), ...a.slice(i + 1, j + 1).reverse(), ...a.slice(j + 1)]; return n.slice(1, -1) } return null }
  const total = () => tours.reduce((s, q) => { const a = [D, ...q, D]; for (let i = 1; i < a.length; i++) s += d(a[i - 1], a[i]); return s }, 0)
  let first = 0, done = 0
  return {
    still: 9,
    draw(c, w, h, t) {
      size = [w, h]; if (!tours.length) { plan(); first = total(); last = t + 0.8 }
      if (t - last > 0.16) { let any = false; tours = tours.map((q) => { const b = better(q); if (b) any = true; return b ?? q }); last = t; if (any) done = t; else if (t - done > 9) { plan(); first = total(); last = t + 0.8; done = t } }
      tours.forEach((q, i) => {
        const a = [D, ...q, D]; c.strokeStyle = col[i]; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath(); a.forEach((p) => c.lineTo(p.x * w, p.y * h)); c.stroke()
        q.forEach((p) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x * w, p.y * h, 5, 0, 7); c.fill(); c.stroke() })
        let L = 0; for (let j = 1; j < a.length; j++) L += d(a[j - 1], a[j]); let go = (t * 55) % (L || 1), j = 1; while (j < a.length - 1 && go > d(a[j - 1], a[j])) { go -= d(a[j - 1], a[j]); j++ }
        const k = go / (d(a[j - 1], a[j]) || 1), vx = (a[j - 1].x + (a[j].x - a[j - 1].x) * k) * w, vy = (a[j - 1].y + (a[j].y - a[j - 1].y) * k) * h; c.fillStyle = col[i]; c.beginPath(); c.roundRect(vx - 9, vy - 6, 18, 12, 3); c.fill()
      })
      c.fillStyle = INK; c.fillRect(D.x * w - 8, D.y * h - 8, 16, 16)
      const cut = Math.max(0, Math.round((1 - total() / first) * 100)); font(c, 15, 600); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(`${pts.length} stops, 3 vans, ${cut}% less driving`, w / 2, h * 0.95)
    },
    tap(x, y, w, h) { if (y / h > 0.84 || pts.length > 48) return; pts.push({ x: x / w, y: y / h }); plan(); first = total(); last += 0.4 },
  }
}

export const SCENES: Record<string, { make: () => Scene; label: string; hint?: string }> = {
  sheet: { make: sheet, label: 'Line drawings of an elephant, a helicopter, a teapot and more, drawn by EarlyInk', hint: '' },
  cohesity: { make: integrations, label: 'Work flowing from Cohesity to ServiceNow, Splunk, Terraform, VMware VCF and HPE Morpheus' },
  bny: { make: check, label: 'A sample check is read by the model, one amount is misread and flagged, and a person corrects it' },
  thoughtspot: { make: logs, label: 'Hundreds of log lines fold into four groups, leaving the one that matters' },
  pluscash: { make: steps, label: 'Four steps from identity check to first fund bought' },
  thinktrail: { make: trail, label: 'Trail, the ThinkTrail mascot, reacting as you work', hint: 'Tap Trail' },
  evar: { make: risk, label: 'One agent settles on a small hill while a risk-seeking one jumps until it reaches the tall one' },
  'grow-simplee': { make: routes, label: 'Three delivery routes being untangled', hint: 'Tap to add a stop' },
  ...doodles({ sketch, INK, BLUE, GREEN }),
}
