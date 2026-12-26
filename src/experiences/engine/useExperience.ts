import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { prefersReducedMotion } from '../../hooks/useReducedMotion'
import type { PartInfo } from './explode'

/**
 * All the UI state an explodable experience needs, in one hook.
 */
export function useExperienceState(parts: PartInfo[]) {
  // ?open starts with the object apart (used by the image capture script).
  const startOpen = new URLSearchParams(window.location.search).has('open')
  const [exploded, setExploded] = useState(startOpen)
  const [fullyOpen, setFullyOpen] = useState(startOpen)
  /** How far the object is open, 0–1. Written every frame by the 3D scene. */
  const progress = useRef(startOpen ? 1 : 0)
  /** Set while the visitor pulls it open by hand; null = play the sequence. */
  const pull = useRef<number | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [motion, setMotion] = useState(() => !prefersReducedMotion())
  const [interacted, setInteracted] = useState(false)
  const [resetKey, setResetKey] = useState(0)
  // Optional ?zoom=0.7 (used by the poster capture script).
  const zoom = useRef(Number(new URLSearchParams(window.location.search).get('zoom')) || 1)
  const lastInteraction = useRef(0)

  const markInteracted = useCallback(() => {
    lastInteraction.current = performance.now()
    setInteracted(true)
  }, [])

  const select = useCallback(
    (id: string | null) => {
      setSelectedId(id)
      if (id) markInteracted()
    },
    [markInteracted],
  )

  /** Hold the object at a point between closed (0) and open (1). */
  const pullTo = useCallback(
    (v: number) => {
      const p = Math.min(1, Math.max(0, v))
      pull.current = p
      setExploded(p > 0.1)
      if (p < 0.5) setSelectedId(null)
      markInteracted()
    },
    [markInteracted],
  )

  const step = useCallback(
    (dir: 1 | -1) => {
      setSelectedId((cur) => {
        const i = cur ? parts.findIndex((p) => p.id === cur) : -1
        const next = (i + dir + parts.length) % parts.length
        return parts[next].id
      })
      markInteracted()
    },
    [parts, markInteracted],
  )

  const reset = useCallback(() => {
    zoom.current = 1
    setSelectedId(null)
    setResetKey((k) => k + 1)
  }, [])

  return {
    exploded,
    toggleExploded: () => {
      // Handing over from a pull: carry on from where the object is now.
      pull.current = null
      setExploded((e) => !e)
      setSelectedId(null)
      markInteracted()
    },
    fullyOpen,
    setFullyOpen,
    progress,
    pull,
    pullTo,
    selectedId,
    select,
    step,
    hoveredId,
    setHoveredId,
    motion,
    setMotion,
    interacted,
    markInteracted,
    lastInteraction,
    zoom,
    resetKey,
    reset,
  }
}

export type ExperienceState = ReturnType<typeof useExperienceState>

/**
 * Zoom without hijacking the page: pinch on touch screens, trackpad pinch
 * (ctrl+wheel) or ⌘/ctrl + scroll on desktop. Plain wheel zoom only when
 * `wheelZoom` is true (fullscreen viewer, where there is nothing to scroll).
 */
export function useZoomGestures(
  ref: RefObject<HTMLElement | null>,
  zoom: RefObject<number>,
  {
    min = 0.45,
    max = 1.8,
    wheelZoom = false,
    onInteract,
  }: { min?: number; max?: number; wheelZoom?: boolean; onInteract?: () => void } = {},
) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const clamp = (v: number) => Math.min(max, Math.max(min, v))

    const onWheel = (e: WheelEvent) => {
      if (!(wheelZoom || e.ctrlKey || e.metaKey)) return
      e.preventDefault()
      const scale = e.deltaMode === 1 ? 0.05 : 0.0025
      zoom.current = clamp(zoom.current * Math.exp(e.deltaY * scale))
      onInteract?.()
    }

    const touches = new Map<number, { x: number; y: number }>()
    let startDist = 0
    let startZoom = 1
    const dist = () => {
      const [a, b] = [...touches.values()]
      return Math.hypot(a.x - b.x, a.y - b.y)
    }
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (touches.size === 2) {
        startDist = dist()
        startZoom = zoom.current
      }
    }
    const onMove = (e: PointerEvent) => {
      if (!touches.has(e.pointerId)) return
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (touches.size === 2 && startDist > 0) {
        zoom.current = clamp((startZoom * startDist) / Math.max(1, dist()))
        onInteract?.()
      }
    }
    const onUp = (e: PointerEvent) => {
      touches.delete(e.pointerId)
      if (touches.size < 2) startDist = 0
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    el.addEventListener('pointerdown', onDown, true)
    el.addEventListener('pointermove', onMove, true)
    el.addEventListener('pointerup', onUp, true)
    el.addEventListener('pointercancel', onUp, true)
    return () => {
      el.removeEventListener('wheel', onWheel)
      el.removeEventListener('pointerdown', onDown, true)
      el.removeEventListener('pointermove', onMove, true)
      el.removeEventListener('pointerup', onUp, true)
      el.removeEventListener('pointercancel', onUp, true)
    }
  }, [ref, zoom, min, max, wheelZoom, onInteract])
}

/** Wait for web fonts so canvas-drawn text (dial print) uses them. */
export function useFontsReady() {
  const [ready, setReady] = useState(() => typeof document === 'undefined' || document.fonts?.status === 'loaded')
  useEffect(() => {
    if (ready || !document.fonts) return
    let alive = true
    const done = () => alive && setReady(true)
    document.fonts.ready.then(done)
    const t = window.setTimeout(done, 1500)
    return () => {
      alive = false
      clearTimeout(t)
    }
  }, [ready])
  return ready
}
