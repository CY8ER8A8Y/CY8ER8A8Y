import * as THREE from 'three'

/**
 * A Delft-blue plate painting, generated on a canvas: a windmill scene in
 * the well, a scalloped band in the cavetto and floral panels on the rim.
 * Everything is drawn with soft, layered "brush" strokes in cobalt.
 *
 * The canvas maps onto the plate face with planar UVs: the canvas centre is
 * the plate centre and its edge is the plate's outer radius (R).
 */

export const COBALT = '#1d3687'
const INK = 'rgba(18, 36, 112, 0.96)'
const MID = 'rgba(30, 56, 150, 0.66)'
const WASH = 'rgba(44, 78, 172, 0.28)'

/** Deterministic pseudo-random numbers so the plate looks the same every time. */
function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

interface Radii {
  well: number
  cavetto: number
  rim: number
}

export function delftTexture(R: number, radii: Radii, { size = 2048, lettering = 'WEN' } = {}) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  const C = size / 2
  const px = (r: number) => (r / R) * C
  const rand = rng(11)

  // Glaze: warm tin-white with a faint blue cast towards the rim.
  const g = ctx.createRadialGradient(C, C, 0, C, C, C)
  g.addColorStop(0, '#f8f7f1')
  g.addColorStop(0.8, '#f3f3ee')
  g.addColorStop(1, '#e9ecef')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)

  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  /** A wobbly hand-drawn stroke through points. */
  const stroke = (pts: [number, number][], width: number, color = INK, wobble = 1.2) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.beginPath()
    pts.forEach(([x, y], i) => {
      const jx = (rand() - 0.5) * wobble, jy = (rand() - 0.5) * wobble
      if (i === 0) ctx.moveTo(x + jx, y + jy)
      else ctx.lineTo(x + jx, y + jy)
    })
    ctx.stroke()
  }
  const circle = (r: number, width: number, color = INK) => {
    const pts: [number, number][] = []
    for (let i = 0; i <= 360; i += 3) {
      const a = (i / 180) * Math.PI
      pts.push([C + Math.cos(a) * r, C + Math.sin(a) * r])
    }
    stroke(pts, width, color, 0.8)
  }
  const blob = (x: number, y: number, rx: number, ry: number, color: string, rot = 0) => {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)
    ctx.fill()
  }

  const rW = px(radii.well), rC = px(radii.cavetto), rR = px(radii.rim)

  /* ── Rim: eight panels of flowers and scrolls ── */
  circle(rR - 10, 6)
  circle(rC + 6, 5)
  const panels = 8
  for (let k = 0; k < panels; k++) {
    const a0 = (k / panels) * Math.PI * 2
    const mid = (rC + rR) / 2
    // panel divider: a little column of beads
    for (let b = 0; b < 4; b++) {
      const rr = rC + 18 + ((rR - rC - 36) * b) / 3
      blob(C + Math.cos(a0) * rr, C + Math.sin(a0) * rr, 5, 5, INK)
    }
    // tulip in the panel centre
    const am = a0 + Math.PI / panels
    const cx = C + Math.cos(am) * mid, cy = C + Math.sin(am) * mid
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(am + Math.PI / 2)
    blob(0, -6, 26, 34, WASH)
    blob(-9, -12, 10, 22, MID, -0.35)
    blob(9, -12, 10, 22, MID, 0.35)
    blob(0, -16, 9, 24, INK)
    stroke([[0, 6], [0, 40]], 4)
    stroke([[0, 30], [-22, 20], [-34, 30]], 3.5)
    stroke([[0, 26], [22, 16], [34, 26]], 3.5)
    blob(-28, 24, 10, 5, MID, 0.4)
    blob(28, 20, 10, 5, MID, -0.4)
    ctx.restore()
    // scrolls either side
    for (const side of [-1, 1]) {
      const as = am + side * (Math.PI / panels) * 0.55
      const sx = C + Math.cos(as) * mid, sy = C + Math.sin(as) * mid
      const pts: [number, number][] = []
      for (let t = 0; t <= 1; t += 0.05) {
        const r = 22 * (1 - t * 0.8), a = side * t * Math.PI * 2.2
        pts.push([sx + Math.cos(a + as) * r, sy + Math.sin(a + as) * r])
      }
      stroke(pts, 3, MID)
    }
  }

  /* ── Cavetto: scalloped lambrequin band ── */
  circle(rW + 4, 4)
  const scallops = 36
  for (let k = 0; k < scallops; k++) {
    const a = (k / scallops) * Math.PI * 2
    const r = (rW + rC) / 2
    const x = C + Math.cos(a) * r, y = C + Math.sin(a) * r
    blob(x, y, 15, 9, WASH, a)
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(C, C, r + 10, a - 0.07, a + 0.07)
    ctx.stroke()
    blob(C + Math.cos(a) * (r - 6), C + Math.sin(a) * (r - 6), 3.5, 3.5, INK)
  }

  /* ── Well: windmill on a dyke, water, a boat, birds ── */
  ctx.save()
  ctx.beginPath()
  ctx.arc(C, C, rW - 8, 0, Math.PI * 2)
  ctx.clip()
  const s = rW / 300 // scene scale: designed on a 600px circle
  const X = (v: number) => C + v * s, Y = (v: number) => C + v * s

  // sky wash with clouds
  for (let i = 0; i < 9; i++) blob(X(-220 + rand() * 440), Y(-210 + rand() * 90), (40 + rand() * 50) * s, (12 + rand() * 10) * s, WASH)
  for (let i = 0; i < 5; i++) {
    const x = -200 + rand() * 400, y = -200 + rand() * 80
    const pts: [number, number][] = []
    for (let t = 0; t <= 1; t += 0.08) pts.push([X(x + t * 70), Y(y - Math.sin(t * Math.PI * 3) * 6)])
    stroke(pts, 2.5 * s, MID)
  }
  // birds
  for (let i = 0; i < 4; i++) {
    const x = 60 + i * 34 + rand() * 12, y = -150 + rand() * 40
    stroke([[X(x - 10), Y(y)], [X(x - 4), Y(y - 6)], [X(x), Y(y)], [X(x + 4), Y(y - 6)], [X(x + 10), Y(y)]], 2.6 * s)
  }
  // land: dyke and polder
  ctx.fillStyle = WASH
  ctx.beginPath()
  ctx.moveTo(X(-320), Y(70))
  ctx.bezierCurveTo(X(-150), Y(40), X(-40), Y(20), X(40), Y(30))
  ctx.bezierCurveTo(X(140), Y(42), X(230), Y(58), X(320), Y(64))
  ctx.lineTo(X(320), Y(120))
  ctx.lineTo(X(-320), Y(120))
  ctx.fill()
  stroke([[X(-310), Y(70)], [X(-150), Y(42)], [X(40), Y(30)], [X(320), Y(64)]], 4 * s)
  for (let i = 0; i < 46; i++) {
    const x = -280 + i * 12.5, y = 56 + Math.sin(i) * 8
    stroke([[X(x), Y(y + 12)], [X(x + 2), Y(y)]], 2 * s, MID)
  }
  // water
  blob(X(0), Y(170), 330 * s, 60 * s, WASH)
  for (let i = 0; i < 10; i++) {
    const y = 128 + i * 15, x = -240 + rand() * 120
    stroke([[X(x), Y(y)], [X(x + 60 + rand() * 120), Y(y + 1)]], 2.4 * s, i % 3 ? MID : INK)
  }
  // little boat with a sail
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(X(120), Y(150))
  ctx.lineTo(X(200), Y(150))
  ctx.lineTo(X(186), Y(166))
  ctx.lineTo(X(132), Y(166))
  ctx.fill()
  stroke([[X(160), Y(150)], [X(160), Y(92)]], 3 * s)
  ctx.fillStyle = MID
  ctx.beginPath()
  ctx.moveTo(X(163), Y(96))
  ctx.lineTo(X(196), Y(144))
  ctx.lineTo(X(163), Y(144))
  ctx.fill()

  // windmill: tapered body, gallery, cap, four lattice sails
  const mx = -70, base = 34, top = -96
  ctx.fillStyle = MID
  ctx.beginPath()
  ctx.moveTo(X(mx - 52), Y(base))
  ctx.lineTo(X(mx + 52), Y(base))
  ctx.lineTo(X(mx + 28), Y(top))
  ctx.lineTo(X(mx - 28), Y(top))
  ctx.fill()
  // shaded side
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(X(mx + 14), Y(base))
  ctx.lineTo(X(mx + 52), Y(base))
  ctx.lineTo(X(mx + 28), Y(top))
  ctx.lineTo(X(mx + 8), Y(top))
  ctx.fill()
  stroke([[X(mx - 52), Y(base)], [X(mx - 28), Y(top)]], 3 * s)
  // door and window
  ctx.fillStyle = '#f5f4ee'
  ctx.fillRect(X(mx - 12), Y(base - 30), 16 * s, 30 * s)
  ctx.fillRect(X(mx - 10), Y(-40), 10 * s, 12 * s)
  // gallery
  stroke([[X(mx - 58), Y(-30)], [X(mx + 58), Y(-30)]], 4 * s)
  for (let i = -54; i <= 54; i += 12) stroke([[X(mx + i), Y(-30)], [X(mx + i), Y(-20)]], 2 * s)
  // cap
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(X(mx - 34), Y(top))
  ctx.quadraticCurveTo(X(mx), Y(top - 44), X(mx + 34), Y(top))
  ctx.fill()
  // sails
  const hub: [number, number] = [mx + 4, top - 14]
  for (let k = 0; k < 4; k++) {
    const a = Math.PI / 5 + (k * Math.PI) / 2
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca
    const L = 170, W = 24
    const P = (u: number, v: number): [number, number] => [X(hub[0] + ca * u + nx * v), Y(hub[1] + sa * u + ny * v)]
    stroke([P(0, 0), P(L, 0)], 4 * s)
    ctx.fillStyle = WASH
    ctx.beginPath()
    const q = [P(22, 0), P(L, 0), P(L, W), P(22, W)]
    ctx.moveTo(...q[0])
    q.slice(1).forEach((p) => ctx.lineTo(...p))
    ctx.fill()
    stroke([P(22, W), P(L, W)], 2.4 * s)
    for (let u = 22; u <= L; u += 16) stroke([P(u, 0), P(u, W)], 1.8 * s, MID)
    stroke([P(22, W / 2), P(L, W / 2)], 1.4 * s, MID)
  }
  blob(X(hub[0]), Y(hub[1]), 7 * s, 7 * s, INK)

  // lettering on a ribbon at the bottom of the well
  if (lettering) {
    ctx.fillStyle = INK
    ctx.font = `italic ${Math.round(64 * s)}px "Instrument Serif", Georgia, serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(lettering, X(0), Y(236))
    stroke([[X(-90), Y(214)], [X(-50), Y(208)]], 2.6 * s, MID)
    stroke([[X(50), Y(208)], [X(90), Y(214)]], 2.6 * s, MID)
  }
  ctx.restore()

  // a few glaze imperfections: tiny specks and a soft pooled edge
  for (let i = 0; i < 260; i++) {
    const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * C * 0.98
    blob(C + Math.cos(a) * r, C + Math.sin(a) * r, 0.8 + rand() * 1.4, 0.8 + rand() * 1.2, 'rgba(40,60,130,0.18)')
  }

  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  t.needsUpdate = true
  return t
}
