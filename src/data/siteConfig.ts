/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIGURATION
 *  Everything personal lives here: contact details, domain,
 *  SEO text and which project appears in the hero.
 *
 *  Empty strings are intentional. When `email` or `linkedin`
 *  is empty, the site shows a quiet "coming soon" line instead
 *  of a fake link. Fill them in and the links appear.
 * ─────────────────────────────────────────────────────────────
 */
export const siteConfig = {
  /** Brand / wordmark. */
  name: 'WEN',
  /** Person name used in copy ("I'm Wen."). */
  personName: 'Wen',

  /** Public domain, without trailing slash. Used for canonical + social tags. */
  domain: 'https://example.com',

  /** e.g. 'hello@yourdomain.nl' — leave empty until you have one. */
  email: '',
  /** Full LinkedIn profile URL, e.g. 'https://www.linkedin.com/in/your-handle' */
  linkedin: '',

  location: 'Netherlands',
  tagline: 'Interactive 3D for the web.',
  statement: 'I make the inside of things interactive.',

  /**
   * Portrait for the About section. Put an image in /public/images/
   * and set e.g. '/images/portrait.jpg'. Leave null to show the frame.
   */
  portrait: null as string | null,

  /** The project (by id, see src/data/projects.ts) shown live in the hero. */
  heroProjectId: 'anatomy-of-a-watch',
} as const

export type SiteConfig = typeof siteConfig
