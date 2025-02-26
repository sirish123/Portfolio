import Image from 'next/image'
import Link from 'next/link'
import ThoughtSpotLogo from '@/Images/ThoughtSpot.png'

export default function ThoughtSpotExperience() {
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
                src={ThoughtSpotLogo}
                alt="ThoughtSpot logo"
                fill
                className="object-contain p-1"
              />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-blue-300">ThoughtSpot</h1>
              <p className="text-xl text-gray-400">Engineering Intern</p>
              <div className="flex items-center gap-2 text-gray-500">
                <p>May 2023 - Aug 2023</p>
                <span>•</span>
                <p>Bangalore, India</p>
              </div>
            </div>
          </div>

          <div className="space-y-6 text-gray-300">
            <div>
              <h2 className="text-xl font-semibold text-blue-300 mb-3">Key Achievements</h2>
              <ul className="list-disc list-outside space-y-3 ml-4">
                <li>
                  Designed and implemented log parsers for multi-service error detection, leveraging 
                  cosine similarity-based clustering and time series analysis to reduce log analysis 
                  volume by 90% (from 10,000+ logs), significantly improving error isolation efficiency
                </li>
                <li>
                  Enhanced backend test coverage by adding 30+ test cases using Cucumber and Playwright, 
                  boosting test suite stability and reducing flakiness, while automating critical 
                  workflows for improved reliability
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
                'Python',
                'Cucumber',
                'Playwright',
                'Machine Learning',
                'Time Series Analysis',
                'Log Analysis'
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