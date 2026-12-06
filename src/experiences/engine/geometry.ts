import * as THREE from 'three'

/**
 * Procedural geometry helpers shared by the demo experiences.
 * All flat parts are built in the XY plane and extruded along Z,
 * centred on z = 0.
 */

const TAU = Math.PI * 2

export interface ToothProfile {
  /** Fractions of one tooth pitch: rise, tip, fall. The rest is root land. */
  rise: number
  tip: number
  fall: number
}

export const PROFILE_STANDARD: ToothProfile = { rise: 0.14, tip: 0.24, fall: 0.14 }
/** Asymmetric, hooked teeth for an escape wheel. */
export const PROFILE_ESCAPE: ToothProfile = { rise: 0.62, tip: 0.06, fall: 0.06 }

export interface GearOptions {
  teeth: number
  /** Tip radius. */
  radius: number
  /** Radial depth of the teeth. */
  toothDepth?: number
  /** Arbor hole radius. 0 = none. */
  bore?: number
  /** Number of spokes ("crossings"). 0 = solid web. */
  spokes?: number
  /** Width of the rim inside the tooth root. */
  rim?: number
  /** Radius of the solid hub around the bore. */
  hub?: number
  spokeWidth?: number
  profile?: ToothProfile
  /** Internal (ring) gear: teeth point inward, `radius` is the tip radius. */
  internal?: boolean
  /** Outer radius of an internal gear's body. */
  outerRadius?: number
}

function toothOutline(teeth: number, rTip: number, rRoot: number, profile: ToothProfile, invert = false) {
  const pts: THREE.Vector2[] = []
  const pitch = TAU / teeth
  const { rise, tip, fall } = profile
  const landSteps = 3
  for (let i = 0; i < teeth; i++) {
    const a = i * pitch
    const marks: [number, number][] = [
      [0, rRoot],
      [rise, rTip],
      [rise + tip, rTip],
      [rise + tip + fall, rRoot],
    ]
    // root land arc
    for (let s = 1; s < landSteps; s++) {
      const f = rise + tip + fall + ((1 - rise - tip - fall) * s) / landSteps
      marks.push([f, rRoot])
    }
    for (const [f, r] of marks) {
      const ang = a + f * pitch
      pts.push(new THREE.Vector2(Math.cos(ang) * r, Math.sin(ang) * r))
    }
  }
  return invert ? pts.reverse() : pts
}

function circlePath(r: number, x = 0, y = 0) {
  const p = new THREE.Path()
  p.absarc(x, y, r, 0, TAU, true)
  return p
}

/** Spoke windows: annular sectors between hub and rim. */
function spokeWindows(spokes: number, rOuter: number, rInner: number, spokeWidth: number) {
  const holes: THREE.Path[] = []
  if (spokes <= 0 || rOuter - rInner < 0.02) return holes
  const step = TAU / spokes
  const dOut = Math.asin(Math.min(0.99, spokeWidth / 2 / rOuter))
  const dIn = Math.asin(Math.min(0.99, spokeWidth / 2 / rInner))
  for (let i = 0; i < spokes; i++) {
    const a0 = i * step + Math.PI / 2
    const a1 = a0 + step
    const p = new THREE.Path()
    p.moveTo(Math.cos(a0 + dIn) * rInner, Math.sin(a0 + dIn) * rInner)
    p.lineTo(Math.cos(a0 + dOut) * rOuter, Math.sin(a0 + dOut) * rOuter)
    p.absarc(0, 0, rOuter, a0 + dOut, a1 - dOut, false)
    p.lineTo(Math.cos(a1 - dIn) * rInner, Math.sin(a1 - dIn) * rInner)
    p.absarc(0, 0, rInner, a1 - dIn, a0 + dIn, true)
    holes.push(p)
  }
  return holes
}

export function gearShape(o: GearOptions): THREE.Shape {
  const {
    teeth,
    radius,
    toothDepth = radius * 0.08,
    bore = radius * 0.08,
    spokes = 0,
    rim = radius * 0.14,
    hub = radius * 0.22,
    spokeWidth = radius * 0.12,
    profile = PROFILE_STANDARD,
    internal = false,
    outerRadius = radius * 1.18,
  } = o

  if (internal) {
    // Ring gear: solid circle with a toothed hole.
    const shape = new THREE.Shape()
    shape.absarc(0, 0, outerRadius, 0, TAU, false)
    const hole = new THREE.Path(toothOutline(teeth, radius, radius + toothDepth, profile, true))
    shape.holes.push(hole)
    return shape
  }

  const rRoot = radius - toothDepth
  const shape = new THREE.Shape(toothOutline(teeth, radius, rRoot, profile))
  if (bore > 0) shape.holes.push(circlePath(bore))
  shape.holes.push(...spokeWindows(spokes, rRoot - rim, hub, spokeWidth))
  return shape
}

export function ringShape(rOuter: number, rInner: number) {
  const s = new THREE.Shape()
  s.absarc(0, 0, rOuter, 0, TAU, false)
  s.holes.push(circlePath(rInner))
  return s
}

export function discShape(r: number, holes: { x: number; y: number; r: number }[] = []) {
  const s = new THREE.Shape()
  s.absarc(0, 0, r, 0, TAU, false)
  for (const h of holes) s.holes.push(circlePath(h.r, h.x, h.y))
  return s
}

/**
 * The convex hull of two circles — the classic silhouette of a watch bridge.
 */
export function capsuleShape(
  c1: [number, number],
  r1: number,
  c2: [number, number],
  r2: number,
  holes: { x: number; y: number; r: number }[] = [],
) {
  const dx = c2[0] - c1[0]
  const dy = c2[1] - c1[1]
  const d = Math.hypot(dx, dy)
  const theta = Math.atan2(dy, dx)
  const alpha = Math.acos(THREE.MathUtils.clamp((r1 - r2) / d, -1, 1))
  const s = new THREE.Shape()
  s.absarc(c1[0], c1[1], r1, theta + alpha, theta - alpha + TAU, false)
  s.absarc(c2[0], c2[1], r2, theta - alpha, theta + alpha, false)
  s.closePath()
  for (const h of holes) s.holes.push(circlePath(h.r, h.x, h.y))
  return s
}

export function extrude(shape: THREE.Shape, depth: number, bevel = 0.006, curveSegments = 32) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments,
  })
  g.translate(0, 0, -depth / 2)
  g.computeVertexNormals()
  return g
}

/** Flat Archimedean spiral as a thin tube (hairsprings, mainsprings). */
export function spiralTube(r0: number, r1: number, turns: number, thickness: number, segments = 600) {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const a = t * turns * TAU
    const r = r0 + (r1 - r0) * t
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0))
  }
  const curve = new THREE.CatmullRomCurve3(pts)
  return new THREE.TubeGeometry(curve, segments, thickness, 5, false)
}

/** Lathe from (radius, z) pairs; result is rotated so the axis is Z. */
export function latheZ(profile: [number, number][], segments = 128, creaseAngle = 32) {
  // A lathe with exact normals: smooth around the axis (no seam where the
  // revolution closes) and smooth along the profile, except at corners
  // sharper than `creaseAngle`, which get split into hard edges.
  const pts = profile.map(([r, z]) => new THREE.Vector2(r, z))
  // Drop a repeated closing point; remember the profile is a loop.
  const closed = pts.length > 2 && pts[0].distanceTo(pts[pts.length - 1]) < 1e-6
  if (closed) pts.pop()
  const n = pts.length
  const segCount = closed ? n : n - 1
  // Orientation of the profile (closed along the axis if it is open):
  // counter-clockwise in (r, z) means (d.y, -d.x) points outward.
  let area = 0
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n]
    area += a.x * b.y - b.x * a.y
  }
  const sign = area >= 0 ? 1 : -1
  const segNormal = (i: number) => {
    const a = pts[i], b = pts[(i + 1) % n]
    const d = new THREE.Vector2().subVectors(b, a).normalize()
    return new THREE.Vector2(d.y * sign, -d.x * sign)
  }
  const cosCrease = Math.cos(THREE.MathUtils.degToRad(creaseAngle))

  // Each profile segment becomes a strip with its own two end normals.
  const ring: { p: THREE.Vector2; n: THREE.Vector2; v: number }[][] = []
  let length = 0
  const lens: number[] = []
  for (let i = 0; i < segCount; i++) {
    lens.push(length)
    length += pts[i].distanceTo(pts[(i + 1) % n])
  }
  for (let i = 0; i < segCount; i++) {
    const nThis = segNormal(i)
    const ends: { p: THREE.Vector2; n: THREE.Vector2; v: number }[] = []
    for (const k of [0, 1]) {
      const j = i + k // vertex index along the profile
      const neighbour = k === 0 ? i - 1 : i + 1
      const hasNeighbour = closed || (neighbour >= 0 && neighbour < segCount)
      let nrm = nThis.clone()
      if (hasNeighbour) {
        const nOther = segNormal((neighbour + segCount) % segCount)
        if (nThis.dot(nOther) > cosCrease) nrm = nThis.clone().add(nOther).normalize()
      }
      ends.push({ p: pts[j % n], n: nrm, v: (lens[i] + (k ? pts[i].distanceTo(pts[(i + 1) % n]) : 0)) / (length || 1) })
    }
    ring.push(ends)
  }

  const positions: number[] = [], normals: number[] = [], uvs: number[] = [], index: number[] = []
  for (const [a, b] of ring) {
    const base = positions.length / 3
    for (let s = 0; s <= segments; s++) {
      const phi = (s / segments) * Math.PI * 2
      const c = Math.cos(phi), sn = Math.sin(phi)
      for (const e of [a, b]) {
        positions.push(e.p.x * c, e.p.x * sn, e.p.y)
        normals.push(e.n.x * c, e.n.x * sn, e.n.y)
        uvs.push(s / segments, e.v)
      }
    }
    for (let s = 0; s < segments; s++) {
      const i0 = base + s * 2, i1 = i0 + 1, i2 = i0 + 2, i3 = i0 + 3
      if (sign > 0) index.push(i0, i2, i1, i1, i2, i3)
      else index.push(i0, i1, i2, i1, i3, i2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  g.setIndex(index)
  return g
}

/**
 * Remap the planar UVs that ExtrudeGeometry produces (raw x/y) so a texture
 * spans [-size, size] on both axes.
 */
export function fitPlanarUVs(g: THREE.BufferGeometry, size: number) {
  const uv = g.getAttribute('uv') as THREE.BufferAttribute
  const pos = g.getAttribute('position') as THREE.BufferAttribute
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, pos.getX(i) / (2 * size) + 0.5, pos.getY(i) / (2 * size) + 0.5)
  }
  uv.needsUpdate = true
  return g
}

/**
 * A knurled cylinder along +Z (crowns, bezels): the radius follows a
 * rounded wave, with exact normals and no seam. Open-ended.
 */
export function knurledCylinder(radius: number, depth: number, count: number, length: number, segments = 336) {
  const positions: number[] = [], normals: number[] = [], index: number[] = []
  const f = (t: number) => radius - depth * (1 - Math.abs(Math.cos((t * count) / 2))) ** 1.6
  for (let s = 0; s <= segments; s++) {
    const t = (s / segments) * Math.PI * 2
    const h = 1e-4
    const r = f(t), dr = (f(t + h) - f(t - h)) / (2 * h)
    const c = Math.cos(t), sn = Math.sin(t)
    let nx = r * c + dr * sn, ny = r * sn - dr * c
    const l = Math.hypot(nx, ny)
    nx /= l
    ny /= l
    for (const z of [-length / 2, length / 2]) {
      positions.push(r * c, r * sn, z)
      normals.push(nx, ny, 0)
    }
  }
  for (let s = 0; s < segments; s++) {
    const a = s * 2
    index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  g.setIndex(index)
  return g
}

/**
 * A dauphine hand with a raised centre ridge: two flat facets that catch
 * the light differently, like a polished watch hand. Points along +Y,
 * pivot at the origin, sits on z = 0.
 */
export function facetedHand(len: number, w: number, tail = 0.16, thick = 0.012, ridge = 0.012) {
  const tl: [number, number] = [-w * 0.55, -tail], tr: [number, number] = [w * 0.55, -tail]
  const sl: [number, number] = [-w, len * 0.62], sr: [number, number] = [w, len * 0.62]
  const tip: [number, number] = [0, len]
  const rt: [number, number] = [0, -tail]
  const outline = [tl, tr, sr, tip, sl]
  const tris: number[] = []
  const T = (a: [number, number], az: number, b: [number, number], bz: number, c: [number, number], cz: number) =>
    tris.push(a[0], a[1], az, b[0], b[1], bz, c[0], c[1], cz)
  const top = thick, peak = thick + ridge
  // Top facets (counter-clockwise seen from +Z).
  T(rt, peak, sl, top, tl, top)
  T(rt, peak, tip, peak, sl, top)
  T(rt, peak, tr, top, sr, top)
  T(rt, peak, sr, top, tip, peak)
  // Tail face between the two tail corners and the ridge.
  T(tl, top, tr, top, rt, peak)
  // Bottom.
  T(tl, 0, sl, 0, tip, 0)
  T(tl, 0, tip, 0, sr, 0)
  T(tl, 0, sr, 0, tr, 0)
  // Side walls.
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i + 1) % outline.length]
    const az = a === tip ? peak : top, bz = b === tip ? peak : top
    T(a, 0, b, 0, b, bz)
    T(a, 0, b, bz, a, az)
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(tris, 3))
  g.computeVertexNormals()
  return g
}
