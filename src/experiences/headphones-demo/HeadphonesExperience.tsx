import type { ExperienceComponentProps } from '../types'
import { ExplodableExperience } from '../engine/ExplodableExperience'
import { HEADPHONE_PARTS } from './parts'
import { HeadphonesModel, type HeadphonePose } from './HeadphonesModel'

const POSE_LANDSCAPE: HeadphonePose = { assembled: [0.06, -0.42, 0], exploded: [0.2, -0.36, 0] }
const POSE_PORTRAIT: HeadphonePose = { assembled: [0.06, -0.42, 0], exploded: [0.2, -1.05, 0] }

/**
 * Demo experience: fictional over-ear headphones with one cup exploded.
 */
export default function HeadphonesExperience(props: ExperienceComponentProps) {
  return (
    <ExplodableExperience
      {...props}
      parts={HEADPHONE_PARTS}
      fit={{
        assembled: [6, 5.6],
        assembledPortrait: [5.4, 6],
        exploded: [12, 6.4],
        explodedPortrait: [6.2, 9],
      }}
      cameraDirection={[0, 0.2, 1]}
      shadowY={-2.7}
      exploreLabel="Uit elkaar halen"
      assembleLabel="In elkaar zetten"
    >
      {({ motion, portrait }) => <HeadphonesModel motion={motion} pose={portrait ? POSE_PORTRAIT : POSE_LANDSCAPE} />}
    </ExplodableExperience>
  )
}
