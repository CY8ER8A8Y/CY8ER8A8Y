import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part, useExplode } from '../engine/explode'
import { extrude, gearShape, spiralTube } from '../engine/geometry'
import { useDisposable } from '../engine/useDisposable'
import { delftTexture } from './painting'
import { R, RADII, buildShards } from './shatter'

const TAU = Math.PI * 2
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const easeOut = (t: number) => 1 - (1 - t) ** 3

/* ────────────────────────── the plate ────────────────────────── */

/** Timeline of a break, as a share of the explode progress (0..1). */
const CRACK = 0.16 // the plate cracks in place first…
const SPREAD = 0.3 // …then shards leave, those near the impact first

function Plate({ motion }: { motion: boolean }) {
  const { progress } = useExplode()
  const data = useDisposable(() => {
    const shards = buildShards()
    let s = 17
    const rnd = () => ((s = (s * 16807) % 2147483647), s / 2147483647)
    const flight = shards.map((sh) => {
      const dir = new THREE.Vector3(sh.center.x, sh.center.y, 0)
      if (dir.lengthSq() < 0.04) dir.set(Math.cos(rnd() * TAU), Math.sin(rnd() * TAU), 0)
      dir.normalize()
      // Outward to clear the centre, forward toward the viewer, tumbling a bit.
      const r = Math.hypot(sh.center.x, sh.center.y)
      const out = 1.5 + (1 - r / R) * 1.6 + rnd() * 0.7
      return {
        to: new THREE.Vector3(dir.x * out, dir.y * out, 1.1 + rnd() * 1.9 + (1 - sh.near) * 0.8),
        axis: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, (rnd() - 0.5) * 0.4).normalize(),
        angle: (0.35 + rnd() * 0.75) * (rnd() < 0.5 ? -1 : 1),
        crack: dir.clone().multiplyScalar(0.018 + rnd() * 0.02),
        delay: sh.near * SPREAD,
        phase: rnd() * TAU,
      }
    })
    const face = new THREE.MeshPhysicalMaterial({
      map: delftTexture(R, RADII),
      roughness: 0.16,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      emissive: new THREE.Color('#000000'),
    })
    const back = new THREE.MeshPhysicalMaterial({ color: '#eceeec', roughness: 0.32, clearcoat: 0.6, emissive: new THREE.Color('#000000') })
    // the earthenware body shows where it broke: buff, matte, unglazed
    const clay = new THREE.MeshStandardMaterial({ color: '#dcbf9c', roughness: 0.95, emissive: new THREE.Color('#000000') })
    return { shards, flight, materials: [face, back, clay] }
  })
  const refs = useRef<(THREE.Group | null)[]>([])
  const q = useRef(new THREE.Quaternion())
  const t = useRef(0)

  useFrame((_, dt) => {
    if (motion) t.current += dt
    const p = progress.current
    const crack = clamp01(p / CRACK)
    data.flight.forEach((f, i) => {
      const g = refs.current[i]
      if (!g) return
      const sh = data.shards[i]
      const fly = easeOut(clamp01((p - CRACK - f.delay) / (1 - CRACK - SPREAD)))
      // a nervous tremble while it cracks, a slow float once it is open
      const shake = crack > 0 && crack < 1 ? Math.sin(p * 900 + f.phase) * 0.006 : 0
      const bob = Math.sin(t.current * 0.9 + f.phase) * 0.05 * fly
      g.position.set(
        sh.center.x + f.crack.x * crack + f.to.x * fly,
        sh.center.y + f.crack.y * crack + f.to.y * fly + bob,
        sh.center.z + f.to.z * fly + shake,
      )
      q.current.setFromAxisAngle(f.axis, f.angle * fly + shake * 2)
      g.quaternion.copy(q.current)
    })
  })

  return (
    <Part id="plate" lift={0}>
      {data.shards.map((sh, i) => (
        <group key={i} ref={(el) => void (refs.current[i] = el)} position={sh.center}>
          <mesh geometry={sh.geometry} material={data.materials} castShadow />
        </group>
      ))}
    </Part>
  )
}

/* ──────────────────────── the mechanism ──────────────────────── */

const M = 0.075 // module
const pitchR = (z: number) => (M * z) / 2
const TOOTH_CENTER = 0.26 // see geometry.ts: first tooth sits 0.26 pitch past angle 0

interface Wheel {
  id: string
  z: number
  at: [number, number]
  /** Rotation offset so the teeth mesh with the great wheel. */
  phase: number
  ratio: number
}

/** Place a wheel meshing with the great wheel (at the origin, phase 0) in direction phi. */
function meshWith(id: string, z: number, phi: number, zGreat: number): Wheel {
  const pA = TAU / zGreat, pB = TAU / z
  const d = pitchR(zGreat) + pitchR(z)
  // great wheel tooth nearest to phi, as a fraction of a pitch
  const f = (phi / pA - TOOTH_CENTER) % 1
  const delta = f < 0 ? f + 1 : f
  const phase = phi + Math.PI + delta * pB - TOOTH_CENTER * pB - 0.5 * pB
  return { id, z, at: [Math.cos(phi) * d, Math.sin(phi) * d], phase, ratio: -zGreat / z }
}

const GREAT = 40
const WHEELS: Wheel[] = [
  { id: 'great-wheel', z: GREAT, at: [0, 0], phase: 0, ratio: 1 },
  meshWith('intermediate', 20, (215 * Math.PI) / 180, GREAT),
  meshWith('cobalt-pinion', 16, (35 * Math.PI) / 180, GREAT),
]

function Mechanism({ motion }: { motion: boolean }) {
  const m = useDisposable(() => ({
    brass: new THREE.MeshStandardMaterial({ color: '#d4b06a', metalness: 1, roughness: 0.28 }),
    steel: new THREE.MeshStandardMaterial({ color: '#d9dbde', metalness: 1, roughness: 0.2 }),
    cobalt: new THREE.MeshPhysicalMaterial({ color: '#23409a', metalness: 0.3, roughness: 0.25, clearcoat: 1 }),
    plate: new THREE.MeshStandardMaterial({ color: '#23262b', metalness: 0.7, roughness: 0.42 }),
    ruby: new THREE.MeshPhysicalMaterial({ color: '#a3122a', roughness: 0.1, transmission: 0.2, clearcoat: 1 }),
  }))
  const geo = useDisposable(() => ({
    wheels: WHEELS.map((w) =>
      extrude(
        gearShape({
          teeth: w.z,
          radius: pitchR(w.z) + M,
          toothDepth: 2.25 * M,
          bore: 0.06,
          spokes: w.z >= 20 ? (w.z >= 40 ? 5 : 4) : 0,
          rim: 0.12,
          hub: w.z >= 40 ? 0.3 : 0.18,
          spokeWidth: 0.09,
        }),
        0.14,
        0.01,
        24,
      ),
    ),
    balance: extrude(gearShape({ teeth: 3, radius: 0.62, toothDepth: 0.001, bore: 0.05, spokes: 3, rim: 0.07, hub: 0.1, spokeWidth: 0.05 }), 0.06, 0.006, 48),
    spring: spiralTube(0.08, 0.36, 9, 0.006),
    base: extrude(
      (() => {
        const s = new THREE.Shape()
        s.absarc(0, 0, 2.72, 0, TAU, false)
        return s
      })(),
      0.12,
      0.02,
      96,
    ),
  }))
  const wheelRefs = useRef<(THREE.Group | null)[]>([])
  const balanceRef = useRef<THREE.Group>(null)
  const a = useRef(0)
  const time = useRef(0)

  useFrame((_, dt) => {
    if (!motion) return
    const d = Math.min(dt, 0.05)
    a.current += d * 0.32
    time.current += d
    WHEELS.forEach((w, i) => {
      const g = wheelRefs.current[i]
      if (g) g.rotation.z = w.phase - TOOTH_CENTER * (TAU / w.z) + a.current * w.ratio
    })
    if (balanceRef.current) balanceRef.current.rotation.z = Math.sin(time.current * TAU * 1.2) * 2.2
  })

  const pillars = [0.5, 2.6, 4.2].map((ang) => [Math.cos(ang) * 2.5, Math.sin(ang) * 2.5] as const)
  const BAL: [number, number] = [1.25, -1.9]

  return (
    <group position-z={-0.98}>
      <Part id="mainplate" lift={0}>
        <mesh geometry={geo.base} material={m.plate} receiveShadow />
        {pillars.map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.32]} rotation-x={Math.PI / 2} material={m.brass}>
            <cylinderGeometry args={[0.09, 0.09, 0.52, 20]} />
          </mesh>
        ))}
      </Part>
      {WHEELS.map((w, i) => (
        <Part key={w.id} id={w.id} offset={[0, 0, 0]}>
          <group position={[w.at[0], w.at[1], 0.3]}>
            <group ref={(el) => void (wheelRefs.current[i] = el)}>
              <mesh geometry={geo.wheels[i]} material={w.id === 'cobalt-pinion' ? m.cobalt : w.id === 'great-wheel' ? m.brass : m.steel} />
            </group>
            <mesh rotation-x={Math.PI / 2} position-z={0.12} material={m.steel}>
              <cylinderGeometry args={[0.07, 0.07, 0.5, 20]} />
            </mesh>
            <mesh position-z={0.38} material={m.ruby}>
              <sphereGeometry args={[0.055, 16, 12]} />
            </mesh>
          </group>
        </Part>
      ))}
      <Part id="balance">
        <group position={[BAL[0], BAL[1], 0.56]}>
          <group ref={balanceRef}>
            <mesh geometry={geo.balance} material={m.brass} />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => (
              <mesh key={k} position={[Math.cos((k / 8) * TAU) * 0.6, Math.sin((k / 8) * TAU) * 0.6, 0]} material={m.steel}>
                <sphereGeometry args={[0.035, 10, 8]} />
              </mesh>
            ))}
          </group>
          <mesh geometry={geo.spring} position-z={0.06} material={m.cobalt} />
          <mesh position-z={0.1} material={m.ruby}>
            <sphereGeometry args={[0.05, 16, 12]} />
          </mesh>
        </group>
      </Part>
    </group>
  )
}

export function DelftPlateModel({ motion }: { motion: boolean }) {
  return (
    <group rotation={[-0.06, 0.22, 0]}>
      <Plate motion={motion} />
      <Mechanism motion={motion} />
    </group>
  )
}
