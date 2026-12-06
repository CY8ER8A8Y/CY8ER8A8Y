import { useEffect, useRef } from 'react'
import type { ExperienceComponentProps } from '../types'
import { mountEnergyMap } from './engine'
import './EnergyMap.css'

const TABS = [
  { mode: 'overview', label: 'Overview' },
  { mode: 'components', label: 'Components' },
  { mode: 'anatomy', label: 'Layers' },
  { mode: 'ems', label: 'Controller' },
] as const

const svgProps = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

/**
 * The energy map: a neighbourhood's energy system, taken apart in layers.
 * The drawing and the simulation live in ./engine.ts (framework-free);
 * this component lays out the interface in the site's own design language.
 */
export default function EnergyMapExperience({ active, variant }: ExperienceComponentProps) {
  const root = useRef<HTMLDivElement>(null)
  const api = useRef<ReturnType<typeof mountEnergyMap> | null>(null)

  useEffect(() => {
    const handle = mountEnergyMap(root.current!)
    api.current = handle
    return () => handle.dispose()
  }, [])

  useEffect(() => {
    api.current?.setActive(active)
  }, [active])

  return (
    <div ref={root} className={`em em--${variant}`}>
      <div className="em__layout">
        <div className="em-stage" id="em-stage">
          <svg id="em-scene" className="em-scene" role="img" aria-label="Isometric model of a neighbourhood and its energy system" tabIndex={0} />
          <nav className="em-crumb label" id="em-crumb" aria-label="Where you are" />
          <p className="em-hint label">Drag to move · Shift-drag to turn · Ctrl + scroll to zoom</p>
          <p className="em-readout num" id="em-readout" />

          <div className="em-ctrl" aria-label="Camera">
            <button type="button" id="em-zin" aria-label="Zoom in">
              <svg {...svgProps}>
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
            <button type="button" id="em-zout" aria-label="Zoom out">
              <svg {...svgProps}>
                <path d="M5 12h14" />
              </svg>
            </button>
            <div className="em-dial" id="em-dial" role="slider" tabIndex={0} aria-label="Turn the model" aria-valuemin={0} aria-valuemax={360} aria-valuenow={45}>
              <svg viewBox="0 0 44 44" id="em-dialsvg" />
            </div>
            <button type="button" id="em-rl" aria-label="Turn left">
              <svg {...svgProps}>
                <path d="M4 12a8 8 0 1 0 2.5-5.8" />
                <path d="M4 4v4h4" />
              </svg>
            </button>
            <button type="button" id="em-rr" aria-label="Turn right">
              <svg {...svgProps}>
                <path d="M20 12a8 8 0 1 1-2.5-5.8" />
                <path d="M20 4v4h-4" />
              </svg>
            </button>
            <button type="button" id="em-home" aria-label="Back to the isometric view">
              <svg {...svgProps}>
                <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
                <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
              </svg>
            </button>
          </div>

          <div className="em-dock" id="em-dock" aria-label="Components" />
          <div className="em-tip" id="em-tip" />
        </div>

        <aside className="em-side">
          <div className="em-tabs" role="tablist" aria-label="Parts of the experience">
            {TABS.map((t) => (
              <button key={t.mode} type="button" role="tab" className="em-tab" data-mode={t.mode} aria-selected={t.mode === 'overview'}>
                {t.label}
              </button>
            ))}
            <button type="button" className="em-reset" id="em-reset" aria-label="Start again">
              <svg {...svgProps} width="16" height="16">
                <path d="M3 12a9 9 0 1 0 3-6.7" />
                <path d="M3 4v5h5" />
              </svg>
            </button>
          </div>
          <div className="em-panel" id="em-panel" aria-live="polite" />
        </aside>
      </div>
    </div>
  )
}
