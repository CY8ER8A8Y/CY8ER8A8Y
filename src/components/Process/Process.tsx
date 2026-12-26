import './Process.css'

const ACTIONS = [
  { verb: 'Draaien', text: 'Je klant bekijkt het product van alle kanten.' },
  { verb: 'Opentrekken', text: 'De onderdelen komen los en laten zien wat waar zit.' },
  { verb: 'Aanklikken', text: 'Elk onderdeel vertelt wat het is en wat het doet.' },
  { verb: 'Vergelijken', text: 'Voor en na, of twee uitvoeringen, in hetzelfde beeld.' },
  { verb: 'Laten lopen', text: 'Tandwielen draaien, stroom loopt, de zon verschuift.' },
]

const STEPS = [
  {
    title: 'Je laat me zien wat je maakt',
    text: 'Ik wil weten hoe het werkt, wie het koopt en bij welke vraag je klanten nu afhaken. Tekeningen, foto’s en een exemplaar om uit elkaar te halen helpen allemaal.',
  },
  {
    title: 'We kiezen wat er open moet',
    text: 'Samen lopen we de onderdelen langs. Wat je klant helpt beslissen komt in het model, de rest laat ik weg.',
  },
  {
    title: 'Ik bouw het model',
    text: 'Ik teken elk onderdeel, laat het bewegen zoals in het echt en zet het klaar voor je website. Je klant hoeft niets te installeren.',
  },
]

/** What a client's visitor can do with a model, and how a project runs. */
export function Process() {
  return (
    <>
      <section className="section can" aria-labelledby="can-title">
        <h2 id="can-title" className="can__title">
          Wat je klant met zo’n model doet
        </h2>
        <dl className="can__list">
          {ACTIONS.map((a) => (
            <div key={a.verb}>
              <dt>{a.verb}</dt>
              <dd>{a.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="werkwijze" className="section process" tabIndex={-1} aria-labelledby="process-title">
        <h2 id="process-title" className="section-heading">
          Zo maak ik jouw model
        </h2>
        <ol className="process__steps">
          {STEPS.map((s) => (
            <li key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
