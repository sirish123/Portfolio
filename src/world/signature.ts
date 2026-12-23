// The one line. A single cursive stroke that spells "sirish".
// Letter space: x-height 1, y up. World: x right, z toward the viewer, so z = -y.
export const S = 60

type P = [number, number]

const letterS = (x: number): P[] => [
  [x + 0.3, 0.52], [x + 0.56, 1.02], [x + 0.66, 1.12], [x + 0.68, 0.94], [x + 0.86, 0.56], [x + 0.86, 0.2],
  [x + 0.62, 0], [x + 0.34, 0.06], [x + 0.26, 0.2], [x + 0.46, 0.1], [x + 0.8, -0.03], [x + 1.1, 0.12],
]
const letterI = (x: number): P[] => [
  [x + 0.2, 0.55], [x + 0.36, 1], [x + 0.37, 0.7], [x + 0.36, 0.3], [x + 0.48, 0.02], [x + 0.72, 0.1],
]
const letterR = (x: number): P[] => [
  [x + 0.2, 0.55], [x + 0.36, 1.06], [x + 0.46, 1.1], [x + 0.54, 0.94], [x + 0.74, 0.9], [x + 0.9, 0.86], [x + 0.9, 0.6],
  [x + 0.88, 0.28], [x + 1.0, 0.02], [x + 1.22, 0.1],
]
const letterH = (x: number): P[] => [
  [x + 0.3, 0.7], [x + 0.62, 1.6], [x + 0.62, 2.1], [x + 0.44, 2.16], [x + 0.32, 1.8], [x + 0.3, 1.0], [x + 0.3, 0.4],
  [x + 0.3, 0.02], [x + 0.36, 0.5], [x + 0.62, 0.94], [x + 0.88, 0.86], [x + 0.92, 0.5], [x + 0.94, 0.16], [x + 1.12, 0], [x + 1.45, 0.16], [x + 1.75, 0.5],
]

// letter start positions
export const LX = { s1: 0, i1: 1.12, r: 1.86, i2: 3.1, s2: 3.84, h: 4.96 }
const KEYS: P[] = [
  [-0.7, 0.14], [-0.35, 0.0], [0, 0.12],
  ...letterS(LX.s1), ...letterI(LX.i1), ...letterR(LX.r), ...letterI(LX.i2), ...letterS(LX.s2), ...letterH(LX.h),
]
const slant = 0.16
const toWorld = ([x, y]: P): P => [(x + y * slant - 3) * S, -y * S]
export const DOTS: P[] = [toWorld([LX.i1 + 0.4, 1.42]), toWorld([LX.i2 + 0.4, 1.42])]

function dense(): P[] {
  const o: P[] = []
  const p = KEYS.map(toWorld)
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)]
    // centripetal Catmull-Rom keeps tight turns free of loops
    const d = (a: P, b: P) => Math.max(1e-4, Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1])))
    const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3)
    for (let j = 0; j < 28; j++) {
      const t = t1 + ((t2 - t1) * j) / 28
      const q = [0, 1].map((k) => {
        const mix = (a: number, b: number, ta: number, tb: number) => (a * (tb - t) + b * (t - ta)) / (tb - ta)
        const a1 = mix(p0[k], p1[k], t0, t1), a2 = mix(p1[k], p2[k], t1, t2), a3 = mix(p2[k], p3[k], t2, t3)
        return mix(mix(a1, a2, t0, t2), mix(a2, a3, t1, t3), t1, t2)
      })
      o.push([q[0], q[1]])
    }
  }
  o.push(p[p.length - 1])
  return o
}

const raw = dense()
const cum: number[] = [0]
for (let i = 1; i < raw.length; i++) cum.push(cum[i - 1] + Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]))
export const LENGTH = cum[cum.length - 1]
export const PATH = raw
export const CUM = cum

/** point at distance d along the line */
export function at(d: number): P {
  d = Math.min(LENGTH, Math.max(0, d))
  let lo = 0, hi = cum.length - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m }
  const f = (d - cum[lo]) / Math.max(1e-6, cum[hi] - cum[lo])
  return [raw[lo][0] + (raw[hi][0] - raw[lo][0]) * f, raw[lo][1] + (raw[hi][1] - raw[lo][1]) * f]
}

/** distance along the line of the point nearest to a letter-space position, searching from `from` */
export function near(x: number, y: number, from = 0): number {
  const [wx, wz] = toWorld([x, y])
  let best = 0, bd = Infinity
  for (let i = 0; i < raw.length; i++) {
    if (cum[i] < from) continue
    const q = Math.hypot(raw[i][0] - wx, raw[i][1] - wz)
    if (q < bd) { bd = q; best = cum[i] }
  }
  return best
}
