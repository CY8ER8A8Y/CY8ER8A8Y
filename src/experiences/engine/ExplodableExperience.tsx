import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { ExperienceComponentProps } from '../types'
import { ExplodeProvider, type PartInfo } from './explode'
import { ExperienceFrame } from './ExperienceUI'
import { Stage } from './Stage'
import { useExperienceState, useFontsReady } from './useExperience'
import { usePortrait } from './usePortrait'

type Box = [number, number]

export interface ExplodableConfig {
  parts: PartInfo[]
  /** Content box to frame, per state and orientation. */
  fit: { assembled: Box; exploded: Box; assembledPortrait?: Box; explodedPortrait?: Box; hero?: Box }
  cameraDirection?: [number, number, number]
  /** Look-at point in the hero on landscape screens (shifts content up/down). */
  heroTarget?: [number, number, number]
  shadowY?: number | ((exploded: boolean, portrait: boolean) => number)
  /** Seconds for the explode sequence. */
  duration?: number
  idleSway?: number
  exploreLabel?: string
  assembleLabel?: string
  showMotion?: boolean
  /** Hint shown before the first interaction (default 'Drag to explore'). */
  hint?: string
  /** Highlight colour for hovered / selected parts (default: the site's signal red). */
  accent?: string
  /** Explode as soon as the visitor drags the object (a real drag, not a page scroll). */
  explodeOnDrag?: boolean
  /** Extra interface rendered over the stage (e.g. a control panel). */
  overlay?: ReactNode
  /** Render the model. Receives the current motion + orientation state. */
  children: (s: { motion: boolean; portrait: boolean; exploded: boolean }) => ReactNode
}

const ORIGIN: [number, number, number] = [0, 0, 0]

/**
 * Everything an "explodable object" experience needs: stage, explode
 * animation, selection, info panel and controls. A new object only has to
 * supply its parts list and a model built from <Part> components.
 */
export function ExplodableExperience({
  active,
  variant,
  poster,
  parts,
  fit,
  cameraDirection = [0, 0.18, 1],
  heroTarget,
  shadowY = -3.3,
  duration = 1.9,
  idleSway = 0.32,
  exploreLabel,
  assembleLabel,
  showMotion = true,
  hint,
  explodeOnDrag = false,
  accent,
  overlay,
  children,
}: ExperienceComponentProps & ExplodableConfig) {
  const fontsReady = useFontsReady()
  const state = useExperienceState(parts)
  const reduced = useReducedMotion()
  const portrait = usePortrait()
  const [ready, setReady] = useState(false)
  const drag = useRef<{ x: number; y: number; id: number } | null>(null)
  const dragHandlers = explodeOnDrag
    ? {
        onPointerDown: (e: ReactPointerEvent) => {
          drag.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
        },
        onPointerMove: (e: ReactPointerEvent) => {
          const d = drag.current
          if (!d || d.id !== e.pointerId || state.exploded) return
          const dx = e.clientX - d.x, dy = e.clientY - d.y
          // On touch, only a sideways drag counts: vertical swipes scroll the page.
          const far = e.pointerType === 'touch' ? Math.abs(dx) > 24 && Math.abs(dx) > Math.abs(dy) : Math.hypot(dx, dy) > 18
          if (far) {
            drag.current = null
            state.setExploded(true)
            state.markInteracted()
          }
        },
        onPointerUp: () => (drag.current = null),
        onPointerCancel: () => (drag.current = null),
      }
    : null

  const box: Box = state.exploded
    ? portrait
      ? (fit.explodedPortrait ?? fit.exploded)
      : fit.exploded
    : portrait
      ? (fit.assembledPortrait ?? fit.assembled)
      : variant === 'hero'
        ? (fit.hero ?? fit.assembled)
        : fit.assembled

  const shadow = typeof shadowY === 'function' ? shadowY(state.exploded, portrait) : shadowY

  return (
    <ExperienceFrame
      variant={variant}
      state={state}
      parts={parts}
      ready={ready}
      poster={poster}
      exploreLabel={exploreLabel}
      assembleLabel={assembleLabel}
      showMotion={showMotion}
      hint={hint}
      overlay={overlay}
      canvas={
        fontsReady && (
          <div style={{ display: 'contents' }} {...dragHandlers}>
          <Stage
            active={active}
            fit={box}
            zoom={state.zoom}
            cameraDirection={cameraDirection}
            target={variant === 'hero' && !portrait && heroTarget ? heroTarget : ORIGIN}
            resetKey={state.resetKey}
            idleSway={reduced || state.exploded ? 0 : idleSway}
            lastInteraction={state.lastInteraction}
            shadow={{ y: shadow, opacity: 0.32 }}
            touchAction={variant === 'hero' ? 'pan-y' : 'none'}
            onInteract={state.markInteracted}
            onReady={() => setReady(true)}
            onPointerMissed={() => state.select(null)}
            viewShift={state.selectedId ? (portrait ? [0, 0.16] : [0.13, 0]) : undefined}
          >
            <ExplodeProvider
              parts={parts}
              exploded={state.exploded}
              selectedId={state.selectedId}
              hoveredId={state.hoveredId}
              onSelect={state.select}
              onHover={state.setHoveredId}
              duration={reduced ? 0.35 : duration}
              accent={accent}
            >
              {children({ motion: state.motion, portrait, exploded: state.exploded })}
            </ExplodeProvider>
          </Stage>
          </div>
        )
      }
    />
  )
}
