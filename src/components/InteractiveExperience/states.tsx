import type { Experience } from '../../experiences/types'

export function ExperienceLoading({ poster, label = 'Loading experience' }: { poster?: string; label?: string }) {
  return (
    <div className="ie-loading" role="status">
      {poster && <img className="ie-loading__poster" src={poster} alt="" aria-hidden="true" decoding="async" />}
      <div className="ie-loading__badge">
        <span className="ie-loading__bar" aria-hidden="true" />
        <span className="label">{label}</span>
      </div>
    </div>
  )
}

export function ExperienceFallback({
  experience,
  title,
  reason,
  poster = experience.poster,
}: {
  experience: Experience
  title: string
  reason: 'webgl' | 'error'
  poster?: string
}) {
  const text =
    reason === 'webgl'
      ? (experience.fallback?.text ?? 'This interactive experience needs WebGL, which is not available in this browser.')
      : 'Something went wrong while loading this experience.'
  return (
    <div className="ie-fallback">
      {poster && <img className="ie-fallback__poster" src={poster} alt={title} decoding="async" />}
      <div className="ie-fallback__note">
        <p className="label label--ink">{title}</p>
        <p>{text}</p>
        {experience.fallback?.href && (
          <a className="ie-fallback__link" href={experience.fallback.href} target="_blank" rel="noreferrer">
            {experience.fallback.hrefLabel ?? 'Watch instead'} ↗
          </a>
        )}
      </div>
    </div>
  )
}
