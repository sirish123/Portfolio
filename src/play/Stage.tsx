'use client'
import { useEffect, useRef } from 'react'
import { SCENES, type Pointer } from './scenes'

/** Runs one small canvas scene, only while it is on screen. With reduced motion it shows a single still frame. */
export default function Stage({ scene, className = '' }: { scene: string; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!, c = el.getContext('2d')!, s = SCENES[scene].make(), calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const p: Pointer = { x: 0, y: 0, on: false }; let raf = 0, w = 0, h = 0, t = 0, before = 0, seen = false
    const paint = () => { const r = Math.min(2, devicePixelRatio || 1); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, w, h); s.draw(c, w, h, t, p) }
    const settle = () => { for (let i = 0; i < 90; i++) { t += s.still / 60; paint() } }
    const size = () => { const r = Math.min(2, devicePixelRatio || 1); w = el.clientWidth; h = el.clientHeight; el.width = w * r; el.height = h * r; if (w) paint() }
    const loop = (n: number) => { t += Math.min(0.05, (n - before) / 1000); before = n; paint(); raf = requestAnimationFrame(loop) }
    const ro = new ResizeObserver(size); ro.observe(el); size()
    const io = new IntersectionObserver(([e]) => { if (calm) { if (e.isIntersecting && !seen) { seen = true; t = 0; settle() } return } cancelAnimationFrame(raf); if (e.isIntersecting) { before = performance.now(); raf = requestAnimationFrame(loop) } }, { threshold: 0.15 }); io.observe(el)
    const at = (e: PointerEvent) => { const b = el.getBoundingClientRect(); p.x = e.clientX - b.left; p.y = e.clientY - b.top }
    const move = (e: PointerEvent) => { at(e); p.on = e.pointerType === 'mouse'; if (calm) paint() }
    const leave = () => { p.on = false; if (calm) paint() }
    const tap = (e: MouseEvent) => { const b = el.getBoundingClientRect(); s.tap?.(e.clientX - b.left, e.clientY - b.top, w, h); if (calm) settle() }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave); el.addEventListener('click', tap)
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); el.removeEventListener('click', tap) }
  }, [scene])
  const { label, hint } = SCENES[scene]
  return <figure className={`stage ${className}`}><canvas ref={ref} role="img" aria-label={label} className={hint !== undefined ? 'tappable' : ''} />{hint && <figcaption>{hint}</figcaption>}</figure>
}
