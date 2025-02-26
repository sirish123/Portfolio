import { Home, User, Briefcase, Mail, Code } from 'lucide-react'
import Link from 'next/link'

const navItems = [
  {
    icon: Home,
    label: 'Home',
    href: '#home'
  },
  {
    icon: Briefcase,
    label: 'Experience',
    href: '#experience'
  },
  {
    icon: Code,
    label: 'Projects',
    href: '#projects'
  },
 
  {
    icon: Mail,
    label: 'Contact',
    href: '#contact'
  }
]

export default function SideNav() {
  return (
    <nav className="fixed left-4 top-1/2 -translate-y-1/2 z-50">
      <div className="glass-card py-4 px-2">
        <ul className="space-y-4">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.href}>
                <Link 
                  href={item.href}
                  className="group relative flex items-center justify-center w-12 h-12 rounded-lg glass-button"
                >
                  <Icon className="w-5 h-5 text-blue-300 group-hover:text-blue-400 transition-colors" />
                  
                  {/* Tooltip */}
                  <span className="absolute left-full ml-4 px-3 py-1.5 glass-effect rounded-lg text-sm text-blue-300 
                    opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {item.label}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
} 