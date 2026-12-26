/**
 * Regenerates the images in public/images from the live models, and
 * src/data/callouts.json: where the part names and their lines sit on them.
 *
 *   1. npm run dev            (in another terminal)
 *   2. npm run posters        (needs Playwright: npm i -D playwright && npx playwright install chromium)
 *
 * Images are transparent WebP, so they always match the page colour.
 * Edit the SHOTS list when you add or change projects; keep `size` in step
 * with `previewSize` in src/data/projects.ts.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'

const BASE = process.env.BASE_URL ?? 'http://localhost:5173/'
const CALLOUTS = 'src/data/callouts.json'

// `scale` renders more pixels at the same layout size (sharp on dense screens).
const SHOTS = [
  { out: 'projects/schuifpui.webp', view: 'schuifpui', size: [1500, 1080], ready: '.sp', finished: true },
  { out: 'projects/watch.webp', view: 'anatomy-of-a-watch', size: [1328, 690], scale: 1.6, zoom: 0.76, open: true, names: true },
  { out: 'projects/headphones.webp', view: 'inside-the-product', size: [900, 700], scale: 1.6, zoom: 0.94, open: true, names: true },
  { out: 'projects/gearbox.webp', view: 'in-motion', size: [560, 620], scale: 2, open: true, names: true },
  { out: 'projects/energy-map.webp', view: 'energy-map', size: [1500, 1080], ready: '.em-scene g' },
  { out: 'projects/warmtepomp.webp', app: '/experiences/warmtepomp/index.html', size: [1300, 1040] },
  { out: 'hero-watch.webp', view: 'anatomy-of-a-watch', size: [900, 900], scale: 1.5, hero: true },
  { out: 'og-image.jpg', view: 'anatomy-of-a-watch', size: [1200, 630], open: true },
]

const only = process.env.ONLY
const shots = SHOTS.filter((s) => !only || s.out.includes(only))
const callouts = JSON.parse(readFileSync(CALLOUTS, 'utf8'))
const browser = await chromium.launch({ args: ['--use-gl=angle', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] })

for (const s of shots) {
  const [width, height] = s.size
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: s.scale ?? 1 })
  const jpg = s.out.endsWith('.jpg')

  if (s.app) {
    await page.goto(new URL(s.app, BASE).href, { waitUntil: 'load' })
    // Only the drawing, opened up, without the app's own interface.
    await page.addStyleTag({
      content: `html,body,.card{background:transparent!important}.top,.panel,.dock,.corner,.info,.back{display:none!important}
        .wrap{display:block!important;padding:0!important}.card,.fig{position:fixed!important;inset:0;height:auto!important}`,
    })
    await page.evaluate(() => {
      const ex = document.querySelector('#ex')
      ex.value = '100'
      ex.dispatchEvent(new Event('input', { bubbles: true }))
      window.dispatchEvent(new Event('resize'))
    })
    await page.waitForTimeout(2500)
  } else {
    const q = new URLSearchParams({ view: s.view, clean: '' })
    if (jpg) q.set('bg', 'd3dbd0')
    else q.set('transparent', '')
    for (const flag of ['open', 'hero', 'finished']) if (s[flag]) q.set(flag, '')
    if (s.zoom) q.set('zoom', String(s.zoom))
    await page.goto(`${BASE}?${q}`, { waitUntil: 'load' })
    await page.waitForSelector(s.ready ?? '.xp.is-ready', { timeout: 40000 })
    await page.waitForTimeout(4000)
  }

  if (s.names) {
    callouts[s.view] = await page.evaluate(
      ([w, h]) => {
        const pct = (v, of) => Math.round((v / of) * 10000) / 100
        const lines = [...document.querySelectorAll('.xp-labels__lines polyline')]
        return [...document.querySelectorAll('.xp-label')].map((el, i) => {
          const r = el.getBoundingClientRect()
          return {
            name: el.textContent,
            x: pct(r.left + r.width / 2, w),
            y: pct(r.top + r.height / 2, h),
            line: lines[i].getAttribute('points').split(' ').map((p) => {
              const [x, y] = p.split(',').map(Number)
              return [pct(x, w), pct(y, h)]
            }),
          }
        })
      },
      [width, height],
    )
  }
  // The names are real text on the page, so they are not part of the picture.
  await page.addStyleTag({ content: '.xp-labels{display:none!important}' })

  const out = `public/images/${s.out}`
  if (jpg) await page.screenshot({ path: out, type: 'jpeg', quality: 88 })
  else {
    const png = await page.screenshot({ type: 'png', omitBackground: true })
    const webp = await page.evaluate(async (src) => {
      const img = new Image()
      img.src = src
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.naturalWidth
      c.height = img.naturalHeight
      c.getContext('2d').drawImage(img, 0, 0)
      return c.toDataURL('image/webp', 0.86).split(',')[1]
    }, `data:image/png;base64,${png.toString('base64')}`)
    writeFileSync(out, Buffer.from(webp, 'base64'))
  }
  console.log('✓', out)
  await page.close()
}

writeFileSync(CALLOUTS, `${JSON.stringify(callouts, null, 1)}\n`)
await browser.close()
