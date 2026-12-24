import { projects } from '@/data/content'
import ProjectRow from '@/components/ProjectRow'
import Stage from '@/play/Stage'
import Tone from '@/play/Tone'

export const metadata = { title: 'Projects - Sirish Sekhar', description: 'ThinkTrail, Dhwani Sarathi and Grow Simplee route optimization.' }
export default function Projects() {
  return (
    <main>
      <h1>Projects</h1>
      {projects.filter((p) => p.id !== 'evar' && p.id !== 'earlyink').map((p) => <ProjectRow key={p.id} p={p}>{p.id === 'dhwani' ? <Tone /> : <Stage scene={p.id} />}</ProjectRow>)}
    </main>
  )
}
