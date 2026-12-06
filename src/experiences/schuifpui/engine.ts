/**
 * Steel sliding door — daylight simulation.
 *
 * A hand-built isometric SVG cutaway: an existing rear facade (door + window)
 * is replaced by a 2-, 3- or 4-panel steel-look sliding door, and the sun
 * (real solar position for the Netherlands) is traced through the glass onto
 * the floor and side wall.
 *
 * Framework-free on purpose: `mountSchuifpui(root)` wires itself to the
 * elements marked `data-r="…"` inside `root` and returns a small handle.
 */

const D2R = Math.PI / 180
const RW = 7.2, RD = 5, RH = 3, WT = 0.3, LW = 0.2, SL = 0.37
const AZ = -32 * D2R, EL = 30 * D2R
const cA = Math.cos(AZ), sA = Math.sin(AZ), cE = Math.cos(EL), sE = Math.sin(EL)
const K = 100

type V3 = [number, number, number]
type V2 = [number, number]

const sat = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const sm = (a: number, b: number, x: number) => {
  const t = sat((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const P = (x: number, y: number, z: number, k = K): V2 => {
  const ry = -x * sA + y * cA
  return [(x * cA + y * sA) * k, (ry * sE - z * cE) * k]
}
const f1 = (v: number) => Math.round(v * 10) / 10
const pth = (pts: V3[], k = K) =>
  'M' + pts.map((p) => { const q = P(p[0], p[1], p[2], k); return f1(q[0]) + ' ' + f1(q[1]) }).join('L') + 'Z'
const qy = (y: number, x0: number, x1: number, z0: number, z1: number): V3[] => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]]
const qx = (x: number, y0: number, y1: number, z0: number, z1: number): V3[] => [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]]
const qz = (z: number, x0: number, x1: number, y0: number, y1: number): V3[] => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]]
const ED = 'stroke="rgba(24,21,17,.55)" stroke-width=".7" stroke-linejoin="round"'
const F = (pts: V3[], fill: string, ex = '') => `<path d="${pth(pts)}" fill="${fill}" ${ex}/>`
const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a: string, b: string, t: number) => {
  const A = hx(a), B = hx(b)
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * sat(t)).toString(16).padStart(2, '0')).join('')
}
const fmt = (v: number, d = 1) => v.toFixed(d).replace('.', ',')
const LN = (a: V3, b: V3, c: string, w: number, ex = '') => {
  const p = P(...a), q = P(...b)
  return `<path d="M${f1(p[0])} ${f1(p[1])}L${f1(q[0])} ${f1(q[1])}" stroke="${c}" stroke-width="${w}" ${ex}/>`
}
const DOT = (p: V3, r: number, c: string) => {
  const q = P(...p)
  return `<circle cx="${f1(q[0])}" cy="${f1(q[1])}" r="${r}" fill="${c}"/>`
}

/* ---------- sun: the Netherlands, 52.1°N 5.1°E ---------- */
const SEAS = [
  { d: -23.44, tz: 1, eot: 1.6 },
  { d: 0, tz: 1, eot: -7.4 },
  { d: 23.44, tz: 2, eot: -1.8 },
]
const ORI = [0, 90, 180, 270], LAT = 52.1 * D2R
function sun(t: number, si: number, oi: number) {
  const s = SEAS[si], sol = t - s.tz + 5.1 / 15 + s.eot / 60, H = (sol - 12) * 15 * D2R, dc = s.d * D2R
  const alt = Math.asin(Math.sin(LAT) * Math.sin(dc) + Math.cos(LAT) * Math.cos(dc) * Math.cos(H))
  const az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(LAT) - Math.tan(dc) * Math.cos(LAT)) + Math.PI
  const d = az - ORI[oi] * D2R, ca = Math.cos(alt)
  return { alt, az, S: [-Math.sin(d) * ca, -Math.cos(d) * ca, Math.sin(alt)] as V3 }
}

/* ---------- the door ---------- */
const SW = 0.045, TRL = 0.05, BRL = 0.075, FR = 0.055, FB = 0.03, OV = 0.05
export const VARIANTS = [
  { id: '2l', n: 2, name: '2-delig links', side: 'linker', max: 4, price: '3.990', p: [1, 0] },
  { id: '2r', n: 2, name: '2-delig rechts', side: 'rechter', max: 4, price: '3.990', p: [0, -1] },
  { id: '3l', n: 3, name: '3-delig links', side: 'linker', max: 6, price: '4.990', p: [1, 0, 0] },
  { id: '3m', n: 3, name: '3-delig midden', side: 'middelste', max: 6, price: '4.990', p: [0, -1, 0] },
  { id: '3r', n: 3, name: '3-delig rechts', side: 'rechter', max: 6, price: '4.990', p: [0, 0, -1] },
  { id: '4', n: 4, name: '4-delig', side: 'middelste', max: 7, price: '5.990', p: [0, -1, 1, 0] },
] as const
type Variant = (typeof VARIANTS)[number]
const GLASS = [0.79, 0.71]
export const COLOURS = [
  { f: '#1d1e20', s: '#2c2e31', t: '#3b3e42', e: '#5b5f65', name: 'zwart' },
  { f: '#383e42', s: '#464d53', t: '#59626a', e: '#7e8890', name: 'antraciet' },
  { f: '#e9e7e0', s: '#d3d0c6', t: '#f7f6f1', e: '#b9b5aa', name: 'zuiver wit' },
]

interface Pane { x: number; y: number; mv: number; dr: number; d: number; hd: number }
interface Geo { w: number; h: number; xL: number; xR: number; top: number; i0: number; i1: number; pw: number; pans: Pane[]; rails: number[]; gz0: number; gz1: number }
interface Rect { x0: number; x1: number; z0: number; z1: number }
interface Ap extends Rect { T: number }

/* the existing facade */
const DOOR: Rect = { x0: 1.35, x1: 2.28, z0: 0, z1: 2.15 }
const WIN: Rect = { x0: 3.0, x1: 4.8, z0: 0.9, z1: 2.15 }
const TOLD = 0.78
const OLDG: Rect[] = [
  { x0: 1.47, x1: 2.16, z0: 0.95, z1: 1.98 },
  { x0: 3.07, x1: 3.86, z0: 0.97, z1: 2.08 },
  { x0: 3.94, x1: 4.73, z0: 0.97, z1: 2.08 },
]
const OLDH: Rect[] = [DOOR, { x0: 3.0, x1: 3.9, z0: 0.9, z1: 2.15 }, { x0: 3.9, x1: 4.8, z0: 0.9, z1: 2.15 }]
const lr = (r: Rect, s: Rect, t: number): Rect => ({ x0: lerp(r.x0, s.x0, t), x1: lerp(r.x1, s.x1, t), z0: lerp(r.z0, s.z0, t), z1: lerp(r.z1, s.z1, t) })
const ph = (m: number) => ({ k1: sm(0, 1, m / 0.18), k2: sm(0, 1, (m - 0.18) / 0.37), k3: sm(0, 1, (m - 0.55) / 0.3) })

/* ---------- light ---------- */
function clip(poly: V2[], x0: number, x1: number, y0: number, y1: number) {
  let out = poly
  for (const [ax, v, sg] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]] as const) {
    const inp = out
    out = []
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i], b = inp[(i + 1) % inp.length], da = (a[ax] - v) * sg, db = (b[ax] - v) * sg
      if (da >= 0) out.push(a)
      if (da >= 0 !== db >= 0) {
        const t = da / (da - db)
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
      }
    }
  }
  return out
}
const polyArea = (p: V2[]) => {
  let s = 0
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1] }
  return Math.abs(s) / 2
}
const sunIn = (S: V3) => S[2] > 0.004 && S[1] < -0.004
function light(ap: Ap[], S: V3) {
  const res: { a: Ap; fl: V2[]; wl: V2[]; c: V2[] }[] = []
  let area = 0, depth = 0
  if (!sunIn(S)) return { res, area, depth }
  for (const a of ap) {
    const c: V2[] = [[a.x0, a.z0], [a.x1, a.z0], [a.x1, a.z1], [a.x0, a.z1]]
    const fl = clip(c.map(([x, z]) => [x - (z * S[0]) / S[2], (-z * S[1]) / S[2]] as V2), 0, RW, 0, RD)
    const wl = S[0] > 1e-3 ? clip(c.map(([x, z]) => { const t = x / S[0]; return [-t * S[1], z - t * S[2]] as V2 }), 0, RD, 0, RH) : []
    area += polyArea(fl) * sat(a.T / 0.7)
    if (a.T > 0.15) fl.forEach((p) => (depth = Math.max(depth, p[1])))
    res.push({ a, fl, wl, c })
  }
  return { res, area, depth }
}
const AROOM = 2 * (RW * RD + RW * RH + RD * RH)
const dfOf = (ap: Ap[]) => (80 * ap.reduce((s, a) => s + a.T * (a.x1 - a.x0) * (a.z1 - a.z0), 0)) / (AROOM * 0.75)
const openArea = (ap: Ap[]) => ap.reduce((s, a) => s + (a.T > 0.05 ? (a.x1 - a.x0) * (a.z1 - a.z0) : 0), 0)

function hull(p: V2[]) {
  p = p.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cr = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo: V2[] = [], up: V2[] = []
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q) }
  for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q) }
  return lo.slice(0, -1).concat(up.slice(0, -1))
}
const avg = (p: V2[]): V2 => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]

/* ---------- static scenery ---------- */
let seed = 7
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }
const LEAF: V3[] = []
for (let i = 0; i < 340; i++) LEAF.push([-2.5 + rnd() * 13, 0.15 + rnd() * 1.7, rnd()])
const CROWN: [number, number, number, number, number][] = []
for (let i = 0; i < 26; i++) CROWN.push([4.3 + rnd() * 2.2, -4.4 - rnd() * 0.8, 2.8 + rnd() * 2.2, 0.45 + rnd() * 0.4, rnd()])

const BOX = (() => {
  let a = 1e9, b = -1e9, c = 1e9, d = -1e9
  for (const x of [-LW, RW]) for (const y of [-WT, RD]) for (const z of [-SL, RH]) {
    const p = P(x, y, z)
    a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1])
  }
  return [a - 40, c - 40, b - a + 80, d - c + 70]
})()

const DEFS = `<pattern id="sp-pi" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7L3.5 0L7 7" fill="none" stroke="#b39a3c" stroke-width=".6"/></pattern>
<pattern id="sp-pc" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="2" r=".55" fill="#6d6a64"/><circle cx="4.5" cy="4.6" r=".4" fill="#6d6a64"/></pattern>
<pattern id="sp-pb" width="10" height="5" patternUnits="userSpaceOnUse"><path d="M0 4.6H10M3 0V4.6" stroke="#5d3326" stroke-width=".6"/></pattern>
<pattern id="sp-pk" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 8L8 0" stroke="#a9a293" stroke-width=".5"/></pattern>
<radialGradient id="sp-halo"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
<filter id="sp-soft" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation=".9"/></filter>`

const COMPASS = ['noorden', 'noordoosten', 'oosten', 'zuidoosten', 'zuiden', 'zuidwesten', 'westen', 'noordwesten']
const STEPS = [
  '1 · De bestaande gevel',
  '2 · Deur en raam gaan eruit',
  '3 · De stalen pui zakt op zijn plek',
  '4 · Het licht valt diep de kamer in',
  '',
]

/* ────────────────────────────────────────────────────────────── */

export function mountSchuifpui(root: HTMLElement) {
  const q = <T extends Element = HTMLElement>(r: string) => root.querySelector<T & Element>(`[data-r="${r}"]`) as T
  const SVG = q<SVGSVGElement>('svg'), DS = q<SVGSVGElement>('detail'), fig = q<HTMLElement>('fig')
  const playBtn = q<HTMLButtonElement>('play')
  const scrub = q<HTMLInputElement>('m')
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches

  let V: Variant = VARIANTS[3]
  let ST = COLOURS[0]
  let TG = GLASS[0]
  const st = { w: 4, h: 2.4, o: 0, m: 0, S: [0, -1, 0.5] as V3 }
  const tg = { w: 4, h: 2.4, o: 0, m: 0, t: 15.5, si: 1, oi: 2 }

  SVG.setAttribute('viewBox', BOX.map(f1).join(' '))

  function geo(w: number, h: number, o: number): Geo {
    const xL = (RW - w) / 2, xR = xL + w, top = h - FR, i0 = xL + FR, i1 = xR - FR, n = V.n
    const pw = (i1 - i0 + (n - 1) * OV) / n, step = pw - OV
    const pans = V.p.map((dr, i) => ({ x: i0 + i * step + dr * o * step, y: dr ? -0.05 : -0.12, mv: dr ? 1 : 0, dr, d: dr ? o * step : 0, hd: dr ? 1 : 0 }))
    return { w, h, xL, xR, top, i0, i1, pw, pans, rails: [-0.12, -0.05], gz0: FB + BRL, gz1: top - TRL }
  }
  function segs(g: Geo): Ap[] {
    const xs = [g.i0, g.i1]
    g.pans.forEach((p) => xs.push(p.x, p.x + SW, p.x + g.pw - SW, p.x + g.pw))
    const a = xs.filter((v) => v >= g.i0 - 1e-9 && v <= g.i1 + 1e-9).sort((p, r) => p - r), out: Ap[] = []
    for (let i = 0; i < a.length - 1; i++) {
      const x0 = a[i], x1 = a[i + 1]
      if (x1 - x0 < 1e-4) continue
      const xm = (x0 + x1) / 2
      let n = 0, blk = 0, cov = 0
      for (const p of g.pans) if (xm > p.x && xm < p.x + g.pw) { cov = 1; if (xm < p.x + SW || xm > p.x + g.pw - SW) blk = 1; else n++ }
      if (blk) continue
      const s = cov ? { x0, x1, z0: g.gz0, z1: g.gz1, T: TG ** n } : { x0, x1, z0: FB, z1: g.top, T: 1 }
      const l = out[out.length - 1]
      if (l && Math.abs(l.x1 - x0) < 1e-6 && l.T === s.T && l.z0 === s.z0) l.x1 = x1
      else out.push(s)
    }
    return out
  }
  function holes(m: number, g: Geo): Rect[] {
    if (m >= 0.55) return [{ x0: g.xL, x1: g.xR, z0: 0, z1: g.h }]
    const k = ph(m).k2, xM = g.xL + g.w * 0.4
    return [lr(DOOR, { x0: g.xL, x1: xM, z0: 0, z1: g.h }, k), lr(WIN, { x0: xM, x1: g.xR, z0: 0, z1: g.h }, k)]
  }
  function aps(m: number, g: Geo, sg: Ap[]): Ap[] {
    const { k1, k3 } = ph(m)
    if (m < 0.18) return OLDG.map((r, i) => ({ ...lr(r, OLDH[i], k1), T: lerp(TOLD, 1, k1) }))
    if (m < 0.55) return holes(m, g).map((r) => ({ ...r, T: 1 }))
    return [{ x0: g.xL, x1: g.xR, z0: 0, z1: g.h, T: 1 - k3 }, ...sg.map((s) => ({ ...s, T: s.T * k3 }))].filter((a) => a.T > 0.003)
  }

  /* ---------- the steel door ---------- */
  function drawDoor(g: Geo) {
    let s = ''
    const y0 = -0.16
    s += F(qz(FB, g.xL, g.xR, y0, 0), ST.t, ED)
    g.rails.forEach((r) => { s += LN([g.xL + FR, r, FB], [g.xR - FR, r, FB], '#80858b', 0.9) })
    s += F(qy(0, g.xL, g.xR, 0, FB), mix(ST.f, '#000000', 0.3))
    s += F(qx(g.xL + FR, y0, 0, FB, g.top), ST.s) + F(qy(0, g.xL, g.xL + FR, 0, g.h), ST.f, ED) + F(qy(0, g.xR - FR, g.xR, 0, g.h), ST.f, ED)
    ;[g.xL + 0.02, g.xR - 0.02].forEach((x) => { s += DOT([x, -0.02, FB * 0.5], 0.55, '#5b5f65') })
    const pans = [...g.pans].sort((a, b) => a.y - b.y)
    for (const p of pans) {
      const x0 = p.x, x1 = p.x + g.pw, yf = p.y + 0.022, yb = p.y - 0.022, gx0 = x0 + SW, gx1 = x1 - SW
      s += F(qy(p.y, gx0, gx1, g.gz0, g.gz1), 'rgba(176,205,220,.17)')
      const w = gx1 - gx0, hh = g.gz1 - g.gz0
      for (const [u, bw, op] of [[0.18, 0.22, 0.16], [0.48, 0.07, 0.12]]) {
        const sh = clip([[gx0 + w * u, g.gz1], [gx0 + w * u + bw, g.gz1], [gx0 + w * u + bw - hh * 0.55, g.gz0], [gx0 + w * u - hh * 0.55, g.gz0]], gx0, gx1, g.gz0, g.gz1)
        if (sh.length > 2) s += F(sh.map((v) => [v[0], p.y, v[1]] as V3), `rgba(255,255,255,${op})`)
      }
      s += F(qx(gx0, p.y, yf, g.gz0, g.gz1), ST.s) + F(qz(g.gz0, gx0, gx1, p.y, yf), ST.t)
      s += `<path d="${pth(qy(yf, x0, x1, FB, g.top))}${pth(qy(yf, gx0, gx1, g.gz0, g.gz1))}" fill="${ST.f}" fill-rule="evenodd" ${ED}/>`
      s += F(qx(x1, yb, yf, FB, g.top), ST.s, ED)
      s += `<path d="${pth(qy(yf, gx0 + 0.012, gx1 - 0.012, g.gz0 + 0.012, g.gz1 - 0.012))}" fill="none" stroke="${ST.t}" stroke-width=".55"/>`
      s += LN([x0, yf, g.gz1 + 0.006], [x1, yf, g.gz1 + 0.006], ST.e, 0.5) + LN([x0, yf, FB + 0.004], [x1, yf, FB + 0.004], ST.e, 0.5)
      if (p.mv) [x0 + 0.13, x1 - 0.13].forEach((x) => { s += DOT([x, yf, FB + 0.035], 1, '#4b4f55') + DOT([x, yf, FB + 0.035], 0.35, '#8c9197') })
      if (p.hd) {
        const hx0 = (p.dr > 0 ? x0 + SW / 2 : x1 - SW / 2) - 0.012, hx1 = hx0 + 0.024, za = 0.92, zb = 1.42, yh = yf + 0.035
        ;[za + 0.04, zb - 0.04].forEach((z) => { s += F(qy(yf + 0.001, hx0 + 0.004, hx1 - 0.004, z - 0.012, z + 0.012), mix(ST.f, '#000000', 0.3)) + F(qz(z + 0.012, hx0 + 0.004, hx1 - 0.004, yf, yh), ST.t) })
        s += F(qx(hx1, yf + 0.02, yh, za, zb), ST.s) + F(qy(yh, hx0, hx1, za, zb), ST.f, ED) + F(qz(zb, hx0, hx1, yf + 0.02, yh), ST.e)
        s += LN([hx1 - 0.003, yh, za + 0.02], [hx1 - 0.003, yh, zb - 0.02], ST.e, 0.6)
        ;[za + 0.04, zb - 0.04].forEach((z) => { s += DOT([(hx0 + hx1) / 2, yh, z], 0.45, '#8c9197') })
      }
    }
    s += F(qy(0, g.xL, g.xR, g.top, g.h), ST.f, ED) + LN([g.xL + FR, 0, g.top], [g.xR - FR, 0, g.top], ST.e, 0.6)
    ;[g.xL + 0.03, (g.xL + g.xR) / 2, g.xR - 0.03].forEach((x) => { s += DOT([x, 0, g.h - 0.028], 0.5, '#55595f') })
    return s
  }

  /* ---------- the old door and window ---------- */
  function drawOld() {
    let s = ''
    const y = -0.08, c = '#f1efe9', sd = '#d6d2c8', ed = 'stroke="rgba(60,55,48,.5)" stroke-width=".6"'
    const ring = (o: Rect, i: Rect[]) => `<path d="${pth(qy(y, o.x0, o.x1, o.z0, o.z1))}${i.map((r) => pth(qy(y, r.x0, r.x1, r.z0, r.z1))).join('')}" fill="${c}" fill-rule="evenodd" ${ed}/>`
    const gl = OLDG[0]
    s += F(qy(y - 0.01, gl.x0, gl.x1, gl.z0, gl.z1), 'rgba(176,205,220,.2)')
    s += ring(DOOR, [gl]) + F(qx(gl.x0, y - 0.02, y, gl.z0, gl.z1), sd) + F(qz(gl.z0, gl.x0, gl.x1, y - 0.02, y), sd)
    s += `<path d="${pth(qy(y + 0.001, 1.47, 2.16, 0.12, 0.82))}" fill="none" stroke="${sd}" stroke-width="1"/>`
    s += F(qy(y + 0.002, 2.12, 2.15, 0.98, 1.12), '#55585c') + F(qy(y + 0.03, 2.04, 2.15, 1.035, 1.055), '#3a3c40')
    OLDG.slice(1).forEach((r) => { s += F(qy(y - 0.01, r.x0, r.x1, r.z0, r.z1), 'rgba(176,205,220,.2)') })
    s += ring(WIN, OLDG.slice(1)) + OLDG.slice(1).map((r) => F(qx(r.x0, y - 0.02, y, r.z0, r.z1), sd) + F(qz(r.z0, r.x0, r.x1, y - 0.02, y), sd)).join('')
    s += F(qz(0.9, 3.0, 4.8, y, 0.04), '#ece8e0', ed) + F(qy(0.04, 3.0, 4.8, 0.87, 0.9), '#d9d4ca', ed)
    return s
  }

  /* ---------- render the room ---------- */
  function scene() {
    const g = geo(st.w, st.h, st.o), sg = segs(g), ap = aps(st.m, g, sg), S = st.S, p3 = ph(st.m)
    const lt = light(ap, S), df = dfOf(ap), skyL = sm(-0.1, 0.35, S[2])
    const I = sunIn(S) ? sm(0, 0.14, S[2]) * sat(-S[1] / 0.06) : 0
    const lvl = 0.16 + 0.84 * skyL * (0.25 + 0.75 * sat(df / 5.5))
    const sc = mix('#ffb25a', '#fff1d2', sm(0.03, 0.5, S[2])), dk = '#2b2926'
    const hs = holes(st.m, g)
    let s = `<defs>${DEFS}`
    const skyT = S[2] < 0 ? mix('#0e1424', '#3c4a6a', skyL) : mix('#7fb2db', '#5d9ad0', sat(S[2] * 2))
    const skyB = S[2] < 0 ? mix('#17203a', '#e8a77a', skyL) : mix('#f4c98e', '#d9eaf4', sm(0.02, 0.35, S[2]))
    s += `<linearGradient id="sp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyT}"/><stop offset="1" stop-color="${skyB}"/></linearGradient>`
    s += `<clipPath id="sp-hc"><path d="${hs.map((r) => pth(qy(0, r.x0, r.x1, r.z0, r.z1))).join('')}"/></clipPath>`
    const shafts: string[] = []
    if (I > 0)
      lt.res.forEach((r, i) => {
        const pts = [...r.c.map(([x, z]) => P(x, 0, z)), ...r.fl.map(([x, y]) => P(x, y, 0)), ...r.wl.map(([y, z]) => P(0, y, z))]
        if (r.fl.length + r.wl.length < 3) return
        const hu = hull(pts), gc = avg(r.c.map(([x, z]) => P(x, 0, z)))
        const pc = avg(r.fl.length ? r.fl.map(([x, y]) => P(x, y, 0)) : r.wl.map(([y, z]) => P(0, y, z)))
        s += `<linearGradient id="sp-g${i}" gradientUnits="userSpaceOnUse" x1="${f1(gc[0])}" y1="${f1(gc[1])}" x2="${f1(pc[0])}" y2="${f1(pc[1])}"><stop offset="0" stop-color="${sc}" stop-opacity="0"/><stop offset=".35" stop-color="${sc}" stop-opacity="${(0.22 * I * r.a.T).toFixed(3)}"/><stop offset="1" stop-color="${sc}" stop-opacity="${(0.05 * I * r.a.T).toFixed(3)}"/></linearGradient>`
        shafts.push(`<path d="M${hu.map((p) => f1(p[0]) + ' ' + f1(p[1])).join('L')}Z" fill="url(#sp-g${i})"/>`)
      })
    s += '</defs>'
    const hl = P(RW / 2, RD / 2, -SL)
    s += `<ellipse cx="${f1(hl[0])}" cy="${f1(hl[1] + 22)}" rx="${f1(BOX[2] * 0.48)}" ry="${f1(BOX[3] * 0.2)}" fill="url(#sp-halo)"/>`
    /* floor slab in section */
    const lay: [number, number, string, string][] = [[-0.07, 0, '#bcb7ad', ''], [-0.17, -0.07, '#e8d78f', 'url(#sp-pi)'], [-SL, -0.17, '#a29e96', 'url(#sp-pc)']]
    lay.forEach(([a, b, c, pt]) => {
      s += F(qy(RD, -LW, RW, a, b), c, ED) + F(qx(RW, -WT, RD, a, b), mix(c, '#000000', 0.08), ED)
      if (pt) s += F(qy(RD, -LW, RW, a, b), pt) + F(qx(RW, -WT, RD, a, b), pt)
    })
    /* outside, seen through the openings */
    const tl = mix('#3a3936', '#b9b3a7', skyL), terr = I > 0 ? mix(tl, '#e6d6b8', 0.55 * I) : tl
    const hedgeLit = S[1] > 0 && S[2] > 0 ? sm(0, 0.3, S[1]) : 0
    let o = `<rect x="${BOX[0]}" y="${BOX[1]}" width="${BOX[2]}" height="${BOX[3]}" fill="url(#sp-sky)"/>`
    const hc = mix('#1d2a1a', mix('#3d5733', '#6f914c', hedgeLit), skyL)
    const tc = mix('#1c1f19', mix('#4e6a3a', '#7ea052', I), skyL)
    o += F(qy(-4.6, 5.1, 5.32, 0, 3.4), mix('#1e1a16', '#5b4636', skyL))
    CROWN.forEach(([x, y, z, r, v]) => { const c = P(x, y, z); o += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r * K * 0.9)}" fill="${mix(tc, '#22301c', v * 0.5)}"/>` })
    o += F(qz(-0.03, -3, 11, -7, -WT), terr)
    for (let x = -3; x <= 11; x += 0.6) o += LN([x, -7, -0.03], [x, -WT, -0.03], 'rgba(0,0,0,.14)', 0.6)
    for (let y = -6.9; y < -WT; y += 0.6) o += LN([-3, y, -0.03], [11, y, -0.03], 'rgba(0,0,0,.14)', 0.6)
    o += F(qz(1.9, -3, 11, -2.7, -2.1), mix(hc, '#a6c46e', 0.25)) + F(qy(-2.1, -3, 11, -0.03, 1.9), hc)
    LEAF.forEach(([x, z, v]) => { const c = P(x, -2.1, z); o += `<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${f1(2.5 + v * 3.5)}" ry="${f1(1.6 + v * 2.2)}" fill="${mix(hc, v > 0.5 ? '#9ab65f' : '#14200f', 0.35)}"/>` })
    s += `<g clip-path="url(#sp-hc)">${o}</g>`
    /* facade wall with its openings */
    const fw = mix(dk, '#d9d5cc', lvl * 0.92), lw = mix(dk, '#ebe7e0', lvl), fl = mix(dk, '#d6cfc2', lvl)
    hs.forEach((r) => {
      if (r.x1 - r.x0 < 0.002) return
      if (r.z0 < 0.01) s += F(qz(0, r.x0, r.x1, -WT, 0), mix(dk, '#8f8b84', lvl), ED)
      else s += F(qz(r.z0, r.x0, r.x1, -WT, -0.12), mix(dk, '#6c4a3d', lvl), ED) + F(qz(r.z0, r.x0, r.x1, -0.12, 0), mix(dk, '#e8e4dc', lvl), ED)
      s += F(qx(r.x0, -WT, -0.16, r.z0, r.z1), mix(dk, '#8a5040', lvl * 0.9), ED) + F(qx(r.x0, -0.16, 0, r.z0, r.z1), mix(dk, '#d0cbc2', lvl * 0.95), ED)
    })
    s += `<path d="${pth(qy(0, 0, RW, 0, RH))}${hs.map((r) => pth(qy(0, r.x0, r.x1, r.z0, r.z1))).join('')}" fill="${fw}" fill-rule="evenodd" ${ED}/>`
    /* wall sections and the side wall */
    ;([[-0.3, -0.2, '#8b4f3c', 'url(#sp-pb)'], [-0.2, -0.1, '#e6d58b', 'url(#sp-pi)'], [-0.1, 0, '#d9d3c6', 'url(#sp-pk)']] as const).forEach(([a, b, c, pt]) => {
      s += F(qz(RH, -LW, RW, a, b), c, ED) + F(qz(RH, -LW, RW, a, b), pt) + F(qx(RW, a, b, 0, RH), mix(c, '#000000', 0.1), ED) + F(qx(RW, a, b, 0, RH), pt)
    })
    s += F(qx(0, 0, RD, 0, RH), lw, ED) + F(qz(RH, -LW, 0, 0, RD), '#d9d3c6', ED) + F(qz(RH, -LW, 0, 0, RD), 'url(#sp-pk)')
    s += F(qy(RD, -LW, -0.012, 0, RH), '#cfc8b9', ED) + F(qy(RD, -LW, -0.012, 0, RH), 'url(#sp-pk)') + F(qy(RD, -0.012, 0, 0, RH), '#f4f1ec')
    /* floor */
    s += F(qz(0, 0, RW, 0, RD), fl, ED)
    for (let x = 0.6; x < RW - 0.01; x += 0.6) s += LN([x, 0, 0], [x, RD, 0], 'rgba(40,32,24,.2)', 0.6)
    for (let y = 0.6; y < RD - 0.01; y += 0.6) s += LN([0, y, 0], [RW, y, 0], 'rgba(40,32,24,.2)', 0.6)
    /* skirting */
    const pl = mix(dk, '#f3f0ea', lvl)
    s += F(qx(0.012, 0, RD, 0, 0.07), pl, ED)
    let px = 0
    ;[...hs].filter((r) => r.z0 < 0.01 && r.x1 - r.x0 > 0.002).sort((a, b) => a.x0 - b.x0).forEach((r) => {
      if (r.x0 > px) s += F(qy(0.012, px, r.x0, 0, 0.07), pl, ED)
      px = Math.max(px, r.x1)
    })
    if (px < RW) s += F(qy(0.012, px, RW, 0, 0.07), pl, ED)
    /* sunlight on floor and wall */
    if (I > 0) {
      let L = ''
      lt.res.forEach((r) => {
        const op = (I * r.a.T * (0.45 + 0.55 * S[2])).toFixed(3), opw = (I * r.a.T * (0.35 + 0.65 * Math.max(0, S[0]))).toFixed(3)
        if (r.fl.length > 2) L += F(r.fl.map(([x, y]) => [x, y, 0] as V3), sc, `opacity="${op}"`)
        if (r.wl.length > 2) L += F(r.wl.map(([y, z]) => [0, y, z] as V3), sc, `opacity="${opw}"`)
      })
      s += `<g style="mix-blend-mode:screen" filter="url(#sp-soft)">${L}</g>`
    }
    /* switch and socket */
    s += F(qx(0.006, 0.3, 0.38, 1.02, 1.1), mix(dk, '#f7f5f0', lvl), ED) + F(qx(0.008, 0.325, 0.355, 1.04, 1.08), mix(dk, '#e0dcd4', lvl))
    s += F(qx(0.006, 1.6, 1.68, 0.27, 0.35), mix(dk, '#f7f5f0', lvl), ED) + DOT([0.008, 1.625, 0.31], 0.7, '#55524c') + DOT([0.008, 1.655, 0.31], 0.7, '#55524c')
    /* old facade */
    if (p3.k1 < 1) s += `<g opacity="${(1 - p3.k1).toFixed(3)}">${drawOld()}</g>`
    /* the steel door, lowered into place */
    if (p3.k3 > 0) {
      const dz = (1 - p3.k3) * 0.6
      s += `<g clip-path="url(#sp-hc)"><g opacity="${sm(0, 0.35, p3.k3).toFixed(3)}" transform="translate(0 ${f1(-dz * cE * K)})">${drawDoor(g)}</g></g>`
    }
    s += `<g style="mix-blend-mode:screen">${shafts.join('')}</g>`
    SVG.innerHTML = s
    return { g, sg, lt, S, df }
  }

  /* ---------- Detail A: bottom rail in section (cm) ---------- */
  const K2 = 8.5
  const DBOX = (() => {
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9
    for (const x of [0, 24]) for (const y of [-17, 6]) for (const z of [0, 17]) {
      const p = P(x, y, z, K2)
      a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1])
    }
    return [a - 8, c - 8, b - a + 16, d - c + 16]
  })()
  DS.setAttribute('viewBox', DBOX.map(f1).join(' '))
  const D = (pts: V3[], fill: string, ex = '') => `<path d="${pth(pts, K2)}" fill="${fill}" ${ex}/>`
  const DE = 'stroke="rgba(0,0,0,.6)" stroke-width=".7" stroke-linejoin="round"'
  function detail(g: Geo) {
    let s = ''
    const rl = g.rails.map((r) => r * 100), pans = g.pans
    s += D(qz(3, 0, 24, 0, 6), '#d6cfc2', DE) + D(qx(24, 0, 6, 2, 3), '#bcb7ad', DE) + D(qx(24, 0, 6, 0, 2), '#e8d78f', DE)
    s += D(qz(3, 0, 24, -16, 0), '#3b3e42', DE) + D(qy(0, 0, 24, 0, 3), '#1a1b1d', DE) + D(qx(24, -16, 0, 0, 3), '#4a4d52', DE) + D(qx(24.01, -11.4, -10, 0.4, 2.6), '#7a6a55')
    ;[[3, -15], [21, -15], [3, -1.2], [21, -1.2]].forEach(([x, y]) => { const c = P(x, y, 3, K2); s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="1.3" fill="#7a7f86"/>` })
    rl.forEach((r) => { s += D(qz(4.2, 0, 24, r - 0.4, r + 0.4), '#c9ced3', DE) + D(qy(r + 0.4, 0, 24, 3, 4.2), '#8f959b', DE) + D(qx(24, r - 0.4, r + 0.4, 3, 4.2), '#a7adb3', DE) })
    const byR = [...pans].sort((a, b) => a.y - b.y), done = new Set<number>()
    for (const p of byR) {
      const r = p.y * 100
      if (done.has(r)) continue
      done.add(r)
      if (!p.mv) s += D(qz(4.8, 7, 17, r - 1.6, r + 1.6), '#3a3a3a', DE) + D(qy(r + 1.6, 7, 17, 4.2, 4.8), '#222', DE) + D(qx(17, r - 1.6, r + 1.6, 4.2, 4.8), '#2c2c2c')
      else {
        const c: V3 = [12, r + 0.6, 6], R = 1.55, a0 = -(p.d * 100) / R
        const cir = (rr: number, n = 28) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [c[0] + rr * Math.cos(a), c[1], c[2] + rr * Math.sin(a)] as V3 })
        s += D(cir(R).map((v) => [v[0], v[1] - 1.2, v[2]] as V3), '#121314') + D(cir(R), '#26282b', DE) + D(cir(R * 0.72), '#b9bec4', DE)
        for (let k = 0; k < 3; k++) {
          const a = a0 + (k * Math.PI * 2) / 3, p1 = P(c[0] + 0.3 * Math.cos(a), c[1], c[2] + 0.3 * Math.sin(a), K2), p2 = P(c[0] + R * 0.68 * Math.cos(a), c[1], c[2] + R * 0.68 * Math.sin(a), K2)
          s += `<path d="M${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}" stroke="#6b7076" stroke-width="2.2" stroke-linecap="round"/>`
        }
        const hb = P(...c, K2)
        s += `<circle cx="${f1(hb[0])}" cy="${f1(hb[1])}" r="2.6" fill="#55595f"/><circle cx="${f1(hb[0])}" cy="${f1(hb[1])}" r="1" fill="#d5d9dd"/>`
        const mk = P(c[0] + R * 0.86 * Math.cos(a0), c[1], c[2] + R * 0.86 * Math.sin(a0), K2)
        s += `<circle cx="${f1(mk[0])}" cy="${f1(mk[1])}" r="1.5" fill="#e0451f"/>`
      }
      s += D(qz(12, 6, 24, r - 1.8, r + 1.8), ST.t, DE)
      s += D(qy(r - 1.8, 17, 24, 4.8, 12), ST.s, DE) + D(qy(r + 1.8, 17, 24, 4.8, 12), ST.f, DE) + D(qz(4.8, 17, 24, r + 1.45, r + 1.8), ST.t)
      ;[19, 22.5].forEach((x) => { const c = P(x, r + 1.8, 8.4, K2); s += `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="1.1" fill="#6b7076"/>` })
      const prof: V2[] = [[r - 1.8, 4.8], [r - 1.8, 12], [r + 1.8, 12], [r + 1.8, 4.8], [r + 1.45, 4.8], [r + 1.45, 11.6], [r - 1.45, 11.6], [r - 1.45, 4.8]]
      s += `<path d="M${prof.map(([y, z]) => { const c = P(24, y, z, K2); return f1(c[0]) + ' ' + f1(c[1]) }).join('L')}Z" fill="${ST.f}" ${DE}/>`
      s += D(qy(r + 0.6, 6, 24, 12, 16), 'rgba(176,205,220,.3)') + D(qx(24, r - 0.6, r + 0.6, 12, 16), '#9fc0cf', DE) + D(qz(16, 6, 24, r - 0.6, r + 0.6), '#c4dbe5', DE) + D(qx(6, r - 1.8, r + 1.8, 12, 12.4), ST.s)
    }
    DS.innerHTML = s
    const moving = V.p.filter((x) => x).length, fixed = V.n - moving, mp = pans.find((p) => p.mv)!
    q('detailList').innerHTML =
      `<li><b>Buitenrail</b> — ${fixed} ${fixed > 1 ? 'vaste panelen' : 'vast paneel'} op steunblokken.</li>` +
      `<li><b>Binnenrail</b> — wieltjes onder ${moving > 1 ? 'de twee schuifpanelen, die tegen elkaar in lopen' : 'het schuifpaneel'}, met greep. Nu verschoven: <span class="num">${fmt(mp.d, 2)} m</span>.</li>`
  }

  /* ---------- readouts ---------- */
  function stats(sg: Ap[], S: V3) {
    const b = OLDG.map((r) => ({ ...r, T: TOLD })), a = sg
    const lb = light(b, S), la = light(a, S)
    return { b: { df: dfOf(b), ta: openArea(b), ar: lb.area, dp: lb.depth }, a: { df: dfOf(a), ta: openArea(a), ar: la.area, dp: la.depth } }
  }
  const variantName = () =>
    V.n === 4 ? '4-delige schuifpui, middelste panelen schuiven' : `${V.n}-delige schuifpui, ${V.side} paneel schuift`

  let seqOn = false, seqPhase = 0
  function readouts(r: ReturnType<typeof scene>) {
    const { g, sg, lt, S, df } = r
    q('dim').textContent = `${fmt(g.w, 2)} × ${fmt(g.h, 2)} m · ${ST.name}`
    q('vname').textContent = variantName()
    const pass = sg.filter((s) => s.T === 1).reduce((s, v) => s + v.x1 - v.x0, 0)
    q('ro').innerHTML = `<b>${fmt(df)}%</b> daglichtfactor · zon ${sunIn(S) ? `<b>${fmt(lt.area)} m²</b>, ${fmt(lt.depth)} m diep` : '<b>niet binnen</b>'}`
    const fs = sun(tg.t, tg.si, tg.oi)
    q('sunline').textContent =
      fs.alt > 0
        ? `Zon ${Math.round(fs.alt / D2R)}° boven de horizon, vanuit het ${COMPASS[Math.round(fs.az / D2R / 45) % 8]}${sunIn(fs.S) ? '' : ' · schijnt niet op deze gevel'}`
        : 'Zon onder de horizon'
    const k = stats(sg, S), ratio = k.a.df / k.b.df
    q('factor').textContent = '×' + fmt(ratio)
    const rows: [string, number, number, string][] = [
      ['Daglichtfactor', k.b.df, k.a.df, '%'],
      ['Glas en opening', k.b.ta, k.a.ta, ' m²'],
      ['Bezonde vloer', k.b.ar, k.a.ar, ' m²'],
      ['Zon reikt tot', k.b.dp, k.a.dp, ' m'],
    ]
    q('bars').innerHTML =
      rows
        .map(([l, b, a, u]) => {
          const mx = Math.max(b, a, 1e-6)
          return `<div class="sp-bar"><div class="sp-bar__k"><span>${l}</span><b class="num">${fmt(b)}${u} → ${fmt(a)}${u}</b></div><div class="sp-bar__t"><span>voor</span><div class="sp-bar__track"><i class="is-b" style="width:${((b / mx) * 100).toFixed(1)}%"></i></div></div><div class="sp-bar__t"><span>na</span><div class="sp-bar__track"><i class="is-a" style="width:${((a / mx) * 100).toFixed(1)}%"></i></div></div></div>`
        })
        .join('') + (pass > 0.05 ? `<p class="sp-note num">Vrije doorgang ${fmt(pass, 2)} m</p>` : '')
    STEPS[4] = V.n === 4 ? '5 · Schuiven: de twee middelste panelen lopen naar buiten' : '5 · Schuiven: het paneel loopt over het vaste deel'
    q('hint').textContent = seqOn ? STEPS[seqPhase] : st.m < 0.5 ? 'Druk op afspelen om de gevel te vervangen' : 'Sleep aan de pui om hem te schuiven · ← → toetsen'
    detail(g)
  }

  /* ---------- controls ---------- */
  const outputs = () => {
    q('wo').textContent = fmt(tg.w, 2) + ' m'
    q('ho').textContent = fmt(tg.h, 2) + ' m'
    q('oo').textContent = Math.round(tg.o * 100) + '%'
    const hh = Math.floor(tg.t), mm = Math.round((tg.t - hh) * 60)
    q('to').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0')
  }
  let touched = false, seq: { t: number } | null = null, dirty = true
  const offs: (() => void)[] = []
  const on = <K extends keyof HTMLElementEventMap>(el: HTMLElement, ev: K, fn: (e: HTMLElementEventMap[K]) => void) => {
    el.addEventListener(ev, fn)
    offs.push(() => el.removeEventListener(ev, fn))
  }
  const setPlaying = (v: boolean) => {
    root.classList.toggle('is-playing', v)
    playBtn.setAttribute('aria-label', v ? 'Simulatie speelt af' : 'Speel de voor-/na-simulatie af')
  }
  const touch = () => {
    touched = true
    if (seq) { seq = null; seqOn = false; setPlaying(false) }
    root.classList.add('is-started')
    dirty = true
  }
  ;(['w', 'h', 'o', 't'] as const).forEach((id) =>
    on(q<HTMLInputElement>(id), 'input', (e) => { touch(); tg[id] = +(e.target as HTMLInputElement).value; outputs() }),
  )
  on(scrub, 'input', (e) => { touch(); tg.m = +(e.target as HTMLInputElement).value / 1000 })
  const segment = (id: string, f: (v: string) => void) =>
    on(q(id), 'click', (e) => {
      const b = (e.target as HTMLElement).closest('button')
      if (!b) return
      touch()
      q(id).querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)))
      f(b.dataset.v!)
    })
  const setPrice = () => {
    q('price').textContent = `Vanaf € ${V.price} incl. btw en montage · breedte 2 tot ${V.max} m, hoogte 2 tot 2,8 m`
  }
  setPrice()
  segment('variant', (v) => {
    V = VARIANTS.find((x) => x.id === v)!
    const w = q<HTMLInputElement>('w')
    w.max = String(V.max)
    if (tg.w > V.max) tg.w = V.max
    w.value = String(tg.w)
    setPrice()
    outputs()
  })
  segment('glass', (v) => (TG = GLASS[+v]))
  segment('colour', (v) => (ST = COLOURS[+v]))
  segment('season', (v) => (tg.si = +v))
  segment('facing', (v) => (tg.oi = +v))

  const start = () => {
    touched = true
    root.classList.add('is-started')
    seq = { t: 0 }
    seqOn = true
    seqPhase = 0
    st.m = tg.m = 0
    st.o = tg.o = 0
    q<HTMLInputElement>('o').value = '0'
    setPlaying(true)
    outputs()
    dirty = true
    if (RM) { seq = null; seqOn = false; setPlaying(false); st.m = tg.m = 1; scrub.value = '1000' }
  }
  on(playBtn, 'click', start)
  on(q('start'), 'click', start)

  const slideDir = () => ((V.p.find((x) => x) ?? 1) > 0 ? 1 : -1)
  let drag: { x: number; o: number } | null = null
  on(fig, 'pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('button,input')) return
    if (st.m < 0.8) return
    touch()
    drag = { x: e.clientX, o: tg.o }
    fig.setPointerCapture(e.pointerId)
    fig.classList.add('is-dragging')
  })
  on(fig, 'pointermove', (e) => {
    if (!drag) return
    tg.o = sat(drag.o + ((e.clientX - drag.x) * slideDir()) / (fig.clientWidth * 0.42))
    q<HTMLInputElement>('o').value = String(tg.o)
    outputs()
  })
  const end = () => { drag = null; fig.classList.remove('is-dragging') }
  on(fig, 'pointerup', end)
  on(fig, 'pointercancel', end)
  on(fig, 'keydown', (e) => {
    const k = e.key
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(k)) return
    e.preventDefault()
    touch()
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      if (st.m < 0.8) { tg.m = 1; scrub.value = '1000' }
      tg.o = sat(tg.o + (k === 'ArrowLeft' ? 0.1 : -0.1) * -slideDir())
      q<HTMLInputElement>('o').value = String(tg.o)
    } else {
      tg.t = Math.min(22, Math.max(5, tg.t + (k === 'ArrowUp' ? 0.5 : -0.5)))
      q<HTMLInputElement>('t').value = String(tg.t)
    }
    outputs()
  })

  /* ---------- loop ---------- */
  let last = 0, visible = true, active = true, raf = 0, idle = 0
  const running = () => visible && active
  const kick = () => { if (running() && !raf) { last = 0; raf = requestAnimationFrame(loop) } }
  const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; kick() })
  io.observe(fig)

  function loop(now: number) {
    raf = 0
    if (!running()) return
    const dt = Math.min(0.05, (now - (last || now)) / 1000)
    last = now
    idle += dt
    if (!touched && !RM && idle > 6) start()
    if (seq) {
      seq.t += dt
      const T = seq.t
      if (T < 1) { tg.m = 0; seqPhase = 0 }
      else if (T < 6) { tg.m = (T - 1) / 5; seqPhase = tg.m < 0.18 ? 0 : tg.m < 0.55 ? 1 : tg.m < 0.88 ? 2 : 3 }
      else if (T < 7.5) { tg.m = 1; seqPhase = 3 }
      else if (T < 10) { tg.m = 1; tg.o = sm(0, 1, (T - 7.5) / 2.5) * 0.9; seqPhase = 4 }
      else if (T < 11.5) seqPhase = 4
      else if (T < 14) tg.o = 0.9 * (1 - sm(0, 1, (T - 11.5) / 2.5))
      else { seq = null; seqOn = false; tg.o = 0; setPlaying(false) }
      st.m = tg.m
      scrub.value = String(Math.round(tg.m * 1000))
      q<HTMLInputElement>('o').value = String(tg.o)
      outputs()
      dirty = true
    }
    const k = RM ? 1 : 1 - Math.exp(-dt * 7)
    for (const n of ['w', 'h', 'o', 'm'] as const) {
      if (n === 'm' && seq) continue
      const d = tg[n] - st[n]
      if (Math.abs(d) > 1e-4) { st[n] += d * k; dirty = true } else st[n] = tg[n]
    }
    const S = sun(tg.t, tg.si, tg.oi).S
    let n2 = 0
    for (let i = 0; i < 3; i++) {
      const d = S[i] - st.S[i]
      if (Math.abs(d) > 1e-5) { st.S[i] += d * (RM ? 1 : 1 - Math.exp(-dt * 5)); dirty = true } else st.S[i] = S[i]
      n2 += st.S[i] ** 2
    }
    n2 = Math.sqrt(n2)
    st.S = st.S.map((v) => v / n2) as V3
    if (dirty) { dirty = false; readouts(scene()) }
    raf = requestAnimationFrame(loop)
  }

  outputs()
  st.S = sun(tg.t, tg.si, tg.oi).S
  readouts(scene())
  kick()

  return {
    setActive(v: boolean) { active = v; kick() },
    /** Jump straight to the finished state (used for poster captures). */
    finish() { touch(); tg.m = st.m = 1; scrub.value = '1000'; dirty = true; readouts(scene()) },
    dispose() {
      active = false
      cancelAnimationFrame(raf)
      io.disconnect()
      offs.forEach((f) => f())
    },
  }
}
