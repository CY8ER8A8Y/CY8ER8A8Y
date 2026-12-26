import { siteConfig } from '../data/siteConfig'

/** The name in the heading type. No logo. */
export function Wordmark() {
  return <span className="wordmark">{siteConfig.name}</span>
}
