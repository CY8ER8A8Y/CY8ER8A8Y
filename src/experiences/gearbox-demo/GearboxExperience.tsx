import { useEffect, useRef, useState } from 'react'
import type { ExperienceComponentProps } from '../types'
import { ExplodableExperience } from '../engine/ExplodableExperience'
import { GEARBOX_PARTS } from './parts'
import { GearboxModel } from './GearboxModel'
import { MODES, carrierRatio, ringRatio, type Mode } from './kinematics'
import './Gearbox.css'

const RPM = 60 / (Math.PI * 2)

function formatRatio(r: number) {
  if (Math.abs(r) < 1e-6) return 'vast'
  const inv = 1 / r
  return `1 : ${inv < 0 ? '−' : ''}${Math.abs(inv).toFixed(2).replace(/\.00$/, '').replace('.', ',')}`
}

/**
 * Demo experience: a planetary gear set. Same four parts, three behaviours.
 */
export default function GearboxExperience(props: ExperienceComponentProps) {
  const [mode, setMode] = useState<Mode>('ring-held')
  const [rpm, setRpm] = useState(14)
  const readout = useRef({ sun: 0, carrier: 0, ring: 0 })
  const els = useRef<Record<'sun' | 'carrier' | 'ring', HTMLElement | null>>({ sun: null, carrier: null, ring: null })
  const current = MODES.find((m) => m.id === mode)!
  const output = mode === 'carrier-held' ? ringRatio(mode) : carrierRatio(mode)

  // Update live readouts a few times a second without re-rendering React.
  useEffect(() => {
    if (!props.active) return
    const t = window.setInterval(() => {
      for (const k of ['sun', 'carrier', 'ring'] as const) {
        const el = els.current[k]
        if (!el) continue
        const v = readout.current[k] * RPM
        el.textContent = Math.abs(v) < 0.05 ? '0,0' : `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(1).replace('.', ',')}`
        el.dataset.dir = Math.abs(v) < 0.05 ? 'still' : v > 0 ? 'ccw' : 'cw'
      }
    }, 120)
    return () => clearInterval(t)
  }, [props.active])

  const panel = (
    <section className="gb-panel" aria-label="Bediening van de tandwielset">
      <p className="label">Vastzetten</p>
      <div className="gb-modes" role="radiogroup" aria-label="Configuratie">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            role="radio"
            aria-checked={mode === m.id}
            className={mode === m.id ? 'is-active' : ''}
            onClick={() => setMode(m.id)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <div className="gb-copy" aria-live="polite">
        <h3 className="gb-title">{current.title}</h3>
        <p className="gb-text">{current.text}</p>
      </div>
      <dl className="gb-readout">
        {(
          [
            ['sun', 'Zon · ingang'],
            ['carrier', 'Planeetdrager'],
            ['ring', 'Ringwiel'],
          ] as const
        ).map(([k, label]) => (
          <div key={k} className={current.held === k ? 'is-held' : ''}>
            <dt className="label">{label}</dt>
            <dd>
              <span ref={(el) => void (els.current[k] = el)}>0,0</span>
              <small>{current.held === k ? 'vast' : 'tpm'}</small>
            </dd>
          </div>
        ))}
      </dl>
      <div className="gb-foot">
        <label className="gb-speed">
          <span className="label">Ingaand toerental</span>
          <input
            type="range"
            min={0}
            max={40}
            step={1}
            value={rpm}
            style={{ ['--at' as string]: `${(rpm / 40) * 100}%` }}
            onChange={(e) => setRpm(Number(e.target.value))}
            aria-valuetext={`${rpm} toeren per minuut`}
          />
        </label>
        <p className="gb-ratio">
          <span className="label">Overbrenging</span>
          <strong>{formatRatio(output)}</strong>
        </p>
      </div>
    </section>
  )

  return (
    <ExplodableExperience
      {...props}
      parts={GEARBOX_PARTS}
      fit={{
        assembled: [8.2, 6.6],
        assembledPortrait: [6.6, 7],
        exploded: [8.2, 10.8],
        explodedPortrait: [6.6, 10.5],
      }}
      cameraDirection={[0.45, 0.95, 1]}
      shadowY={(exploded) => (exploded ? -3.4 : -1.4)}
      idleSway={0}
      labelLayout="sides"
      overlay={panel}
    >
      {({ motion }) => <GearboxModel mode={mode} speed={rpm / RPM} motion={motion} readout={readout} />}
    </ExplodableExperience>
  )
}
