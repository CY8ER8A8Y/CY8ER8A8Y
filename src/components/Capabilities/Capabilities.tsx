import type { ReactNode } from 'react'
import './Capabilities.css'

/* Each pictogram is plain HTML/CSS/SVG — no WebGL needed for these. */

const Cube = ({ className = '' }: { className?: string }) => (
  <div className={`cube ${className}`} aria-hidden="true">
    {['front', 'back', 'right', 'left', 'top', 'bottom'].map((f) => (
      <span key={f} className={`cube__face cube__face--${f}`} />
    ))}
  </div>
)

const pictograms: Record<string, ReactNode> = {
  explore: (
    <div className="picto picto--explore">
      <Cube className="cube--spin" />
      <svg className="picto__orbit" viewBox="0 0 200 80" aria-hidden="true">
        <ellipse cx="100" cy="40" rx="92" ry="22" />
        <path d="M168 24 178 26l-4 9" />
      </svg>
    </div>
  ),
  discover: (
    <div className="picto picto--discover">
      <Cube className="cube--still" />
      <span className="hotspot" aria-hidden="true" />
      <svg className="picto__leader" viewBox="0 0 120 60" aria-hidden="true">
        <path d="M4 56 40 20h76" />
      </svg>
      <span className="picto__tag" aria-hidden="true">
        <span />
        <span />
      </span>
    </div>
  ),
  reveal: (
    <div className="picto picto--reveal" aria-hidden="true">
      <div className="layers">
        <span className="layers__plate" />
        <span className="layers__plate layers__plate--core" />
        <span className="layers__plate" />
      </div>
    </div>
  ),
  compare: (
    <div className="picto picto--compare" aria-hidden="true">
      <div className="compare">
        <div className="compare__half compare__solid">
          <Cube className="cube--still" />
        </div>
        <div className="compare__half compare__wire">
          <Cube className="cube--still cube--wire" />
        </div>
        <span className="compare__line" />
      </div>
    </div>
  ),
  experience: (
    <div className="picto picto--experience" aria-hidden="true">
      <svg viewBox="0 0 200 140">
        <g className="gear gear--a">
          <Gear r={40} teeth={14} />
        </g>
        <g className="gear gear--b">
          <Gear r={26} teeth={9} accent />
        </g>
      </svg>
    </div>
  ),
}

function Gear({ r, teeth, accent = false }: { r: number; teeth: number; accent?: boolean }) {
  const d: string[] = []
  const rt = r + 6
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2
    const w = (Math.PI * 2) / teeth
    const pts = [
      [r, a0],
      [rt, a0 + w * 0.15],
      [rt, a0 + w * 0.45],
      [r, a0 + w * 0.6],
      [r, a0 + w],
    ]
    pts.forEach(([rad, a], k) => d.push(`${i === 0 && k === 0 ? 'M' : 'L'}${(Math.cos(a) * rad).toFixed(2)} ${(Math.sin(a) * rad).toFixed(2)}`))
  }
  return (
    <>
      <path d={d.join(' ') + 'Z'} className={accent ? 'gear__body gear__body--accent' : 'gear__body'} />
      <circle r={r * 0.32} className="gear__hub" />
    </>
  )
}

const ITEMS = [
  { id: 'explore', verb: 'Draaien', text: 'Bekijk een object van alle kanten, alsof je het in je hand hebt.' },
  { id: 'discover', verb: 'Aanklikken', text: 'Klik een onderdeel aan en lees wat het is en wat het doet.' },
  { id: 'reveal', verb: 'Openhalen', text: 'Haal de lagen eraf en zie hoe het vanbinnen werkt.' },
  { id: 'compare', verb: 'Vergelijken', text: 'Zet dicht en open, of twee uitvoeringen, naast elkaar.' },
  { id: 'experience', verb: 'Zien werken', text: 'Zie hoe een mechanisme of proces echt beweegt.' },
]

export function Capabilities() {
  return (
    <section id="capabilities" className="section capabilities" tabIndex={-1} aria-labelledby="capabilities-title">
      <div className="section__index reveal">
        <span className="label label--ink">02</span>
        <span className="label">Mogelijkheden</span>
      </div>
      <h2 id="capabilities-title" className="section-heading capabilities__title reveal">
        Wat je bezoeker <em>zelf kan doen.</em>
      </h2>
      <ol className="capabilities__list">
        {ITEMS.map((item, i) => (
          <li key={item.id} className="capability reveal" style={{ ['--reveal-delay' as string]: `${i * 90}ms` }}>
            <div className="capability__visual">{pictograms[item.id]}</div>
            <p className="label">
              <span className="label--ink">{String(i + 1).padStart(2, '0')}</span>
            </p>
            <h3 className="capability__verb">{item.verb}</h3>
            <p className="capability__text">{item.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
