export interface Review {
  quote: string
  name: string
  /** Role and company, e.g. 'Verkoopleider, Bedrijf BV'. */
  role: string
}

/**
 * Real reviews from real clients, with their permission. The block on the
 * homepage stays hidden while this list is empty or still holds a
 * [PLACEHOLDER], so nothing unfinished can go live.
 */
export const reviews: Review[] = [
  { quote: '[PLACEHOLDER] citaat van een opdrachtgever', name: '[PLACEHOLDER] naam', role: '[PLACEHOLDER] functie, bedrijf' },
]

export const publishedReviews = reviews.filter((r) => !Object.values(r).some((v) => v.includes('[PLACEHOLDER]')))
