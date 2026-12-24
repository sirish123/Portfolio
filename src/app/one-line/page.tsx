import Link from 'next/link'
import Image from 'next/image'
import Hand from '@/components/Hand'
import Journey from '@/components/Journey'
import photo from '@/Images/sirish.jpeg'
import { jobs, links, projects } from '@/data/content'

function Chapter({ id, side, children }: { id: string; side: 'left' | 'right' | 'end'; children: React.ReactNode }) {
  return <section id={id} data-stop data-side={side} className={`chapter ${side}`}><div className="words"><div className="sheet">{children}</div></div></section>
}

export default function Home() {
  return (
    <Journey>
      <main>
        <Chapter id="hello" side="left">
          <h1><Hand>Sirish Sekhar</Hand></h1>
          <Image className="only-plain portrait" src={photo} alt="Sirish Sekhar, smiling at a cafe table" width={220} height={220} priority />
          <p className="lead">I get AI into production inside large enterprises. I built MCP servers that automate API migration for a Fortune 100 bank, helped ship the LLM pipeline that saved BNY $1 million, and designed the error standard for every Cohesity API.</p>
          <p>Software engineer at Cohesity in Bengaluru.</p>
          <p className="only-world cue">Scroll to follow the pen.<span className="mouse"> Drag anywhere on the paper to draw.</span></p>
        </Chapter>

        {jobs.map((j, i) => (
          <Chapter key={j.slug} id={i === 0 ? 'work' : j.slug} side={i % 2 ? 'left' : 'right'}>
            <h2><Hand>{j.company}</Hand></h2>
            <p className="meta">{j.role}<br />{j.period}</p>
            <p className="lead">{j.line}</p>
            <dl>{j.facts.map(([n, t]) => <div key={n}><dt>{n}</dt><dd>{t}</dd></div>)}</dl>
            <Link className="ink-link" href={`/experience/${j.slug}`}>Everything I did at {j.company}</Link>
          </Chapter>
        ))}

        {projects.filter((p) => p.id !== 'earlyink').map((p, i) => (
          <Chapter key={p.id} id={i === 0 ? 'projects' : p.id} side={i % 2 ? 'left' : 'right'}>
            <h2><Hand>{p.heading}</Hand></h2>
            <p className="meta">{p.heading !== p.title && <><cite>{p.title}</cite><br /></>}{p.kind}<br />{p.period}</p>
            <p>{p.text}</p>
            <p>{p.role}</p>
            <p className="tech">{p.tech.join(', ')}</p>
            <a className="ink-link" href={p.link} target="_blank" rel="noopener noreferrer">{p.linkLabel}</a>
          </Chapter>
        ))}

        <Chapter id="education" side="right">
          <h2><Hand>IIT Tirupati</Hand></h2>
          <p className="meta">Indian Institute of Technology, Tirupati<br />2020 - 2024</p>
          <p className="lead">B.Tech in Computer Science and Engineering, at the foot of the Tirumala hills.</p>
          <dl><div><dt>8.5</dt><dd>CGPA out of 10</dd></div></dl>
        </Chapter>

        <Chapter id="contact" side="end">
          <h2 className="only-plain"><Hand>Say hello</Hand></h2>
          <p className="lead only-world">It was one line the whole way. Say hello.</p>
          <ul className="links">{links.map((l) => <li key={l.label}><a href={l.href} {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{l.label}</a></li>)}</ul>
        </Chapter>
      </main>
    </Journey>
  )
}
