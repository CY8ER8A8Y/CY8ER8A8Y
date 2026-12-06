import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { siteConfig } from './src/data/siteConfig.ts'

/** Replaces %SITE_URL% in index.html with siteConfig.domain (canonical + social tags). */
function siteUrl(): Plugin {
  return {
    name: 'wen-site-url',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteConfig.domain.replace(/\/$/, '')),
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), siteUrl()],
  build: {
    // The 3D engine (three.js) is one lazily-loaded chunk of ~1 MB (~270 kB
    // gzipped). It is not part of the initial page load, so the default
    // 500 kB warning is raised to keep the build output quiet.
    chunkSizeWarningLimit: 1100,
  },
})
