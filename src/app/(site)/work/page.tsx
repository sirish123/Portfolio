import Link from 'next/link'
import { jobs } from '@/data/content'
import Stage from '@/play/Stage'

export const metadata = { title: 'Work - Sirish Sekhar', description: 'Cohesity, BNY, ThoughtSpot and PlusCash.' }
export default function Work() {
  return (
    <main>
      <h1>Work</h1>
      {jobs.map((j) => (
        <article key={j.slug} id={j.slug} className="row">
          <div>
            <h2>{j.company}</h2>
            <p className="when">{j.role}, {j.period.replace(' - ', ' to ')}</p>
            <p>{j.line}</p>
            <ul className="facts">{j.facts.map(([n, t]) => <li key={n}><b>{n}</b> {t}</li>)}</ul>
            <Link href={`/experience/${j.slug}`}>More about {j.company}</Link>
          </div>
          <Stage scene={j.slug} />
        </article>
      ))}
      <section className="school">
        <h2>Education</h2>
        <p><b>Indian Institute of Technology, Tirupati.</b> B.Tech in Computer Science and Engineering, 2020 to 2024. CGPA 8.5 out of 10.</p>
      </section>
    </main>
  )
}
