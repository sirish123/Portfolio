import { layout } from '@/world/hand'

interface Stroke { pts?: number[][]; dot?: number[]; len: number }
const NIB = (-38 * Math.PI) / 180

/** Oddball Hand lettering as SVG, written on stroke by stroke. Screen readers get the plain text. */
export default function Hand({ children, className = '', weight = 1.25 }: { children: string; className?: string; weight?: number }) {
  const words = children.split(' ')
  let t = 0
  return (
    <span className={`hand ${className}`}>
      <span className="sr-only">{children}</span>
      {words.map((word, wi) => {
        const { strokes, width } = layout(word, 10, { seed: wi + word.length }) as { strokes: Stroke[]; width: number }
        return (
          <svg key={wi} aria-hidden="true" viewBox={`-1 -11.6 ${(width + 2).toFixed(1)} 14`} style={{ width: `${((width + 2) / 14).toFixed(3)}em` }}>
            {strokes.map((s, i) => {
              const delay = t; t += Math.min(0.12, s.len * 0.006)
              if (s.dot) return <circle key={i} cx={s.dot[0].toFixed(2)} cy={s.dot[1].toFixed(2)} r={weight * 0.62} style={{ animationDelay: `${delay.toFixed(2)}s` }} />
              const p = s.pts!, a = p[0], b = p[p.length - 1], th = Math.atan2(b[1] - a[1], b[0] - a[0])
              return <path key={i} pathLength={1} strokeWidth={(weight * (0.78 + 0.32 * Math.abs(Math.sin(th - NIB)))).toFixed(2)} d={'M' + p.map((q) => `${q[0].toFixed(2)} ${q[1].toFixed(2)}`).join('L')} style={{ animationDelay: `${delay.toFixed(2)}s` }} />
            })}
          </svg>
        )
      })}
    </span>
  )
}
