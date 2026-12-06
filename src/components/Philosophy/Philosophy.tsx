import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView'
import { prefersReducedMotion } from '../../hooks/useReducedMotion'
import { BrainLab } from './BrainLab'
import './Philosophy.css'
import './Brain.css'

const ALTERNATIVES = ['Beschrijf het.', 'Maak er een filmpje van.', 'Teken er nog een schema bij.']
const ANSWER = 3

const STEPS = [
  {
    title: 'Ze snappen het.',
    text: 'Zelf draaien en openmaken zet de gebieden voor ruimte en beweging aan het werk. Wie iets met eigen handen heeft verkend, redeneert er later beter over en herkent het sneller terug.',
    src: 'Kontra e.a. 2015 · Harman e.a. 1999',
  },
  {
    title: 'Ze onthouden het.',
    text: 'Wie zelf bepaalt wat hij bekijkt, onthoudt meer: wat er zit én waar. Nieuwsgierigheid helpt daarbij nog een handje. Zo blijft jouw product hangen terwijl ze verder vergelijken.',
    src: 'Voss e.a. 2011 · Gruber e.a. 2014',
  },
  {
    title: 'Ze willen het hebben.',
    text: 'Aanraken, ook met een vinger op een scherm, geeft een gevoel van eigendom. Wat al een beetje van jou voelt, waardeer je hoger. En een product waarmee je iets kunt doen, verhoogt de koopintentie.',
    src: 'Peck & Shu 2009 · Brasel & Gips 2014 · Schlosser 2003',
  },
]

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
          <p className="philosophy__lead">Een klant koopt wat hij snapt, onthoudt en al een beetje voelt als zijn eigen.</p>
          <p>
            Tekst en foto's spreken maar een paar hersengebieden aan. Een product dat je zelf kunt draaien, openen en uit
            elkaar halen, zet er veel meer aan het werk.
          </p>
          <p>Kies hiernaast hoe jij je product nu laat zien, en kijk wat er in het hoofd van je klant gebeurt.</p>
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

      <div className="sales">
        <h3 className="sales__title reveal">
          Van brein <em>naar kassa.</em>
        </h3>
        <ol className="sales__steps">
          {STEPS.map((s, i) => (
            <li key={s.title} className="reveal" style={{ ['--reveal-delay' as string]: `${i * 120}ms` }}>
              <span className="sales__num">{['I', 'II', 'III'][i]}</span>
              <h4>{s.title}</h4>
              <p>{s.text}</p>
              <p className="sales__src label">{s.src}</p>
            </li>
          ))}
        </ol>
        <p className="sales__note reveal">
          Geen omzetgarantie, wel onderzoek dat steeds dezelfde kant op wijst: wat je klant zelf kan bedienen, snapt hij
          beter, onthoudt hij langer en wil hij eerder hebben.
        </p>
      </div>

      <div className="philosophy__close reveal">
        <p>
          Ik maak interactieve 3D-ervaringen die de <em>binnenkant van jouw product</em> tastbaar maken. Het oogt
          breekbaar, maar je klant mag er gerust aankomen.
        </p>
        <button
          type="button"
          className="philosophy__cta"
          onClick={() => {
            const el = document.getElementById('contact')
            el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
            el?.focus({ preventScroll: true })
          }}
        >
          Laat je product openmaken <span aria-hidden="true">→</span>
        </button>
      </div>
    </section>
  )
}
