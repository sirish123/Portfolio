"use client"

import SideNav from '@/components/SideNav'
import ExperienceCard from '@/components/ExperienceCard'
import { ExperienceCardProps, CompanyName } from '@/components/ExperienceCard'
import ParticleGame from '@/components/ParticleGame'
import Image from 'next/image'
import IITLogo from '@/Images/IIT-Tirupati.png'
import SirishImage from '@/Images/sirish.jpeg'
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

const experiences: ExperienceCardProps[] = [
  {
    company: "BNY Mellon" as CompanyName,
    logo: "/src/Images/BNY.png",
    period: "Aug 2024 - Present",
    role: "Software Development Engineer-1",
    href: "/experience/bny"
  },
  {
    company: "ThoughtSpot" as CompanyName,
    logo: "/src/Images/ThoughtSpot.png",
    period: "May 2023 - Aug 2023",
    role: "Engineering Intern",
    href: "/experience/thoughtspot"
  },
  {
    company: "PlusCash" as CompanyName,
    logo: "/src/Images/PlusCash.png",
    period: "Mar 2023 - Apr 2023",
    role: "Engineering Intern",
    href: "/experience/pluscash"
  }
]

interface Project {
  title: string
  period: string
  organization: string
  link: string
  description: string
  role: string
  tech: string[]
}

const projects: Project[] = [
  {
    title: "Dhwani Sarathi",
    period: "Nov 2023 - Dec 2023",
    organization: "Ministry of Social Justice and Empowerment",
    link: "https://github.com/sirish123/DhwaniSarathi",
    description: "An app-based audiometer that revolutionizes child healthcare by swiftly detecting and addressing hearing loss for proactive intervention and resolution, built with React Native, Expo, Firebase, and Django.",
    role: "Responsible for implementing Authentication, Backend Schema, and API design, as well as establishing seamless connectivity between the frontend and backend systems.",
    tech: ['React Native', 'Expo', 'Firebase', 'Django', 'REST APIs']
  },
  {
    title: "Grow Simplee Route Optimization",
    period: "Dec 2022 - Feb 2023",
    organization: "InterIIT, IIT Kanpur",
    link: "https://github.com/sirish123/GrowSimplee_InterIIT",
    description: "Designed a web application with React.js and Flask to solve the Capacitated Vehicle Routing Problem. Facilitated the integration of an algorithm aimed at improving operational efficiency by generating optimized delivery routes for a fleet exceeding 50+ drivers. These improvements resulted in significant reductions in travel distances across a network of more than 1000+ locations. The solution leveraged Google OR-Tools to effectively consider various metrics.",
    role: "Developed the web interface and integrated Google OR-Tools to optimize route planning, improving delivery efficiency.",
    tech: ['React.js', 'Flask', 'Google OR-Tools', 'Optimization Algorithms']
  }
];


export default function Home() {
  const [currentProject, setCurrentProject] = useState(0)

  const nextProject = () => {
    setCurrentProject((prev) => (prev + 1) % projects.length)
  }

  const prevProject = () => {
    setCurrentProject((prev) => (prev - 1 + projects.length) % projects.length)
  }

  return (
    <main className="min-h-screen relative">
      <ParticleGame />
      <div className="relative z-10">
        <SideNav />

        {/* Hero Section */}
        <section id="home" className="container section-padding-small flex flex-col items-center justify-center min-h-screen">
          <div className="glass-card p-8 md:p-12 max-w-5xl w-full">
            <div className="flex flex-col md:flex-row items-center gap-8">
              <div className="flex-1 text-left">
                <h1 className="text-4xl md:text-6xl font-bold mb-6">
                  Hi, I'm <span className="gradient-text">Sirish Sekhar</span> 👋
                </h1>
                <p className="text-xl text-gray-400 mb-4">
                  Software Engineer at BNY Mellon | Open Source Enthusiast
                </p>
                <p className="text-lg text-gray-400">
                  A Computer Science undergrad from IIT Tirupati, fueled by caffeine and a knack for
                  crafting cool, innovative tech. I'm all about solving puzzles, coding up game-changers,
                  and tossing my hat into the open-source ring—because who doesn't love a good git commit?
                </p>
              </div>
              <div className="relative w-64 h-64 rounded-full overflow-hidden">
                <Image
                  src={SirishImage}
                  alt="Sirish Sekhar"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>



        {/* Experience Section */}
        <section id="experience" className="container section-padding-small">
          <h2 className="heading gradient-text text-center mb-12">Work Experience</h2>
          <div className="relative grid gap-6 max-w-5xl mx-auto">
            {experiences.map((exp, index) => (
              <div key={exp.company} className="relative">
                <ExperienceCard {...exp} />
                {index !== experiences.length - 1 && (
                  <div className="absolute left-8 top-full w-[2px] h-6 bg-gradient-to-b from-blue-400/50 to-transparent" />
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Education Section */}
        <section id="education" className="container section-padding-small">
          <h2 className="heading gradient-text text-center mb-8 sm:mb-12">Education</h2>
          <div className="glass-card p-4 sm:p-6 max-w-5xl mx-auto">
            <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-4 sm:gap-6">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left">
                {/* Logo */}
                <div className="relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 aspect-square rounded-full glass-effect bg-white">
                  <div className="relative w-10 h-10 sm:w-12 sm:h-12 aspect-square">
                    <Image
                      src={IITLogo}
                      alt="IIT Tirupati logo"
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 40px, 48px"
                    />
                  </div>
                </div>
                {/* College Details */}
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-blue-300">
                    Indian Institute of Technology, Tirupati
                  </h3>
                  <p className="text-gray-400 text-sm sm:text-base">
                    B.Tech in Computer Science and Engineering
                  </p>
                  <div className="mt-1 sm:mt-2 text-gray-400">
                    <p className="text-sm sm:text-base">CGPA: 8.5/10</p>
                  </div>
                </div>
              </div>
              {/* Year */}
              <p className="text-xs sm:text-sm text-gray-500 whitespace-nowrap">2020 - 2024</p>
            </div>
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="container section-padding-small">
          <h2 className="heading gradient-text text-center mb-6">Projects</h2>
          <div className="relative max-w-5xl mx-auto">
            <div className="glass-card p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-semibold text-blue-300">{projects[currentProject].title}</h3>
                  <p className="text-gray-400">{projects[currentProject].organization}</p>
                  <p className="text-sm text-gray-500">{projects[currentProject].period}</p>
                </div>
                <a
                  href={projects[currentProject].link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-button px-4 py-2 rounded-lg hover:scale-105 transition-transform"
                >
                  View on GitHub
                </a>
              </div>

              <div className="space-y-4 mb-6">
                <p className="text-gray-300">{projects[currentProject].description}</p>
                <p className="text-gray-300">{projects[currentProject].role}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                {projects[currentProject].tech.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 glass-effect rounded-full text-sm text-blue-300"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-center gap-4 mt-6">
              <button
                onClick={prevProject}
                className="glass-button p-2 rounded-full hover:scale-110 transition-transform"
                aria-label="Previous project"
              >
                <ChevronLeft className="w-6 h-6 text-blue-300" />
              </button>
              <button
                onClick={nextProject}
                className="glass-button p-2 rounded-full hover:scale-110 transition-transform"
                aria-label="Next project"
              >
                <ChevronRight className="w-6 h-6 text-blue-300" />
              </button>
            </div>

            {/* Dots indicator */}
            <div className="flex justify-center gap-2 mt-4">
              {projects.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentProject(index)}
                  className={`w-2 h-2 rounded-full transition-all ${index === currentProject
                      ? 'bg-blue-400 w-4'
                      : 'bg-blue-400/30'
                    }`}
                  aria-label={`Go to project ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="container section-padding">
          <h2 className="heading gradient-text text-center mb-12">Let's Connect</h2>
          <div className="glass-card p-8 max-w-5xl mx-auto">
            <div className="flex flex-wrap justify-center gap-6">
              <a
                href="https://x.com/sirishzlq2024"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-button px-6 py-3 rounded-lg flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
                X (Twitter)
              </a>

              <a
                href="https://www.linkedin.com/in/sirish-sekhar-6896b51a7"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-button px-6 py-3 rounded-lg flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.5 2h-17A1.5 1.5 0 002 3.5v17A1.5 1.5 0 003.5 22h17a1.5 1.5 0 001.5-1.5v-17A1.5 1.5 0 0020.5 2zM8 19H5v-9h3zM6.5 8.25A1.75 1.75 0 118.3 6.5a1.78 1.78 0 01-1.8 1.75zM19 19h-3v-4.74c0-1.42-.6-1.93-1.38-1.93A1.74 1.74 0 0013 14.19a.66.66 0 000 .14V19h-3v-9h2.9v1.3a3.11 3.11 0 012.7-1.4c1.55 0 3.36.86 3.36 3.66z" />
                </svg>
                LinkedIn
              </a>

              <a
                href="https://github.com/sirish123"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-button px-6 py-3 rounded-lg flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z" />
                </svg>
                GitHub
              </a>

              <a
                href="mailto:sirishzlq2024@gmail.com"
                className="glass-button px-6 py-3 rounded-lg flex items-center gap-2 hover:scale-105 transition-transform"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Email
              </a>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
