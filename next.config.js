/** @type {import('next').NextConfig} */
// Static export for GitHub Pages. The site lives under /Portfolio there, so the
// Pages workflow sets PAGES_BASE_PATH=/Portfolio; local `npm run dev` stays at /.
const basePath = process.env.PAGES_BASE_PATH || ''

const nextConfig = {
  output: 'export',
  basePath,
  trailingSlash: true, // /experience/bny/ -> experience/bny/index.html, which Pages serves directly
  images: {
    unoptimized: true, // Pages is static hosting: no image optimization server
  },
}

module.exports = nextConfig
