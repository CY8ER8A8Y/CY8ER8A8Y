import { useState } from 'react'
import type { Experience, ExperienceSource } from '../../../experiences/types'
import { ExperienceLoading } from '../states'

/**
 * Embeds a standalone web app (e.g. an HTML build exported from Claude
 * Code) in a responsive frame. The host must allow being framed
 * (no `X-Frame-Options: DENY` / restrictive `frame-ancestors`).
 */
export function IframeAdapter({
  source,
  experience,
  title,
}: {
  source: Extract<ExperienceSource, { kind: 'iframe' }>
  experience: Experience
  title: string
}) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className={`ie-iframe ${loaded ? 'is-loaded' : ''}`}>
      <iframe
        src={source.src}
        title={title}
        loading="lazy"
        allow={source.allow ?? 'fullscreen; xr-spatial-tracking; accelerometer; gyroscope'}
        allowFullScreen={experience.allowFullscreen !== false}
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={() => setLoaded(true)}
      />
      {!loaded && <ExperienceLoading poster={experience.poster} />}
    </div>
  )
}
