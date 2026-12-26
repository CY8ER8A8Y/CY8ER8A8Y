import { useEffect, useRef, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref } from 'react'
import { useStackedUI } from './usePortrait'
import type { PartInfo } from './explode'
import { PartLabels, type LabelHandle } from './PartLabels'
import { useZoomGestures, type ExperienceState } from './useExperience'
import './ExperienceUI.css'

/* ── Icons (24px grid, 1.5 stroke) ─────────────────────────── */

const Svg = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

export const Icons = {
  plus: (
    <Svg>
      <path d="M12 6v12M6 12h12" />
    </Svg>
  ),
  minus: (
    <Svg>
      <path d="M6 12h12" />
    </Svg>
  ),
  reset: (
    <Svg>
      <path d="M5 12a7 7 0 1 0 2.1-5" />
      <path d="M5 4v4h4" />
    </Svg>
  ),
  pause: (
    <Svg>
      <path d="M9 6v12M15 6v12" />
    </Svg>
  ),
  play: (
    <Svg>
      <path d="M8 6.5v11l9-5.5z" />
    </Svg>
  ),
  prev: (
    <Svg>
      <path d="m14 6-6 6 6 6" />
    </Svg>
  ),
  next: (
    <Svg>
      <path d="m10 6 6 6-6 6" />
    </Svg>
  ),
  close: (
    <Svg>
      <path d="m7 7 10 10M17 7 7 17" />
    </Svg>
  ),
}

/* ── Building blocks ───────────────────────────────────────── */

export function IconButton({
  label,
  onClick,
  children,
  pressed,
}: {
  label: string
  onClick: () => void
  children: ReactNode
  pressed?: boolean
}) {
  return (
    <button type="button" className="xp-icon-btn" onClick={onClick} aria-label={label} title={label} aria-pressed={pressed}>
      {children}
    </button>
  )
}

/** What the chosen part is and does, with buttons to step through the rest. */
export function InfoPanel({
  parts,
  selectedId,
  onStep,
  onClose,
}: {
  parts: PartInfo[]
  selectedId: string | null
  onStep: (dir: 1 | -1) => void
  onClose: () => void
}) {
  const part = parts.find((p) => p.id === selectedId)
  if (!part) return null
  return (
    <aside className="xp-panel" aria-label="Uitleg bij het onderdeel">
      <div aria-live="polite">
        <h3 className="xp-panel__title">{part.name}</h3>
        <p className="xp-panel__text">{part.description}</p>
        {part.spec && <p className="xp-panel__spec">{part.spec}</p>}
      </div>
      <div className="xp-panel__nav">
        <button type="button" onClick={() => onStep(-1)}>
          Vorige
        </button>
        <button type="button" onClick={() => onStep(1)}>
          Volgende
        </button>
        <button type="button" onClick={onClose}>
          Sluiten
        </button>
      </div>
    </aside>
  )
}

/** The slider that pulls the object open. Follows along when it opens by itself. */
function PullSlider({ state }: { state: ExperienceState }) {
  const ref = useRef<HTMLInputElement>(null)
  const { progress, pullTo } = state

  useEffect(() => {
    let frame = 0
    const tick = () => {
      const el = ref.current
      if (el) {
        const v = Math.round(progress.current * 100)
        if (Number(el.value) !== v && !el.matches(':active')) el.value = String(v)
        el.style.setProperty('--at', `${el.value}%`)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [progress])

  return (
    <label className="xp-pull">
      <span className="xp-pull__text">{state.exploded ? 'Kies een onderdeel' : 'Trek open'}</span>
      <input
        ref={ref}
        type="range"
        min={0}
        max={100}
        defaultValue={Math.round(progress.current * 100)}
        onChange={(e) => pullTo(Number(e.target.value) / 100)}
        aria-label="Hoe ver het model open staat"
      />
    </label>
  )
}

const CLEAN = new URLSearchParams(window.location.search).has('clean')

/* ── Frame: wraps canvas + UI for an explodable experience ─── */

export function ExperienceFrame({
  variant,
  state,
  parts,
  canvas,
  labels,
  labelLayout,
  ready,
  poster,
  showMotion = true,
  overlay,
}: {
  variant: 'hero' | 'viewer'
  state: ExperienceState
  parts: PartInfo[]
  canvas: ReactNode
  /** Receives the parts' screen positions; leave out for models without parts. */
  labels?: Ref<LabelHandle>
  labelLayout?: 'auto' | 'sides'
  ready: boolean
  poster?: string
  showMotion?: boolean
  /** Extra interface beside the stage (e.g. a control panel). */
  overlay?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Nothing lies over the stage on phones, nor in image captures (?view=…&clean).
  const stacked = useStackedUI()
  const bare = stacked || CLEAN
  useZoomGestures(ref, state.zoom, {
    wheelZoom: variant === 'viewer',
    onInteract: state.markInteracted,
  })

  // Escape closes the explanation (but not the surrounding dialog when a part is open).
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && state.selectedId) {
        e.preventDefault()
        e.stopPropagation()
        state.select(null)
      }
    }
    el.addEventListener('keydown', key)
    return () => el.removeEventListener('keydown', key)
  }, [state])

  // Hero: pull the object open with your hand. The first sideways movement
  // decides which way is "open"; moving back closes it again.
  const drag = useRef<{ id: number; x: number; from: number; dir: number } | null>(null)
  const opens = parts.length > 0
  const canPull = opens && variant === 'hero' && !state.fullyOpen
  const onPullStart = (e: ReactPointerEvent) => {
    if (!canPull || (e.target as HTMLElement).tagName !== 'CANVAS' || !e.isPrimary) return
    drag.current = { id: e.pointerId, x: e.clientX, from: state.progress.current, dir: 0 }
  }
  const onPullMove = (e: ReactPointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const dx = e.clientX - d.x
    if (!d.dir) {
      if (Math.abs(dx) < 6) return
      d.dir = Math.sign(dx)
    }
    state.pullTo(d.from + (dx * d.dir) / (e.currentTarget.clientWidth * 0.4))
  }
  const onPullEnd = () => (drag.current = null)

  const zoomBy = (f: number) => {
    state.zoom.current = Math.min(1.8, Math.max(0.45, state.zoom.current * f))
    state.markInteracted()
  }

  return (
    <div
      ref={ref}
      className={`xp xp--${variant} ${ready ? 'is-ready' : ''} ${state.exploded ? 'is-exploded' : ''} ${
        canPull ? 'can-pull' : ''
      } ${state.hoveredId ? 'is-hovering' : ''} ${state.selectedId ? 'has-selection' : ''}`}
      onPointerDown={state.markInteracted}
    >
      {/* The 3D view. On phones the interface sits in the tray below it. */}
      <div
        className="xp__view"
        onPointerDown={onPullStart}
        onPointerMove={onPullMove}
        onPointerUp={onPullEnd}
        onPointerCancel={onPullEnd}
        onPointerLeave={onPullEnd}
      >
        {poster && <img className="xp__poster" src={poster} alt="" aria-hidden="true" decoding="async" />}
        <div className="xp__canvas">{canvas}</div>
        {opens && labels && (
          <PartLabels ref={labels} parts={parts} state={state} layout={labelLayout} insetTop={bare ? 0 : 84} insetBottom={bare ? 0 : 176} />
        )}
      </div>

      {overlay}

      <div className="xp__tray">
        <InfoPanel parts={parts} selectedId={state.selectedId} onStep={state.step} onClose={() => state.select(null)} />

        <div className="xp-controls" role="toolbar" aria-label="Bediening van het model">
          {opens && (
            <>
              <PullSlider state={state} />
              <button type="button" className="btn xp-explore" onClick={state.toggleExploded}>
                {state.exploded ? 'Zet in elkaar' : 'Haal uit elkaar'}
              </button>
            </>
          )}
          <div className="xp-tools">
            <IconButton label="Inzoomen" onClick={() => zoomBy(0.82)}>
              {Icons.plus}
            </IconButton>
            <IconButton label="Uitzoomen" onClick={() => zoomBy(1.22)}>
              {Icons.minus}
            </IconButton>
            <IconButton label="Beeld herstellen" onClick={state.reset}>
              {Icons.reset}
            </IconButton>
            {showMotion && (
              <IconButton
                label={state.motion ? 'Beweging stilzetten' : 'Beweging starten'}
                onClick={() => state.setMotion((m) => !m)}
                pressed={!state.motion}
              >
                {state.motion ? Icons.pause : Icons.play}
              </IconButton>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
