import type { Experience } from '../../experiences/types'

export function ExperienceLoading({ poster, label = 'Model laden' }: { poster?: string; label?: string }) {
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
      ? (experience.fallback?.text ?? 'Deze browser kan dit 3D-model niet laten zien. Probeer een recente versie van Chrome, Safari, Edge of Firefox.')
      : 'Dit model laadt nu even niet. Probeer het later nog eens.'
  return (
    <div className="ie-fallback">
      {poster && <img className="ie-fallback__poster" src={poster} alt={title} decoding="async" />}
      <div className="ie-fallback__note">
        <p className="label label--ink">{title}</p>
        <p>{text}</p>
        {experience.fallback?.href && (
          <a className="ie-fallback__link" href={experience.fallback.href} target="_blank" rel="noreferrer">
            {experience.fallback.hrefLabel ?? 'Bekijk de video'} ↗
          </a>
        )}
      </div>
    </div>
  )
}
