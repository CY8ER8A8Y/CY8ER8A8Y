import { siteConfig } from '../../data/siteConfig'
import './Faq.css'

const QUESTIONS = [
  {
    q: 'Wat kost het?',
    a: `Vanaf € ${siteConfig.priceFrom} excl. btw. De prijs hangt af van het aantal onderdelen en van wat het model moet kunnen.`,
  },
  {
    q: 'Hoe lang duurt het?',
    a: 'Reken voor een eenvoudig model op ongeveer een dag werk. Daarna werk ik het bij en verwerk ik je feedback.',
  },
  {
    q: 'Hoe begin ik?',
    a: 'Met een gratis schets. Je stuurt een foto van je product en ik laat zien wat ik open zou maken.',
  },
  {
    q: 'Zet jij het op mijn website?',
    a: 'Nee. Ik lever het model klaar voor je website. Jij of je webbouwer plaatst het.',
  },
  {
    q: 'Moet mijn klant iets installeren?',
    a: 'Nee. Het model draait in de browser, op computer, tablet en telefoon.',
  },
]

/** The questions a buyer has before they write: price, time, first step. */
export function Faq() {
  return (
    <section id="vragen" className="section faq" tabIndex={-1} aria-labelledby="faq-title">
      <h2 id="faq-title" className="section-heading">
        Vragen
      </h2>
      <dl className="faq__list">
        {QUESTIONS.map((x) => (
          <div key={x.q}>
            <dt>{x.q}</dt>
            <dd>{x.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
