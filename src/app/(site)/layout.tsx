import Link from 'next/link'
import Header from '@/components/Header'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <Header />
      {children}
      <footer><p className="small">© 2026 Sirish Sekhar</p><p className="small">There’s also a <Link href="/one-line">3D version of this site</Link>, drawn in one line.</p></footer>
    </div>
  )
}
