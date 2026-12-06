import { lazy } from 'react'
import type { Experience, ExperienceComponentProps, ExperienceSource } from '../../../experiences/types'

// The model viewer (and its loaders) only download when a glTF project opens.
const GltfViewer = lazy(() => import('../../../experiences/gltf-viewer/GltfViewer'))

export function GltfAdapter({
  source,
  experience,
  active,
  variant,
}: {
  source: Extract<ExperienceSource, { kind: 'gltf' }>
  experience: Experience
} & ExperienceComponentProps) {
  return (
    <GltfViewer
      src={source.src}
      autoRotate={source.autoRotate ?? true}
      playAnimation={source.playAnimation ?? true}
      poster={experience.poster}
      active={active}
      variant={variant}
    />
  )
}
