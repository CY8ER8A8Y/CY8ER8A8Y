import type { Experience } from '../experiences/types'

/**
 * ─────────────────────────────────────────────────────────────
 *  PROJECT REGISTRY
 *  Add, remove or reorder projects here. Nothing else needs to change:
 *  the showcase, the viewer and the hero all read from this list.
 * ─────────────────────────────────────────────────────────────
 */
export interface Project {
  /** Unique, URL-safe id. */
  id: string
  title: string
  /** One short line under the title. */
  subtitle: string
  description: string
  /** Honest labelling. Use 'Concept' / 'Self-initiated' for experiments. */
  status: 'Concept · Self-initiated' | 'Commission' | 'Collaboration'
  year: string
  /** What the visitor can do inside — shown as the interaction indicator. */
  interactions: string[]
  /**
   * Exhibition composition in the showcase. Mix them so the page
   * doesn't become a grid of identical cards.
   *  - 'wide'      large image left, text right
   *  - 'offset'    text left, tall image right
   *  - 'cinematic' full-width panorama, caption below
   */
  layout: 'wide' | 'offset' | 'cinematic'
  /** Preview image (also used as loading poster). */
  preview: string
  previewAlt: string
  experience: Experience
}

export const projects: Project[] = [
  {
    id: 'anatomy-of-a-watch',
    title: 'The Anatomy of a Watch',
    subtitle: 'Sixteen components, one exploded view.',
    description:
      'A mechanical watch that opens on command. The case, dial and movement separate into an ordered stack, and every component can be selected and read about — while the escapement keeps ticking.',
    status: 'Concept · Self-initiated',
    year: '2026',
    interactions: ['Rotate', 'Explode', 'Select parts', 'Live movement'],
    layout: 'wide',
    preview: '/images/projects/watch.jpg',
    previewAlt: 'A procedural mechanical watch, exploded into its components on a warm white background.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/watch-demo/WatchExperience') },
      poster: '/images/projects/watch.jpg',
      instructions: ['Drag to rotate', 'Pinch or ⌃ scroll to zoom', 'Click a component'],
      fallback: { text: 'This experience needs WebGL, which is unavailable in this browser.' },
    },
  },
  {
    id: 'inside-the-product',
    title: 'Inside the Product',
    subtitle: 'A fictional pair of headphones, half taken apart.',
    description:
      'One ear cup stays closed, the other comes apart layer by layer: shell, board, battery, driver, baffle, cushion. Assembled and exploded side by side, so the construction explains itself.',
    status: 'Concept · Self-initiated',
    year: '2026',
    interactions: ['Compare states', 'Select parts', 'Rotate'],
    layout: 'offset',
    preview: '/images/projects/headphones.jpg',
    previewAlt: 'Fictional over-ear headphones with one ear cup separated into its layers.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/headphones-demo/HeadphonesExperience') },
      poster: '/images/projects/headphones.jpg',
      instructions: ['Drag to rotate', 'Toggle the exploded view', 'Click a component'],
      fallback: { text: 'This experience needs WebGL, which is unavailable in this browser.' },
    },
  },
  {
    id: 'in-motion',
    title: 'In Motion',
    subtitle: 'A planetary gear set you can drive yourself.',
    description:
      'Sun, planets, ring and carrier — the same four parts give three completely different behaviours depending on what you hold still. Switch the configuration and watch the ratio change in real time.',
    status: 'Concept · Self-initiated',
    year: '2026',
    interactions: ['Switch modes', 'Control speed', 'Reveal layers'],
    layout: 'cinematic',
    preview: '/images/projects/gearbox.jpg',
    previewAlt: 'A planetary gear set with sun gear, three planets, ring gear and carrier.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/gearbox-demo/GearboxExperience') },
      poster: '/images/projects/gearbox.jpg',
      instructions: ['Drag to rotate', 'Choose what is held still', 'Adjust the speed'],
      fallback: { text: 'This experience needs WebGL, which is unavailable in this browser.' },
    },
  },
]

export const getProject = (id: string) => projects.find((p) => p.id === id)
