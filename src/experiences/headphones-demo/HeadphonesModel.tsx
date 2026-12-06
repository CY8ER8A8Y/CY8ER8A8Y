import { Fragment, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part, useExplode } from '../engine/explode'
import { discShape, extrude, fitPlanarUVs, latheZ, ringShape } from '../engine/geometry'
import { meshTexture, pcbTexture } from '../engine/textures'
import { useDisposable } from '../engine/useDisposable'

/*
 * Fictional over-ear headphones. The cups are modelled in a local frame
 * where +Z points away from the head, then rotated into place.
 */

const CUP_X = 1.45
const YOKE_X = 1.95
const BAND_Y = 1.35

function useMaterials() {
  return useDisposable(() => {
    const pcb = pcbTexture()
    const perf = meshTexture()
    perf.repeat.set(9, 9)
    return {
      shell: new THREE.MeshPhysicalMaterial({ color: '#e4ded3', roughness: 0.55, metalness: 0, clearcoat: 0.25, clearcoatRoughness: 0.6 }),
      shellInner: new THREE.MeshStandardMaterial({ color: '#bdb6aa', roughness: 0.8, side: THREE.DoubleSide }),
      alu: new THREE.MeshStandardMaterial({ color: '#d3cfc7', metalness: 1, roughness: 0.28 }),
      aluDark: new THREE.MeshStandardMaterial({ color: '#8f897f', metalness: 1, roughness: 0.38 }),
      cushion: new THREE.MeshPhysicalMaterial({ color: '#2e2c2a', roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#7a7166'), sheenRoughness: 0.6 }),
      fabric: new THREE.MeshStandardMaterial({ color: '#232220', roughness: 0.9, alphaMap: perf, alphaTest: 0.5, side: THREE.DoubleSide }),
      plastic: new THREE.MeshStandardMaterial({ color: '#3a3835', roughness: 0.62 }),
      film: new THREE.MeshPhysicalMaterial({ color: '#d8c49c', roughness: 0.32, metalness: 0.15, clearcoat: 0.6, side: THREE.DoubleSide }),
      copper: new THREE.MeshStandardMaterial({ color: '#c07a45', metalness: 1, roughness: 0.3 }),
      magnet: new THREE.MeshStandardMaterial({ color: '#45474c', metalness: 0.85, roughness: 0.34 }),
      chrome: new THREE.MeshStandardMaterial({ color: '#e6e6e6', metalness: 1, roughness: 0.12 }),
      foil: new THREE.MeshStandardMaterial({ color: '#cfcac1', metalness: 0.85, roughness: 0.42 }),
      label: new THREE.MeshStandardMaterial({ color: '#1f1e1c', roughness: 0.6 }),
      board: new THREE.MeshStandardMaterial({ map: pcb, roughness: 0.55, metalness: 0.2 }),
      chip: new THREE.MeshStandardMaterial({ color: '#151515', roughness: 0.45 }),
      led: new THREE.MeshStandardMaterial({ color: '#e0451f', emissive: '#e0451f', emissiveIntensity: 1.6 }),
      textures: [pcb, perf],
    }
  })
}
type Mats = ReturnType<typeof useMaterials>

/** Wrap in a Part only when this cup is the exploding one. */
function Layer({ explode, id, z, children }: { explode: boolean; id: string; z: number; children: ReactNode }) {
  if (!explode) return <Fragment>{children}</Fragment>
  return (
    <Part id={id} offset={[0, 0, z]}>
      {children}
    </Part>
  )
}

function Cup({ m, explode, diaphragm, led }: { m: Mats; explode: boolean; diaphragm?: React.RefObject<THREE.Group | null>; led?: React.RefObject<THREE.Mesh | null> }) {
  const geo = useDisposable(() => ({
    shell: latheZ(
      [
        [0.94, 0.1],
        [1.0, 0.14],
        [1.02, 0.36],
        [0.97, 0.62],
        [0.82, 0.82],
        [0.62, 0.9],
        [0.62, 0.86],
        [0.8, 0.78],
        [0.93, 0.6],
        [0.97, 0.36],
        [0.95, 0.14],
        [0.94, 0.1],
      ],
      96,
    ),
    cap: latheZ(
      [
        [0, 0.97],
        [0.42, 0.955],
        [0.6, 0.93],
        [0.64, 0.9],
        [0.64, 0.86],
        [0, 0.86],
      ],
      96,
    ),
    baffle: extrude(
      discShape(0.95, [
        { x: 0, y: 0, r: 0.46 },
        ...Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2 + 0.2
          return { x: Math.cos(a) * 0.72, y: Math.sin(a) * 0.72, r: 0.05 }
        }),
      ]),
      0.05,
      0.01,
      48,
    ),
    cone: latheZ(
      [
        [0.04, 0.3],
        [0.12, 0.29],
        [0.3, 0.25],
        [0.44, 0.21],
        [0.47, 0.2],
      ],
      72,
    ),
    surround: new THREE.TorusGeometry(0.47, 0.018, 8, 72),
    coil: extrude(ringShape(0.16, 0.135), 0.13, 0.004, 48),
    magnetRing: extrude(ringShape(0.3, 0.18), 0.12, 0.012, 48),
    board: fitPlanarUVs(extrude(discShape(0.8, [{ x: 0.3, y: -0.38, r: 0.06 }]), 0.035, 0.004, 48), 0.8),
  }))

  const cushionGeo = useDisposable(() => new THREE.TorusGeometry(0.68, 0.22, 24, 72))

  return (
    <group>
      <Layer explode={explode} id="cushion" z={0.1}>
        <mesh geometry={cushionGeo} material={m.cushion} scale={[1, 1, 0.72]} position-z={0} />
      </Layer>
      <Layer explode={explode} id="mesh" z={0.42}>
        <mesh position-z={0.06} material={m.fabric}>
          <circleGeometry args={[0.66, 64]} />
        </mesh>
      </Layer>
      <Layer explode={explode} id="baffle" z={0.8}>
        <mesh geometry={geo.baffle} position-z={0.15} material={m.plastic} />
      </Layer>
      <Layer explode={explode} id="diaphragm" z={1.2}>
        <group position-z={-0.03} ref={diaphragm}>
          <mesh geometry={geo.cone} material={m.film} />
          <mesh geometry={geo.surround} position-z={0.2} material={m.plastic} />
          <mesh position-z={0.305} material={m.chrome}>
            <circleGeometry args={[0.05, 24]} />
          </mesh>
        </group>
      </Layer>
      <Layer explode={explode} id="voice-coil" z={1.58}>
        <mesh geometry={geo.coil} position-z={0.34} material={m.copper} />
      </Layer>
      <Layer explode={explode} id="magnet" z={1.98}>
        <group position-z={0.44}>
          <mesh geometry={geo.magnetRing} material={m.magnet} />
          <mesh rotation-x={Math.PI / 2} material={m.chrome}>
            <cylinderGeometry args={[0.115, 0.115, 0.16, 32]} />
          </mesh>
          <mesh position-z={0.07} rotation-x={Math.PI / 2} material={m.magnet}>
            <cylinderGeometry args={[0.3, 0.3, 0.03, 48]} />
          </mesh>
        </group>
      </Layer>
      {explode && (
        <Layer explode={explode} id="battery" z={2.5}>
          <group position-z={0.56}>
            <mesh material={m.foil}>
              <boxGeometry args={[1.05, 0.62, 0.08]} />
            </mesh>
            <mesh position={[0, 0.0, 0.042]} material={m.label}>
              <planeGeometry args={[0.6, 0.62]} />
            </mesh>
            <mesh position={[0.56, 0.18, 0]} material={m.copper}>
              <boxGeometry args={[0.1, 0.05, 0.02]} />
            </mesh>
          </group>
        </Layer>
      )}
      <Layer explode={explode} id="board" z={3.02}>
        <group position-z={0.67}>
          <mesh geometry={geo.board} material={m.board} />
          <mesh position={[0, 0, 0.04]} material={m.chip}>
            <boxGeometry args={[0.24, 0.24, 0.04]} />
          </mesh>
          <mesh position={[-0.38, 0.26, 0.035]} material={m.chip}>
            <boxGeometry args={[0.14, 0.1, 0.03]} />
          </mesh>
          <mesh position={[0.36, 0.3, 0.035]} material={m.alu}>
            <boxGeometry args={[0.16, 0.12, 0.05]} />
          </mesh>
        </group>
      </Layer>
      <Layer explode={explode} id="shell" z={3.7}>
        <mesh geometry={geo.shell} material={m.shell} />
      </Layer>
      <Layer explode={explode} id="cap" z={4.45}>
        <mesh geometry={geo.cap} material={m.aluDark} />
        <mesh ref={led} position={[0.44, -0.2, 0.965]} rotation-x={0} material={m.led}>
          <circleGeometry args={[0.022, 16]} />
        </mesh>
      </Layer>
    </group>
  )
}

function Headband({ m }: { m: Mats }) {
  const geo = useDisposable(() => {
    const arc = (a: number, b: number, t0: number, t1: number) =>
      new THREE.CatmullRomCurve3(
        Array.from({ length: 40 }, (_, i) => {
          const t = Math.PI * (t0 + (t1 - t0) * (i / 39))
          return new THREE.Vector3(a * Math.cos(t), BAND_Y + b * Math.sin(t), 0)
        }),
      )
    return {
      band: new THREE.TubeGeometry(arc(YOKE_X, 1.75, 0, 1), 120, 0.09, 16, false),
      pad: new THREE.TubeGeometry(arc(YOKE_X - 0.12, 1.6, 0.22, 0.78), 90, 0.085, 16, false),
    }
  })
  return (
    <group>
      <mesh geometry={geo.band} material={m.shell} scale={[1, 1, 2.6]} />
      <mesh geometry={geo.pad} material={m.cushion} scale={[1, 1, 2.1]} />
    </group>
  )
}

function Yoke({ m, side }: { m: Mats; side: 1 | -1 }) {
  return (
    <group position-x={side * YOKE_X}>
      {/* slider */}
      <mesh position-y={BAND_Y - 0.1} material={m.alu}>
        <boxGeometry args={[0.08, 0.5, 0.2]} />
      </mesh>
      <mesh position-y={1.12} material={m.aluDark}>
        <boxGeometry args={[0.14, 0.12, 0.26]} />
      </mesh>
      {/* fork */}
      <mesh rotation-y={Math.PI / 2} material={m.alu}>
        <torusGeometry args={[1.1, 0.045, 12, 64, Math.PI]} />
      </mesh>
      {[1, -1].map((z) => (
        <mesh key={z} position={[0, 0, z * 1.1]} rotation-x={Math.PI / 2} material={m.aluDark}>
          <cylinderGeometry args={[0.07, 0.07, 0.08, 20]} />
        </mesh>
      ))}
    </group>
  )
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export interface HeadphonePose {
  assembled: [number, number, number]
  exploded: [number, number, number]
}

export function HeadphonesModel({ motion, pose }: { motion: boolean; pose: HeadphonePose }) {
  const m = useMaterials()
  const ctx = useExplode()
  const root = useRef<THREE.Group>(null)
  const pivot = useRef<THREE.Group>(null)
  const diaphragm = useRef<THREE.Group>(null)
  const led = useRef<THREE.Mesh>(null)
  const t = useRef(0)

  useFrame((_, dt) => {
    const p = ease(ctx.progress.current)
    if (root.current) {
      root.current.rotation.set(
        THREE.MathUtils.lerp(pose.assembled[0], pose.exploded[0], p),
        THREE.MathUtils.lerp(pose.assembled[1], pose.exploded[1], p),
        THREE.MathUtils.lerp(pose.assembled[2], pose.exploded[2], p),
      )
    }
    // keep the composition centred as the right cup opens
    if (pivot.current) pivot.current.position.set(-2.1 * p, -1.0 + 0.1 * p, 0)

    if (motion) t.current += Math.min(dt, 0.1)
    const time = t.current
    // A gentle "music playing" pulse in the diaphragm and status light.
    const beat = Math.pow(Math.max(0, Math.sin(time * Math.PI * 2 * 1.1)), 8)
    if (diaphragm.current) diaphragm.current.position.z = -0.03 + (motion ? beat * 0.025 : 0)
    if (led.current) (led.current.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.8 + (motion ? 0.8 + Math.sin(time * 2.2) * 0.8 : 0.4)
  })

  return (
    <group ref={root}>
      <group ref={pivot}>
        <Part id="headband" offset={[0, 0.75, 0]}>
          <Headband m={m} />
        </Part>
        <Part id="yoke" offset={[0, 0.38, 0]}>
          <Yoke m={m} side={1} />
          <Yoke m={m} side={-1} />
        </Part>
        {/* Left cup: stays assembled for comparison */}
        <Part id="left-cup" selectable={false}>
          <group position-x={-CUP_X} rotation-y={-Math.PI / 2}>
            <Cup m={m} explode={false} />
          </group>
        </Part>
        {/* Right cup: comes apart */}
        <group position-x={CUP_X} rotation-y={Math.PI / 2}>
          <Cup m={m} explode diaphragm={diaphragm} led={led} />
        </group>
      </group>
    </group>
  )
}
