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
  name: 'BLOW IT UP',
  /** Hero heading. */
  tagline: 'Jouw product zit slim in elkaar. Ik zorg dat iedereen dat in één oogopslag ziet.',
  /** Short line in the footer. */
  footerLine: 'De binnenkant van je product, helder in beeld.',
  /** Person name used in copy ("Ik ben Wen."). */
  personName: 'Wen',

  /** Public domain, without trailing slash. Used for canonical + social tags. */
  domain: 'https://blowitup.nl',

  /** e.g. 'hello@yourdomain.nl' — leave empty until you have one. */
  email: 'wenyaovanwieringen@gmail.com',
  /** Full LinkedIn profile URL, e.g. 'https://www.linkedin.com/in/your-handle' */
  linkedin: 'https://nl.linkedin.com/in/wen-van-wieringen-690740133',

  location: 'Nederland',

  /**
   * Legal details for the footer, as registered at the KvK. The line
   * "BLOW IT UP is een handelsnaam van …" only appears once `kvk` is filled in;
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
  statement:
    'Geen dikke handleidingen of eindeloze verkoopgesprekken. BLOW IT UP haalt complexe producten visueel open, zodat de binnenkant voor zichzelf spreekt.',

  /**
   * Portrait for the About section. Put an image in /public/images/
   * and set e.g. '/images/portrait.jpg'. Leave null to show the frame.
   */
  portrait: '/images/wen-portrait.jpg' as string | null,
  /** Small square crop of the portrait, used next to contact buttons. */
  avatar: '/images/wen-avatar.jpg' as string | null,

  /** The project (by id, see src/data/projects.ts) shown live in the hero. */
  heroProjectId: 'anatomy-of-a-watch',
} as const

export type SiteConfig = typeof siteConfig

/**
 * A mailto link with a short, pre-filled outline, so nobody has to start
 * from an empty e-mail. Returns '' when no address is set.
 */
export function mailtoHref(subject = 'Mijn product, laag voor laag') {
  if (!siteConfig.email) return ''
  const body = [
    `Hoi ${siteConfig.personName},`,
    '',
    'Wat ik maak:',
    '',
    'Waar klanten nu op afhaken:',
    '',
    'Link naar het product (als die er is):',
    '',
  ].join('\n')
  return `mailto:${siteConfig.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
}
