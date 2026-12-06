import { siteConfig } from '../data/siteConfig'

/** Typographic wordmark. No logo — just the name, set carefully. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`} aria-label={siteConfig.name}>
      {siteConfig.name.split('').map((ch, i) => (
        <span key={i} aria-hidden="true">
          {ch}
        </span>
      ))}
    </span>
  )
}
