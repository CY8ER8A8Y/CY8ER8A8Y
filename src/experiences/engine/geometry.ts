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
export function latheZ(profile: [number, number][], segments = 128) {
  const g = new THREE.LatheGeometry(
    profile.map(([r, z]) => new THREE.Vector2(r, z)),
    segments,
  )
  // Lathe revolves around Y; rotate so Y → Z.
  g.rotateX(Math.PI / 2)
  g.computeVertexNormals()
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
