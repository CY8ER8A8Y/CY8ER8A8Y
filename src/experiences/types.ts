import type { ComponentType } from 'react'

/**
 * How an interactive experience is delivered.
 * Each `kind` has its own adapter in src/components/InteractiveExperience/adapters.
 *
 *  - component : a React component living in this repo (lazy-loaded chunk).
 *  - iframe    : a standalone HTML app hosted in /public/experiences/<name>/
 *                or on another domain that allows embedding.
 *  - gltf      : a .glb / .gltf model rendered by the built-in model viewer.
 *
 * JSON scene files are deliberately not a `kind` yet: JSON only describes
 * data, and a renderer can only be written once the actual format is known.
 * Add a new kind + adapter when that day comes.
 */
export type ExperienceSource =
  | {
      kind: 'component'
      /** e.g. () => import('../experiences/watch-demo/WatchExperience') */
      load: () => Promise<{ default: ComponentType<ExperienceComponentProps> }>
    }
  | {
      kind: 'iframe'
      /** '/experiences/my-app/index.html' or 'https://…' */
      src: string
      /** iframe `allow` attribute. Defaults to fullscreen; xr-spatial-tracking. */
      allow?: string
    }
  | {
      kind: 'gltf'
      /** '/experiences/my-model/model.glb' */
      src: string
      /** Slowly spin the model when idle. Default true. */
      autoRotate?: boolean
      /** Play the first embedded animation, if any. Default true. */
      playAnimation?: boolean
    }

export interface Experience {
  source: ExperienceSource
  /** width / height of the frame when shown inline. Default 16/10. */
  aspectRatio?: number
  /** Image shown while loading and as the project preview. */
  poster?: string
  /** Short instructions shown in the viewer, e.g. ['Drag to rotate', 'Click a part']. */
  instructions?: string[]
  /**
   * Does this experience need WebGL? Defaults to true for `component` and
   * `gltf`. Set false for SVG / DOM experiences so they also run where
   * WebGL is unavailable.
   */
  webgl?: boolean
  /**
   * 'canvas' (default): a full-bleed scene; the viewer lays its title bar over it.
   * 'app': brings its own interface; the viewer keeps its bar above it instead.
   */
  layout?: 'canvas' | 'app'
  /** May an embedded app go full screen by itself (iframe). Default true. */
  allowFullscreen?: boolean
  /** Shown when WebGL or the experience is unavailable. */
  fallback?: {
    text?: string
    /** Optional external link (e.g. a video) offered in the fallback. */
    href?: string
    hrefLabel?: string
  }
}

/** Props every in-repo (component) experience receives. */
export interface ExperienceComponentProps {
  /** false → stop the render loop (off-screen, hidden, covered). */
  active: boolean
  /** 'hero' is the homepage stage, 'viewer' the fullscreen project view. */
  variant: 'hero' | 'viewer'
  /** Poster to show until the first frame is rendered. */
  poster?: string
}
