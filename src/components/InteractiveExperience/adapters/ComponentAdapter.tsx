import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { ExperienceComponentProps, ExperienceSource } from '../../../experiences/types'

type Loader = Extract<ExperienceSource, { kind: 'component' }>['load']
const cache = new WeakMap<Loader, LazyExoticComponent<ComponentType<ExperienceComponentProps>>>()

function getLazy(load: Loader) {
  let C = cache.get(load)
  if (!C) {
    C = lazy(load)
    cache.set(load, C)
  }
  return C
}

/** Renders an in-repo React experience, code-split into its own chunk. */
export function ComponentAdapter({
  source,
  active,
  variant,
  poster,
}: {
  source: Extract<ExperienceSource, { kind: 'component' }>
} & ExperienceComponentProps) {
  const C = getLazy(source.load)
  return <C active={active} variant={variant} poster={poster} />
}
