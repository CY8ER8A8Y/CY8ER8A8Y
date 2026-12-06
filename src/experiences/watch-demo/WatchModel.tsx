import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part, useExplode } from '../engine/explode'
import {
  PROFILE_ESCAPE,
  capsuleShape,
  discShape,
  extrude,
  fitPlanarUVs,
  gearShape,
  latheZ,
  ringShape,
  spiralTube,
  type GearOptions,
} from '../engine/geometry'
import { dialTexture, perlageTexture, ringTextTexture, stripesTexture } from '../engine/textures'
import { useDisposable } from '../engine/useDisposable'

/*
 * A procedural mechanical watch. Units: 1 ≈ 10 mm. The dial faces +Z,
 * 12 o'clock is +Y, the crown sits at 3 o'clock (+X).
 *
 * Not a replica of any real calibre — a plausible, legible arrangement
 * designed to read well when exploded.
 */

const TAU = Math.PI * 2

// Movement layout (XY) — positions of the arbors.
const P = {
  barrel: [-0.62, 0.52] as [number, number],
  center: [0, 0] as [number, number],
  third: [0.72, 0.4] as [number, number],
  fourth: [0.8, -0.36] as [number, number],
  escape: [0.5, -0.98] as [number, number],
  pallet: [0.06, -0.94] as [number, number],
  balance: [-0.54, -0.84] as [number, number],
}

function useMaterials() {
  return useDisposable(() => {
    const perlage = perlageTexture('#d9d6cf')
    perlage.repeat.set(1, 1)
    const stripes = stripesTexture('#e2dfd8', 14)
    const rotorStripes = stripesTexture('#d6d2ca', 10)
    const caseback = ringTextTexture({
      text: 'SAPPHIRE · AUTOMATIC · CONCEPT 01 · WEN · NETHERLANDS · INTERACTIVE 3D ·',
      base: '#cfccc6',
      radius: 0.885,
      size: 26,
    })
    const dial = dialTexture()

    const steel = new THREE.MeshStandardMaterial({ color: '#d8d5cf', metalness: 1, roughness: 0.2 })
    const steelBrushed = new THREE.MeshStandardMaterial({ color: '#cfccc6', metalness: 1, roughness: 0.34 })
    const caseMat = new THREE.MeshStandardMaterial({ color: '#d6d3cd', metalness: 1, roughness: 0.24, side: THREE.DoubleSide })
    const darkSteel = new THREE.MeshStandardMaterial({ color: '#4d5560', metalness: 1, roughness: 0.32 })
    const gold = new THREE.MeshStandardMaterial({ color: '#d6a75c', metalness: 1, roughness: 0.27 })
    const goldDeep = new THREE.MeshStandardMaterial({ color: '#b98a45', metalness: 1, roughness: 0.32 })
    const plate = new THREE.MeshStandardMaterial({ color: '#d8d3ca', map: perlage, metalness: 1, roughness: 0.42 })
    const bridge = new THREE.MeshStandardMaterial({ color: '#c4bfb6', map: stripes, metalness: 1, roughness: 0.3 })
    const rotor = new THREE.MeshStandardMaterial({ color: '#bfb9af', map: rotorStripes, metalness: 1, roughness: 0.3 })
    const blued = new THREE.MeshStandardMaterial({ color: '#2b4596', metalness: 0.9, roughness: 0.26 })
    const ruby = new THREE.MeshPhysicalMaterial({
      color: '#c0122f',
      metalness: 0,
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      emissive: '#3a0008',
    })
    const hands = new THREE.MeshStandardMaterial({ color: '#f4f1ec', metalness: 1, roughness: 0.12 })
    const signal = new THREE.MeshStandardMaterial({ color: '#e0451f', metalness: 0.25, roughness: 0.38 })
    const dialMat = new THREE.MeshStandardMaterial({ map: dial, metalness: 0.35, roughness: 0.5 })
    const dialEdge = new THREE.MeshStandardMaterial({ color: '#1e1d1c', metalness: 0.4, roughness: 0.5 })
    const glass = new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      metalness: 0,
      roughness: 0,
      transparent: true,
      opacity: 0.16,
      envMapIntensity: 2.2,
      clearcoat: 1,
      depthWrite: false,
    })
    const engraved = new THREE.MeshStandardMaterial({ color: '#ffffff', map: caseback, metalness: 1, roughness: 0.38 })

    return {
      steel,
      steelBrushed,
      caseMat,
      darkSteel,
      gold,
      goldDeep,
      plate,
      bridge,
      rotor,
      blued,
      ruby,
      hands,
      signal,
      dialMat,
      dialEdge,
      glass,
      engraved,
      textures: [perlage, stripes, rotorStripes, caseback, dial],
    }
  })
}

type Mats = ReturnType<typeof useMaterials>

/* ── Small reusable pieces ───────────────────────────────── */

function Jewel({ x, y, z, m }: { x: number; y: number; z: number; m: Mats }) {
  return (
    <group position={[x, y, z]}>
      <mesh rotation-x={Math.PI / 2} material={m.ruby}>
        <cylinderGeometry args={[0.045, 0.045, 0.062, 20]} />
      </mesh>
      <mesh material={m.gold}>
        <torusGeometry args={[0.058, 0.014, 8, 28]} />
      </mesh>
    </group>
  )
}

function Screw({ x, y, z, m, angle = 0.4 }: { x: number; y: number; z: number; m: Mats; angle?: number }) {
  return (
    <group position={[x, y, z]} rotation-z={angle}>
      <mesh rotation-x={Math.PI / 2} material={m.blued}>
        <cylinderGeometry args={[0.055, 0.058, 0.035, 20]} />
      </mesh>
      <mesh position-z={-0.018} material={m.darkSteel}>
        <boxGeometry args={[0.11, 0.014, 0.012]} />
      </mesh>
    </group>
  )
}

function useGear(o: GearOptions, depth: number, bevel = 0.004) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useDisposable(() => extrude(gearShape(o), depth, bevel, 6), [])
}

function Arbor({ length = 0.28, r = 0.022, m }: { length?: number; r?: number; m: Mats }) {
  return (
    <mesh rotation-x={Math.PI / 2} material={m.steel}>
      <cylinderGeometry args={[r, r, length, 12]} />
    </mesh>
  )
}

/* ── Exterior ───────────────────────────────────────────── */

function CaseMiddle({ m }: { m: Mats }) {
  const geo = useDisposable(() => ({
    band: latheZ(
      [
        [1.7, -0.3],
        [1.86, -0.32],
        [1.98, -0.27],
        [2.035, -0.15],
        [2.045, 0.06],
        [2.02, 0.2],
        [1.96, 0.285],
        [1.7, 0.3],
        [1.7, -0.3],
      ],
      160,
    ),
    lug: (() => {
      // Side profile of a lug (in YZ), extruded across X.
      const s = new THREE.Shape()
      s.moveTo(1.45, 0.2)
      s.bezierCurveTo(1.9, 0.22, 2.3, 0.12, 2.52, -0.04)
      s.lineTo(2.55, -0.2)
      s.bezierCurveTo(2.3, -0.2, 1.9, -0.28, 1.45, -0.28)
      s.closePath()
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.3, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3, curveSegments: 24 })
      g.translate(0, 0, -0.15)
      // Remap (shapeX, shapeY, extrude) → world (x = extrude, y = shapeX, z = shapeY).
      const pos = g.getAttribute('position') as THREE.BufferAttribute
      for (let i = 0; i < pos.count; i++) {
        pos.setXYZ(i, pos.getZ(i), pos.getX(i), pos.getY(i))
      }
      g.computeVertexNormals()
      return g
    })(),
  }))

  const lugs: [number, number][] = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ]
  return (
    <group>
      <mesh geometry={geo.band} material={m.caseMat} />
      {lugs.map(([sx, sy]) => (
        <mesh
          key={`${sx}${sy}`}
          geometry={geo.lug}
          material={m.steelBrushed}
          position={[sx * 1.02, 0, 0]}
          scale={[1, sy, 1]}
        />
      ))}
      {/* Spring bars between lugs */}
      {[1, -1].map((sy) => (
        <mesh key={sy} position={[0, sy * 2.32, -0.06]} rotation-z={Math.PI / 2} material={m.steel}>
          <cylinderGeometry args={[0.035, 0.035, 2.1, 12]} />
        </mesh>
      ))}
    </group>
  )
}

function Crown({ m }: { m: Mats }) {
  const ridges = Array.from({ length: 28 }, (_, i) => (i / 28) * TAU)
  return (
    <group position={[0, 0, 0]}>
      {/* stem */}
      <mesh position={[1.62, 0, 0]} rotation-z={Math.PI / 2} material={m.steel}>
        <cylinderGeometry args={[0.032, 0.032, 0.9, 12]} />
      </mesh>
      {/* tube */}
      <mesh position={[2.1, 0, 0]} rotation-z={Math.PI / 2} material={m.steel}>
        <cylinderGeometry args={[0.1, 0.11, 0.14, 24]} />
      </mesh>
      {/* crown */}
      <group position={[2.27, 0, 0]}>
        <mesh rotation-z={Math.PI / 2} material={m.steel}>
          <cylinderGeometry args={[0.205, 0.205, 0.22, 48]} />
        </mesh>
        <mesh position={[0.112, 0, 0]} rotation-z={Math.PI / 2} material={m.steelBrushed}>
          <cylinderGeometry args={[0.15, 0.19, 0.012, 48]} />
        </mesh>
        {ridges.map((a) => (
          <mesh key={a} position={[0, Math.cos(a) * 0.205, Math.sin(a) * 0.205]} rotation-x={a} material={m.steelBrushed}>
            <boxGeometry args={[0.2, 0.026, 0.026]} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Bezel({ m }: { m: Mats }) {
  const geo = useDisposable(() =>
    latheZ(
      [
        [1.7, 0.29],
        [1.99, 0.29],
        [2.01, 0.33],
        [1.95, 0.41],
        [1.78, 0.445],
        [1.71, 0.44],
        [1.7, 0.29],
      ],
      160,
    ),
  )
  return <mesh geometry={geo} material={m.steel} />
}

function Crystal({ m }: { m: Mats }) {
  const geo = useDisposable(() =>
    latheZ(
      [
        [0, 0.36],
        [1.73, 0.36],
        [1.73, 0.41],
        [1.55, 0.43],
        [1.1, 0.455],
        [0.5, 0.468],
        [0, 0.47],
      ],
      128,
    ),
  )
  return <mesh geometry={geo} material={m.glass} renderOrder={2} />
}

function Dial({ m }: { m: Mats }) {
  const markers = Array.from({ length: 12 }, (_, i) => i)
  return (
    <group position-z={0.1}>
      <mesh position-z={0.016} material={m.dialMat}>
        <circleGeometry args={[1.7, 128]} />
      </mesh>
      <mesh rotation-x={Math.PI / 2} material={m.dialEdge}>
        <cylinderGeometry args={[1.7, 1.7, 0.03, 128, 1, true]} />
      </mesh>
      <mesh position-z={-0.016} rotation-y={Math.PI} material={m.dialEdge}>
        <circleGeometry args={[1.7, 64]} />
      </mesh>
      {markers.map((i) => {
        const a = Math.PI / 2 - (i / 12) * TAU
        const major = i % 3 === 0
        const len = major ? 0.3 : 0.22
        const r = 1.42 - len / 2
        const pair = i === 0 ? [-0.055, 0.055] : [0]
        return (
          <group key={i} position={[Math.cos(a) * r, Math.sin(a) * r, 0.04]} rotation-z={a - Math.PI / 2}>
            {pair.map((dx) => (
              <mesh key={dx} position-x={dx} material={m.hands}>
                <boxGeometry args={[major ? 0.07 : 0.055, len, 0.04]} />
              </mesh>
            ))}
          </group>
        )
      })}
    </group>
  )
}

function useHandGeometries() {
  return useDisposable(() => {
    const dauphine = (len: number, w: number) => {
      const s = new THREE.Shape()
      s.moveTo(-w * 0.55, -0.16)
      s.lineTo(w * 0.55, -0.16)
      s.lineTo(w, len * 0.62)
      s.lineTo(0, len)
      s.lineTo(-w, len * 0.62)
      s.closePath()
      s.holes.push(new THREE.Path().absarc(0, 0, 0.035, 0, TAU, true))
      return extrude(s, 0.016, 0.003)
    }
    const seconds = (() => {
      const s = new THREE.Shape()
      s.moveTo(-0.012, -0.42)
      s.lineTo(0.012, -0.42)
      s.lineTo(0.006, 1.56)
      s.lineTo(-0.006, 1.56)
      s.closePath()
      const g1 = extrude(s, 0.01, 0.002)
      const c = new THREE.Shape()
      c.absarc(0, -0.34, 0.07, 0, TAU, false)
      const g2 = extrude(c, 0.012, 0.002)
      return [g1, g2]
    })()
    return { hour: dauphine(0.98, 0.075), minute: dauphine(1.46, 0.058), seconds }
  })
}

/* ── Movement ───────────────────────────────────────────── */

function MainPlate({ m }: { m: Mats }) {
  const geo = useDisposable(() => {
    const g = extrude(
      discShape(1.62, [
        { x: -1.05, y: -0.2, r: 0.12 },
        { x: 1.15, y: 0.55, r: 0.09 },
        { x: -0.2, y: 1.3, r: 0.08 },
      ]),
      0.07,
      0.008,
      64,
    )
    return fitPlanarUVs(g, 1.62)
  })
  return (
    <group position-z={-0.04}>
      <mesh geometry={geo} material={m.plate} />
    </group>
  )
}

function Barrel({ m, spin }: { m: Mats; spin: RefObject<THREE.Group | null> }) {
  const geo = useDisposable(() => ({
    teeth: extrude(gearShape({ teeth: 72, radius: 0.62, toothDepth: 0.035, bore: 0.09, spokes: 0 }), 0.035, 0.004, 6),
    wall: extrude(ringShape(0.585, 0.55), 0.13, 0.004, 64),
    spring: spiralTube(0.12, 0.53, 8.5, 0.0075, 900),
  }))
  return (
    <group position={[...P.barrel, -0.12]}>
      <group ref={spin}>
        <mesh geometry={geo.teeth} position-z={0.02} material={m.gold} />
        <mesh geometry={geo.wall} position-z={-0.03} material={m.goldDeep} />
        <mesh geometry={geo.spring} position-z={-0.04} material={m.darkSteel} />
        <mesh rotation-x={Math.PI / 2} position-z={-0.02} material={m.steel}>
          <cylinderGeometry args={[0.1, 0.1, 0.16, 24]} />
        </mesh>
      </group>
    </group>
  )
}

function GearTrain({ m, refs }: { m: Mats; refs: Record<'center' | 'third' | 'fourth', RefObject<THREE.Group | null>> }) {
  const center = useGear({ teeth: 80, radius: 0.5, toothDepth: 0.03, spokes: 4, rim: 0.06, hub: 0.09, spokeWidth: 0.05, bore: 0.03 }, 0.025)
  const third = useGear({ teeth: 64, radius: 0.36, toothDepth: 0.026, spokes: 5, rim: 0.05, hub: 0.07, spokeWidth: 0.04, bore: 0.025 }, 0.025)
  const fourth = useGear({ teeth: 60, radius: 0.33, toothDepth: 0.024, spokes: 4, rim: 0.05, hub: 0.065, spokeWidth: 0.04, bore: 0.025 }, 0.025)
  const pinion = useGear({ teeth: 10, radius: 0.085, toothDepth: 0.02, bore: 0.022, spokes: 0 }, 0.07)

  const wheel = (key: 'center' | 'third' | 'fourth', geo: THREE.BufferGeometry, pos: [number, number], z: number) => (
    <group position={[...pos, z]}>
      <group ref={refs[key]}>
        <mesh geometry={geo} material={m.gold} />
        <mesh geometry={pinion} position-z={0.05} material={m.steel} />
        <Arbor m={m} length={0.3} />
      </group>
    </group>
  )
  return (
    <group>
      {wheel('center', center, P.center, -0.095)}
      {wheel('third', third, P.third, -0.13)}
      {wheel('fourth', fourth, P.fourth, -0.1)}
    </group>
  )
}

function Escapement({ m, wheelRef, forkRef }: { m: Mats; wheelRef: RefObject<THREE.Group | null>; forkRef: RefObject<THREE.Group | null> }) {
  const wheel = useGear(
    { teeth: 15, radius: 0.21, toothDepth: 0.06, spokes: 4, rim: 0.03, hub: 0.045, spokeWidth: 0.026, bore: 0.018, profile: PROFILE_ESCAPE },
    0.02,
    0.002,
  )
  const fork = useDisposable(() => {
    const rel = (p: [number, number]): [number, number] => [p[0] - P.pallet[0], p[1] - P.pallet[1]]
    return [
      extrude(capsuleShape([0, 0], 0.055, rel([-0.24, -0.88]), 0.03), 0.02, 0.002),
      extrude(capsuleShape([0, 0], 0.045, rel([0.3, -0.74]), 0.03), 0.02, 0.002),
      extrude(capsuleShape([0, 0], 0.045, rel([0.38, -1.12]), 0.03), 0.02, 0.002),
    ]
  })
  const stones: [number, number][] = [
    [0.3 - P.pallet[0], -0.74 - P.pallet[1]],
    [0.38 - P.pallet[0], -1.12 - P.pallet[1]],
  ]
  return (
    <group>
      <group position={[...P.escape, -0.11]}>
        <group ref={wheelRef}>
          <mesh geometry={wheel} material={m.steel} />
          <Arbor m={m} length={0.26} r={0.018} />
        </group>
      </group>
      <group position={[...P.pallet, -0.13]}>
        <group ref={forkRef}>
          {fork.map((g, i) => (
            <mesh key={i} geometry={g} material={m.steel} />
          ))}
          {stones.map(([x, y], i) => (
            <mesh key={i} position={[x, y, 0]} material={m.ruby}>
              <boxGeometry args={[0.05, 0.03, 0.03]} />
            </mesh>
          ))}
          <Arbor m={m} length={0.22} r={0.016} />
        </group>
      </group>
    </group>
  )
}

function Balance({ m, spin }: { m: Mats; spin: RefObject<THREE.Group | null> }) {
  const geo = useDisposable(() => ({
    rim: extrude(ringShape(0.46, 0.405), 0.05, 0.005, 64),
    hairspring: spiralTube(0.07, 0.3, 11, 0.0045, 1100),
  }))
  const screws = Array.from({ length: 10 }, (_, i) => (i / 10) * TAU)
  return (
    <group position={[...P.balance, -0.165]}>
      <group ref={spin}>
        <mesh geometry={geo.rim} material={m.gold} />
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * TAU + 0.3
          return (
            <mesh key={i} position={[Math.cos(a) * 0.22, Math.sin(a) * 0.22, 0]} rotation-z={a} material={m.gold}>
              <boxGeometry args={[0.38, 0.04, 0.025]} />
            </mesh>
          )
        })}
        {screws.map((a) => (
          <mesh key={a} position={[Math.cos(a) * 0.475, Math.sin(a) * 0.475, 0]} rotation-z={a - Math.PI / 2} material={m.goldDeep}>
            <cylinderGeometry args={[0.022, 0.022, 0.05, 10]} />
          </mesh>
        ))}
        <mesh rotation-x={Math.PI / 2} material={m.steel}>
          <cylinderGeometry args={[0.06, 0.06, 0.08, 20]} />
        </mesh>
        <Arbor m={m} length={0.3} r={0.016} />
        <mesh position={[0, -0.09, 0.05]} material={m.ruby}>
          <cylinderGeometry args={[0.014, 0.014, 0.05, 8]} />
        </mesh>
      </group>
      {/* the hairspring breathes rather than spins */}
      <mesh geometry={geo.hairspring} position-z={-0.045} material={m.steel} />
    </group>
  )
}

function Bridges({ m, ratchet }: { m: Mats; ratchet: RefObject<THREE.Group | null> }) {
  const geo = useDisposable(() => {
    const B = (shape: THREE.Shape, d = 0.05) => fitPlanarUVs(extrude(shape, d, 0.008, 48), 1.7)
    return {
      barrel: B(capsuleShape(P.barrel, 0.7, [0.2, 1.02], 0.3)),
      train: B(capsuleShape(P.third, 0.25, P.fourth, 0.24)),
      cock: B(capsuleShape(P.balance, 0.19, [-1.22, -0.22], 0.3)),
      pallet: B(capsuleShape(P.pallet, 0.12, P.escape, 0.13), 0.045),
      ratchet: extrude(gearShape({ teeth: 42, radius: 0.36, toothDepth: 0.035, bore: 0.03, spokes: 0 }), 0.03, 0.003, 6),
      crownWheel: extrude(gearShape({ teeth: 30, radius: 0.18, toothDepth: 0.03, bore: 0.02, spokes: 0 }), 0.03, 0.003, 6),
    }
  })
  const z = -0.22
  return (
    <group>
      <mesh geometry={geo.barrel} position-z={z} material={m.bridge} />
      <mesh geometry={geo.train} position-z={z} material={m.bridge} />
      <mesh geometry={geo.cock} position-z={z - 0.02} material={m.bridge} />
      <mesh geometry={geo.pallet} position-z={z + 0.01} material={m.bridge} />
      {/* ratchet + crown wheel on top of the barrel bridge */}
      <group position={[...P.barrel, z - 0.045]}>
        <group ref={ratchet}>
          <mesh geometry={geo.ratchet} material={m.steel} />
        </group>
        <Screw x={0} y={0} z={-0.03} m={m} />
      </group>
      <group position={[0.02, 1.0, z - 0.045]}>
        <mesh geometry={geo.crownWheel} material={m.steel} />
      </group>
      {/* jewels */}
      <Jewel x={P.third[0]} y={P.third[1]} z={z - 0.02} m={m} />
      <Jewel x={P.fourth[0]} y={P.fourth[1]} z={z - 0.02} m={m} />
      <Jewel x={P.escape[0]} y={P.escape[1]} z={z - 0.015} m={m} />
      <Jewel x={P.pallet[0]} y={P.pallet[1]} z={z - 0.015} m={m} />
      <Jewel x={P.balance[0]} y={P.balance[1]} z={z - 0.045} m={m} />
      {/* screws */}
      <Screw x={-1.1} y={0.95} z={z - 0.035} m={m} angle={1.1} />
      <Screw x={0.22} y={1.02} z={z - 0.035} m={m} angle={0.2} />
      <Screw x={0.95} y={0.0} z={z - 0.035} m={m} angle={2.2} />
      <Screw x={-1.22} y={-0.22} z={z - 0.055} m={m} angle={0.7} />
      <Screw x={0.3} y={-0.95} z={z - 0.03} m={m} angle={1.6} />
    </group>
  )
}

function Rotor({ m, spin }: { m: Mats; spin: RefObject<THREE.Group | null> }) {
  const geo = useDisposable(() => {
    const sector = (r0: number, r1: number, a0: number, a1: number) => {
      const s = new THREE.Shape()
      s.absarc(0, 0, r1, a0, a1, false)
      s.absarc(0, 0, r0, a1, a0, true)
      s.closePath()
      return s
    }
    return {
      plate: fitPlanarUVs(extrude(sector(0.18, 1.5, Math.PI * 1.02, Math.PI * 1.98), 0.026, 0.006, 64), 1.6),
      weight: extrude(sector(1.3, 1.56, Math.PI * 1.01, Math.PI * 1.99), 0.07, 0.01, 64),
      hub: extrude(ringShape(0.24, 0.05), 0.06, 0.006, 32),
    }
  })
  return (
    <group position-z={-0.29}>
      <group ref={spin}>
        <mesh geometry={geo.plate} material={m.rotor} />
        <mesh geometry={geo.weight} position-z={0.012} material={m.goldDeep} />
        <mesh geometry={geo.hub} material={m.steel} />
      </group>
      <Screw x={0} y={0} z={-0.04} m={m} />
    </group>
  )
}

function Caseback({ m }: { m: Mats }) {
  const geo = useDisposable(() => ({
    ring: latheZ(
      [
        [1.38, -0.31],
        [1.92, -0.31],
        [1.95, -0.35],
        [1.88, -0.42],
        [1.38, -0.42],
        [1.38, -0.31],
      ],
      160,
    ),
    window: latheZ(
      [
        [0, -0.33],
        [1.4, -0.33],
        [1.4, -0.4],
        [0, -0.4],
      ],
      96,
    ),
  }))
  return (
    <group>
      <mesh geometry={geo.ring} material={m.steelBrushed} />
      <mesh position-z={-0.4205} rotation-y={Math.PI} material={m.engraved}>
        <ringGeometry args={[1.4, 1.86, 160, 1]} />
      </mesh>
      <mesh geometry={geo.window} material={m.glass} renderOrder={2} />
    </group>
  )
}

/* ── Assembly ───────────────────────────────────────────── */

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export interface WatchPose {
  assembled: [number, number, number]
  exploded: [number, number, number]
}

export function WatchModel({ motion, pose }: { motion: boolean; pose: WatchPose }) {
  const m = useMaterials()
  const hands = useHandGeometries()
  const ctx = useExplode()

  const root = useRef<THREE.Group>(null)
  const pivot = useRef<THREE.Group>(null)
  const hourRef = useRef<THREE.Group>(null)
  const minuteRef = useRef<THREE.Group>(null)
  const secondRef = useRef<THREE.Group>(null)
  const barrelRef = useRef<THREE.Group>(null)
  const centerRef = useRef<THREE.Group>(null)
  const thirdRef = useRef<THREE.Group>(null)
  const fourthRef = useRef<THREE.Group>(null)
  const escapeRef = useRef<THREE.Group>(null)
  const forkRef = useRef<THREE.Group>(null)
  const balanceRef = useRef<THREE.Group>(null)
  const rotorRef = useRef<THREE.Group>(null)
  const ratchetRef = useRef<THREE.Group>(null)
  const t = useRef(0)
  const frozen = useRef<Date | null>(null)

  useFrame((_, dt) => {
    const p = ease(ctx.progress.current)
    // Pose: rotate the stack into a readable three-quarter view as it opens.
    if (root.current) {
      root.current.rotation.set(
        THREE.MathUtils.lerp(pose.assembled[0], pose.exploded[0], p),
        THREE.MathUtils.lerp(pose.assembled[1], pose.exploded[1], p),
        THREE.MathUtils.lerp(pose.assembled[2], pose.exploded[2], p),
      )
    }
    // Keep the exploded stack centred.
    if (pivot.current) pivot.current.position.set(0, -0.2 * p, 1.0 * p)

    if (motion) {
      t.current += Math.min(dt, 0.1)
      frozen.current = null
    } else if (!frozen.current) {
      frozen.current = new Date()
    }
    const time = t.current

    // Hands show the visitor's local time.
    const now = frozen.current ?? new Date()
    const s = now.getSeconds() + now.getMilliseconds() / 1000
    const min = now.getMinutes() + s / 60
    const h = (now.getHours() % 12) + min / 60
    if (secondRef.current) secondRef.current.rotation.z = -(s / 60) * TAU
    if (minuteRef.current) minuteRef.current.rotation.z = -(min / 60) * TAU
    if (hourRef.current) hourRef.current.rotation.z = -(h / 12) * TAU

    // Movement: the fourth wheel turns with the seconds hand; the rest is
    // slowed or sped up just enough to be legible on screen.
    if (fourthRef.current) fourthRef.current.rotation.z = -(s / 60) * TAU
    if (thirdRef.current) thirdRef.current.rotation.z = (s / 60) * TAU * 0.42
    if (centerRef.current) centerRef.current.rotation.z = -(min / 60) * TAU - time * 0.02
    if (barrelRef.current) barrelRef.current.rotation.z = time * 0.012
    if (ratchetRef.current) ratchetRef.current.rotation.z = -time * 0.03

    const freq = 1.25 // visual beat rate (real watch: 4 Hz)
    const phase = time * freq * TAU
    if (balanceRef.current) balanceRef.current.rotation.z = Math.sin(phase) * 2.4
    if (forkRef.current) forkRef.current.rotation.z = Math.tanh(Math.sin(phase) * 5) * 0.11
    if (escapeRef.current) {
      const beats = time * freq * 2
      const n = Math.floor(beats)
      const f = beats - n
      const snap = f < 0.18 ? f / 0.18 : 1
      escapeRef.current.rotation.z = -(n + snap * snap * (3 - 2 * snap)) * (TAU / 30)
    }
    if (rotorRef.current) rotorRef.current.rotation.z = Math.sin(time * 0.45) * 1.1 + Math.sin(time * 0.17) * 0.6
  })

  const handZ = 0.17
  return (
    <group ref={root}>
      <group ref={pivot}>
        <Part id="crystal" offset={[0, 0, 3.4]}>
          <Crystal m={m} />
        </Part>
        <Part id="bezel" offset={[0, 0, 2.8]}>
          <Bezel m={m} />
        </Part>
        <Part id="seconds-hand" offset={[0, 0, 2.32]}>
          <group position-z={handZ + 0.06}>
            <group ref={secondRef}>
              <mesh geometry={hands.seconds[0]} material={m.signal} />
              <mesh geometry={hands.seconds[1]} material={m.signal} />
              <mesh rotation-x={Math.PI / 2} position-z={0.01} material={m.signal}>
                <cylinderGeometry args={[0.04, 0.04, 0.03, 20]} />
              </mesh>
            </group>
          </group>
        </Part>
        <Part id="minute-hand" offset={[0, 0, 2.05]}>
          <group position-z={handZ + 0.03}>
            <group ref={minuteRef}>
              <mesh geometry={hands.minute} material={m.hands} />
            </group>
          </group>
        </Part>
        <Part id="hour-hand" offset={[0, 0, 1.78]}>
          <group position-z={handZ}>
            <group ref={hourRef}>
              <mesh geometry={hands.hour} material={m.hands} />
            </group>
          </group>
        </Part>
        <Part id="dial" offset={[0, 0, 1.3]}>
          <Dial m={m} />
        </Part>
        <Part id="case" offset={[0, 0, 0]} lift={0}>
          <CaseMiddle m={m} />
        </Part>
        <Part id="crown" offset={[1.3, 0, 0]}>
          <Crown m={m} />
        </Part>
        <Part id="mainplate" offset={[0, 0.05, -1.15]}>
          <MainPlate m={m} />
        </Part>
        <Part id="barrel" offset={[0, 0.1, -1.8]}>
          <Barrel m={m} spin={barrelRef} />
        </Part>
        <Part id="gear-train" offset={[0, 0.15, -2.4]}>
          <GearTrain m={m} refs={{ center: centerRef, third: thirdRef, fourth: fourthRef }} />
        </Part>
        <Part id="escapement" offset={[0, 0.2, -2.95]}>
          <Escapement m={m} wheelRef={escapeRef} forkRef={forkRef} />
        </Part>
        <Part id="balance" offset={[0, 0.25, -3.5]}>
          <Balance m={m} spin={balanceRef} />
        </Part>
        <Part id="bridges" offset={[0, 0.3, -4.1]}>
          <Bridges m={m} ratchet={ratchetRef} />
        </Part>
        <Part id="rotor" offset={[0, 0.35, -4.75]}>
          <Rotor m={m} spin={rotorRef} />
        </Part>
        <Part id="caseback" offset={[0, 0.4, -5.4]}>
          <Caseback m={m} />
        </Part>
      </group>
    </group>
  )
}
