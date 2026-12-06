/**
 * Regenerates the preview images in public/images from the live 3D scenes.
 *
 *   1. npm run dev            (in another terminal)
 *   2. npm run posters        (needs Playwright: npm i -D playwright && npx playwright install chromium)
 *
 * Edit the SHOTS list when you add or change projects.
 */
import { chromium } from 'playwright'

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/'

const SHOTS = [
  // SVG experience: no WebGL, jumps to the finished state with &finished
  { out: 'public/images/projects/schuifpui.jpg', view: 'schuifpui', size: [2100, 900], ready: '.sp', finished: true, bg: 'edeee9' },
  { out: 'public/images/projects/energy-map.jpg', view: 'energy-map', size: [1600, 1200], ready: '.em-scene g', bg: 'edeee9' },
  { out: 'public/images/projects/watch.jpg', view: 'anatomy-of-a-watch', size: [1600, 1200], explode: true },
  { out: 'public/images/projects/headphones.jpg', view: 'inside-the-product', size: [1500, 1200], explode: true },
  { out: 'public/images/projects/gearbox.jpg', view: 'in-motion', size: [2100, 900], explode: true, zoom: 0.8 },
  { out: 'public/images/og-image.jpg', view: 'anatomy-of-a-watch', size: [1200, 630], explode: true, bg: 'f6f6f1' },
  { out: 'public/images/hero-watch.png', view: 'anatomy-of-a-watch', size: [800, 800], hero: true, transparent: true },
]

const browser = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist'] })
// ONLY=schuifpui npm run posters → regenerate just the matching image(s)
for (const s of SHOTS.filter((x) => !process.env.ONLY || x.out.includes(process.env.ONLY))) {
  const page = await browser.newPage({ viewport: { width: s.size[0], height: s.size[1] }, deviceScaleFactor: 1 })
  const q = new URLSearchParams({ view: s.view })
  q.set('clean', '')
  if (s.transparent) q.set('transparent', '')
  else q.set('bg', s.bg ?? 'edeee9')
  if (s.hero) q.set('hero', '')
  if (s.zoom) q.set('zoom', String(s.zoom))
  if (s.finished) q.set('finished', '')
  await page.goto(`${BASE}?${q}`, { waitUntil: 'networkidle' })
  await page.waitForSelector(s.ready ?? '.xp.is-ready', { timeout: 30000 })
  await page.waitForTimeout(800)
  if (s.explode) {
    await page.evaluate(() => document.querySelector('.xp-explore')?.click())
    await page.waitForTimeout(5500)
  }
  const png = s.out.endsWith('.png')
  await page.screenshot({ path: s.out, type: png ? 'png' : 'jpeg', quality: png ? undefined : 84, omitBackground: !!s.transparent })
  console.log('✓', s.out)
  await page.close()
}
await browser.close()
