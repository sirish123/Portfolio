import Link from 'next/link'
import { projects } from '@/data/content'
import ProjectRow from '@/components/ProjectRow'
import Credit from '@/components/Credit'
import Stage from '@/play/Stage'

export const metadata = { title: 'Research - Sirish Sekhar', description: 'Reinforcement learning: a TMLR paper on risk-seeking agents, and a small model that draws.' }
const get = (id: string) => projects.find((p) => p.id === id)!
export default function Research() {
  return (
    <main>
      <h1>Research</h1>
      <p className="intro">Reinforcement learning, mostly: agents that take the right risks, and a small model that learns to draw.</p>
      <ProjectRow p={get('evar')}><Stage scene="evar" /></ProjectRow>
      <ProjectRow p={get('earlyink')}><div><Stage scene="sheet" className="sheet-stage" /><p className="small under">Tap a drawing for another, or <Link href="/play">race the AI to name one</Link>.</p></div></ProjectRow>
      <Credit />
    </main>
  )
}
