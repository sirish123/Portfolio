import Link from 'next/link'
import { jobs } from '@/data/content'
import Stage from '@/play/Stage'

export const dynamicParams = false
export const generateStaticParams = () => jobs.map(({ slug }) => ({ slug }))
type Props = { params: Promise<{ slug: string }> }
const find = async (params: Props['params']) => { const { slug } = await params; return jobs.findIndex((j) => j.slug === slug) }
export async function generateMetadata({ params }: Props) { const j = jobs[await find(params)]; return { title: `${j.company} - Sirish Sekhar`, description: j.line } }

export default async function Experience({ params }: Props) {
  const i = await find(params), j = jobs[i], next = jobs[(i + 1) % jobs.length]
  return (
    <div className="site">
      <header className="bar"><Link href={`/#${j.slug}`}>Back to all work</Link></header>
      <main className="detail">
        <h1>{j.company}</h1>
        <p className="small">{j.role}, {j.place}<br />{j.period.replace(' - ', ' to ')}</p>
        <p className="big">{j.line}</p>
        <Stage scene={j.slug} />
        <ul className="points">{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
        <p className="small">{j.tech.join(', ')}</p>
        <p className="ends"><Link href={`/#${j.slug}`}>Back to all work</Link><Link href={`/experience/${next.slug}`}>Next: {next.company}</Link></p>
      </main>
    </div>
  )
}
