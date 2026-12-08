import { useState } from 'react'
import { mailtoHref, siteConfig } from '../../data/siteConfig'
import './ContactCta.css'

/**
 * The one next step, in the same form everywhere: a face, one short line
 * and a button that opens an e-mail with a ready outline. A second button
 * copies the address for people whose phone has no mail app set up.
 */
export function ContactCta({
  lead,
  subject,
  className = '',
}: {
  lead: string
  subject?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)
  const href = mailtoHref(subject)
  if (!href) return null

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2400)
    } catch {
      window.location.href = href
    }
  }

  return (
    <div className={`cta ${className}`}>
      <div className="cta__who">
        {siteConfig.avatar && (
          <img className="cta__avatar" src={siteConfig.avatar} alt="" width={56} height={56} loading="lazy" decoding="async" />
        )}
        <p className="cta__lead">
          {lead}
          <span className="cta__sub">Je mailt rechtstreeks met {siteConfig.personName}, de maker zelf.</span>
        </p>
      </div>
      <div className="cta__actions">
        <a className="hw-btn hw-btn--primary cta__main" href={href}>
          Vertel me wat je maakt
          <span aria-hidden="true">→</span>
        </a>
        <button type="button" className="hw-btn cta__copy" onClick={copy} aria-live="polite">
          {copied ? 'Gekopieerd' : 'Kopieer e-mailadres'}
        </button>
      </div>
    </div>
  )
}
