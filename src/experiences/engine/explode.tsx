import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type Dispatch,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import * as THREE from 'three'

/** Metadata for a selectable component, shown in the info panel. */
export interface PartInfo {
  id: string
  name: string
  description: string
  /** Optional technical line, e.g. 'Synthetic sapphire · 1.2 mm'. */
  spec?: string
}

interface ExplodeContextValue {
  /** 0 = assembled, 1 = exploded. Animated by <ExplodeDriver>. */
  progress: RefObject<number>
  order: Map<string, number>
  count: number
  selectedId: string | null
  hoveredId: string | null
  select: (id: string | null) => void
  hover: (id: string) => void
  unhover: (id: string) => void
  accent: THREE.Color
}

const ExplodeContext = createContext<ExplodeContextValue | null>(null)

export function useExplode() {
  const ctx = useContext(ExplodeContext)
  if (!ctx) throw new Error('useExplode must be used inside <ExplodeProvider>')
  return ctx
}

export function ExplodeProvider({
  parts,
  exploded,
  selectedId,
  hoveredId,
  onSelect,
  onHover,
  duration = 1.6,
  accent = '#e0451f',
  children,
}: {
  parts: PartInfo[]
  exploded: boolean
  selectedId: string | null
  hoveredId: string | null
  onSelect: (id: string | null) => void
  onHover: Dispatch<SetStateAction<string | null>>
  /** Seconds for the full explode sequence. */
  duration?: number
  accent?: string
  children: ReactNode
}) {
  const progress = useRef(0)
  const order = useMemo(() => new Map(parts.map((p, i) => [p.id, i])), [parts])
  const accentColor = useMemo(() => new THREE.Color(accent), [accent])

  useFrame((_, dt) => {
    const target = exploded ? 1 : 0
    const step = Math.min(dt, 1 / 20) / duration
    if (progress.current < target) progress.current = Math.min(target, progress.current + step)
    else if (progress.current > target) progress.current = Math.max(target, progress.current - step)
  })

  const value = useMemo<ExplodeContextValue>(
    () => ({
      progress,
      order,
      count: parts.length,
      selectedId,
      hoveredId,
      select: onSelect,
      hover: (id) => onHover(id),
      unhover: (id) => onHover((cur) => (cur === id ? null : cur)),
      accent: accentColor,
    }),
    [order, parts.length, selectedId, hoveredId, onSelect, onHover, accentColor],
  )

  return <ExplodeContext.Provider value={value}>{children}</ExplodeContext.Provider>
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

/** Portion of the timeline used for staggering parts. */
const STAGGER = 0.42

interface MaterialRecord {
  mat: THREE.Material & { opacity: number; transparent: boolean; emissive?: THREE.Color; emissiveIntensity?: number }
  opacity: number
  transparent: boolean
  depthWrite: boolean
  emissive: THREE.Color | null
  emissiveIntensity: number
}

/**
 * Wrap any group of meshes to make it an explodable, selectable component.
 *
 * - `offset` is where the part travels to in the exploded state (local units).
 * - `rotation` optional extra rotation (radians) applied when exploded.
 * - Materials are cloned per part so highlighting never leaks to other parts.
 */
export function Part({
  id,
  offset = [0, 0, 0],
  rotation,
  lift = 0.25,
  selectable = true,
  children,
}: {
  id: string
  offset?: [number, number, number]
  rotation?: [number, number, number]
  /** Extra distance the part travels along its offset when selected. */
  lift?: number
  selectable?: boolean
  children: ReactNode
}) {
  const ctx = useExplode()
  const group = useRef<THREE.Group>(null)
  const records = useRef<MaterialRecord[]>([])
  const state = useRef({ dim: 0, glow: 0, lifted: 0 })
  const dir = useMemo(() => {
    const v = new THREE.Vector3(...offset)
    return v.lengthSq() > 0 ? v.normalize() : v
  }, [offset])

  // Clone materials once so each part can be dimmed independently.
  useEffect(() => {
    const g = group.current
    if (!g) return
    const recs: MaterialRecord[] = []
    const clones = new Map<THREE.Material, THREE.Material>()
    g.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (!mesh.isMesh) return
      const swap = (m: THREE.Material) => {
        let c = clones.get(m)
        if (!c) {
          c = m.clone()
          clones.set(m, c)
          const cm = c as MaterialRecord['mat']
          recs.push({
            mat: cm,
            opacity: cm.opacity,
            transparent: cm.transparent,
            depthWrite: cm.depthWrite,
            emissive: cm.emissive ? cm.emissive.clone() : null,
            emissiveIntensity: cm.emissiveIntensity ?? 1,
          })
        }
        return c
      }
      mesh.material = Array.isArray(mesh.material) ? mesh.material.map(swap) : swap(mesh.material)
    })
    records.current = recs
    return () => {
      clones.forEach((c) => c.dispose())
      records.current = []
    }
  }, [])

  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const i = ctx.order.get(id) ?? 0
    const n = Math.max(1, ctx.count - 1)
    const start = (STAGGER * i) / n
    const local = easeInOutCubic(clamp01((ctx.progress.current - start) / (1 - STAGGER)))

    const k = 1 - Math.exp(-dt * 10)
    const s = state.current
    const isSel = ctx.selectedId === id
    s.dim += ((ctx.selectedId && !isSel ? 1 : 0) - s.dim) * k
    s.glow += ((isSel ? 0.14 : ctx.hoveredId === id ? 0.16 : 0) - s.glow) * k
    s.lifted += ((isSel ? 1 : 0) - s.lifted) * k

    g.position.set(
      offset[0] * local + dir.x * lift * s.lifted,
      offset[1] * local + dir.y * lift * s.lifted,
      offset[2] * local + dir.z * lift * s.lifted,
    )
    if (rotation) g.rotation.set(rotation[0] * local, rotation[1] * local, rotation[2] * local)

    for (const r of records.current) {
      const dimmed = s.dim > 0.01
      const targetOpacity = r.opacity * (1 - 0.84 * s.dim)
      r.mat.opacity = targetOpacity
      const wantTransparent = r.transparent || dimmed
      if (r.mat.transparent !== wantTransparent) {
        r.mat.transparent = wantTransparent
        r.mat.needsUpdate = true
      }
      r.mat.depthWrite = dimmed ? false : r.depthWrite
      if (r.emissive && r.mat.emissive) {
        r.mat.emissive.copy(r.emissive).lerp(ctx.accent, Math.min(1, s.glow))
        r.mat.emissiveIntensity = Math.max(r.emissiveIntensity, 1)
      }
    }
  })

  const handlers = selectable
    ? {
        onPointerOver: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          ctx.hover(id)
        },
        onPointerOut: (e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation()
          ctx.unhover(id)
        },
        onClick: (e: ThreeEvent<MouseEvent>) => {
          e.stopPropagation()
          if (e.delta > 6) return // it was a drag, not a click
          ctx.select(ctx.selectedId === id ? null : id)
        },
      }
    : {}

  return (
    <group ref={group} {...handlers}>
      {children}
    </group>
  )
}
