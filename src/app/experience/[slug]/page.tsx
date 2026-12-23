import Link from 'next/link'
import Hand from '@/components/Hand'
import { jobs } from '@/data/content'

export const dynamicParams = false
export const generateStaticParams = () => jobs.map(({ slug }) => ({ slug }))
type Props = { params: Promise<{ slug: string }> }
const find = async (params: Props['params']) => { const { slug } = await params; return jobs.findIndex((j) => j.slug === slug) }
export async function generateMetadata({ params }: Props) { const j = jobs[await find(params)]; return { title: `${j.company} - Sirish Sekhar`, description: j.line } }

export default async function Experience({ params }: Props) {
  const i = await find(params), j = jobs[i], next = jobs[(i + 1) % jobs.length]
  return (
    <main className="notes">
      <Link className="ink-link" href={i === 0 ? '/#work' : `/#${j.slug}`}>Back to the line</Link>
      <h1><Hand>{j.company}</Hand></h1>
      <p className="meta">{j.role}<br />{j.period}, {j.place}</p>
      <p className="lead">{j.line}</p>
      <ul className="points">{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
      <p className="tech">{j.tech.join(', ')}</p>
      <Link className="ink-link" href={`/experience/${next.slug}`}>Next: {next.company}</Link>
    </main>
  )
}
