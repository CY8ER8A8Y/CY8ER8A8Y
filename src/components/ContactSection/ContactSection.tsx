import { siteConfig } from '../../data/siteConfig'
import { ScanRule } from '../Scanner/Scanner'
import './ContactSection.css'

export function ContactSection() {
  const { email, linkedin } = siteConfig
  return (
    <section id="contact" className="section contact" tabIndex={-1} aria-labelledby="contact-title">
      <div className="section__index reveal">
        <span className="label label--ink">05</span>
        <span className="label">Contact</span>
      </div>

      <ScanRule className="contact__rule reveal" />
      <h2 id="contact-title" className="contact__title reveal">
        Iets dat het
        <br />
        <em>openmaken waard is?</em>
      </h2>

      <div className="contact__grid">
        <p className="contact__copy reveal">
          Een product, systeem of idee dat meer verdient dan een stilstaande prent? Dan maak ik het interactief. Een
          half uitgewerkt idee is ook welkom; daar begint het meeste vakwerk.
        </p>

        <ul className="contact__links reveal" style={{ ['--reveal-delay' as string]: '120ms' }}>
          <li>
            <span className="label">E-mail</span>
            {email ? (
              <a className="contact__link" href={`mailto:${email}`}>
                {email.split('@')[0]}
                <wbr />@{email.split('@')[1]}
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="contact__pending">E-mailadres volgt binnenkort</span>
            )}
          </li>
          <li>
            <span className="label">LinkedIn</span>
            {linkedin ? (
              <a className="contact__link" href={linkedin} target="_blank" rel="noreferrer">
                Verbind op LinkedIn
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span className="contact__pending">Profiellink volgt binnenkort</span>
            )}
          </li>
        </ul>
      </div>
      {import.meta.env.DEV && (!email || !linkedin) && (
        <p className="contact__dev label">Ontwikkelnotitie — vul e-mail en LinkedIn in via src/data/siteConfig.ts</p>
      )}
    </section>
  )
}
