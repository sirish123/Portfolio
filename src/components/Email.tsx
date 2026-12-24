'use client'
import { useState } from 'react'

const EMAIL = 'sirishzlq2024@gmail.com'
export default function Email() {
  const [done, setDone] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(EMAIL); setDone(true); setTimeout(() => setDone(false), 1600) } catch { location.href = `mailto:${EMAIL}` } }
  return <p className="email"><a href={`mailto:${EMAIL}`}>{EMAIL}</a><button type="button" onClick={copy} aria-live="polite">{done ? 'Copied' : 'Copy'}</button></p>
}
