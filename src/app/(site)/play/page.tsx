import Link from 'next/link'
import Credit from '@/components/Credit'
import Guess from '@/play/Guess'
import Stage from '@/play/Stage'

export const metadata = { title: 'Play - Sirish Sekhar', description: 'Can you guess the drawing before the AI does?' }
export default function Play() {
  return (
    <main>
      <h1>Can you guess it before the AI does?</h1>
      <p className="intro">EarlyInk is a small model that draws from words, stroke by stroke. I trained it to put the telling parts first, so you can guess early. So can its judge.</p>
      <Guess />
      <Credit />
      <section className="row">
        <div>
          <h2>Not in a competitive mood?</h2>
          <p>Tap Trail, the mascot of <Link href="/projects">ThinkTrail</Link>. There’s no score, and Trail has several moods.</p>
          <p>Or follow a pen around the <Link href="/one-line">3D version of this site</Link>.</p>
        </div>
        <Stage scene="thinktrail" />
      </section>
    </main>
  )
}
