import type { Drawing, Scene } from './scenes'

type C = CanvasRenderingContext2D
type Tools = { sketch: (c: C, d: Drawing, x: number, y: number, size: number, part: number, color?: string, width?: number) => readonly [number, number]; INK: string; BLUE: string; GREEN: string }
const W = 340, H = 240, DRAW = 2.4
const ease = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }

// Strokes are flat [x, y, x, y...] lists in a 340 x 240 box, with a slight wobble so they look hand-drawn.
const wob = (x: number, y: number) => [x + Math.sin(y * 0.09 + x * 0.05) * 1.5, y + Math.sin(x * 0.08 + y * 0.03) * 1.5]
const line = (...p: number[]) => { const o: number[] = []; for (let i = 0; i + 3 < p.length; i += 2) { const n = Math.max(2, Math.ceil(Math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) / 8)); for (let k = i ? 1 : 0; k <= n; k++) o.push(...wob(p[i] + (p[i + 2] - p[i]) * k / n, p[i + 1] + (p[i + 3] - p[i + 1]) * k / n)) } return o }
const arc = (x: number, y: number, rx: number, ry: number, a = 0, b = 6.4) => { const o: number[] = []; for (let k = 0; k <= 28; k++) { const t = a + (b - a) * k / 28; o.push(...wob(x + Math.cos(t) * rx, y + Math.sin(t) * ry)) } return o }
const box = (x: number, y: number, w: number, h: number) => line(x, y, x + w, y, x + w, y + h, x, y + h, x, y - 1)
const curve = (f: (x: number) => number, a: number, b: number) => { const o: number[] = []; for (let x = a; x <= b; x += 4) o.push(x, f(x)); return o }
const dot = (c: C, x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }

/** Cohesity in the middle, cables out to three other systems. */
const wires = [[128, 92, 200, 44, 236, 44], [128, 122, 236, 122], [128, 152, 200, 200, 236, 200]]
const plug = {
  s: [box(36, 58, 92, 128), line(36, 100, 128, 100), line(36, 143, 128, 143), arc(56, 79, 5, 5), arc(56, 121, 5, 5), arc(56, 164, 5, 5), ...wires.map((p) => line(...p)), box(236, 20, 64, 48), box(236, 98, 64, 48), box(236, 176, 64, 48)],
  live(c: C, t: number, k: Tools) {
    wires.forEach((p, i) => {
      const u = (t * 0.55 + i / 3) % 1; let L = 0; for (let j = 2; j < p.length; j += 2) L += Math.hypot(p[j] - p[j - 2], p[j + 1] - p[j - 1])
      let go = ease(u / 0.7) * L, j = 2; while (j < p.length - 2 && go > Math.hypot(p[j] - p[j - 2], p[j + 1] - p[j - 1])) { go -= Math.hypot(p[j] - p[j - 2], p[j + 1] - p[j - 1]); j += 2 }
      const q = go / Math.hypot(p[j] - p[j - 2], p[j + 1] - p[j - 1]), y = [44, 122, 200][i]
      if (u < 0.7) dot(c, p[j - 2] + (p[j] - p[j - 2]) * q, p[j - 1] + (p[j + 1] - p[j - 1]) * q, 8, k.BLUE)
      else { c.strokeStyle = k.GREEN; c.lineWidth = 7; c.beginPath(); c.moveTo(255, y); c.lineTo(265, y + 10); c.lineTo(282, y - 11); c.stroke() }
    })
  },
}

/** A paper check, read line by line, then ticked. */
const check = {
  s: [box(22, 46, 296, 150), line(44, 84, 150, 84), line(44, 120, 210, 120), box(240, 74, 56, 58), [277, 92, 270, 88, 262, 89, 258, 94, 260, 100, 268, 103, 276, 106, 278, 112, 273, 117, 265, 118, 257, 114], [268, 81, 268, 125], curve((x) => 166 + Math.sin((x - 200) * 0.22) * (11 - (x - 200) * 0.07), 200, 296), line(44, 166, 120, 166)],
  live(c: C, t: number, k: Tools) {
    const u = t % 4.2
    if (u < 2.2) { const x = 22 + 296 * ease(u / 2.2); c.fillStyle = k.BLUE; c.globalAlpha = 0.13; c.fillRect(22, 46, x - 22, 150); c.globalAlpha = 1; c.fillRect(x - 3, 36, 6, 170) }
    else { const q = ease((u - 2.2) / 0.35), r = 32 * (1.35 - 0.35 * q); c.globalAlpha = q; dot(c, 292, 190, r, k.GREEN); c.strokeStyle = '#fff'; c.lineWidth = 8; c.beginPath(); c.moveTo(277, 191); c.lineTo(288, 202); c.lineTo(308, 178); c.stroke(); c.globalAlpha = 1 }
  },
}

/** A small safe hill, a tall one with a flag, and an agent that goes for the tall one. */
const land = (x: number) => 206 - 62 * Math.exp(-(((x - 88) / 30) ** 2)) - 142 * Math.exp(-(((x - 236) / 34) ** 2))
const hills = {
  s: [curve(land, 14, 328), line(236, 62, 236, 18), line(236, 18, 268, 29, 236, 41)],
  live(c: C, t: number, k: Tools) {
    const u = t % 5, r = 11
    let x = 88, y = land(88) - r
    if (u > 0.7 && u < 1.7) { const q = (u - 0.7), to = 186; x = 88 + (to - 88) * q; y = (land(88) - r) * (1 - q) + (land(to) - r) * q - 70 * Math.sin(q * Math.PI) }
    else if (u >= 1.7) { const q = ease((u - 1.7) / 1.3); x = 186 + 44 * q; y = land(x) - r - (u > 3.1 ? Math.abs(Math.sin((u - 3.1) * 6)) * 9 : 0) }
    dot(c, x - (u >= 1.7 ? 7 : 0), y, r, k.BLUE)
  },
}

/** Trail, ThinkTrail's mascot, reading a page and leaving a card behind. */
const trail = {
  s: [arc(124, 150, 78, 62, Math.PI, Math.PI * 2), curve((x) => 150 + 34 * Math.sqrt(Math.max(0, 1 - ((x - 124) / 78) ** 2)), 46, 202), line(124, 88, 124, 60), arc(104, 50, 21, 11, 0.4, 6.7), arc(145, 47, 21, 11, 2.7, 9), arc(124, 152, 14, 9, 0.2, 2.9), box(238, 70, 74, 104), line(252, 94, 298, 94), line(252, 116, 298, 116), line(252, 138, 282, 138)],
  live(c: C, t: number, k: Tools) {
    const u = t % 4.2, n = Math.min(2, Math.floor(u / 1.1)), q = ease((u % 1.1) / 0.9), done = u > 3.3, y = 94 + n * 22, w = n === 2 ? 30 : 46, look = done ? 0 : 4
    c.fillStyle = '#ffd23f'; c.globalAlpha = 0.75; for (let i = 0; i <= n; i++) c.fillRect(252, 86 + i * 22, (i === 2 ? 30 : 46) * (i < n || done ? 1 : q), 15); c.globalAlpha = 1
    const shut = done && u < 3.5; for (const x of [98, 150]) if (shut) { c.strokeStyle = k.INK; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 7, 132); c.lineTo(x + 7, 132); c.stroke() } else dot(c, x + look, 131 + (done ? 0 : (y - 116) / 9), 8, k.INK)
    if (!done) dot(c, 252 + w * q, y, 5, k.BLUE)
  },
}

const make = (k: Tools, a: { s: number[][]; live(c: C, t: number, k: Tools): void }) => (): Scene => {
  const d: Drawing = { name: '', ai: null, s: a.s }; let from = 0, now = 0
  return {
    still: 5.6,
    draw(c, w, h, t) {
      now = t; const z = Math.min(w * 0.88 / W, h * 0.88 / H), at = t - from - 0.2, part = at / DRAW
      c.save(); c.translate((w - W * z) / 2, (h - H * z) / 2); c.scale(z, z); c.lineCap = c.lineJoin = 'round'
      const pen = Math.max(5.2, 2 / z), [px, py] = k.sketch(c, d, 0, 0, 256, part, k.INK, pen)
      if (part > 0 && part < 1) dot(c, px, py, 8, k.BLUE); else if (part >= 1) a.live(c, at - DRAW, k)
      c.restore()
    },
    tap() { from = now },
  }
}
export const doodles = (k: Tools) => ({
  'doodle cohesity': { make: make(k, plug), label: 'A doodle of a server wired to three other systems, each getting a tick', hint: '' },
  'doodle bny': { make: make(k, check), label: 'A doodle of a paper check being scanned and ticked', hint: '' },
  'doodle evar': { make: make(k, hills), label: 'A doodle of a ball leaving a small hill to climb a tall one with a flag', hint: '' },
  'doodle thinktrail': { make: make(k, trail), label: 'A doodle of Trail, the ThinkTrail mascot, highlighting a page', hint: '' },
})
