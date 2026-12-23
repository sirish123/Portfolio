'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { World } from '@/world/World'
import photo from '@/Images/sirish.jpeg'

/** Runs the drawn world behind the page. Without WebGL, with reduced motion, or by choice, the page stays a plain readable sheet. */
export default function Journey({ children }: { children: React.ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null), root = useRef<HTMLDivElement>(null)
  const [mode, setMode] = useState<'plain' | 'world'>('plain')

  useEffect(() => {
    const saved = localStorage.getItem('view')
    if (saved === 'plain' || (!saved && matchMedia('(prefers-reduced-motion: reduce)').matches)) return
    setMode('world')
  }, [])

  useEffect(() => {
    if (mode !== 'world' || !canvas.current || !root.current) return
    let world: World | undefined, gone = false
    const secs = Array.from(root.current.querySelectorAll<HTMLElement>('[data-stop]'))
    const update = () => {
      const vh = window.innerHeight, y = window.scrollY
      const c = secs.map((s) => s.offsetTop + (s.offsetHeight - vh) / 2)
      let p = 0
      if (y >= c[c.length - 1]) p = c.length - 1
      else if (y > c[0]) { let i = 0; while (y >= c[i + 1]) i++; p = i + (y - c[i]) / (c[i + 1] - c[i]) }
      world?.progress(p)
      secs.forEach((s, i) => {
        const away = Math.abs(p - i), o = Math.min(1, Math.max(0, (0.44 - away) / 0.14)), el = s.firstElementChild as HTMLElement
        el.style.opacity = String(o); el.style.visibility = o === 0 ? 'hidden' : 'visible'
        if (o > 0.3) s.classList.add('seen')
      })
    }
    const el = canvas.current
    import('@/world/World').then(({ World }) => {
      if (gone) return
      try { world = new World(el, photo.src) } catch { setMode('plain'); return }
      world.sides = secs.map((s) => (s.dataset.side === 'right' ? -1 : 1))
      update()
      const id = location.hash.slice(1); if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
    }).catch(() => setMode('plain'))
    update()
    window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', update)
    return () => {
      gone = true; world?.dispose(); window.removeEventListener('scroll', update); window.removeEventListener('resize', update)
      secs.forEach((s) => { const c = s.firstElementChild as HTMLElement; c.style.opacity = ''; c.style.visibility = '' })
    }
  }, [mode])

  const swap = useCallback(() => {
    const next = mode === 'world' ? 'plain' : 'world'
    localStorage.setItem('view', next); setMode(next); window.scrollTo({ top: 0, behavior: 'instant' })
  }, [mode])

  return (
    <div ref={root} className={mode}>
      {mode === 'world' && <canvas ref={canvas} aria-hidden="true" className="page-canvas" />}
      <header className="top">
        <a href="#hello" className="mark">Sirish Sekhar</a>
        <nav aria-label="Chapters">
          <a href="#work">Work</a><a href="#projects">Projects</a><a href="#education">Education</a><a href="#contact">Contact</a>
          <button type="button" onClick={swap}>{mode === 'world' ? 'Plain page' : 'Drawn page'}</button>
        </nav>
      </header>
      {children}
    </div>
  )
}
