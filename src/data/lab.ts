import type { Experience } from '../experiences/types'

/**
 * Experiments that are not (yet) projects: reachable in the hero with
 * ?hero=<id> and on their own with ?view=<id>, but not listed in the showcase.
 */
export const lab: Record<string, { title: string; experience: Experience; poster: string }> = {
  'delft-plate': {
    title: 'Handle with care',
    poster: '/images/hero-delft.png',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/delft-plate/DelftPlateExperience') },
      poster: '/images/hero-delft.png',
      instructions: ['Drag to break it', 'Click a part', 'Glue it back'],
      fallback: { text: 'This experience needs WebGL, which is unavailable in this browser.' },
    },
  },
}

/** Which hero to show: ?hero=delft in the address, or VITE_HERO=delft at build time. */
export function heroExperiment() {
  const pick = new URLSearchParams(window.location.search).get('hero') ?? import.meta.env.VITE_HERO
  return pick === 'delft' ? lab['delft-plate'] : null
}
