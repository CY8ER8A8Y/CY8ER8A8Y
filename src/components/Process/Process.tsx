import { ScanMark } from '../Scanner/Scanner'
import { ContactCta } from '../ContactCta/ContactCta'
import './Process.css'

const STEPS = [
  {
    n: '01',
    label: 'Stap 01 // Gesprek',
    title: 'Kennismaken met je product',
    text: 'We beginnen met een goed gesprek. Ik duik in jullie product of dienst om te snappen hoe het werkt, voor wie het bedoeld is en waar klanten nu vaak nog op afhaken.',
  },
  {
    n: '02',
    label: 'Stap 02 // Selectie',
    title: 'Bepalen wat zichtbaar wordt',
    text: 'Samen lopen we alles tot in detail door: welke onderdelen moeten in de exploded view naar voren komen, en wat kunnen we juist weglaten? Door te schrappen wat niet nodig is, wordt het verhaal in één oogopslag helder.',
  },
  {
    n: '03',
    label: 'Stap 03 // Productie & web',
    title: '3D bouwen en interactief maken',
    text: 'Daarna duik ik mijn 3D-programma in. Ik bouw het model tot op het kleinste onderdeel op en maak het vervolgens interactief voor het web, zodat bezoekers op jouw site zelf lagen kunnen openen en bekijken.',
  },
]

/** How a project runs: three steps in a ruled grid. */
export function Process() {
  return (
    <section id="werkwijze" className="section process" tabIndex={-1} aria-labelledby="process-title">
      <div className="section__index reveal">
        <span className="label label--ink">03</span>
        <span className="label">Werkwijze // 03 stappen</span>
      </div>

      <header className="process__head">
        <h2 id="process-title" className="section-heading reveal">
          Zo halen we jouw product <em>uit elkaar.</em>
        </h2>
        <p className="process__intro reveal" style={{ ['--reveal-delay' as string]: '120ms' }}>
          Geen langdradig traject. We kijken eerst wat er echt toe doet, bepalen wat weg kan en bouwen daarna een
          interactief 3D-beeld dat direct op je website werkt.
        </p>
      </header>

      <ol className="process__steps">
        {STEPS.map((s, i) => (
          <li key={s.n} className="process__step reveal" style={{ ['--reveal-delay' as string]: `${i * 90}ms` }}>
            <p className="process__label label">
              <ScanMark />
              {s.label}
            </p>
            <span className="process__n" aria-hidden="true">
              {s.n}
            </span>
            <h3 className="process__title">{s.title}</h3>
            <p className="process__text">{s.text}</p>
          </li>
        ))}
      </ol>

      <ContactCta
        className="process__cta reveal"
        lead="Stap 01 is een gewoon gesprek over je product."
        subject="Kennismaken over mijn product"
      />
    </section>
  )
}
