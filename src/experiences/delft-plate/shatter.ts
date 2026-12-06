import * as THREE from 'three'

/**
 * A plate, pre-cut into shards.
 *
 * The plate is built on a jittered polar grid (so crack lines come out
 * jagged, like real breaks). Every grid cell is assigned to a shard with a
 * Voronoi pattern stretched away from an impact point, which gives the long
 * radial shards a dropped plate makes. Each shard is a closed solid: glazed
 * face, glazed back, and unglazed clay where it broke.
 */

export const R = 3.2
export const RADII = { well: 1.85, cavetto: 2.45, rim: R }
const T = 0.1

/** Face height of the plate (z) at radius r. The face points to +z. */
function face(r: number) {
  const { well, cavetto } = RADII
  if (r <= well) return 0
  if (r <= cavetto) {
    const t = (r - well) / (cavetto - well)
    return 0.34 * t * t * (3 - 2 * t)
  }
  const t = (r - cavetto) / (R - cavetto)
  return 0.34 + 0.06 * t - 0.05 * Math.max(0, (t - 0.85) / 0.15) ** 2
}
/** Back height: the face minus the body, plus a foot ring. */
function back(r: number) {
  return face(r) - T - 0.13 * Math.exp(-(((r - 1.62) / 0.07) ** 2))
}
const slope = (f: (r: number) => number, r: number) => (f(r + 1e-3) - f(r - 1e-3)) / 2e-3

export interface Shard {
  /** Centre of the shard in plate space. */
  center: THREE.Vector3
  /** Geometry centred on `center`. Groups: 0 face, 1 back + rim, 2 broken clay. */
  geometry: THREE.BufferGeometry
  /** Distance of the shard from the impact point, 0..1. */
  near: number
}

function hash(i: number, j: number, k: number) {
  const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453
  return s - Math.floor(s)
}

export function buildShards({ impact = new THREE.Vector2(0.55, 0.45), seed = 3, rings = 44, sectors = 176 } = {}): Shard[] {
  /* ── seeds: dense near the impact, sparse at the rim ── */
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647), s / 2147483647)
  const seeds: THREE.Vector2[] = [impact.clone()]
  const plan: [number, number][] = [[0.55, 5], [1.35, 7], [2.3, 8], [3.4, 9], [4.6, 9]]
  for (const [dist, count] of plan) {
    const off = rnd() * Math.PI * 2
    for (let k = 0; k < count; k++) {
      const a = off + ((k + (rnd() - 0.5) * 0.6) / count) * Math.PI * 2
      const d = dist * (0.85 + rnd() * 0.3)
      const p = new THREE.Vector2(impact.x + Math.cos(a) * d, impact.y + Math.sin(a) * d)
      if (p.length() < R * 1.05) seeds.push(p)
    }
  }
  /** Voronoi with the metric stretched along the line from the impact → radial shards. */
  const owner = (x: number, y: number) => {
    let best = 0, bd = Infinity
    const dx0 = x - impact.x, dy0 = y - impact.y
    const len = Math.hypot(dx0, dy0) || 1
    const ux = dx0 / len, uy = dy0 / len
    for (let i = 0; i < seeds.length; i++) {
      const dx = x - seeds[i].x, dy = y - seeds[i].y
      const along = dx * ux + dy * uy, across = -dx * uy + dy * ux
      const d = (along * 0.5) ** 2 + across ** 2
      if (d < bd) { bd = d; best = i }
    }
    return best
  }

  /* ── jittered polar grid ── */
  const NR = rings, NA = sectors
  const vx: number[][] = [], vy: number[][] = [], vr: number[][] = []
  for (let i = 0; i <= NR; i++) {
    vx.push([]); vy.push([]); vr.push([])
    for (let j = 0; j < NA; j++) {
      let r = (R * i) / NR
      let a = (j / NA) * Math.PI * 2
      if (i > 0 && i < NR) r += (hash(i, j, 1) - 0.5) * 0.7 * (R / NR)
      if (i > 0) a += (hash(i, j, 2) - 0.5) * 0.7 * ((Math.PI * 2) / NA)
      vx[i].push(Math.cos(a) * r); vy[i].push(Math.sin(a) * r); vr[i].push(r)
    }
  }
  const cellOwner: number[][] = []
  for (let i = 0; i < NR; i++) {
    cellOwner.push([])
    for (let j = 0; j < NA; j++) {
      const j1 = (j + 1) % NA
      const cx = (vx[i][j] + vx[i + 1][j] + vx[i + 1][j1] + vx[i][j1]) / 4
      const cy = (vy[i][j] + vy[i + 1][j] + vy[i + 1][j1] + vy[i][j1]) / 4
      cellOwner[i].push(owner(cx, cy))
    }
  }

  /* ── one geometry per shard ── */
  interface Build { pos: number[]; nor: number[]; uv: number[]; idx: [number[], number[], number[]]; map: Map<string, number>; sum: THREE.Vector3; n: number }
  const builds = new Map<number, Build>()
  const get = (id: number) => {
    let b = builds.get(id)
    if (!b) builds.set(id, (b = { pos: [], nor: [], uv: [], idx: [[], [], []], map: new Map(), sum: new THREE.Vector3(), n: 0 }))
    return b
  }
  const vert = (b: Build, i: number, j: number, side: 0 | 1) => {
    const key = `${side}:${i}:${j}`
    let k = b.map.get(key)
    if (k !== undefined) return k
    const r = vr[i][j], x = vx[i][j], y = vy[i][j]
    const z = side === 0 ? face(r) : back(r)
    const sl = slope(side === 0 ? face : back, Math.max(r, 1e-3))
    const ca = r > 1e-6 ? x / r : 1, sa = r > 1e-6 ? y / r : 0
    const n = new THREE.Vector3(-sl * ca, -sl * sa, 1).normalize()
    if (side === 1) n.negate()
    k = b.pos.length / 3
    b.pos.push(x, y, z)
    b.nor.push(n.x, n.y, n.z)
    b.uv.push(x / (2 * R) + 0.5, y / (2 * R) + 0.5)
    b.map.set(key, k)
    if (side === 0) { b.sum.add(new THREE.Vector3(x, y, z)); b.n++ }
    return k
  }
  /** A flat quad wall between two grid vertices, through the body, facing away from (cx, cy). */
  const wall = (b: Build, group: 1 | 2, p: [number, number], q: [number, number], cx: number, cy: number) => {
    const P = (ij: [number, number], side: 0 | 1) => {
      const [i, j] = ij, r = vr[i][j]
      return new THREE.Vector3(vx[i][j], vy[i][j], side === 0 ? face(r) : back(r))
    }
    const A = P(p, 0), B = P(q, 0), Cc = P(q, 1), D = P(p, 1)
    const mid = A.clone().add(B).multiplyScalar(0.5)
    const out = new THREE.Vector3(mid.x - cx, mid.y - cy, 0)
    const n = new THREE.Vector3().subVectors(B, A).cross(new THREE.Vector3().subVectors(D, A)).normalize()
    let quad = [A, B, Cc, D]
    if (n.dot(out) < 0) { quad = [A, D, Cc, B]; n.negate() }
    const base = b.pos.length / 3
    for (const v of quad) {
      b.pos.push(v.x, v.y, v.z)
      b.nor.push(n.x, n.y, n.z)
      b.uv.push(0, 0)
    }
    b.idx[group].push(base, base + 1, base + 2, base, base + 2, base + 3)
  }

  for (let i = 0; i < NR; i++) {
    for (let j = 0; j < NA; j++) {
      const id = cellOwner[i][j]
      const b = get(id)
      const j1 = (j + 1) % NA
      // face (counter-clockwise seen from +z) and back
      const a = vert(b, i, j, 0), bb = vert(b, i + 1, j, 0), c = vert(b, i + 1, j1, 0), d = vert(b, i, j1, 0)
      b.idx[0].push(a, bb, c, a, c, d)
      const a2 = vert(b, i, j, 1), b2 = vert(b, i + 1, j, 1), c2 = vert(b, i + 1, j1, 1), d2 = vert(b, i, j1, 1)
      b.idx[1].push(a2, c2, b2, a2, d2, c2)
      // walls where the neighbour belongs to another shard (or the rim)
      const cx = (vx[i][j] + vx[i + 1][j1]) / 2, cy = (vy[i][j] + vy[i + 1][j1]) / 2
      if (i + 1 === NR) wall(b, 1, [i + 1, j], [i + 1, j1], 0, 0)
      else if (cellOwner[i + 1][j] !== id) wall(b, 2, [i + 1, j], [i + 1, j1], cx, cy)
      if (i > 0 && cellOwner[i - 1][j] !== id) wall(b, 2, [i, j], [i, j1], cx, cy)
      if (cellOwner[i][(j + NA - 1) % NA] !== id) wall(b, 2, [i, j], [i + 1, j], cx, cy)
      if (cellOwner[i][j1] !== id) wall(b, 2, [i, j1], [i + 1, j1], cx, cy)
    }
  }

  const maxD = R + impact.length()
  const shards: Shard[] = []
  builds.forEach((b) => {
    const center = b.sum.divideScalar(Math.max(1, b.n))
    const g = new THREE.BufferGeometry()
    const pos = new Float32Array(b.pos)
    for (let k = 0; k < pos.length; k += 3) {
      pos[k] -= center.x; pos[k + 1] -= center.y; pos[k + 2] -= center.z
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2))
    const all = [...b.idx[0], ...b.idx[1], ...b.idx[2]]
    g.setIndex(all)
    g.addGroup(0, b.idx[0].length, 0)
    g.addGroup(b.idx[0].length, b.idx[1].length, 1)
    g.addGroup(b.idx[0].length + b.idx[1].length, b.idx[2].length, 2)
    g.computeBoundingSphere()
    shards.push({ center, geometry: g, near: Math.min(1, center.clone().setZ(0).distanceTo(new THREE.Vector3(impact.x, impact.y, 0)) / maxD) })
  })
  return shards
}
