import { siteConfig } from '../../data/siteConfig'
import './About.css'

export function About() {
  return (
    <section id="about" className="section about" tabIndex={-1} aria-labelledby="about-title">
      <div className="section__index reveal">
        <span className="label label--ink">04</span>
        <span className="label">About</span>
      </div>

      <div className="about__grid">
        <figure className="about__portrait reveal">
          {siteConfig.portrait ? (
            <img src={siteConfig.portrait} alt={`Portrait of ${siteConfig.personName}`} loading="lazy" decoding="async" />
          ) : (
            <div className="about__placeholder" aria-hidden="true">
              <span className="about__crop about__crop--tl" />
              <span className="about__crop about__crop--tr" />
              <span className="about__crop about__crop--bl" />
              <span className="about__crop about__crop--br" />
              <span className="label">{siteConfig.personName}</span>
            </div>
          )}
          <figcaption className="label">
            {siteConfig.personName} — {siteConfig.location}
          </figcaption>
        </figure>

        <div className="about__text">
          <h2 id="about-title" className="about__lead reveal">
            I’m {siteConfig.personName}. An independent creative based in the {siteConfig.location}.
          </h2>
          <div className="about__body reveal" style={{ ['--reveal-delay' as string]: '120ms' }}>
            <p>
              I focus on one thing: <strong>interactive 3D experiences for the web.</strong>
            </p>
            <p>
              I like taking things apart, understanding how they work and turning that complexity into something people
              can explore.
            </p>
            <p className="about__sign">No big agency. No unnecessary layers. Just me, making interactive 3D.</p>
          </div>

          <dl className="about__facts reveal" style={{ ['--reveal-delay' as string]: '200ms' }}>
            <div>
              <dt className="label">Based</dt>
              <dd>{siteConfig.location}</dd>
            </div>
            <div>
              <dt className="label">Focus</dt>
              <dd>Interactive 3D for the web</dd>
            </div>
            <div>
              <dt className="label">Works</dt>
              <dd>Independently, directly with you</dd>
            </div>
            <div>
              <dt className="label">Runs in</dt>
              <dd>The browser — no apps, no plugins</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  )
}
