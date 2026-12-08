import { useSyncExternalStore } from 'react'

function useMedia(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', cb)
      return () => mq.removeEventListener('change', cb)
    },
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/** true on tall, narrow viewports (phones in portrait). */
export function usePortrait() {
  return useMedia('(max-aspect-ratio: 9/10)')
}

/**
 * true where the interface sits in a strip below the 3D view instead of
 * over it (phones). Keep in step with the 720px breakpoint in ExperienceUI.css.
 */
export function useStackedUI() {
  return useMedia('(max-width: 720px)')
}
