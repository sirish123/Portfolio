export interface Job { slug: string; company: string; role: string; period: string; place: string; line: string; facts: [string, string][]; points: string[]; tech: string[] }
export const jobs: Job[] = [
  {
    slug: 'cohesity', company: 'Cohesity', role: 'Software Development Engineer-2', period: 'Aug 2025 - Present', place: 'Bengaluru, India',
    line: 'I lead the partner integrations that carry Cohesity into other companies’ systems, and build the APIs and MCP servers behind them.',
    facts: [['Led', 'partner integrations with ServiceNow, Splunk, Terraform, VMware VCF and HPE Morpheus'], ['3 h to 1 h', 'compatibility checks in CI, blocking breaking changes before release'], ['One', 'error format across every HTTP and RPC service, built on RFC 9457']],
    points: [
      'Led partner integrations of Cohesity APIs into enterprise ecosystems including ServiceNow, Splunk, Terraform, VMware Cloud Foundation (VCF) and HPE Morpheus, enabling infrastructure automation across multiple external platforms',
      'Worked directly with enterprise engineering teams at a European energy company and a European IT services firm to enhance the Cohesity–HPE Morpheus integration: distributed locking for 3-node HA environments, concurrency support, and VMware synchronization, backup and restore workflows',
      'Designed a company-wide API error framework on RFC 9457 (Problem Details for HTTP APIs): every error across Cohesity’s HTTP and RPC backend services returns one machine-readable format with a Universal Message Identifier (UMI), each publicly documented with likely causes and fixes',
      'Built internal MCP (Model Context Protocol) servers that expose API metadata and specifications to agentic tooling, automating V1 to V2 API migration workflows for a Fortune 100 bank’s API team',
      'Laid out the V1 to V2 API migration plan that API-owning teams across the company followed to move 250+ APIs, and migrated some of them myself. Wrote control-plane and data-plane APIs in Go, standardizing OpenAPI specifications',
      'Designed automated V1/V2 API backward-compatibility validation in CI/CD, cutting verification time from 3 hours to 1 hour while blocking breaking contract changes before release',
      'Revamped the Cohesity API Developer Portal with structured, machine-readable API content that serves both engineers and AI agents',
    ],
    tech: ['Go', 'MCP', 'OpenAPI', 'RFC 9457', 'REST & RPC', 'ServiceNow, Splunk, Terraform', 'VMware VCF, HPE Morpheus', 'CI/CD'],
  },
  {
    slug: 'bny', company: 'BNY', role: 'Software Development Engineer-1', period: 'Aug 2024 - Aug 2025', place: 'Chennai, India',
    line: 'I helped put LLM document extraction into production for a payments platform that reads checks at high volume, with every cutover gated on evals.',
    facts: [['$1 million', 'saved by replacing two vendor OCR products'], ['80%', 'fewer manual touchpoints'], ['Built', 'the portal where operators check and correct what the AI reads, then cut its response time from 10 s to 1 s']],
    points: [
      'Took LLM document extraction to production for the wholesale lockbox payments platform serving large corporate clients: core engineer on replacing two vendor OCR products with BNY’s in-house AI platform (Eliza), processing high-volume check transactions across 6 microservices',
      'Gated each customer’s cutover on evals: replayed historical production batches through the new engine and scored its output field by field against the vendor baseline before switching traffic',
      'Built the human-in-the-loop verification portal end to end with .NET Core and Razor Pages, where operators approve or correct AI-extracted fields; cut response latency from 10 seconds to 1 second, and every correction feeds accuracy dashboards used to tune prompts',
      'Achieved an 80% reduction in manual touchpoints and $1 million in savings by replacing vendor licensing costs with the in-house solution',
      'Implemented a GitLab CI/CD pipeline with Ansible, cutting manual release time by 70%',
      'Refactored a Java (Spring Boot) application, cutting response time by 10%, removing redundant code and adding structured logging',
    ],
    tech: ['.NET Core', 'Razor Pages', 'Java', 'OCR', 'LLM', 'Evals', 'GitLab CI/CD', 'Microservices', 'SQL'],
  },
  {
    slug: 'thoughtspot', company: 'ThoughtSpot', role: 'Engineering Intern', period: 'May 2023 - Jul 2023', place: 'Hyderabad, India',
    line: 'A pile of more than 10,000 logs, and one of them explains the failure. I wrote the parsers that find it.',
    facts: [['90%', 'less log volume to read, using similarity clustering and time series analysis'], ['30+', 'test cases added with Cucumber and Playwright']],
    points: [
      'Designed and implemented log parsers for multi-service error detection, leveraging cosine similarity-based clustering and time series analysis to reduce log analysis volume by 90% (from 10,000+ logs), significantly improving error isolation efficiency',
      'Enhanced backend test coverage by adding 30+ test cases using Cucumber and Playwright, boosting test suite stability and reducing flakiness, while automating critical workflows for improved reliability',
    ],
    tech: ['Python', 'Cucumber', 'Playwright', 'Machine Learning', 'Time Series Analysis', 'Log Analysis'],
  },
  {
    slug: 'pluscash', company: 'PlusCash', role: 'Engineering Intern', period: 'Mar 2023 - Apr 2023', place: 'Bengaluru, India',
    line: 'A mutual fund investment app, from identity checks to opening an account.',
    facts: [['5+', 'services revamped, including KYC and account creation']],
    points: [
      'Assisted in developing an application for mutual fund investments and revamped 5+ services including KYC Verification, Investor account creation, Mutual fund account creation within the application using Next.js and CockroachDB',
      'Successfully integrated 3rd-party APIs into an existing application for customer on-boarding. Crafted data schemas for customer information storage by leveraging Prisma in conjunction with CockroachDB',
    ],
    tech: ['Next.js', 'CockroachDB', 'Prisma', 'API Integration', 'TypeScript', 'React'],
  },
]

export interface Project { id: string; title: string; heading: string; kind: string; period: string; text: string; role: string; tech: string[]; link: string; linkLabel: string }
export const projects: Project[] = [
  {
    id: 'earlyink', title: 'EarlyInk', heading: 'EarlyInk', kind: 'A small drawing model, open on Hugging Face', period: 'Dec 2026',
    text: 'A 54M-parameter model that draws from words, stroke by stroke. I fine-tuned PenGPT, Sam Greydanus’s open model, with reinforcement learning so it draws better and puts the telling parts first. Claude preferred its drawings to the original’s in 82% of the pairs it judged consistently.',
    role: 'I built the training environment, the judges and the benchmark with Claude Code.',
    tech: ['Reinforcement Learning', 'GRPO', 'PyTorch', 'Evals'], link: 'https://huggingface.co/sirish27/earlyink', linkLabel: 'See it on Hugging Face',
  },
  {
    id: 'thinktrail', title: 'ThinkTrail', heading: 'ThinkTrail', kind: 'AI Chrome extension, live on the Chrome Web Store', period: 'Nov 2026 - Present',
    text: 'Say what a browsing session is for and press Record. ThinkTrail shows how much of your time served that goal, then turns the pages you read into study notes and flashcards. It runs on-device with Gemini Nano, with your own Claude, OpenAI or Gemini key, or on a hosted Cloudflare Worker.',
    role: 'I designed, built and shipped all of it: the recorder, the AI analysis, the reports and flashcards, the Cloudflare backend, and sync to Notion and Obsidian.',
    tech: ['TypeScript', 'Chrome Extensions', 'Claude API', 'Gemini Nano', 'Cloudflare Workers'],
    link: 'https://chromewebstore.google.com/detail/thinktrail/jhhonjogafnnpogchehgnihnkkpoekkp', linkLabel: 'See it on the Chrome Web Store',
  },
  {
    id: 'evar', title: 'Risk-Seeking Reinforcement Learning via Multi-Timescale EVaR Optimization', heading: 'Worth the risk', kind: 'Transactions on Machine Learning Research (TMLR)', period: 'October 2025',
    text: 'The best reward is often rare, and a learning algorithm can get stuck on the nearest small hill. This paper trains agents to go after it, by optimizing Entropic Value-at-Risk (EVaR) on multiple timescales and injecting noise to climb out.',
    role: 'Co-author. I built a custom GridWorld and evaluated VaR, CVaR and EVaR across GridWorld and MuJoCo environments.',
    tech: ['Reinforcement Learning', 'Python', 'PyTorch', 'MuJoCo'], link: 'https://openreview.net/pdf?id=4nbEgNDsii', linkLabel: 'Read the paper',
  },
  {
    id: 'dhwani', title: 'Dhwani Sarathi', heading: 'Dhwani Sarathi', kind: 'Smart India Hackathon 2023 winner, for the Ministry of Social Justice and Empowerment', period: 'Nov 2023 - Dec 2023',
    text: 'A hearing test in an app. It finds hearing loss in children early, while there is still time to act on it.',
    role: 'I built authentication, the backend schema and the APIs, and connected the frontend to them.',
    tech: ['React Native', 'Expo', 'Firebase', 'Django', 'REST APIs'], link: 'https://github.com/sirish123/DhwaniSarathi', linkLabel: 'See the code',
  },
  {
    id: 'grow-simplee', title: 'Grow Simplee Route Optimization', heading: 'Shorter routes', kind: 'Grow Simplee, Inter IIT at IIT Kanpur', period: 'Dec 2022 - Feb 2023',
    text: 'Which van goes where, and in what order? A web app that plans delivery routes for a fleet of 50+ drivers across 1,000+ locations by solving the Capacitated Vehicle Routing Problem.',
    role: 'I developed the web interface and integrated Google OR-Tools to plan the routes.',
    tech: ['React.js', 'Flask', 'Google OR-Tools', 'Optimization Algorithms'], link: 'https://github.com/sirish123/GrowSimplee_InterIIT', linkLabel: 'See the code',
  },
]
export const links = [
  { label: 'Email', href: 'mailto:sirishzlq2024@gmail.com' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sirish-sekhar-6896b51a7' },
  { label: 'GitHub', href: 'https://github.com/sirish123' },
  { label: 'X', href: 'https://x.com/sirishzlq2024' },
]
