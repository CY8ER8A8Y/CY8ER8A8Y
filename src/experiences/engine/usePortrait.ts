import { useSyncExternalStore } from 'react'

const query = '(max-aspect-ratio: 9/10)'

function subscribe(cb: () => void) {
  const mq = window.matchMedia(query)
  mq.addEventListener('change', cb)
  return () => mq.removeEventListener('change', cb)
}

/** true on tall, narrow viewports (phones in portrait). */
export function usePortrait() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}
