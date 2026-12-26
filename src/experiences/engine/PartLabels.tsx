import { useEffect, useImperativeHandle, useMemo, useRef, type Ref, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { partProgress, useExplode, type PartInfo } from './explode'
import type { ExperienceState } from './useExperience'

/** One part, projected to the screen: the points on its outline a line may end at. */
export interface PartAnchor {
  /** Middle of the part, in pixels. */
  x: number
  y: number
  /** Outline points: highest, lowest, leftmost, rightmost. */
  top: [number, number]
  bottom: [number, number]
  left: [number, number]
  right: [number, number]
  /** How far this part has come loose, 0–1. */
  shown: number
}

export interface LabelHandle {
  update: (anchors: Map<string, PartAnchor>, width: number, height: number) => void
}

/** Lives inside the 3D scene: tells the labels where each part is, every frame. */
export function LabelProjector({ handle }: { handle: RefObject<LabelHandle | null> }) {
  const ctx = useExplode()
  const samples = useRef(new Map<string, { group: THREE.Group; points: Sample[] }>())
  const anchors = useMemo(() => new Map<string, PartAnchor>(), [])
  const v = useMemo(() => new THREE.Vector3(), [])

  useFrame(({ camera, size }) => {
    if (!handle.current) return
    for (const [id, group] of ctx.groups) {
      let entry = samples.current.get(id)
      if (!entry || entry.group !== group) {
        entry = { group, points: samplePoints(group) }
        samples.current.set(id, entry)
      }
      if (!entry.points.length) continue
      let top: [number, number] = [0, Infinity]
      let bottom: [number, number] = [0, -Infinity]
      let left: [number, number] = [Infinity, 0]
      let right: [number, number] = [-Infinity, 0]
      for (const { mesh, at } of entry.points) {
        v.copy(at).applyMatrix4(mesh.matrixWorld).project(camera)
        const p: [number, number] = [(v.x * 0.5 + 0.5) * size.width, (-v.y * 0.5 + 0.5) * size.height]
        if (p[1] < top[1]) top = p
        if (p[1] > bottom[1]) bottom = p
        if (p[0] < left[0]) left = p
        if (p[0] > right[0]) right = p
      }
      anchors.set(id, {
        x: (left[0] + right[0]) / 2,
        y: (top[1] + bottom[1]) / 2,
        top,
        bottom,
        left,
        right,
        shown: partProgress(ctx.progress.current, ctx.order.get(id) ?? 0, ctx.count),
      })
    }
    handle.current.update(anchors, size.width, size.height)
  })
  return null
}

interface Sample {
  mesh: THREE.Mesh
  /** A point on the surface, in the mesh's own space, so it moves along with it. */
  at: THREE.Vector3
}

/** Points spread over a part's surface. Lines end on one of these, so always on the part itself. */
function samplePoints(group: THREE.Group, wanted = 90): Sample[] {
  const all: { mesh: THREE.Mesh; n: number }[] = []
  group.traverse((o) => {
    const mesh = o as THREE.Mesh
    const n = mesh.isMesh ? (mesh.geometry?.attributes.position?.count ?? 0) : 0
    if (n) all.push({ mesh, n: n * ((o as THREE.InstancedMesh).isInstancedMesh ? (o as THREE.InstancedMesh).count : 1) })
  })
  const step = Math.max(1, all.reduce((sum, m) => sum + m.n, 0) / wanted)
  const points: Sample[] = []
  const instance = new THREE.Matrix4()
  let next = 0
  let seen = 0
  for (const { mesh, n } of all) {
    const position = mesh.geometry.attributes.position
    const many = mesh as THREE.InstancedMesh
    for (; next < seen + n; next += step) {
      const i = Math.floor(next - seen)
      const at = new THREE.Vector3().fromBufferAttribute(position, i % position.count)
      if (many.isInstancedMesh) {
        many.getMatrixAt(Math.floor(i / position.count), instance)
        at.applyMatrix4(instance)
      }
      points.push({ mesh, at })
    }
    seen += n
  }
  return points
}

/** Push positions apart so neighbours keep their distance, staying within [min, max]. */
function spread(items: { want: number; size: number; at: number }[], min: number, max: number) {
  let edge = min
  for (const it of items) {
    it.at = Math.max(it.want, edge + it.size / 2)
    edge = it.at + it.size / 2
  }
  edge = max
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i]
    it.at = Math.min(it.at, edge - it.size / 2)
    edge = it.at - it.size / 2
  }
}

type Side = 'top' | 'bottom' | 'left' | 'right'

/**
 * The names of the parts, each on a thin line to the part itself. Wide views
 * put them in a row above and below the object, narrow ones left and right.
 */
export function PartLabels({
  ref,
  parts,
  state,
  layout = 'auto',
  insetTop = 0,
  insetBottom = 0,
}: {
  ref: Ref<LabelHandle>
  parts: PartInfo[]
  state: ExperienceState
  /** 'sides' keeps the names left and right on wide screens too, for objects that open upwards. */
  layout?: 'auto' | 'sides'
  /** Space to keep free for the page header and the controls, in pixels. */
  insetTop?: number
  insetBottom?: number
}) {
  const buttons = useRef(new Map<string, HTMLButtonElement>())
  const lines = useRef(new Map<string, SVGPolylineElement>())
  const widths = useRef(new Map<string, number>())
  const smooth = useRef(new Map<string, { x: number; y: number; ex: number; ey: number; side: Side }>())

  const lastTime = useRef(0)

  // Names have a fixed width per font size: measure once, and again on resize.
  useEffect(() => {
    const clear = () => widths.current.clear()
    window.addEventListener('resize', clear)
    document.fonts?.ready.then(clear)
    return () => window.removeEventListener('resize', clear)
  }, [])

  useImperativeHandle(ref, () => ({
    update(anchors, W, H) {
      const rows = layout === 'auto' && W >= 900
      const now = performance.now()
      const ease = 1 - Math.exp(-(now - lastTime.current) / 60)
      lastTime.current = now
      const pad = rows ? 28 : 12
      const groups: Record<'a' | 'b', { id: string; want: number; size: number; at: number; a: PartAnchor; w: number }[]> = { a: [], b: [] }
      let lo = Infinity
      let hi = -Infinity
      let leftmost = Infinity
      let rightmost = -Infinity
      parts.forEach((p, i) => {
        const a = anchors.get(p.id)
        const el = buttons.current.get(p.id)
        if (!a || !el) return
        let w = widths.current.get(p.id)
        if (!w) {
          w = el.offsetWidth
          widths.current.set(p.id, w)
        }
        lo = Math.min(lo, a.top[1])
        hi = Math.max(hi, a.bottom[1])
        leftmost = Math.min(leftmost, a.left[0])
        rightmost = Math.max(rightmost, a.right[0])
        groups[i % 2 ? 'b' : 'a'].push({ id: p.id, want: rows ? a.x : a.y, size: rows ? w + 14 : 30, at: 0, a, w })
      })
      const topY = Math.max(insetTop + 16, Math.min(lo - 44, H * 0.3))
      const bottomY = Math.min(H - insetBottom - 16, Math.max(hi + 44, H * 0.66))
      for (const key of ['a', 'b'] as const) {
        const list = groups[key].sort((p, q) => p.want - q.want)
        spread(list, rows ? pad : insetTop + 8, rows ? W - pad : H - insetBottom - 8)
        for (const it of list) {
          const side: Side = rows ? (key === 'a' ? 'top' : 'bottom') : key === 'a' ? 'left' : 'right'
          const x = rows ? it.at : key === 'a' ? Math.max(pad + it.w / 2, leftmost - 48 - it.w / 2) : Math.min(W - pad - it.w / 2, rightmost + 48 + it.w / 2)
          const y = rows ? (key === 'a' ? topY : bottomY) : it.at
          const last = smooth.current.get(it.id)
          const to = it.a[side]
          const k = last && last.side === side && it.a.shown > 0.5 ? ease : 1
          const from = last ?? { x, y, ex: to[0], ey: to[1] }
          const s = {
            x: from.x + (x - from.x) * k,
            y: from.y + (y - from.y) * k,
            // The end of the line follows faster: it has to stay on the part.
            ex: from.ex + (to[0] - from.ex) * Math.min(1, k * 2),
            ey: from.ey + (to[1] - from.ey) * Math.min(1, k * 2),
            side,
          }
          smooth.current.set(it.id, s)

          const el = buttons.current.get(it.id)!
          const line = lines.current.get(it.id)
          const visible = it.a.shown > 0.62
          el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, -50%)`
          const on = visible ? 'on' : 'off'
          if (el.dataset.state !== on) {
            el.dataset.state = on
            if (line) line.dataset.state = on
            el.tabIndex = visible ? 0 : -1
          }
          const end = [s.ex, s.ey]
          const start =
            side === 'top' ? [s.x, s.y + 13] : side === 'bottom' ? [s.x, s.y - 13] : side === 'left' ? [s.x + it.w / 2 + 7, s.y] : [s.x - it.w / 2 - 7, s.y]
          // A short straight piece first, then the line runs to the part.
          const knee =
            side === 'top' ? [s.x, s.y + 24] : side === 'bottom' ? [s.x, s.y - 24] : side === 'left' ? [start[0] + 8, s.y] : [start[0] - 8, s.y]
          line?.setAttribute('points', [start, knee, end].map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' '))
        }
      }
    },
  }))

  return (
    <div className={`xp-labels ${state.selectedId ? 'has-pick' : ''}`}>
      <svg className="xp-labels__lines" aria-hidden="true">
        {parts.map((p) => (
          <polyline
            key={p.id}
            ref={(el) => void (el ? lines.current.set(p.id, el) : lines.current.delete(p.id))}
            className={`${p.id === state.selectedId ? 'is-picked' : ''} ${p.id === state.hoveredId ? 'is-hot' : ''}`}
          />
        ))}
      </svg>
      {parts.map((p) => (
        <button
          key={p.id}
          type="button"
          ref={(el) => void (el ? buttons.current.set(p.id, el) : buttons.current.delete(p.id))}
          className={`xp-label ${p.id === state.selectedId ? 'is-picked' : ''} ${p.id === state.hoveredId ? 'is-hot' : ''}`}
          aria-pressed={p.id === state.selectedId}
          onClick={() => state.select(p.id === state.selectedId ? null : p.id)}
          onPointerEnter={() => state.setHoveredId(p.id)}
          onPointerLeave={() => state.setHoveredId(null)}
        >
          {p.name}
        </button>
      ))}
    </div>
  )
}
