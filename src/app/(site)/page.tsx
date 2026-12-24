import Link from 'next/link'
import Image from 'next/image'
import photo from '@/Images/sirish.jpeg'
import Stage from '@/play/Stage'
import Email from '@/components/Email'

const SELECTED = [
  { art: 'cohesity', joke: 'Plays well with others', when: 'Cohesity, Aug 2025 to Present', title: 'Partner integrations and MCP servers', text: 'I lead Cohesity’s integrations with ServiceNow, Splunk, Terraform, VMware VCF and HPE Morpheus, and built MCP servers that automate API migration for a Fortune 100 bank.', href: '/experience/cohesity', label: 'Read about Cohesity' },
  { art: 'bny', joke: 'Checks the checks', when: 'BNY, Aug 2024 to Aug 2025', title: 'LLM document extraction for payments', text: 'I helped replace two vendor OCR products with an LLM pipeline that reads checks at high volume, with every customer’s cutover gated on evals.', href: '/experience/bny', label: 'Read about BNY' },
  { art: 'evar', joke: 'Goes for the big one', when: 'Transactions on Machine Learning Research, October 2025', title: 'Risk-Seeking Reinforcement Learning via Multi-Timescale EVaR Optimization', text: 'Training agents to go after rare, high rewards instead of settling for the nearest safe one.', href: '/research', label: 'See the research' },
  { art: 'thinktrail', joke: 'Reads along with you', when: 'Chrome Web Store, Nov 2026 to Present', title: 'ThinkTrail', text: 'An AI Chrome extension that turns a browsing session into study notes and flashcards. I designed, built and shipped all of it.', href: '/projects', label: 'See the projects' },
]

export default function About() {
  return (
    <main>
      <section className="about">
        <div>
          <h1>Sirish Sekhar</h1>
          <p className="big">I get <b>AI into production inside large enterprises</b>. I’m a software engineer at <b>Cohesity</b>, where I lead partner integrations and build <b>MCP servers</b>. Before that I helped ship the <b>LLM pipeline</b> that saved <b>BNY</b> $1&nbsp;million.</p>
          <p className="big">Outside work I teach small models to draw. They’re getting <Link href="/play">better at it than me</Link>.</p>
          <Email />
        </div>
        <div className="photo"><Image src={photo} alt="Sirish, smiling, in glasses and a black polo shirt" sizes="420px" priority /></div>
      </section>

      <section>
        <div className="head"><h2>Selected work</h2><Link href="/work">All work</Link></div>
        {SELECTED.map((s) => (
          <article key={s.title} className="item">
            <div className="thumb"><Stage scene={`doodle ${s.art}`} /><p>{s.joke}</p></div>
            <div>
              <p className="when">{s.when}</p>
              <h3><Link href={s.href}>{s.title}</Link></h3>
              <p>{s.text}</p>
              <Link href={s.href}>{s.label}</Link>
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}
