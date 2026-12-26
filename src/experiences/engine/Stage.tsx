import { Suspense, useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

/**
 * Studio lighting: a procedural environment made of soft light panels
 * (no HDR download) plus a key light. Metals need something to reflect.
 *
 * Laid out like a product photo set: a big warm softbox overhead, two tall
 * strip lights left and right that draw long clean highlights along
 * polished edges, a cool rim from behind, and a dark floor and backdrop
 * so metal keeps its contrast. Rendered once, so it costs nothing per frame.
 */
export function StudioLights({ intensity = 1 }: { intensity?: number }) {
  return (
    <>
      <ambientLight intensity={0.22 * intensity} />
      <hemisphereLight args={['#fff8ef', '#2a2622', 0.35 * intensity]} />
      <directionalLight position={[4, 6, 6]} intensity={1.7 * intensity} color="#fff4e6" />
      <directionalLight position={[-5, 2, -6]} intensity={0.9 * intensity} color="#dbe4ff" />
      <Environment resolution={512} frames={1}>
        <color attach="background" args={['#2e2b27']} />
        {/* overhead softbox */}
        <Lightformer form="rect" intensity={3.6} color="#fff2e0" position={[0, 6.5, 3.5]} rotation-x={Math.PI / 2.5} scale={[12, 3.5, 1]} />
        {/* broad side panels, so surfaces turned away from the camera still read */}
        <Lightformer form="rect" intensity={2} color="#ffffff" position={[-7, 1, 1]} rotation-y={Math.PI / 2} scale={[10, 2.4, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#ffe9d6" position={[7, -1, 1]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
        {/* tall strips, left and right: long highlights on bevels */}
        <Lightformer form="rect" intensity={5} color="#ffffff" position={[-5.5, 0.5, 3]} rotation-y={Math.PI / 2.6} scale={[0.9, 12, 1]} />
        <Lightformer form="rect" intensity={3.4} color="#fff0de" position={[5.5, 0.5, 3]} rotation-y={-Math.PI / 2.6} scale={[0.7, 12, 1]} />
        {/* soft fill from the front */}
        <Lightformer form="rect" intensity={1.8} color="#f4f1ec" position={[0, -1, 8]} scale={[12, 4, 1]} />
        {/* cool rim from behind */}
        <Lightformer form="rect" intensity={2.2} color="#d6e1ff" position={[0, 2, -7]} scale={[14, 2.5, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffffff" position={[0, -1, -8]} scale={[16, 6, 1]} />
        {/* a small round kicker for a sparkle on curved metal */}
        <Lightformer form="ring" intensity={4} color="#ffffff" position={[3, 3.5, 6]} scale={1.2} />
        {/* faint floor bounce */}
        <Lightformer form="rect" intensity={1.3} color="#ece6dc" position={[0, -5, 3]} rotation-x={-Math.PI / 2.4} scale={[12, 4, 1]} />
      </Environment>
    </>
  )
}

const NO_SHIFT: [number, number] = [0, 0]

export interface StageProps {
  active: boolean
  /** World-space width/height the camera should frame, e.g. [6, 6]. */
  fit: [number, number]
  /** Multiplier on the fitted distance. Updated by zoom gestures. */
  zoom: RefObject<number>
  /** Direction the camera looks from (normalised automatically). */
  cameraDirection?: [number, number, number]
  target?: [number, number, number]
  fov?: number
  /** Increment to animate the camera back to its initial direction. */
  resetKey?: number
  /** Gentle idle sway of the content (radians). 0 disables. */
  idleSway?: number
  /** Timestamp of the last user interaction; sway pauses after interacting. */
  lastInteraction?: RefObject<number>
  shadow?: { y: number; opacity?: number; scale?: number; blur?: number; far?: number } | false
  /** 'pan-y' keeps vertical page scrolling on touch screens (hero use). */
  touchAction?: 'none' | 'pan-y'
  onInteract?: () => void
  onReady?: () => void
  onPointerMissed?: () => void
  minPolar?: number
  maxPolar?: number
  /**
   * Slide the rendered view by a fraction of the canvas, e.g. [0.12, 0]
   * moves the content left to make room for a side panel.
   */
  viewShift?: [number, number]
  /** false: dragging does not turn the object (it is being pulled open instead). */
  orbit?: boolean
  children: ReactNode
}

export function Stage({
  active,
  fit,
  zoom,
  cameraDirection = [0, 0.15, 1],
  target = [0, 0, 0],
  fov = 30,
  resetKey = 0,
  idleSway = 0,
  lastInteraction,
  shadow = { y: -3 },
  touchAction = 'none',
  onInteract,
  onReady,
  onPointerMissed,
  minPolar = 0.2,
  maxPolar = Math.PI - 0.2,
  viewShift = NO_SHIFT,
  orbit = true,
  children,
}: StageProps) {
  const initialPosition = useMemo(() => {
    const d = new THREE.Vector3(...cameraDirection).normalize().multiplyScalar(14)
    return d.add(new THREE.Vector3(...target)).toArray() as [number, number, number]
    // only on first render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 2]}
      camera={{ fov, position: initialPosition, near: 0.1, far: 100 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
      }}
      onPointerMissed={onPointerMissed}
      style={{ touchAction }}
    >
      <Suspense fallback={null}>
        <StudioLights />
        <Sway amount={idleSway} lastInteraction={lastInteraction}>
          {children}
        </Sway>
        {shadow && (
          <ContactShadows
            position={[0, shadow.y, 0]}
            opacity={shadow.opacity ?? 0.38}
            scale={shadow.scale ?? 16}
            blur={shadow.blur ?? 2.6}
            far={shadow.far ?? 9}
            resolution={512}
            color="#17201a"
          />
        )}
        <Ready onReady={onReady} />
      </Suspense>
      <Rig fit={fit} zoom={zoom} target={target} direction={cameraDirection} resetKey={resetKey} shift={viewShift} />
      <OrbitControls
        makeDefault
        enabled={orbit}
        target={target}
        enablePan={false}
        enableZoom={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.75}
        minPolarAngle={minPolar}
        maxPolarAngle={maxPolar}
        onStart={onInteract}
      />
      <TouchAction value={touchAction} />
    </Canvas>
  )
}

/** Signal once the first frames with content have been rendered. */
function Ready({ onReady }: { onReady?: () => void }) {
  const frames = useRef(0)
  const done = useRef(false)
  useFrame(() => {
    if (done.current) return
    frames.current++
    if (frames.current > 2) {
      done.current = true
      onReady?.()
    }
  })
  return null
}

/** OrbitControls forces touch-action: none — restore the requested value. */
function TouchAction({ value }: { value: 'none' | 'pan-y' }) {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  useEffect(() => {
    if (!controls) return
    const el = (controls as unknown as { domElement?: HTMLElement }).domElement
    if (el) el.style.touchAction = value
  }, [controls, value])
  return null
}

/** Fits the camera distance to the content box and applies user zoom. */
function Rig({
  fit,
  zoom,
  target,
  direction,
  resetKey,
  shift,
}: {
  fit: [number, number]
  zoom: RefObject<number>
  target: [number, number, number]
  direction: [number, number, number]
  resetKey: number
  shift: [number, number]
}) {
  const currentShift = useRef<[number, number]>([0, 0])
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const t = useMemo(() => new THREE.Vector3(...target), [target])
  const home = useMemo(() => new THREE.Vector3(...direction).normalize(), [direction])
  const resetting = useRef(false)
  const offset = useMemo(() => new THREE.Vector3(), [])
  const first = useRef(true)

  useEffect(() => {
    if (resetKey > 0) resetting.current = true
  }, [resetKey])

  useEffect(() => {
    if (!controls) return
    const stop = () => (resetting.current = false)
    controls.addEventListener('start', stop)
    return () => controls.removeEventListener('start', stop)
  }, [controls])

  useFrame((state, dt) => {
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const aspect = state.size.width / Math.max(1, state.size.height)
    const dV = fit[1] / 2 / tanHalf
    const dH = fit[0] / 2 / (tanHalf * aspect)
    const desired = Math.max(dV, dH) * (zoom.current ?? 1)

    offset.copy(camera.position).sub(t)
    let len = offset.length()
    const k = first.current ? 1 : 1 - Math.exp(-dt * 4)
    first.current = false
    len += (desired - len) * k

    offset.normalize()
    if (resetting.current) {
      offset.lerp(home, 1 - Math.exp(-dt * 5)).normalize()
      if (offset.angleTo(home) < 0.002) resetting.current = false
    }
    camera.position.copy(t).addScaledVector(offset, len)
    camera.lookAt(t)

    // Animated view offset (content slides aside for panels).
    const cs = currentShift.current
    const ks = 1 - Math.exp(-dt * 5)
    cs[0] += (shift[0] - cs[0]) * ks
    cs[1] += (shift[1] - cs[1]) * ks
    const { width: W, height: H } = state.size
    if (Math.abs(cs[0]) > 1e-4 || Math.abs(cs[1]) > 1e-4) {
      camera.setViewOffset(W, H, cs[0] * W, cs[1] * H, W, H)
    } else if (camera.view?.enabled) {
      camera.clearViewOffset()
    }
  })
  return null
}

/** Slow idle sway that pauses while the visitor interacts. */
function Sway({
  amount,
  lastInteraction,
  children,
}: {
  amount: number
  lastInteraction?: RefObject<number>
  children: ReactNode
}) {
  const g = useRef<THREE.Group>(null)
  const weight = useRef(0)
  const time = useRef(0)
  useFrame((_, dt) => {
    if (!g.current) return
    if (amount === 0) {
      g.current.rotation.y = 0
      return
    }
    const idleFor = (performance.now() - (lastInteraction?.current ?? 0)) / 1000
    const targetW = idleFor > 3.5 ? 1 : 0
    weight.current += (targetW - weight.current) * (1 - Math.exp(-dt * 0.8))
    time.current += dt * weight.current
    g.current.rotation.y = Math.sin(time.current * 0.32) * amount * weight.current
  })
  return <group ref={g}>{children}</group>
}
