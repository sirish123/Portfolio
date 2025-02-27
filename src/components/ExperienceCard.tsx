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
      <div className="glass-card p-4 sm:p-6 hover:scale-[1.02] transition-transform cursor-pointer">
        <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-4 sm:gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left">
            {/* Logo */}
            <div className={`relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 aspect-square rounded-full glass-effect 
        ${needsWhiteBackground[company] ? 'bg-white' : ''}`}>
              <div className="relative w-10 h-10 sm:w-12 sm:h-12 aspect-square">
                <Image
                  src={companyLogos[company] || logo}
                  alt={`${company} logo`}
                  fill
                  className="object-contain"
                  sizes="(max-width: 768px) 40px, 48px"
                />
              </div>
            </div>
            {/* Job Details */}
            <div>
              <h3 className="text-lg sm:text-xl font-semibold text-blue-300">{company}</h3>
              <p className="text-gray-400 text-sm sm:text-base">{role}</p>
            </div>
          </div>
          {/* Period */}
          <p className="text-xs sm:text-sm text-gray-500 whitespace-nowrap">{period}</p>
        </div>
      </div>

    </Link>
  )
}