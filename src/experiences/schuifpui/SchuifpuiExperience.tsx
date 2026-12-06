import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { ExperienceComponentProps } from '../types'
import { COLOURS, VARIANTS, mountSchuifpui } from './engine'
import './Schuifpui.css'

const TABS = [
  { id: 'door', label: 'Door' },
  { id: 'sun', label: 'Sun' },
  { id: 'compare', label: 'Before / after' },
  { id: 'method', label: 'Method' },
] as const
type Tab = (typeof TABS)[number]['id']

/** Small pictogram of a variant: panels, with an arrow on the sliding ones. */
function VariantIcon({ p }: { p: readonly number[] }) {
  const W = 60, H = 26, pw = (W - 4) / p.length
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <rect x="1" y="1" width={W - 2} height={H - 2} rx="1" fill="none" stroke="currentColor" strokeWidth="1.4" />
      {p.map((dr, i) => {
        const x = 2 + i * pw, cx = x + pw / 2
        return (
          <g key={i}>
            {i > 0 && <path d={`M${x} 1V${H - 1}`} stroke="currentColor" strokeWidth="1.1" />}
            {dr !== 0 && (
              <>
                <rect x={x + 1} y="2.5" width={pw - 2} height={H - 5} fill="currentColor" opacity=".16" />
                <path
                  d={`M${cx - 5 * dr} ${H / 2}H${cx + 5 * dr}M${cx + 2 * dr} ${H / 2 - 3}L${cx + 5 * dr} ${H / 2}L${cx + 2 * dr} ${H / 2 + 3}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function Segmented({ r, label, options, initial }: { r: string; label: string; options: { v: string; label: ReactNode }[]; initial: string }) {
  return (
    <div className="sp-field">
      <span className="sp-field__label">{label}</span>
      <div className="sp-seg" data-r={r} role="group" aria-label={label}>
        {options.map((o) => (
          <button key={o.v} type="button" data-v={o.v} aria-pressed={o.v === initial}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function Range({ r, label, min, max, step, value }: { r: string; label: string; min: number; max: number; step: number; value: number }) {
  return (
    <label className="sp-range">
      <span className="sp-field__label">{label}</span>
      <input type="range" data-r={r} min={min} max={max} step={step} defaultValue={value} />
      <output data-r={`${r}o`} className="num" />
    </label>
  )
}

/**
 * Steel sliding door — how the light comes in.
 * The drawing and the maths live in ./engine.ts (framework-free); this
 * component lays out the interface in the site's own design language.
 */
export default function SchuifpuiExperience({ active, variant }: ExperienceComponentProps) {
  const root = useRef<HTMLDivElement>(null)
  const api = useRef<ReturnType<typeof mountSchuifpui> | null>(null)
  const [tab, setTab] = useState<Tab>('door')

  useEffect(() => {
    const handle = mountSchuifpui(root.current!)
    api.current = handle
    // Poster captures: ?view=…&finished jumps to the end state.
    if (new URLSearchParams(location.search).has('finished')) handle.finish()
    return () => handle.dispose()
  }, [])

  useEffect(() => {
    api.current?.setActive(active)
  }, [active])

  const onTabKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    const i = TABS.findIndex((t) => t.id === tab)
    const next = TABS[(i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length].id
    setTab(next)
    root.current?.querySelector<HTMLButtonElement>(`#sp-tab-${next}`)?.focus()
  }

  return (
    <div ref={root} className={`sp sp--${variant}`}>
      <div className="sp__layout">
        <div
          className="sp-fig"
          data-r="fig"
          tabIndex={0}
          aria-label="Interactive section of a room with a steel sliding door. Left and right arrows slide the door, up and down change the time of day."
        >
          <svg data-r="svg" className="sp-fig__svg" role="img" aria-hidden="true" />
          <p className="sp-fig__hint label" data-r="hint" aria-live="polite" />
          <p className="sp-fig__spec label">
            <span data-r="vname" />
            <br />
            <span className="num" data-r="dim" />
          </p>
          <p className="sp-fig__readout num" data-r="ro" />

          <div className="sp-scrub">
            <button type="button" className="sp-scrub__play" data-r="play" aria-label="Play the before / after simulation">
              <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
                <path d="M6 4v12l10-6z" fill="currentColor" />
              </svg>
            </button>
            <span className="label">Before</span>
            <input type="range" data-r="m" min="0" max="1000" defaultValue="0" aria-label="Before or after" />
            <span className="label">After</span>
          </div>

          <button type="button" className="sp-start" data-r="start">
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
              <path d="M6 4v12l10-6z" fill="currentColor" />
            </svg>
            Replace the facade
          </button>
        </div>

        <aside className="sp-panel" aria-label="Controls">
          <div className="sp-tabs" role="tablist" aria-label="Controls" onKeyDown={onTabKey}>
            {TABS.map((t) => (
              <button
                key={t.id}
                id={`sp-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                aria-controls={`sp-pane-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="sp-pane" id="sp-pane-door" role="tabpanel" aria-labelledby="sp-tab-door" hidden={tab !== 'door'}>
            <div className="sp-field">
              <span className="sp-field__label">Configuration</span>
              <div className="sp-variants" data-r="variant" role="group" aria-label="Configuration">
                {VARIANTS.map((v) => (
                  <button key={v.id} type="button" data-v={v.id} aria-pressed={v.id === '3m'} aria-label={`${v.name} sliding`}>
                    <VariantIcon p={v.p} />
                    {v.name}
                    <span>max {v.max} m</span>
                  </button>
                ))}
              </div>
              <p className="sp-note" data-r="price" />
            </div>
            <Range r="w" label="Width" min={2} max={6} step={0.05} value={4} />
            <Range r="h" label="Height" min={2} max={2.8} step={0.05} value={2.4} />
            <Range r="o" label="Open" min={0} max={1} step={0.01} value={0} />
            <Segmented
              r="glass"
              label="Glass"
              initial="0"
              options={[
                { v: '0', label: 'HR++ double' },
                { v: '1', label: 'HR+++ triple' },
              ]}
            />
            <Segmented
              r="colour"
              label="Finish"
              initial="0"
              options={COLOURS.map((c, i) => ({
                v: String(i),
                label: (
                  <>
                    <i className="sp-swatch" style={{ background: c.f }} />
                    {c.name[0].toUpperCase() + c.name.slice(1)}
                  </>
                ),
              }))}
            />
          </div>

          <div className="sp-pane" id="sp-pane-sun" role="tabpanel" aria-labelledby="sp-tab-sun" hidden={tab !== 'sun'}>
            <Range r="t" label="Time" min={5} max={22} step={0.25} value={15.5} />
            <Segmented
              r="season"
              label="Date"
              initial="1"
              options={[
                { v: '0', label: '21 Dec' },
                { v: '1', label: '21 Mar' },
                { v: '2', label: '21 Jun' },
              ]}
            />
            <Segmented
              r="facing"
              label="Facade faces"
              initial="2"
              options={[
                { v: '0', label: 'North' },
                { v: '1', label: 'East' },
                { v: '2', label: 'South' },
                { v: '3', label: 'West' },
              ]}
            />
            <p className="sp-note num" data-r="sunline" />
          </div>

          <div className="sp-pane" id="sp-pane-compare" role="tabpanel" aria-labelledby="sp-tab-compare" hidden={tab !== 'compare'}>
            <p className="sp-factor">
              <b className="num" data-r="factor">
                ×3
              </b>
              <span>more daylight in the room, at this moment</span>
            </p>
            <div data-r="bars" />
            <div className="sp-detail">
              <p className="label label--ink">Detail A · bottom rail</p>
              <svg data-r="detail" aria-hidden="true" />
              <ol data-r="detailList" />
            </div>
          </div>

          <div className="sp-pane sp-method" id="sp-pane-method" role="tabpanel" aria-labelledby="sp-tab-method" hidden={tab !== 'method'}>
            <p>
              <span className="sp-key" style={{ background: '#ffe3a8' }} />
              <b>Sun patch</b> is direct sunlight through the glass onto floor and side wall. Every steel profile casts a thin
              shadow line; where two panes overlap the light is weaker.
            </p>
            <p>
              <b>Daylight factor</b> is the average share of outdoor light that reaches the room, sun or no sun. Calculated with
              the BRE formula: light transmittance 79% (HR++) or 71% (HR+++) per pane, visible sky angle 80°, mean reflectance
              0.5.
            </p>
            <p>
              <b>Sample room</b> of 7.2 × 5.0 × 3.0 m at 52° north. The existing facade has a half-glazed door and a 1.8 m window.
              The sun position is calculated for the Netherlands. Results are indicative, not a daylight calculation for a
              building permit.
            </p>
            <p>
              <b>Configurations</b>, maximum widths and starting prices follow the manufacturer’s published steel-look range. Profile sizes are
              assumptions.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
