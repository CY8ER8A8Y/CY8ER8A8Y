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
  name: 'Uitmekaar',
  /** Pay-off. Used as the hero heading and in the footer. */
  tagline: 'Laag voor laag.',
  /** Person name used in copy ("Ik ben Wen."). */
  personName: 'Wen',

  /** Public domain, without trailing slash. Used for canonical + social tags. */
  domain: 'https://uitmekaar.nl',

  /** e.g. 'hello@yourdomain.nl' — leave empty until you have one. */
  email: 'wenyaovanwieringen@gmail.com',
  /** Full LinkedIn profile URL, e.g. 'https://www.linkedin.com/in/your-handle' */
  linkedin: 'https://nl.linkedin.com/in/wen-van-wieringen-690740133',

  location: 'Nederland',

  /**
   * Legal details for the footer, as registered at the KvK. The line
   * "Uitmekaar is een handelsnaam van …" only appears once `kvk` is filled in;
   * `btw` and `address` are added to it when present. Never put in
   * placeholder numbers.
   */
  legal: {
    /** Registered business name. */
    name: '555 Studios',
    /** KvK number, e.g. '12345678'. */
    kvk: '',
    /** VAT ID (btw-identificatienummer), e.g. 'NL000000000B01'. */
    btw: '',
    /** Registered address, e.g. 'Straat 1, 1234 AB Plaats'. Leave '' if it is a home address you would rather keep off the site and the KvK shields it. */
    address: '',
  },
  statement: 'Ik maak de binnenkant van dingen interactief.',

  /**
   * Portrait for the About section. Put an image in /public/images/
   * and set e.g. '/images/portrait.jpg'. Leave null to show the frame.
   */
  portrait: null as string | null,

  /** The project (by id, see src/data/projects.ts) shown live in the hero. */
  heroProjectId: 'anatomy-of-a-watch',
} as const

export type SiteConfig = typeof siteConfig
