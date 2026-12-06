import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView'
import { prefersReducedMotion } from '../../hooks/useReducedMotion'
import { BrainLab } from './BrainLab'
import './Philosophy.css'
import './Brain.css'

const SCENARIOS = [
  { title: 'Alleen tekst', sub: 'Een beschrijving van je product.' },
  { title: "Productfoto's met tekst", sub: 'De gewone productpagina.', tag: 'Meest gebruikt' },
  { title: 'Een productvideo', sub: 'Je product in beweging, jij bepaalt het tempo.' },
  { title: 'Laat ze het zelf uit elkaar halen', sub: 'Interactief 3D. Dit is wat ik maak.' },
]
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
          <p>Kies een scenario: hoe laat jij je product nu zien? Daaronder zie je wat er in het hoofd van je klant gebeurt.</p>
        </div>

        <div className="philosophy__picker">
          <p className="philosophy__pick label reveal" id="scenario-label">
            Vier scenario's · tik er een aan
          </p>
          <ol ref={ladder} className="philosophy__ladder" aria-labelledby="scenario-label">
            {SCENARIOS.map((s, i) => (
              <li
                key={s.title}
                className={`reveal${i === ANSWER ? ' is-answer' : ''}`}
                style={{ ['--reveal-delay' as string]: `${i * 110}ms` }}
              >
                <button type="button" aria-pressed={mode === i} onClick={() => pick(i)}>
                  <span className="philosophy__radio" aria-hidden="true" />
                  <span className="label philosophy__no">{String(i + 1).padStart(2, '0')}</span>
                  <span className="philosophy__scenario">
                    <span className="philosophy__stitle">
                      {s.title}
                      {s.tag && <span className="philosophy__tag label">{s.tag}</span>}
                    </span>
                    <span className="philosophy__sub">{s.sub}</span>
                  </span>
                  <span className="philosophy__seen label" aria-hidden="true">
                    In beeld ↓
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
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
        <p className="label">Mijn missie</p>
        <p className="philosophy__mission">
          De afstand tussen product en klant <em>digitaal verkleinen.</em>
        </p>
        <p className="philosophy__honest">
          Niets gaat boven het echte product in je handen, of een goed gesprek in de showroom. Dat wil ik niet
          vervangen. Ik zorg dat je klant online al zo dichtbij komt, dat hij die afspraak ook echt wil maken, en
          weet wat hij komt vasthouden.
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
