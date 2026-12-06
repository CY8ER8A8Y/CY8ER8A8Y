import './Philosophy.css'

const ALTERNATIVES = ['Beschrijf het.', 'Maak er een filmpje van.', 'Teken er nog een schema bij.']

export function Philosophy() {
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
        </div>

        <ol className="philosophy__ladder" aria-label="Manieren om iets uit te leggen">
          {ALTERNATIVES.map((a, i) => (
            <li key={a} className="reveal" style={{ ['--reveal-delay' as string]: `${i * 120}ms` }}>
              <span className="label">{String(i + 1).padStart(2, '0')}</span>
              <s>{a}</s>
            </li>
          ))}
          <li className="is-answer reveal" style={{ ['--reveal-delay' as string]: '420ms' }}>
            <span className="label">04</span>
            <span>Of laat mensen het zelf uit elkaar halen.</span>
          </li>
        </ol>
      </div>

      <p className="philosophy__close reveal">
        Ik maak interactieve 3D-ervaringen die de <em>binnenkant van dingen</em> tastbaar maken. Het oogt
        breekbaar, maar je mag er gerust aankomen.
      </p>
    </section>
  )
}
