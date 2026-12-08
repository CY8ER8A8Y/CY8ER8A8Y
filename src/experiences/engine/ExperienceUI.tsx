import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react'
import { scrollToSection } from '../../components/NavigationDock/NavigationDock'
import type { PartInfo } from './explode'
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
  explode: (
    <Svg>
      <path d="M4 7.5 12 4l8 3.5-8 3.5z" />
      <path d="M4 12.5 12 16l8-3.5" opacity=".55" />
      <path d="M4 17 12 20.5 20 17" opacity=".3" />
    </Svg>
  ),
  assemble: (
    <Svg>
      <path d="M4 10 12 6.5l8 3.5-8 3.5z" />
      <path d="M4 13 12 16.5l8-3.5" />
    </Svg>
  ),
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
  drag: (
    <svg
      viewBox="0 0 32 20"
      width="28"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <ellipse cx="16" cy="10" rx="13" ry="5.5" opacity=".35" />
      <path d="M22.5 5.6 25.6 6.8 24.2 9.8" />
      <circle className="xp-hint__dot" cx="16" cy="15.5" r="2" fill="currentColor" stroke="none" />
    </svg>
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
    <button
      type="button"
      className="xp-icon-btn"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
    >
      {children}
    </button>
  )
}

export function InfoPanel({
  parts,
  selectedId,
  onStep,
  onClose,
  emptyHint,
}: {
  parts: PartInfo[]
  selectedId: string | null
  onStep: (dir: 1 | -1) => void
  onClose: () => void
  /** Shown when nothing is selected; null hides the panel. */
  emptyHint?: ReactNode
}) {
  const index = parts.findIndex((p) => p.id === selectedId)
  const part = index >= 0 ? parts[index] : null
  const open = !!part || !!emptyHint

  return (
    <aside
      className={`xp-panel ${open ? 'is-open' : ''}`}
      aria-label="Informatie over het onderdeel"
      aria-hidden={!open}
    >
      {part ? (
        <div className="xp-panel__inner" key={part.id} aria-live="polite">
          <div className="xp-panel__top">
            <span className="label">
              <span className="label--ink">{String(index + 1).padStart(2, '0')}</span> /{' '}
              {String(parts.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              className="xp-panel__close"
              onClick={onClose}
              aria-label="Informatie sluiten"
              tabIndex={open ? 0 : -1}
            >
              {Icons.close}
            </button>
          </div>
          <h3 className="xp-panel__title">{part.name}</h3>
          <p className="xp-panel__text">{part.description}</p>
          {part.spec && <p className="xp-panel__spec label">{part.spec}</p>}
          <div className="xp-panel__nav">
            <button type="button" onClick={() => onStep(-1)} aria-label="Vorig onderdeel" tabIndex={open ? 0 : -1}>
              {Icons.prev}
            </button>
            <span className="xp-panel__progress" aria-hidden="true">
              <span style={{ width: `${((index + 1) / parts.length) * 100}%` }} />
            </span>
            <button type="button" onClick={() => onStep(1)} aria-label="Volgend onderdeel" tabIndex={open ? 0 : -1}>
              {Icons.next}
            </button>
          </div>
        </div>
      ) : (
        emptyHint && (
          <div className="xp-panel__inner xp-panel__inner--empty">
            <p className="label">{emptyHint}</p>
            <button type="button" className="xp-panel__browse" onClick={() => onStep(1)} tabIndex={open ? 0 : -1}>
              Blader door de onderdelen {Icons.next}
            </button>
          </div>
        )
      )}
    </aside>
  )
}

/* ── Frame: wraps canvas + UI for an explodable experience ─── */

export function ExperienceFrame({
  variant,
  state,
  parts,
  canvas,
  ready,
  poster,
  exploreLabel = 'Kijk binnenin',
  assembleLabel = 'Weer dicht',
  hint = 'Sleep om te draaien',
  showExplore = true,
  showMotion = true,
  extraControls,
  panel,
  overlay,
}: {
  variant: 'hero' | 'viewer'
  state: ExperienceState
  parts: PartInfo[]
  canvas: ReactNode
  ready: boolean
  poster?: string
  exploreLabel?: string
  assembleLabel?: string
  hint?: string
  showExplore?: boolean
  showMotion?: boolean
  extraControls?: ReactNode
  /** Replace the default info panel. */
  panel?: ReactNode
  /** Extra interface layered over the stage. */
  overlay?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  useZoomGestures(ref, state.zoom, {
    wheelZoom: variant === 'viewer',
    onInteract: state.markInteracted,
  })

  // Name label that follows the pointer (desktop).
  const hovered = parts.find((x) => x.id === state.hoveredId)
  const hoverName = hovered && hovered.id !== state.selectedId ? hovered.name : null

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const move = (e: PointerEvent) => {
      const l = labelRef.current
      if (!l || e.pointerType !== 'mouse') return
      const r = el.getBoundingClientRect()
      l.style.transform = `translate(${e.clientX - r.left + 16}px, ${e.clientY - r.top + 18}px)`
    }
    el.addEventListener('pointermove', move)
    return () => el.removeEventListener('pointermove', move)
  }, [])

  // Escape closes the panel (but not the surrounding dialog when a part is open).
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

  const hintVisible = state.exploded ? !state.selectedId : !state.interacted

  const onCta = (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    scrollToSection('contact')
  }

  const zoomBy = (f: number) => {
    state.zoom.current = Math.min(1.8, Math.max(0.45, state.zoom.current * f))
    state.markInteracted()
  }

  return (
    <div
      ref={ref}
      className={`xp xp--${variant} ${ready ? 'is-ready' : ''} ${state.hoveredId ? 'is-hovering' : ''} ${
        state.selectedId ? 'has-selection' : ''
      }`}
      onPointerDown={state.markInteracted}
    >
      {/* The 3D view. On phones nothing is laid over it: the interface sits in the tray below. */}
      <div className="xp__view">
        {poster && <img className="xp__poster" src={poster} alt="" aria-hidden="true" decoding="async" />}
        <div className="xp__canvas">{canvas}</div>

        <div ref={labelRef} className={`xp-hover ${hoverName ? 'is-on' : ''}`} aria-hidden="true">
          {hoverName}
        </div>
      </div>

      {overlay}

      <div className="xp__tray">
        <div className={`xp-hint ${hintVisible ? '' : 'is-hidden'}`} aria-hidden={!hintVisible}>
          {state.exploded ? (
            <>
              <span className="xp-hint__tap" aria-hidden="true" />
              <span>Kies een onderdeel</span>
              {parts.length > 0 && (
                <button
                  type="button"
                  className="xp-hint__browse"
                  onClick={() => state.step(1)}
                  tabIndex={hintVisible ? 0 : -1}
                >
                  of blader {Icons.next}
                </button>
              )}
            </>
          ) : (
            <>
              {Icons.drag}
              <span>{hint}</span>
            </>
          )}
        </div>

        {panel ?? (
          <InfoPanel
            parts={parts}
            selectedId={state.selectedId}
            onStep={state.step}
            onClose={() => state.select(null)}
          />
        )}

        {variant === 'hero' && (
          <a
            href="#contact"
            className={`xp-cta ${state.exploded ? 'is-on' : ''}`}
            onClick={onCta}
            tabIndex={state.exploded ? 0 : -1}
            aria-hidden={!state.exploded}
          >
            <span>Zo kan jouw product er ook uitzien.</span>
            <strong>
              Vertel me wat je maakt <span aria-hidden="true">→</span>
            </strong>
          </a>
        )}

        <div className="xp-controls" role="toolbar" aria-label="Bediening 3D-weergave">
          {showExplore && (
            <button
              type="button"
              className={`xp-explore ${state.exploded ? 'is-active' : ''}`}
              onClick={state.toggleExploded}
              aria-pressed={state.exploded}
            >
              <span className="xp-explore__icon">{state.exploded ? Icons.assemble : Icons.explode}</span>
              <span>{state.exploded ? assembleLabel : exploreLabel}</span>
            </button>
          )}
          {extraControls}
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
                label={state.motion ? 'Beweging pauzeren' : 'Beweging afspelen'}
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
