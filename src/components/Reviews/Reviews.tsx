import { publishedReviews } from '../../data/reviews'
import './Reviews.css'

/** What clients say. Shows nothing until src/data/reviews.ts holds a real review. */
export function Reviews() {
  if (!publishedReviews.length) return null
  return (
    <section className="section reviews" aria-label="Wat opdrachtgevers zeggen">
      {publishedReviews.map((r) => (
        <figure key={r.quote}>
          <blockquote>{r.quote}</blockquote>
          <figcaption>
            {r.name}, {r.role}
          </figcaption>
        </figure>
      ))}
    </section>
  )
}
