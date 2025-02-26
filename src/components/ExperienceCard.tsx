import Image from 'next/image'
import Link from 'next/link'
import BNYLogo from '@/Images/BNY.png'
import ThoughtSpotLogo from '@/Images/ThoughtSpot.png'
import PlusCashLogo from '@/Images/PlusCash.png'

// Update the type for valid company names
export type CompanyName = 'BNY Mellon' | 'ThoughtSpot' | 'PlusCash';

// Update the mappings with type
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const companyLogos: Record<CompanyName, any> = {
  'BNY Mellon': BNYLogo,
  'ThoughtSpot': ThoughtSpotLogo,
  'PlusCash': PlusCashLogo
}

const needsWhiteBackground: Record<CompanyName, boolean> = {
  'BNY Mellon': true,
  'ThoughtSpot': true,
  'PlusCash': true
}

export interface ExperienceCardProps {
  company: CompanyName;
  logo: string;
  period: string;
  role: string;
  href: string;
}

export default function ExperienceCard({ company, logo, period, role, href }: ExperienceCardProps) {
  return (
    <Link href={href} className="block">
      <div className="glass-card p-6 hover:scale-[1.02] transition-transform cursor-pointer">
        <div className="flex items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className={`relative w-16 h-16 rounded-full overflow-hidden glass-effect p-2 
              ${needsWhiteBackground[company] ? 'bg-white' : ''}`}>
              <Image
                src={companyLogos[company] || logo}
                alt={`${company} logo`}
                fill
                className="object-contain p-1"
              />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-blue-300">{company}</h3>
              <p className="text-gray-400">{role}</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 whitespace-nowrap">{period}</p>
        </div>
      </div>
    </Link>
  )
} 