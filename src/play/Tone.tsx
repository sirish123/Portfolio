'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BLUE, LINE } from './scenes'

const TONES = [500, 1000, 2000, 4000, 8000], FADE = 9
/** A toy version of a pure-tone hearing test: the tone fades, and you say when it's gone. */
export default function Tone() {
  const canvas = useRef<HTMLCanvasElement>(null), stopTone = useRef<(() => void) | null>(null), loud = useRef(0)
  const [i, setI] = useState(0), [on, setOn] = useState(false), [heard, setHeard] = useState<(number | null)[]>(TONES.map(() => null))
  const start = async () => {
    const a = new AudioContext(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime
    o.frequency.value = TONES[i]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.15); g.gain.exponentialRampToValueAtTime(0.00002, t + 0.15 + FADE)
    o.connect(g).connect(a.destination); o.start(); const began = performance.now(); setOn(true)
    stopTone.current = () => { stopTone.current = null; const k = Math.min(1, (performance.now() - began) / 1000 / FADE); void a.close(); loud.current = 0; setOn(false); setHeard((h) => h.map((v, j) => (j === i ? k : v))); setI((i + 1) % TONES.length) }
  }
  const stop = useCallback(() => stopTone.current?.(), [])
  useEffect(() => () => stop(), [stop])
  useEffect(() => {
    const el = canvas.current!, c = el.getContext('2d')!, r = Math.min(2, devicePixelRatio || 1), t0 = performance.now(); let raf = 0
    const paint = (n: number) => {
      const w = el.clientWidth, h = el.clientHeight, t = (n - t0) / 1000; if (el.width !== Math.round(w * r)) { el.width = w * r; el.height = h * r }
      c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); const bw = (w - 32) / TONES.length, top = 20
      TONES.forEach((f, j) => {
        const v = j === i && on ? Math.min(1, t / FADE) : heard[j], x = 16 + j * bw + bw * 0.24, W = bw * 0.52, H = h - 122
        c.fillStyle = LINE; c.globalAlpha = 0.55; c.beginPath(); c.roundRect(x, top, W, H, 6); c.fill(); c.globalAlpha = 1
        if (v !== null) { c.fillStyle = BLUE; c.beginPath(); c.roundRect(x, top, W, Math.max(6, H * v), 6); c.fill() }
        c.fillStyle = j === i ? BLUE : '#6a7080'; c.font = '600 13.5px Figtree, system-ui, sans-serif'; c.textAlign = 'center'; c.fillText(f < 1000 ? `${f} Hz` : `${f / 1000} kHz`, x + W / 2, top + H + 20)
      })
      if (on) { if (t >= FADE + 0.3) return stop(); raf = requestAnimationFrame(paint) }
    }
    raf = requestAnimationFrame(paint); const ro = new ResizeObserver(() => { if (!on) requestAnimationFrame(paint) }); ro.observe(el)
    return () => { cancelAnimationFrame(raf); ro.disconnect() }
  }, [on, i, heard, stop])
  return (
    <figure className="stage tone">
      <canvas ref={canvas} role="img" aria-label="How far each tone faded before you lost it" />
      <button type="button" className="go" onClick={on ? stop : start}>{on ? 'I can’t hear it now' : heard.every((v) => v !== null) ? 'Try again' : 'Play the tone'}</button>
      <figcaption>Plays a quiet sound. A toy, not a medical test.</figcaption>
    </figure>
  )
}
