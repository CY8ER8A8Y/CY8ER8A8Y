import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView'
import { prefersReducedMotion } from '../../hooks/useReducedMotion'
import { BrainLab } from './BrainLab'
import './Philosophy.css'
import './Brain.css'

const ALTERNATIVES = ['Beschrijf het.', 'Maak er een filmpje van.', 'Teken er nog een schema bij.']
const ANSWER = 3

export function Philosophy() {
  const ladder = useRef<HTMLOListElement>(null)
  const seen = useInView(ladder, { threshold: 0.6, once: true })
  const [mode, setMode] = useState(0)
  const touched = useRef(false)

  // First time the ladder is in view, climb it once: 01 → 04.
  useEffect(() => {
    if (!seen || touched.current) return
    if (prefersReducedMotion()) {
      setMode(ANSWER)
      return
    }
    const timers = [1, 2, 3].map((m) => window.setTimeout(() => !touched.current && setMode(m), m * 1700))
    return () => timers.forEach(clearTimeout)
  }, [seen])

  const pick = (m: number) => {
    touched.current = true
    setMode(m)
  }

  return (
    <section className="section philosophy" aria-labelledby="philosophy-title">
      <div className="section__index reveal">
        <span className="label label--ink">03</span>
        <span className="label">Opvatting</span>
      </div>

      <h2 id="philosophy-title" className="philosophy__title reveal">
        Leg het niet uit.
        <br />
        <em>Laat het ze zelf ontdekken.</em>
      </h2>

      <div className="philosophy__grid">
        <div className="philosophy__copy reveal">
          <p className="philosophy__lead">Sommige dingen laten zich slecht uitleggen.</p>
          <p>
            Een ingewikkeld mechanisme. Een product met tientallen onderdelen. Een systeem dat je van buitenaf simpelweg
            niet ziet.
          </p>
          <p>
            En dat is niet alleen een gevoel. Kies hiernaast een manier van uitleggen en kijk hieronder wat er in je
            hoofd aan het werk gaat.
          </p>
        </div>

        <ol ref={ladder} className="philosophy__ladder" aria-label="Manieren om iets uit te leggen. Kies er een om het model hieronder te veranderen.">
          {ALTERNATIVES.map((a, i) => (
            <li key={a} className="reveal" style={{ ['--reveal-delay' as string]: `${i * 120}ms` }}>
              <button type="button" aria-pressed={mode === i} onClick={() => pick(i)}>
                <span className="label">{String(i + 1).padStart(2, '0')}</span>
                <s>{a}</s>
              </button>
            </li>
          ))}
          <li className="is-answer reveal" style={{ ['--reveal-delay' as string]: '420ms' }}>
            <button type="button" aria-pressed={mode === ANSWER} onClick={() => pick(ANSWER)}>
              <span className="label">04</span>
              <span>Of laat mensen het zelf uit elkaar halen.</span>
            </button>
          </li>
        </ol>
      </div>

      <BrainLab mode={mode} />

      <p className="philosophy__close reveal">
        Ik maak interactieve 3D-ervaringen die de <em>binnenkant van dingen</em> tastbaar maken. Het oogt
        breekbaar, maar je mag er gerust aankomen.
      </p>
    </section>
  )
}
