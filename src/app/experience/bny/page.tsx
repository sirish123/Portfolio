import Image from 'next/image'
import Link from 'next/link'
import BNYLogo from '@/Images/BNY.png'

export default function BNYExperience() {
  return (
    <main className="min-h-screen container section-padding pt-12">
      <Link 
        href="/#experience" 
        className="glass-button px-4 py-2 rounded-lg inline-flex items-center gap-2 mb-4"
      >
        <span>←</span> Back
      </Link>

      <div className="flex gap-8 max-w-7xl mx-auto">
        {/* Main Content */}
        <div className="glass-card p-8 md:p-12 flex-1">
          <div className="flex items-center gap-6 mb-8">
            <div className="relative w-20 h-20 rounded-xl overflow-hidden glass-effect p-2 bg-white">
              <Image
                src={BNYLogo}
                alt="BNY Mellon logo"
                fill
                className="object-contain p-1"
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-blue-300">BNY Mellon</h1>
              <p className="text-xl text-gray-400">Software Development Engineer-1</p>
              <div className="flex items-center gap-2 text-gray-500">
                <p>Aug 2024 - Present</p>
                <span>•</span>
                <p>Chennai, India</p>
              </div>
            </div>
          </div>

          <div className="space-y-6 text-gray-300">
            <div>
              <h2 className="text-xl font-semibold text-blue-300 mb-3">Key Achievements</h2>
              <ul className="list-disc list-outside space-y-3 ml-4">
                <li>
                  Engineered an automated check data extraction system leveraging OCR technology and LLMs, 
                  reducing manual data entry by building a system with 6 microservices that process 
                  high-volume check transactions
                </li>
                <li>
                  Developed an entire verification web portal using .NET Core and Razor Pages, enabling 
                  operators to review, validate, and correct OCR-extracted check data with an intuitive 
                  interface for quality assurance
                </li>
                <li>
                  Achieved 80% reduction in manual touchpoints and $1 million in savings through 
                  replacement of vendor licensing costs with in-house solution
                </li>
                <li>
                  Modernized legacy Java services by refactoring codebase, eliminating redundant 
                  processes, adding logging mechanisms thereby improving system efficiency
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Technologies Card */}
        <div className="w-96 hidden lg:block">
          <div className="glass-card p-6 sticky top-24">
            <h2 className="text-xl font-semibold text-blue-300 mb-4">Technologies Used</h2>
            <div className="flex flex-col gap-2">
              {[
                '.NET Core',
                'Razor Pages',
                'Java',
                'OCR',
                'LLM',
                'Microservices',
                'SQL'
              ].map((tech) => (
                <span 
                  key={tech}
                  className="px-4 py-3 glass-effect rounded-lg text-sm text-blue-300 text-center"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  )
} 