import * as THREE from 'three'

/**
 * Small canvas-generated textures. No image downloads, crisp at any size
 * that matters, and easy to tweak.
 */

function canvas(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  return { c, ctx }
}

function toTexture(c: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}

const MONO = '"JetBrains Mono Variable", "JetBrains Mono", ui-monospace, monospace'
const SANS = '"Inter Tight Variable", "Inter Tight", system-ui, sans-serif'

/** Dark dial with a soft sunburst, minute track and a quiet wordmark. */
export function dialTexture({
  base = '#1d1c1b',
  print = '#ece7dc',
  accent = '#e0451f',
  wordmark = 'WEN',
  sub = 'AUTOMATIC',
  numerals = true,
} = {}) {
  const S = 1024
  const { c, ctx } = canvas(S)
  const cx = S / 2

  // Base with gentle radial falloff
  const g = ctx.createRadialGradient(cx, cx * 0.9, 20, cx, cx, cx)
  g.addColorStop(0, '#2c2a28')
  g.addColorStop(1, base)
  ctx.fillStyle = g
  ctx.fillRect(0, 0, S, S)

  // Sunburst: fine radial strokes
  ctx.save()
  ctx.translate(cx, cx)
  for (let i = 0; i < 720; i++) {
    const a = (i / 720) * Math.PI * 2
    const l = 0.035 + 0.04 * Math.abs(Math.sin(a * 2 + 0.6))
    ctx.strokeStyle = `rgba(255,255,255,${l * 0.6})`
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * 40, Math.sin(a) * 40)
    ctx.lineTo(Math.cos(a) * cx, Math.sin(a) * cx)
    ctx.stroke()
  }

  // Minute track
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2
    const major = i % 5 === 0
    const r0 = cx * (major ? 0.905 : 0.925)
    const r1 = cx * 0.955
    ctx.strokeStyle = print
    ctx.globalAlpha = major ? 0.95 : 0.6
    ctx.lineWidth = major ? 4 : 2
    ctx.beginPath()
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0)
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  // Thin rings bounding the track
  ctx.strokeStyle = print
  ctx.globalAlpha = 0.35
  ctx.lineWidth = 1.5
  for (const r of [0.958, 0.9]) {
    ctx.beginPath()
    ctx.arc(0, 0, cx * r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  // Seconds numerals every 5
  ctx.fillStyle = print
  ctx.globalAlpha = 0.55
  ctx.font = `500 20px ${MONO}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  for (let i = 5; numerals && i <= 60; i += 5) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2
    const r = cx * 0.985
    ctx.save()
    ctx.translate(Math.cos(a) * r, Math.sin(a) * r)
    ctx.rotate(a + Math.PI / 2)
    ctx.fillText(String(i).padStart(2, '0'), 0, 0)
    ctx.restore()
  }
  ctx.globalAlpha = 1

  // Wordmark + sub line
  ctx.fillStyle = print
  ctx.font = `600 44px ${SANS}`
  ctx.letterSpacing = '10px'
  ctx.fillText(wordmark, 5, -cx * 0.42)
  ctx.font = `500 17px ${MONO}`
  ctx.letterSpacing = '5px'
  ctx.globalAlpha = 0.7
  ctx.fillText(sub, 3, cx * 0.4)
  ctx.globalAlpha = 1
  // Accent dot
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.arc(0, cx * 0.47, 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  return toTexture(c)
}

/** Perlage: overlapping circular graining, as on a main plate. */
export function perlageTexture(base = '#c9c6bf') {
  const S = 1024
  const { c, ctx } = canvas(S)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, S, S)
  const step = 34
  for (let y = 0; y < S + step; y += step * 0.8) {
    for (let x = ((y / (step * 0.8)) % 2) * (step / 2); x < S + step; x += step) {
      const g = ctx.createRadialGradient(x - 4, y - 4, 1, x, y, step * 0.75)
      g.addColorStop(0, 'rgba(255,255,255,0.32)')
      g.addColorStop(0.55, 'rgba(255,255,255,0.05)')
      g.addColorStop(0.9, 'rgba(0,0,0,0.12)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(x, y, step * 0.75, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  return toTexture(c)
}

/** Côtes de Genève: soft parallel bands for bridges and rotors. */
export function stripesTexture(base = '#cfccc5', bands = 12) {
  const S = 1024
  const { c, ctx } = canvas(S)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, S, S)
  const w = S / bands
  ctx.save()
  ctx.translate(S / 2, S / 2)
  ctx.rotate(-0.42)
  ctx.translate(-S, -S)
  for (let i = 0; i < bands * 3; i++) {
    const x = i * w
    const g = ctx.createLinearGradient(x, 0, x + w, 0)
    g.addColorStop(0, 'rgba(0,0,0,0.10)')
    g.addColorStop(0.45, 'rgba(255,255,255,0.28)')
    g.addColorStop(0.55, 'rgba(255,255,255,0.18)')
    g.addColorStop(1, 'rgba(0,0,0,0.12)')
    ctx.fillStyle = g
    ctx.fillRect(x, 0, w, S * 2)
  }
  ctx.restore()
  return toTexture(c)
}

/** Text engraved around a ring (casebacks, rotors). */
export function ringTextTexture({
  text,
  base = '#bdb9b1',
  ink = 'rgba(40,38,35,0.75)',
  radius = 0.84,
  size = 30,
}: {
  text: string
  base?: string
  ink?: string
  radius?: number
  size?: number
}) {
  const S = 1024
  const { c, ctx } = canvas(S)
  ctx.fillStyle = base
  ctx.fillRect(0, 0, S, S)
  // subtle brushed circular grain
  ctx.translate(S / 2, S / 2)
  for (let r = 40; r < S / 2; r += 3) {
    ctx.strokeStyle = `rgba(${Math.random() > 0.5 ? '255,255,255' : '0,0,0'},${0.03 + Math.random() * 0.04})`
    ctx.beginPath()
    ctx.arc(0, 0, r, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.fillStyle = ink
  ctx.font = `500 ${size}px ${MONO}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const chars = text.split('')
  const R = (S / 2) * radius
  const step = (size * 0.78) / R
  let a = -Math.PI / 2 - (step * chars.length) / 2
  for (const ch of chars) {
    ctx.save()
    ctx.rotate(a + Math.PI / 2)
    ctx.fillText(ch, 0, -R)
    ctx.restore()
    a += step
  }
  return toTexture(c)
}

/** Dark circuit board with gold traces and pads. */
export function pcbTexture() {
  const S = 1024
  const { c, ctx } = canvas(S)
  ctx.fillStyle = '#1f2a24'
  ctx.fillRect(0, 0, S, S)
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  ctx.strokeStyle = 'rgba(201,162,94,0.55)'
  ctx.lineCap = 'round'
  for (let i = 0; i < 70; i++) {
    let x = rnd() * S
    let y = rnd() * S
    ctx.lineWidth = 3 + rnd() * 4
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let k = 0; k < 4; k++) {
      const horizontal = rnd() > 0.5
      const len = 40 + rnd() * 160
      if (horizontal) x += rnd() > 0.5 ? len : -len
      else y += rnd() > 0.5 ? len : -len
      if (rnd() > 0.6) {
        x += 30
        y += 30
      }
      ctx.lineTo(x, y)
    }
    ctx.stroke()
    ctx.fillStyle = 'rgba(214,180,110,0.8)'
    ctx.beginPath()
    ctx.arc(x, y, 7, 0, Math.PI * 2)
    ctx.fill()
  }
  // chips
  ctx.fillStyle = '#141414'
  ctx.fillRect(S * 0.36, S * 0.36, S * 0.28, S * 0.28)
  ctx.fillRect(S * 0.15, S * 0.62, S * 0.14, S * 0.1)
  ctx.fillRect(S * 0.68, S * 0.2, S * 0.12, S * 0.12)
  ctx.fillStyle = 'rgba(236,231,220,0.6)'
  ctx.font = `500 22px ${MONO}`
  ctx.fillText('WEN-A1', S * 0.41, S * 0.51)
  return toTexture(c)
}

/** Fine perforation for acoustic mesh. Used as alpha map. */
export function meshTexture() {
  const S = 512
  const { c, ctx } = canvas(S)
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, S, S)
  ctx.fillStyle = '#000'
  const step = 12
  for (let y = 0; y < S; y += step) {
    for (let x = (y / step) % 2 ? step / 2 : 0; x < S; x += step) {
      ctx.beginPath()
      ctx.arc(x, y, 3.2, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  const t = toTexture(c, false)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  return t
}

/**
 * Brushed metal as a roughness map (linear data, not colour). Fine streaks
 * along U; on a lathe that is around the circumference, like a case flank.
 * `polishedEdges` keeps the first and last part of V mirror-smooth, the way
 * a brushed flank meets a polished chamfer.
 */
export function brushedTexture({ base = 0.34, spread = 0.12, polishedEdges = 0, polish = 0.1 } = {}) {
  const W = 512, H = 512
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const ctx = c.getContext('2d')!
  const v = (x: number) => Math.round(Math.max(0, Math.min(1, x)) * 255)
  ctx.fillStyle = `rgb(0,${v(base)},0)`
  ctx.fillRect(0, 0, W, H)
  let seed = 11
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < 2600; i++) {
    const y = rand() * H
    const x = rand() * W
    const len = 60 + rand() * 420
    ctx.strokeStyle = `rgba(0,${v(base + (rand() - 0.5) * 2 * spread)},0,${0.25 + rand() * 0.5})`
    ctx.lineWidth = 0.6 + rand() * 1.1
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + len, y + (rand() - 0.5) * 0.6)
    ctx.stroke()
    if (x + len > W) {
      ctx.beginPath()
      ctx.moveTo(x - W, y)
      ctx.lineTo(x - W + len, y)
      ctx.stroke()
    }
  }
  if (polishedEdges > 0) {
    const e = polishedEdges * H
    ctx.fillStyle = `rgb(0,${v(polish)},0)`
    ctx.fillRect(0, 0, W, e)
    ctx.fillRect(0, H - e, W, e)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.ClampToEdgeWrapping
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}
