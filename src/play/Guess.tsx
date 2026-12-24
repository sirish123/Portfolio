'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { DRAWINGS, sketch, INK } from './scenes'

const SECONDS = 9, GAME = DRAWINGS.filter((d) => d.ai !== null && d.ai >= 0.2)
const mix = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
type Round = { d: (typeof GAME)[number]; options: string[] }

/** EarlyInk draws one of its own sketches; you race the judge network that was used to score it. */
export default function Guess() {
  const canvas = useRef<HTMLCanvasElement>(null), part = useRef(0), order = useRef<typeof GAME>([])
  const [round, setRound] = useState<Round | null>(null), [pick, setPick] = useState<{ name: string; at: number } | null>(null)
  const [judge, setJudge] = useState(false), [score, setScore] = useState({ you: 0, ai: 0 })

  const deal = useCallback(() => {
    if (!order.current.length) order.current = mix(GAME)
    const d = order.current.pop()!
    part.current = 0; setPick(null); setJudge(false)
    setRound({ d, options: mix([d.name, ...mix(GAME.filter((g) => g !== d)).slice(0, 3).map((g) => g.name)]) })
  }, [])

  useEffect(() => {
    if (!round) return
    const el = canvas.current!, c = el.getContext('2d')!, r = Math.min(2, devicePixelRatio || 1), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0, before = performance.now()
    const loop = (n: number) => {
      const s = el.clientWidth; if (el.width !== Math.round(s * r)) { el.width = el.height = Math.round(s * r) }
      const step = Math.min(0.1, (n - before) / 1000) / (pick ? 1.2 : SECONDS); before = n
      part.current = Math.min(1, part.current + step); if (part.current >= round.d.ai!) setJudge(true)
      const shown = calm && !pick ? Math.floor(part.current * 8) / 8 : part.current
      c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, s, s); sketch(c, round.d, 0, 0, s, shown, INK, s / 85)
      if (part.current < 1) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop); return () => cancelAnimationFrame(raf)
  }, [round, pick])

  const guess = (name: string) => {
    if (pick || !round) return
    const at = part.current, right = name === round.d.name, won = right && at < round.d.ai!
    setPick({ name, at }); setScore((s) => ({ you: s.you + (won ? 1 : 0), ai: s.ai + (won ? 0 : 1) }))
  }
  const pct = (x: number) => `${Math.max(1, Math.round(x * 100))}%`
  let said = 'Four names. Pick one as soon as you know.'
  if (round && judge && !pick) said = 'The AI judge has got it. Have you?'
  if (round && pick) said = pick.name !== round.d.name ? `Not quite. It’s a drawing of “${round.d.name}”. The judge got it at ${pct(round.d.ai!)}.`
    : pick.at < round.d.ai! ? `You win. You got it at ${pct(pick.at)} of the ink, the judge needed ${pct(round.d.ai!)}.` : `Right, but the judge got there first: ${pct(round.d.ai!)} against your ${pct(pick.at)}.`

  return (
    <div className="guess">
      <div className="paper"><canvas ref={canvas} role="img" aria-label={pick && round ? `A drawing of: ${round.d.name}` : 'A drawing in progress'} />{!round && <button type="button" className="go" onClick={deal}>Start drawing</button>}</div>
      <div className="table">
        <p className="said" aria-live="polite">{round ? said : 'EarlyInk draws. You and its AI judge race to name it.'}</p>
        {round && <div className="options">{round.options.map((o) => <button type="button" key={o} onClick={() => guess(o)} aria-disabled={!!pick} className={pick ? (o === round.d.name ? 'right' : o === pick.name ? 'wrong' : 'rest') : ''}>{o}</button>)}</div>}
        {round && <p className="score">You {score.you}, judge {score.ai}{pick && <button type="button" className="go" onClick={deal} autoFocus>Draw another</button>}</p>}
        {!round && <p className="small">The judge picks from 345 names, and you only get four, so it’s a fair-ish fight.</p>}
      </div>
    </div>
  )
}
