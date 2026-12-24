import type { Project } from '@/data/content'

export default function ProjectRow({ p, children }: { p: Project; children: React.ReactNode }) {
  return (
    <article id={p.id} className="row">
      <div>
        <h2>{p.title}</h2>
        <p className="when">{p.kind}, {p.period.replace(' - ', ' to ')}</p>
        <p>{p.text}</p>
        <p>{p.role}</p>
        <a href={p.link} target="_blank" rel="noopener noreferrer">{p.linkLabel}</a>
      </div>
      {children}
    </article>
  )
}
