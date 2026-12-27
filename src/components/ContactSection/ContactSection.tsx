import { useState } from 'react'
import { mailtoHref, siteConfig } from '../../data/siteConfig'
import './ContactSection.css'

/** The one place that asks for contact, with the one red button of the page. */
export function ContactSection() {
  const { email, linkedin } = siteConfig
  const [copied, setCopied] = useState(false)

  // For people whose phone or computer has no mail app set up.
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      window.location.href = mailtoHref()
    }
  }

  return (
    <section id="contact" className="section contact" tabIndex={-1} aria-labelledby="contact-title">
      <h2 id="contact-title" className="contact__title">
        Wat maak jij?
      </h2>
      <div className="contact__body">
        <p>
          Stuur me een foto van je product en vertel waar klanten op afhaken. Je krijgt gratis een schets terug van wat ik
          open zou maken. Daarna beslis je of je verder wilt.
        </p>
        {email && (
          <>
            <a className="btn btn--contact" href={mailtoHref()}>
              Vraag je gratis schets
            </a>
            <p className="contact__other">
              {email}{' '}
              <button type="button" className="link" onClick={copy} aria-live="polite">
                {copied ? 'Gekopieerd' : 'Kopieer adres'}
              </button>
            </p>
          </>
        )}
        {linkedin && (
          <p className="contact__other">
            <a className="link" href={linkedin} target="_blank" rel="noreferrer">
              Bekijk mijn LinkedIn
            </a>
          </p>
        )}
      </div>
    </section>
  )
}
