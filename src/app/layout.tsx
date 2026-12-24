import './globals.css'
import { Figtree } from 'next/font/google'

const body = Figtree({ subsets: ['latin'] })

export const metadata = {
  title: 'Sirish Sekhar',
  description: 'Software engineer building LLM solutions for enterprise systems: MCP servers, agent-ready APIs and evals.',
}
export const viewport = { themeColor: '#ffffff' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body className={body.className}>{children}</body></html>
}
