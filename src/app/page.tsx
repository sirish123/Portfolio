import Link from 'next/link'
import Image from 'next/image'
import photo from '@/Images/sirish.jpeg'
import { jobs, links, projects } from '@/data/content'
import Stage from '@/play/Stage'
import Guess from '@/play/Guess'
import Tone from '@/play/Tone'

const out = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})
const Links = () => <ul className="reach">{links.map((l) => <li key={l.label}><a href={l.href} {...out(l.href)}>{l.label}</a></li>)}</ul>

export default function Home() {
  const [earlyink, ...rest] = projects
  return (
    <div className="site">
      <header className="bar">
        <a href="#top" className="me"><Image src={photo} alt="" width={36} height={36} />Sirish Sekhar</a>
        <nav aria-label="Sections"><a href="#work">Work</a><a href="#play">Play</a><a href="#projects">Projects</a><a href="#contact">Contact</a></nav>
      </header>
      <main id="top">
        <section className="hello">
          <div>
            <h1>Hi, I’m Sirish.</h1>
            <p className="big">I get AI into production inside large enterprises. I’m a software engineer at <a href="#cohesity">Cohesity</a>, where I lead partner integrations and build MCP servers. Before that I helped ship the LLM pipeline that saved <a href="#bny">BNY</a> $1&nbsp;million.</p>
            <Links />
          </div>
          <div><Stage scene="sheet" className="sheet-stage" /><p className="small">Drawn by <a href="#play">EarlyInk</a>, my fine-tuned version of <a href="https://github.com/greydanus/pengpt" target="_blank" rel="noopener noreferrer">PenGPT</a> by Sam Greydanus. Tap one for another.</p></div>
        </section>

        <section id="work">
          <h2>Work</h2>
          {jobs.map((j) => (
            <article key={j.slug} id={j.slug} className="row">
              <div>
                <h3>{j.company}</h3>
                <p className="when">{j.role}, {j.period.replace(' - ', ' to ')}</p>
                <p>{j.line}</p>
                <ul className="facts">{j.facts.map(([n, t]) => <li key={n}><b>{n}</b> {t}</li>)}</ul>
                <Link href={`/experience/${j.slug}`}>More about {j.company}</Link>
              </div>
              <Stage scene={j.slug} />
            </article>
          ))}
        </section>

        <section id="play">
          <h2>Can you guess it before the AI does?</h2>
          <p className="intro">{earlyink.text} <a href={earlyink.link} {...out(earlyink.link)}>{earlyink.linkLabel}</a></p>
          <Guess />
          <p className="small credit">The base model, its architecture and its original training are <a href="https://github.com/greydanus/pengpt" target="_blank" rel="noopener noreferrer">PenGPT</a>, by Sam Greydanus. I added the reinforcement learning.</p>
        </section>

        <section id="projects">
          <h2>Projects</h2>
          {rest.map((p) => (
            <article key={p.id} id={p.id} className="row">
              <div>
                <h3>{p.title}</h3>
                <p className="when">{p.kind}, {p.period.replace(' - ', ' to ')}</p>
                <p>{p.text}</p>
                <p>{p.role}</p>
                <a href={p.link} {...out(p.link)}>{p.linkLabel}</a>
              </div>
              {p.id === 'dhwani' ? <Tone /> : <Stage scene={p.id} />}
            </article>
          ))}
        </section>

        <section id="education" className="plainrow">
          <h2>Education</h2>
          <p><b>Indian Institute of Technology, Tirupati.</b> B.Tech in Computer Science and Engineering, 2020 to 2024. CGPA 8.5 out of 10.</p>
        </section>
      </main>
      <footer id="contact">
        <h2>Say hello</h2>
        <Links />
        <p className="small">There’s also a <Link href="/one-line">3D version of this site</Link>, drawn in one line.</p>
      </footer>
    </div>
  )
}
