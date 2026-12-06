import * as THREE from 'three'
import { DRAG_BOOST, REGIONS, TRACTS, type Activation, type RegionId } from './brainData'

/**
 * A procedural brain drawn as a network: nodes on a folded cortex plus
 * sparser deep nodes, short local connections, and long tracts between
 * regions with pulses running along them. Framework-free; the section
 * component lazy-loads it and talks to it through the returned handle.
 */

const N_REG = REGIONS.length
const regionIndex = new Map(REGIONS.map((r, i) => [r.id, i]))

// ── Shape ────────────────────────────────────────────────────────────────

function sdEll(x: number, y: number, z: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number) {
  const px = (x - cx) / rx, py = (y - cy) / ry, pz = (z - cz) / rz
  const k0 = Math.hypot(px, py, pz)
  const k1 = Math.hypot(px / rx, py / ry, pz / rz)
  return (k0 * (k0 - 1)) / (k1 || 1e-6)
}

function smin(a: number, b: number, k: number) {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.min(a, b) - h * h * k * 0.25
}

function sdCapsule(x: number, y: number, z: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) {
  const pax = x - ax, pay = y - ay, paz = z - az
  const bax = bx - ax, bay = by - ay, baz = bz - az
  const h = Math.min(1, Math.max(0, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)))
  return Math.hypot(pax - bax * h, pay - bay * h, paz - baz * h) - r
}

/** Signed distance to the brain surface (negative inside). */
function brain(x: number, y: number, z: number) {
  const az = Math.abs(z)
  // Cerebrum: one ellipsoid per hemisphere, a little narrower at the front.
  const taper = 1 - 0.07 * x
  let d = sdEll(x, y, az / taper, 0.02, 0.1, 0.3, 1.08, 0.66, 0.6)
  // Temporal lobe hanging below the side.
  d = smin(d, sdEll(x, y, az, 0.0, -0.3, 0.55, 0.62, 0.28, 0.3), 0.14)
  // Longitudinal fissure: a flat medial wall between the hemispheres.
  if (y > -0.18) d = Math.max(d, 0.022 - az)
  // Folds: a cheap gyri pattern on the cerebrum.
  const g = Math.sin(9 * x + 3 * Math.sin(7 * y)) * Math.sin(10 * y + 4 * az) * Math.sin(8 * az + 5 * x)
  d += 0.022 * g
  // Cerebellum and brainstem.
  d = smin(d, sdEll(x, y, az, -0.74, -0.52, 0.24, 0.36, 0.23, 0.3) + 0.008 * Math.sin(40 * y), 0.05)
  d = smin(d, sdCapsule(x, y, z, -0.3, -0.38, 0, -0.4, -1.05, 0, 0.12), 0.08)
  return d
}

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Which region a point belongs to, and how strongly (falls off to the edge). */
function assign(x: number, y: number, z: number): [number, number] {
  let best = -1, bestN = 1
  REGIONS.forEach((r, i) => {
    const qz = r.bilateral ? -Math.abs(z) : z
    for (const c of r.centers) {
      const n = Math.hypot(x - c[0], y - c[1], qz - c[2]) / r.radius
      if (n < bestN) {
        bestN = n
        best = i
      }
    }
  })
  if (best < 0) return [-1, 0]
  const t = Math.min(1, Math.max(0, (bestN - 0.45) / 0.55))
  return [best, 1 - t * t * (3 - 2 * t)]
}

function buildNetwork(nSurface: number, nDeep: number) {
  const rand = rng(7)
  const pts: number[] = []
  let guard = 0
  while (pts.length / 3 < nSurface && guard++ < 2_000_000) {
    const x = rand() * 2.5 - 1.25, y = rand() * 2.1 - 1.15, z = rand() * 2 - 1
    const d = brain(x, y, z)
    if (d < 0.004 && d > -0.03) pts.push(x, y, z)
  }
  const nS = pts.length / 3
  guard = 0
  while (pts.length / 3 < nS + nDeep && guard++ < 2_000_000) {
    const x = rand() * 2.5 - 1.25, y = rand() * 2.1 - 1.15, z = rand() * 2 - 1
    if (brain(x, y, z) < -0.09) pts.push(x, y, z)
  }
  const n = pts.length / 3

  // Local connections: each node to its nearest neighbours (spatial hash).
  const cell = 0.15
  const key = (a: number, b: number, c: number) => `${a},${b},${c}`
  const grid = new Map<string, number[]>()
  for (let i = 0; i < n; i++) {
    const k = key(Math.floor(pts[i * 3] / cell), Math.floor(pts[i * 3 + 1] / cell), Math.floor(pts[i * 3 + 2] / cell))
    const list = grid.get(k)
    if (list) list.push(i)
    else grid.set(k, [i])
  }
  const edges: number[] = []
  const seen = new Set<number>()
  for (let i = 0; i < n; i++) {
    const x = pts[i * 3], y = pts[i * 3 + 1], z = pts[i * 3 + 2]
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell), gz = Math.floor(z / cell)
    const near: [number, number][] = []
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++)
        for (let c = -1; c <= 1; c++) {
          const list = grid.get(key(gx + a, gy + b, gz + c))
          if (!list) continue
          for (const j of list) {
            if (j === i) continue
            const d = Math.hypot(pts[j * 3] - x, pts[j * 3 + 1] - y, pts[j * 3 + 2] - z)
            if (d < cell) near.push([d, j])
          }
        }
    near.sort((p, q) => p[0] - q[0])
    for (const [, j] of near.slice(0, i < nS ? 3 : 2)) {
      const id = Math.min(i, j) * 100000 + Math.max(i, j)
      if (seen.has(id)) continue
      seen.add(id)
      edges.push(i, j)
    }
  }

  const region = new Float32Array(n)
  const weight = new Float32Array(n)
  const seed = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const [r, w] = assign(pts[i * 3], pts[i * 3 + 1], pts[i * 3 + 2])
    region[i] = r
    weight[i] = w
    seed[i] = rand()
  }
  return { positions: new Float32Array(pts), n, edges, region, weight, seed }
}

// ── Shaders ──────────────────────────────────────────────────────────────

const common = /* glsl */ `
  uniform float uAct[${N_REG}];
  uniform float uTime;
  uniform float uHover;
  attribute float aRegion;
  attribute float aWeight;
  attribute float aSeed;
  float activity() {
    int r = int(aRegion + 0.5);
    if (aRegion < -0.5) return 0.0;
    float a = 0.0;
    for (int i = 0; i < ${N_REG}; i++) if (i == r) a = uAct[i];
    float hov = abs(aRegion - uHover) < 0.5 ? 0.45 : 0.0;
    float flick = 0.6 + 0.4 * sin(uTime * (2.0 + aSeed * 5.0) + aSeed * 40.0);
    return clamp((a * flick + hov) * aWeight, 0.0, 1.2);
  }
`

const pointVert = /* glsl */ `
  ${common}
  uniform float uPx;
  varying float vA;
  varying float vDepth;
  void main() {
    vA = activity();
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = clamp((-mv.z - 3.4) / 2.2, 0.0, 1.0);
    gl_PointSize = (1.7 + 5.2 * vA) * uPx * (4.4 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

const pointFrag = /* glsl */ `
  varying float vA;
  varying float vDepth;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float soft = smoothstep(0.5, 0.0, r);
    vec3 base = vec3(0.62, 0.71, 0.95);
    vec3 hot = vec3(1.0, 0.99, 0.95);
    vec3 col = mix(base, hot, clamp(vA, 0.0, 1.0));
    float alpha = (0.34 + 0.66 * clamp(vA, 0.0, 1.0)) * (1.0 - 0.55 * vDepth);
    float o = soft * alpha;
    gl_FragColor = vec4(col * o, o);
  }
`

const lineVert = /* glsl */ `
  ${common}
  varying float vA;
  varying float vDepth;
  void main() {
    vA = activity();
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vDepth = clamp((-mv.z - 3.4) / 2.2, 0.0, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`

const lineFrag = /* glsl */ `
  varying float vA;
  varying float vDepth;
  void main() {
    float a = (0.07 + 0.45 * clamp(vA, 0.0, 1.0)) * (1.0 - 0.6 * vDepth);
    vec3 col = mix(vec3(0.62, 0.71, 0.95), vec3(1.0, 0.99, 0.95), clamp(vA, 0.0, 1.0));
    gl_FragColor = vec4(col * a, a);
  }
`

// ── Engine ───────────────────────────────────────────────────────────────

export interface BrainHandle {
  setTarget(act: Activation): void
  setHover(id: RegionId | null): void
  setActive(active: boolean): void
  dispose(): void
}

export interface BrainOptions {
  reducedMotion: boolean
  onHover(id: RegionId | null): void
  onDrag(dragging: boolean): void
  /** Optional element the engine keeps positioned over the hovered region. */
  label?: HTMLElement | null
}

export function mountBrain(root: HTMLElement, opts: BrainOptions): BrainHandle {
  const small = Math.min(window.innerWidth, window.innerHeight) < 700
  const net = buildNetwork(small ? 2200 : 3400, small ? 450 : 700)

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setClearColor(0x000000, 0)
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  renderer.setPixelRatio(dpr)
  const canvas = renderer.domElement
  canvas.className = 'brain__canvas'
  canvas.setAttribute('aria-hidden', 'true')
  root.prepend(canvas)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
  camera.position.set(0.25, 0.55, -4.4)
  camera.lookAt(0, -0.12, 0)

  const group = new THREE.Group()
  scene.add(group)

  const uniforms = {
    uAct: { value: new Array(N_REG).fill(0) as number[] },
    uTime: { value: 0 },
    uHover: { value: -9 },
    uPx: { value: dpr },
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(net.positions, 3))
  geo.setAttribute('aRegion', new THREE.BufferAttribute(net.region, 1))
  geo.setAttribute('aWeight', new THREE.BufferAttribute(net.weight, 1))
  geo.setAttribute('aSeed', new THREE.BufferAttribute(net.seed, 1))
  // Additive light on a transparent canvas: shaders output premultiplied
  // colour, so the cobalt page shows through instead of turning black.
  const blend = {
    transparent: true,
    depthWrite: false,
    depthTest: false,
    premultipliedAlpha: true,
    blending: THREE.AdditiveBlending,
  }
  const pointMat = new THREE.ShaderMaterial({ uniforms, vertexShader: pointVert, fragmentShader: pointFrag, ...blend })
  group.add(new THREE.Points(geo, pointMat))

  const lineGeo = geo.clone()
  lineGeo.setIndex(net.edges)
  const lineMat = new THREE.ShaderMaterial({ uniforms, vertexShader: lineVert, fragmentShader: lineFrag, ...blend })
  group.add(new THREE.LineSegments(lineGeo, lineMat))

  // Long-range tracts: curved through the deep brain, one per hemisphere.
  const centre = (id: RegionId, side: number) => {
    const c = REGIONS[regionIndex.get(id)!].centers[0]
    return new THREE.Vector3(c[0], c[1], REGIONS[regionIndex.get(id)!].bilateral ? c[2] * side : c[2])
  }
  interface Tract {
    a: number
    b: number
    curve: THREE.QuadraticBezierCurve3
    mat: THREE.LineBasicMaterial
    phase: number
  }
  const tracts: Tract[] = []
  for (const [ida, idb] of TRACTS) {
    const both = REGIONS[regionIndex.get(ida)!].bilateral && REGIONS[regionIndex.get(idb)!].bilateral
    for (const side of both ? [1, -1] : [1]) {
      const p0 = centre(ida, side), p2 = centre(idb, side)
      const mid = p0.clone().add(p2).multiplyScalar(0.5)
      const ctrl = mid.lerp(new THREE.Vector3(mid.x * 0.6, -0.1, mid.z * 0.25), 0.55)
      const curve = new THREE.QuadraticBezierCurve3(p0, ctrl, p2)
      const mat = new THREE.LineBasicMaterial({ color: 0xf6f6f1, ...blend, opacity: 0 })
      group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(40)), mat))
      tracts.push({ a: regionIndex.get(ida)!, b: regionIndex.get(idb)!, curve, mat, phase: Math.random() })
    }
  }

  // Pulses travelling along active tracts.
  const PULSES = 3
  const pulsePos = new Float32Array(tracts.length * PULSES * 3)
  const pulseA = new Float32Array(tracts.length * PULSES)
  const pulseGeo = new THREE.BufferGeometry()
  pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3))
  pulseGeo.setAttribute('aA', new THREE.BufferAttribute(pulseA, 1))
  const pulseMat = new THREE.ShaderMaterial({
    uniforms: { uPx: uniforms.uPx },
    vertexShader: /* glsl */ `
      uniform float uPx;
      attribute float aA;
      varying float vA;
      void main() {
        vA = aA;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = 9.0 * aA * uPx * (4.4 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5);
        if (r > 0.5) discard;
        float o = smoothstep(0.5, 0.0, r) * vA;
        gl_FragColor = vec4(vec3(1.0, 0.98, 0.92) * o, o);
      }`,
    ...blend,
  })
  group.add(new THREE.Points(pulseGeo, pulseMat))

  // Soft halos on region centres so an active area reads at a glance.
  const haloPos: number[] = [], haloReg: number[] = []
  REGIONS.forEach((r, i) => {
    for (const c of r.centers)
      for (const side of r.bilateral ? [1, -1] : [1]) {
        haloPos.push(c[0], c[1], c[2] * side)
        haloReg.push(i)
      }
  })
  const haloGeo = new THREE.BufferGeometry()
  haloGeo.setAttribute('position', new THREE.Float32BufferAttribute(haloPos, 3))
  haloGeo.setAttribute('aRegion', new THREE.Float32BufferAttribute(haloReg, 1))
  haloGeo.setAttribute('aWeight', new THREE.Float32BufferAttribute(haloReg.map(() => 1), 1))
  haloGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(haloReg.map(() => 0.5), 1))
  const haloMat = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      ${common}
      uniform float uPx;
      varying float vA;
      void main() {
        vA = activity();
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = 150.0 * uPx * (4.4 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        float o = exp(-r * r * 4.0) * 0.28 * clamp(vA, 0.0, 1.0);
        gl_FragColor = vec4(vec3(0.85, 0.9, 1.0) * o, o);
      }`,
    ...blend,
  })
  group.add(new THREE.Points(haloGeo, haloMat))

  // ── State ──
  const target = new Array(N_REG).fill(0)
  const act = uniforms.uAct.value
  let hover = -1
  let yaw = -0.35, pitch = 0.08, vYaw = 0, vPitch = 0
  let dragging = false, dragBoost = 0, lastX = 0, lastY = 0, idleFor = 10
  let active = false, raf = 0, last = performance.now(), time = 0
  let width = 1, height = 1

  const resize = () => {
    width = root.clientWidth || 1
    height = root.clientHeight || 1
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    // Keep the whole brain in frame on narrow screens.
    const dist = camera.position.length()
    camera.fov = (2 * Math.atan(Math.max(1.15, 1.45 / camera.aspect) / dist) * 180) / Math.PI
    camera.updateProjectionMatrix()
    uniforms.uPx.value = dpr * Math.min(1.25, Math.max(0.7, height / 620))
    if (!active) render()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(root)

  // Screen-space picking against region centres.
  const tmp = new THREE.Vector3()
  const project = (id: number, side: number) => {
    const r = REGIONS[id]
    let best: { x: number; y: number; z: number } | null = null
    for (const c of r.centers) {
      tmp.set(c[0], c[1], r.bilateral ? c[2] * side : c[2]).applyMatrix4(group.matrixWorld).project(camera)
      const p = { x: ((tmp.x + 1) / 2) * width, y: ((1 - tmp.y) / 2) * height, z: tmp.z }
      if (!best || p.z < best.z) best = p
    }
    return best!
  }
  const pick = (x: number, y: number) => {
    let best = -1, bestD = 48
    for (let i = 0; i < N_REG; i++) {
      for (const side of REGIONS[i].bilateral ? [1, -1] : [1]) {
        const p = project(i, side)
        const d = Math.hypot(p.x - x, p.y - y)
        if (d < bestD) {
          bestD = d
          best = i
        }
      }
    }
    return best
  }

  let hoverFromCanvas = false
  const setHoverIndex = (i: number, notify: boolean) => {
    hoverFromCanvas = notify
    if (i === hover) return
    hover = i
    uniforms.uHover.value = i < 0 ? -9 : i
    if (notify) opts.onHover(i < 0 ? null : REGIONS[i].id)
    if (!active) render()
  }

  const onDown = (e: PointerEvent) => {
    dragging = true
    lastX = e.clientX
    lastY = e.clientY
    canvas.setPointerCapture(e.pointerId)
    opts.onDrag(true)
    wake()
  }
  const onMove = (e: PointerEvent) => {
    if (dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY
      lastX = e.clientX
      lastY = e.clientY
      vYaw = dx * 0.0085
      vPitch = dy * 0.006
      yaw += vYaw
      pitch = Math.max(-0.7, Math.min(0.7, pitch + vPitch))
      idleFor = 0
      wake()
    } else if (e.pointerType === 'mouse') {
      const rect = canvas.getBoundingClientRect()
      setHoverIndex(pick(e.clientX - rect.left, e.clientY - rect.top), true)
    }
  }
  const onUp = (e: PointerEvent) => {
    if (!dragging) return
    dragging = false
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
    opts.onDrag(false)
    // A tap without movement picks a region (touch has no hover).
    if (e.pointerType !== 'mouse' && Math.abs(vYaw) < 0.01) {
      const rect = canvas.getBoundingClientRect()
      setHoverIndex(pick(e.clientX - rect.left, e.clientY - rect.top), true)
    }
  }
  const onLeave = () => {
    if (!dragging && hoverFromCanvas) setHoverIndex(-1, true)
  }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowLeft: [-0.18, 0], ArrowRight: [0.18, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }[e.key]
    if (!step) return
    e.preventDefault()
    yaw += step[0]
    pitch = Math.max(-0.7, Math.min(0.7, pitch + step[1]))
    idleFor = 0
    wake()
  }
  root.addEventListener('keydown', onKey)

  const render = () => {
    group.rotation.set(pitch, yaw, 0)
    group.updateMatrixWorld()
    // Tracts and pulses follow the activity at both ends.
    let k = 0
    for (const t of tracts) {
      const a = Math.min(act[t.a], act[t.b])
      t.mat.opacity = 0.04 + 0.3 * a
      for (let p = 0; p < PULSES; p++, k++) {
        const u = opts.reducedMotion ? (p + 0.5) / PULSES : (time * 0.45 + t.phase + p / PULSES) % 1
        t.curve.getPoint(u, tmp)
        pulsePos.set([tmp.x, tmp.y, tmp.z], k * 3)
        pulseA[k] = a > 0.25 ? a * Math.sin(Math.PI * u) : 0
      }
    }
    pulseGeo.attributes.position.needsUpdate = true
    pulseGeo.attributes.aA.needsUpdate = true
    renderer.render(scene, camera)
    if (opts.label) {
      if (hover >= 0) {
        const p = REGIONS[hover].bilateral
          ? [project(hover, 1), project(hover, -1)].sort((a, b) => a.z - b.z)[0]
          : project(hover, 1)
        opts.label.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`
        opts.label.dataset.show = ''
      } else delete opts.label.dataset.show
    }
  }

  let settled = false
  const frame = (now: number) => {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!opts.reducedMotion) time += dt
    uniforms.uTime.value = time
    idleFor += dt

    dragBoost += ((dragging ? 1 : 0) - dragBoost) * Math.min(1, dt * (dragging ? 6 : 1.5))
    let moving = false
    for (let i = 0; i < N_REG; i++) {
      const boost = (DRAG_BOOST[REGIONS[i].id] ?? 0) * dragBoost
      const goal = Math.max(target[i], boost)
      const next = opts.reducedMotion ? goal : act[i] + (goal - act[i]) * Math.min(1, dt * 3.2)
      if (Math.abs(next - act[i]) > 0.002) moving = true
      act[i] = next
    }

    if (!dragging) {
      yaw += vYaw
      pitch = Math.max(-0.7, Math.min(0.7, pitch + vPitch))
      vYaw *= 0.92
      vPitch *= 0.92
      if (!opts.reducedMotion && idleFor > 2.5) yaw += dt * 0.12 * Math.min(1, (idleFor - 2.5) / 2)
    }
    render()
    settled = opts.reducedMotion && !moving && !dragging && Math.abs(vYaw) < 1e-4
    if (active && !settled) raf = requestAnimationFrame(frame)
  }

  const wake = () => {
    if (active && !raf) {
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
  }

  const onVis = () => (document.hidden ? cancel() : wake())
  const cancel = () => {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }
  document.addEventListener('visibilitychange', onVis)

  resize()

  return {
    setTarget(a) {
      for (let i = 0; i < N_REG; i++) target[i] = a[REGIONS[i].id] ?? 0
      wake()
    },
    setHover(id) {
      setHoverIndex(id ? regionIndex.get(id)! : -1, false)
      wake()
    },
    setActive(v) {
      active = v
      if (v) wake()
      else cancel()
    },
    dispose() {
      cancel()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('keydown', onKey)
      scene.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        ;(m.material as THREE.Material | undefined)?.dispose?.()
      })
      renderer.dispose()
      canvas.remove()
    },
  }
}
