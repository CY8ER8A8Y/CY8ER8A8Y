import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Part } from '../engine/explode'
import { extrude, gearShape } from '../engine/geometry'
import { useDisposable } from '../engine/useDisposable'
import { CARRIER_R, MODULE, PLANETS, Z, angles, carrierRatio, pitchR, type Mode } from './kinematics'

const TAU = Math.PI * 2
/** Fraction of a pitch between angle 0 and the centre of the first tooth (see geometry.ts). */
const TOOTH_CENTER = 0.26

const tipR = (z: number) => pitchR(z) + MODULE
const DEPTH = 2.25 * MODULE

function useMaterials() {
  return useDisposable(() => ({
    sun: new THREE.MeshStandardMaterial({ color: '#e0451f', metalness: 0.55, roughness: 0.32 }),
    planet: new THREE.MeshStandardMaterial({ color: '#d5d2cc', metalness: 1, roughness: 0.24 }),
    ring: new THREE.MeshStandardMaterial({ color: '#5f5c57', metalness: 0.5, roughness: 0.5 }),
    ringTop: new THREE.MeshStandardMaterial({ color: '#4a4845', metalness: 0.85, roughness: 0.28 }),
    carrier: new THREE.MeshStandardMaterial({ color: '#d9b26e', metalness: 0.7, roughness: 0.38 }),
    steel: new THREE.MeshStandardMaterial({ color: '#e2dfd9', metalness: 1, roughness: 0.16 }),
    dark: new THREE.MeshStandardMaterial({ color: '#262524', metalness: 0.6, roughness: 0.4 }),
  }))
}

function carrierShape() {
  const s = new THREE.Shape()
  const r = 0.36
  for (let i = 0; i < PLANETS; i++) {
    const a = (i / PLANETS) * TAU
    s.absarc(Math.cos(a) * CARRIER_R, Math.sin(a) * CARRIER_R, r, a - Math.PI / 3, a + Math.PI / 3, false)
  }
  s.closePath()
  return s
}

export interface GearboxControls {
  mode: Mode
  /** Input (sun) speed in rad/s. */
  speed: number
  motion: boolean
  /** Live readout target, updated every frame. */
  readout?: RefObject<{ sun: number; carrier: number; ring: number }>
}

export function GearboxModel({ mode, speed, motion, readout }: GearboxControls) {
  const m = useMaterials()
  const geo = useDisposable(() => ({
    sun: extrude(gearShape({ teeth: Z.sun, radius: tipR(Z.sun), toothDepth: DEPTH, bore: 0.12, spokes: 0 }), 0.42, 0.012, 24),
    planet: extrude(
      gearShape({ teeth: Z.planet, radius: tipR(Z.planet), toothDepth: DEPTH, bore: 0.15, spokes: 4, rim: 0.07, hub: 0.24, spokeWidth: 0.07 }),
      0.38,
      0.012,
      24,
    ),
    ring: extrude(
      gearShape({ teeth: Z.ring, radius: tipR(Z.ring) - 2 * MODULE, toothDepth: DEPTH, internal: true, outerRadius: 2.55 }),
      0.5,
      0.015,
      96,
    ),
    carrier: extrude(carrierShape(), 0.12, 0.02, 24),
  }))

  const sunRef = useRef<THREE.Group>(null)
  const carrierRef = useRef<THREE.Group>(null)
  const ringRef = useRef<THREE.Group>(null)
  const planetRefs = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const spinRefs = [useRef<THREE.Group>(null), useRef<THREE.Group>(null), useRef<THREE.Group>(null)]
  const s = useRef({ thetaS: 0, phi: 0, w: 0 })

  const sunPitch = TAU / Z.sun
  const planetPitch = TAU / Z.planet
  const ringPitch = TAU / Z.ring

  useFrame((_, dt) => {
    const st = s.current
    const d = Math.min(dt, 0.05)
    // ease the input speed so mode/speed changes feel mechanical, not instant
    const targetW = motion ? speed : 0
    st.w += (targetW - st.w) * (1 - Math.exp(-d * 3))
    const dTheta = st.w * d
    st.thetaS += dTheta
    st.phi += dTheta * carrierRatio(mode)

    const a = angles(st.thetaS, st.phi)
    if (sunRef.current) sunRef.current.rotation.z = st.thetaS - TOOTH_CENTER * sunPitch
    if (carrierRef.current) carrierRef.current.rotation.z = st.phi
    if (ringRef.current) ringRef.current.rotation.z = a.ring - TOOTH_CENTER * ringPitch
    a.planets.forEach((p, i) => {
      const g = planetRefs[i].current
      if (g) g.position.set(Math.cos(p.position) * CARRIER_R, Math.sin(p.position) * CARRIER_R, 0)
      const spin = spinRefs[i].current
      if (spin) spin.rotation.z = p.spin - TOOTH_CENTER * planetPitch
    })

    if (readout?.current) {
      readout.current.sun = st.w
      readout.current.carrier = st.w * carrierRatio(mode)
      // ring speed from Willis (avoids differentiating angles)
      const c = carrierRatio(mode)
      readout.current.ring = st.w * (c - (Z.sun / Z.ring) * (1 - c))
    }
  })

  const bolts = Array.from({ length: 12 }, (_, i) => (i / 12) * TAU)

  return (
    // Gear axis Z → world Y, so the set lies flat like on a workbench.
    <group rotation-x={-Math.PI / 2} position-y={-0.2}>
      <Part id="output" offset={[0, 0, 2.6]}>
        <OutputShaft m={m} carrierRef={carrierRef} />
      </Part>
      <Part id="carrier" offset={[0, 0, 1.75]}>
        <group ref={carrierRef}>
          <mesh geometry={geo.carrier} position-z={0.36} material={m.carrier} />
          <mesh position-z={0.36} rotation-x={Math.PI / 2} material={m.carrier}>
            <cylinderGeometry args={[0.5, 0.5, 0.16, 48]} />
          </mesh>
          {Array.from({ length: PLANETS }, (_, i) => {
            const ang = (i / PLANETS) * TAU
            return (
              <group key={i} position={[Math.cos(ang) * CARRIER_R, Math.sin(ang) * CARRIER_R, 0.08]}>
                <mesh rotation-x={Math.PI / 2} material={m.steel}>
                  <cylinderGeometry args={[0.14, 0.14, 0.62, 24]} />
                </mesh>
                <mesh position-z={0.45} rotation-x={Math.PI / 2} material={m.steel}>
                  <cylinderGeometry args={[0.2, 0.2, 0.05, 24]} />
                </mesh>
              </group>
            )
          })}
        </group>
      </Part>
      <Part id="planets" offset={[0, 0, 0.95]}>
        {planetRefs.map((ref, i) => (
          <group key={i} ref={ref}>
            <group ref={spinRefs[i]}>
              <mesh geometry={geo.planet} material={m.planet} />
            </group>
            <mesh rotation-x={Math.PI / 2} material={m.dark}>
              <cylinderGeometry args={[0.24, 0.24, 0.4, 32, 1, true]} />
            </mesh>
          </group>
        ))}
      </Part>
      <Part id="sun" offset={[0, 0, 0.2]}>
        <group ref={sunRef}>
          <mesh geometry={geo.sun} material={m.sun} />
        </group>
      </Part>
      <Part id="ring" offset={[0, 0, -0.85]}>
        <group ref={ringRef}>
          <mesh geometry={geo.ring} material={m.ring} />
          {bolts.map((b) => (
            <mesh key={b} position={[Math.cos(b) * 2.34, Math.sin(b) * 2.34, 0.27]} rotation-x={Math.PI / 2} material={m.ringTop}>
              <cylinderGeometry args={[0.07, 0.07, 0.06, 6]} />
            </mesh>
          ))}
        </group>
      </Part>
      <Part id="input" offset={[0, 0, -1.75]}>
        <InputShaft m={m} sunRef={sunRef} />
      </Part>
    </group>
  )
}

type Mats = ReturnType<typeof useMaterials>

/** Output shaft follows the carrier. */
function OutputShaft({ m, carrierRef }: { m: Mats; carrierRef: RefObject<THREE.Group | null> }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    if (g.current && carrierRef.current) g.current.rotation.z = carrierRef.current.rotation.z
  })
  return (
    <group ref={g}>
      <mesh position-z={1.2} rotation-x={Math.PI / 2} material={m.steel}>
        <cylinderGeometry args={[0.22, 0.22, 1.5, 40]} />
      </mesh>
      <mesh position-z={0.55} rotation-x={Math.PI / 2} material={m.steel}>
        <cylinderGeometry args={[0.36, 0.36, 0.18, 40]} />
      </mesh>
      {/* keyway */}
      <mesh position={[0.2, 0, 1.45]} material={m.dark}>
        <boxGeometry args={[0.06, 0.1, 0.7]} />
      </mesh>
    </group>
  )
}

/** Input shaft follows the sun. */
function InputShaft({ m, sunRef }: { m: Mats; sunRef: RefObject<THREE.Group | null> }) {
  const g = useRef<THREE.Group>(null)
  useFrame(() => {
    if (g.current && sunRef.current) g.current.rotation.z = sunRef.current.rotation.z
  })
  return (
    <group ref={g}>
      <mesh position-z={-0.85} rotation-x={Math.PI / 2} material={m.steel}>
        <cylinderGeometry args={[0.12, 0.12, 1.3, 32]} />
      </mesh>
      <mesh position-z={-1.25} rotation-x={Math.PI / 2} material={m.dark}>
        <cylinderGeometry args={[0.3, 0.3, 0.3, 32]} />
      </mesh>
      <mesh position={[0.1, 0, -0.85]} material={m.sun}>
        <boxGeometry args={[0.05, 0.06, 0.9]} />
      </mesh>
    </group>
  )
}
