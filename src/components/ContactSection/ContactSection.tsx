import { siteConfig } from '../../data/siteConfig'
import { Sprig } from '../Delft/Delft'
import './ContactSection.css'

export function ContactSection() {
  const { email, linkedin } = siteConfig
  return (
    <section id="contact" className="section contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="section__index reveal">
        <span className="label label--ink">05</span>
        <span className="label">Contact</span>
      </div>

      <Sprig className="contact__sprig reveal" />
      <h2 id="contact-title" className="contact__title reveal">
        Have something
        <br />
        worth <em>exploring?</em>
      </h2>

      <div className="contact__grid">
        <p className="contact__copy reveal">
          Have a product, system or idea that deserves more than a static image? Let’s make it interactive.
        </p>

        <ul className="contact__links reveal" style={{ ['--reveal-delay' as string]: '120ms' }}>
          <li>
            <span className="label">Email</span>
            {email ? (
              <a className="contact__link" href={`mailto:${email}`}>
                {email}
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="contact__pending">Email address coming soon</span>
            )}
          </li>
          <li>
            <span className="label">LinkedIn</span>
            {linkedin ? (
              <a className="contact__link" href={linkedin} target="_blank" rel="noreferrer">
                Connect on LinkedIn
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="contact__pending">Profile link coming soon</span>
            )}
          </li>
        </ul>
      </div>
      {import.meta.env.DEV && (!email || !linkedin) && (
        <p className="contact__dev label">Dev note — set email and LinkedIn in src/data/siteConfig.ts</p>
      )}
    </section>
  )
}
