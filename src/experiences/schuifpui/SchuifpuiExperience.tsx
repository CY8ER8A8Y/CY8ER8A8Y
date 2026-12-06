import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { ExperienceComponentProps } from '../types'
import { COLOURS, VARIANTS, mountSchuifpui } from './engine'
import './Schuifpui.css'

const TABS = [
  { id: 'door', label: 'Pui' },
  { id: 'sun', label: 'Zon' },
  { id: 'compare', label: 'Voor / na' },
  { id: 'method', label: 'Methode' },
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
          aria-label="Interactieve doorsnede van een kamer met een stalen schuifpui. Pijltjes links en rechts schuiven de pui, omhoog en omlaag veranderen het tijdstip."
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
            <button type="button" className="sp-scrub__play" data-r="play" aria-label="Speel de voor-/na-simulatie af">
              <svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true">
                <path d="M6 4v12l10-6z" fill="currentColor" />
              </svg>
            </button>
            <span className="label">Voor</span>
            <input type="range" data-r="m" min="0" max="1000" defaultValue="0" aria-label="Voor of na" />
            <span className="label">Na</span>
          </div>

          <button type="button" className="sp-start" data-r="start">
            <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
              <path d="M6 4v12l10-6z" fill="currentColor" />
            </svg>
            Vervang de gevel
          </button>
        </div>

        <aside className="sp-panel" aria-label="Bediening">
          <div className="sp-tabs" role="tablist" aria-label="Bediening" onKeyDown={onTabKey}>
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
              <span className="sp-field__label">Uitvoering</span>
              <div className="sp-variants" data-r="variant" role="group" aria-label="Uitvoering">
                {VARIANTS.map((v) => (
                  <button key={v.id} type="button" data-v={v.id} aria-pressed={v.id === '3m'} aria-label={`${v.name} schuivend`}>
                    <VariantIcon p={v.p} />
                    {v.name}
                    <span>max. {v.max} m</span>
                  </button>
                ))}
              </div>
              <p className="sp-note" data-r="price" />
            </div>
            <Range r="w" label="Breedte" min={2} max={6} step={0.05} value={4} />
            <Range r="h" label="Hoogte" min={2} max={2.8} step={0.05} value={2.4} />
            <Range r="o" label="Open" min={0} max={1} step={0.01} value={0} />
            <Segmented
              r="glass"
              label="Glas"
              initial="0"
              options={[
                { v: '0', label: 'HR++ dubbel' },
                { v: '1', label: 'HR+++ triple' },
              ]}
            />
            <Segmented
              r="colour"
              label="Kleur"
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
            <Range r="t" label="Tijd" min={5} max={22} step={0.25} value={15.5} />
            <Segmented
              r="season"
              label="Datum"
              initial="1"
              options={[
                { v: '0', label: '21 dec' },
                { v: '1', label: '21 mrt' },
                { v: '2', label: '21 jun' },
              ]}
            />
            <Segmented
              r="facing"
              label="Ligging van de gevel"
              initial="2"
              options={[
                { v: '0', label: 'Noord' },
                { v: '1', label: 'Oost' },
                { v: '2', label: 'Zuid' },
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
              <span>meer daglicht in de kamer, op dit moment</span>
            </p>
            <div data-r="bars" />
            <div className="sp-detail">
              <p className="label label--ink">Detail A · onderrail</p>
              <svg data-r="detail" aria-hidden="true" />
              <ol data-r="detailList" />
            </div>
          </div>

          <div className="sp-pane sp-method" id="sp-pane-method" role="tabpanel" aria-labelledby="sp-tab-method" hidden={tab !== 'method'}>
            <p>
              <span className="sp-key" style={{ background: '#ffe3a8' }} />
              <b>Zonnevlek</b> is direct zonlicht dat door het glas op de vloer en de zijwand valt. Elk stalen profiel werpt een
              dunne schaduwlijn; waar twee ruiten overlappen is het licht zwakker.
            </p>
            <p>
              <b>Daglichtfactor</b> is het gemiddelde deel van het buitenlicht dat de kamer bereikt, met of zonder zon. Berekend
              met de BRE-formule: lichttoetreding 79% (HR++) of 71% (HR+++) per ruit, zichtbare hemelhoek 80°, gemiddelde
              reflectie 0,5.
            </p>
            <p>
              <b>Voorbeeldkamer</b> van 7,2 × 5,0 × 3,0 m op 52° noorderbreedte. De bestaande gevel heeft een half beglaasde deur
              en een raam van 1,8 m. De zonnestand is berekend voor Nederland. De uitkomsten zijn indicatief, geen
              daglichtberekening voor een omgevingsvergunning.
            </p>
            <p>
              <b>Uitvoeringen</b>, maximale breedtes en vanafprijzen volgen het gepubliceerde stalen-look-assortiment van de fabrikant.
              De profielmaten zijn aannames.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
