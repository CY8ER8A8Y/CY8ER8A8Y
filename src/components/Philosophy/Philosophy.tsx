import './Philosophy.css'

const ALTERNATIVES = ['Describe it.', 'Show a video.', 'Add another diagram.']

export function Philosophy() {
  return (
    <section className="section philosophy" aria-labelledby="philosophy-title">
      <div className="section__index reveal">
        <span className="label label--ink">03</span>
        <span className="label">Philosophy</span>
      </div>

      <h2 id="philosophy-title" className="philosophy__title reveal">
        Don’t just explain it.
        <br />
        <em>Let people explore it.</em>
      </h2>

      <div className="philosophy__grid">
        <div className="philosophy__copy reveal">
          <p className="philosophy__lead">Some things are difficult to explain.</p>
          <p>
            A complicated mechanism. A product with dozens of components. A system that is impossible to see from the
            outside.
          </p>
        </div>

        <ol className="philosophy__ladder" aria-label="Ways to explain something">
          {ALTERNATIVES.map((a, i) => (
            <li key={a} className="reveal" style={{ ['--reveal-delay' as string]: `${i * 120}ms` }}>
              <span className="label">{String(i + 1).padStart(2, '0')}</span>
              <s>{a}</s>
            </li>
          ))}
          <li className="is-answer reveal" style={{ ['--reveal-delay' as string]: '420ms' }}>
            <span className="label">04</span>
            <span>Or let people explore it themselves.</span>
          </li>
        </ol>
      </div>

      <p className="philosophy__close reveal">
        I make interactive 3D experiences that make the <em>inside of things</em> tangible.
      </p>
    </section>
  )
}
