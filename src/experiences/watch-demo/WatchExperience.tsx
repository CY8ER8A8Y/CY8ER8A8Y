import type { ExperienceComponentProps } from '../types'
import { ExplodableExperience } from '../engine/ExplodableExperience'
import { WATCH_PARTS } from './parts'
import { WatchModel, type WatchPose } from './WatchModel'

const POSE_LANDSCAPE: WatchPose = { assembled: [-0.08, -0.5, 0.02], exploded: [0.26, -1.2, 0.04] }
const POSE_PORTRAIT: WatchPose = { assembled: [-0.08, -0.5, 0.02], exploded: [-1.18, -0.38, 0] }

/**
 * Demo experience: the anatomy of a mechanical watch.
 * Replace or remove freely — only src/data/projects.ts refers to it.
 */
export default function WatchExperience(props: ExperienceComponentProps) {
  return (
    <ExplodableExperience
      {...props}
      parts={WATCH_PARTS}
      fit={{
        assembled: [6.4, 7.2],
        hero: [6.6, 7.6],
        assembledPortrait: [5.4, 7.4],
        exploded: [14.2, 8.9],
        explodedPortrait: [8.4, 15],
      }}
      heroTarget={[0, -0.35, 0]}
      shadowY={(exploded, portrait) => (portrait && exploded ? -5.6 : -3.3)}
    >
      {({ motion, portrait }) => <WatchModel motion={motion} pose={portrait ? POSE_PORTRAIT : POSE_LANDSCAPE} />}
    </ExplodableExperience>
  )
}
