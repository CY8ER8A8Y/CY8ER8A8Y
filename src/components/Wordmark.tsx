import { siteConfig } from '../data/siteConfig'

/** Typographic wordmark. No logo — just the name, set carefully, in small caps. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`} aria-label={siteConfig.name}>
      {siteConfig.name
        .toUpperCase()
        .split(' ')
        .map((word, i) => (
          <span key={i} aria-hidden="true">
            {word}
          </span>
        ))}
    </span>
  )
}
