import { Suspense } from 'react'
import type { Experience } from '../../experiences/types'
import { hasWebGL } from '../../hooks/useWebGLSupport'
import { ComponentAdapter } from './adapters/ComponentAdapter'
import { GltfAdapter } from './adapters/GltfAdapter'
import { IframeAdapter } from './adapters/IframeAdapter'
import { ErrorBoundary } from './ErrorBoundary'
import { ExperienceFallback, ExperienceLoading } from './states'
import './InteractiveExperience.css'

export interface InteractiveExperienceProps {
  experience: Experience
  /** Accessible title (used for iframes and fallbacks). */
  title: string
  /** false pauses rendering (off-screen / covered). */
  active?: boolean
  variant?: 'hero' | 'viewer'
  /**
   * 'fill' takes the parent's size (hero, fullscreen viewer).
   * 'aspect' sizes itself from experience.aspectRatio (inline embeds).
   */
  sizing?: 'fill' | 'aspect'
  /** Override the experience's poster (e.g. a hero-specific still). */
  poster?: string
}

/**
 * One entry point for every kind of interactive experience.
 * Picks the right adapter, handles WebGL support, loading and errors.
 */
export function InteractiveExperience({
  experience,
  title,
  active = true,
  variant = 'viewer',
  sizing = 'fill',
  poster: posterOverride,
}: InteractiveExperienceProps) {
  const { source } = experience
  const poster = posterOverride ?? experience.poster
  const needsWebGL = experience.webgl ?? (source.kind === 'component' || source.kind === 'gltf')
  const style = sizing === 'aspect' ? { aspectRatio: String(experience.aspectRatio ?? 16 / 10) } : undefined

  let content
  if (needsWebGL && !hasWebGL()) {
    content = <ExperienceFallback experience={experience} title={title} reason="webgl" poster={poster} />
  } else {
    content = (
      <ErrorBoundary fallback={<ExperienceFallback experience={experience} title={title} reason="error" poster={poster} />}>
        <Suspense fallback={<ExperienceLoading poster={poster} />}>
          {source.kind === 'component' && <ComponentAdapter source={source} active={active} variant={variant} poster={poster} />}
          {source.kind === 'iframe' && <IframeAdapter source={source} experience={experience} title={title} />}
          {source.kind === 'gltf' && (
            <GltfAdapter source={source} experience={experience} active={active} variant={variant} />
          )}
        </Suspense>
      </ErrorBoundary>
    )
  }

  return (
    <div className={`ie ie--${sizing}`} style={style}>
      {content}
    </div>
  )
}
