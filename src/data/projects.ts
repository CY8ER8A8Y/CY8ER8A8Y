import type { Experience } from '../experiences/types'

/**
 * ─────────────────────────────────────────────────────────────
 *  PROJECT REGISTRY
 *  Add, remove or reorder projects here. Nothing else needs to change:
 *  the showcase, the viewer and the hero all read from this list.
 * ─────────────────────────────────────────────────────────────
 */
/** One image in the "In real life" part of a case study. */
export interface CaseShot {
  /**
   * Path to the image, e.g. '/images/cases/schuifpui/desktop.jpg'.
   * Leave null to show a placeholder frame until you have the screenshot.
   */
  src: string | null
  /** How the image is framed: a browser window, a phone, or a plain photo. */
  frame: 'desktop' | 'mobile' | 'photo'
  alt: string
  caption: string
  /** Shown in the browser frame's address bar (desktop frames only). */
  url?: string
}

/**
 * A case page at /work/<project-id>. Visitors try the live experience first,
 * then scroll into the story and see how it was used in real life.
 */
export interface CaseStudy {
  /** Client name. Leave '' until you may name them; nothing is shown then. */
  client: string
  /** Your role, e.g. 'Concept, design and development'. */
  role: string
  /** Opening paragraph under the live experience. */
  intro: string
  /** Short facts in a list beside the intro. */
  facts: { label: string; value: string }[]
  chapters: { heading: string; body: string[] }[]
  /** Screenshots of the experience on the client's own website. */
  integration: {
    heading: string
    intro: string
    /** Optional link to the live page. Leave '' to hide the button. */
    liveUrl: string
    shots: CaseShot[]
  }
}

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
  /** Optional case page (/work/<id>). Projects without one open in the viewer. */
  caseStudy?: CaseStudy
}

export const projects: Project[] = [
  {
    id: 'schuifpui',
    title: 'How the Light Comes In',
    subtitle: 'A steel sliding door, and the daylight it lets into the room.',
    description:
      'Before you take out a rear wall, you want to know what it gets you. Swap an existing door and window for a 2-, 3- or 4-panel steel-look sliding door, pick the hour, the date and the direction, and watch real Dutch sunlight move across the floor.',
    status: 'Commission',
    year: '2026',
    interactions: ['Before / after', 'Configure', 'Move the sun', 'Slide the door'],
    layout: 'cinematic',
    preview: '/images/projects/schuifpui.jpg',
    previewAlt: 'Isometric cutaway of a room with a black steel sliding door and afternoon sunlight falling across the floor.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/schuifpui/SchuifpuiExperience') },
      poster: '/images/projects/schuifpui.jpg',
      webgl: false,
      layout: 'app',
      instructions: ['Press play for before / after', 'Drag to slide the door', 'Change the sun'],
    },
    caseStudy: {
      client: '',
      role: 'Concept, interaction design and development',
      intro:
        'A steel sliding door is a big decision and an even bigger hole in the wall. The question behind it is simple: how much lighter will the room actually get? A photo of someone else’s kitchen doesn’t answer that. A model of the room, with the real sun moving through it, does.',
      facts: [
        { label: 'Type', value: 'Interactive product explainer' },
        { label: 'Runs on', value: 'Any modern browser, desktop and mobile' },
        { label: 'Built with', value: 'Hand-projected SVG, no 3D library' },
        { label: 'Sun', value: 'Real solar position for the Netherlands' },
        { label: 'Language', value: 'Dutch on the client site, English here' },
      ],
      chapters: [
        {
          heading: 'A cutaway, not a render',
          body: [
            'The room is drawn like an architect’s model: cut open, so you see the floor, the side wall and the facade at once. That one view makes the before and after directly comparable.',
            'Press play and the existing door and window come out, the wall opens up, the steel door is lowered in and the light follows. Then the door slides open on its own, so the mechanism explains itself.',
          ],
        },
        {
          heading: 'Configure it like you would buy it',
          body: [
            'Six configurations, from 2-panel to 4-panel, with the sliding panels and maximum widths of the actual range. Width, height, glass and finish change the drawing and the numbers live.',
            'Set the time, the date and which way the facade faces, and the sun patch moves across the floor and up the side wall. Every steel profile casts its own shadow line.',
          ],
        },
        {
          heading: 'Numbers people can trust',
          body: [
            'The before / after panel compares daylight factor, glass area, sunlit floor and how deep the sun reaches, for the moment you have set. A section of the bottom rail shows the rollers turning as you slide.',
            'Every figure is labelled as indicative, and the method is one tab away. It sells the product by being honest about it.',
          ],
        },
      ],
      integration: {
        heading: 'In real life',
        intro: 'How the experience sits on the client’s website, where homeowners use it while they choose their door.',
        liveUrl: '',
        shots: [
          {
            src: null,
            frame: 'desktop',
            alt: 'The daylight experience on the client’s product page, desktop.',
            caption: 'On the product page, between the configurations and the price list.',
            url: 'client-website.nl',
          },
          {
            src: null,
            frame: 'mobile',
            alt: 'The daylight experience on a phone.',
            caption: 'On a phone: the drawing on top, the controls underneath.',
          },
          {
            src: null,
            frame: 'mobile',
            alt: 'The before / after comparison on a phone.',
            caption: 'The before / after numbers.',
          },
        ],
      },
    },
  },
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
  {
    id: 'energy-map',
    title: 'The Neighbourhood, Wired',
    subtitle: 'A small neighbourhood and its energy system, taken apart in layers.',
    description:
      'Solar roofs, heat pumps, batteries, a charging hub and the cables in between, drawn as one isometric model. Pick a component to see what it does and how it is connected, lift the neighbourhood apart layer by layer, or run the controller and watch the energy flows rebalance.',
    status: 'Concept · Self-initiated',
    year: '2026',
    interactions: ['Turn and zoom', 'Select components', 'Lift layers', 'Run the controller'],
    layout: 'wide',
    preview: '/images/projects/energy-map.jpg',
    previewAlt: 'Isometric drawing of a small neighbourhood with solar roofs, a battery and blue energy flows between the buildings.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/energy-map/EnergyMapExperience') },
      poster: '/images/projects/energy-map.jpg',
      webgl: false,
      layout: 'app',
      instructions: ['Drag to move, shift-drag to turn', 'Click a component', 'Try the Layers and Controller tabs'],
    },
  },
]

export const getProject = (id: string) => projects.find((p) => p.id === id)
