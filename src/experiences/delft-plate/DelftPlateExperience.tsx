import type { ExperienceComponentProps } from '../types'
import { ExplodableExperience } from '../engine/ExplodableExperience'
import { DelftPlateModel } from './DelftPlateModel'
import { PLATE_PARTS } from './parts'

/**
 * Brand test: a Delft-blue plate that breaks when you touch it, with a
 * clockwork mechanism behind it. Fragile on the outside, explosive inside.
 */
export default function DelftPlateExperience(props: ExperienceComponentProps) {
  return (
    <ExplodableExperience
      {...props}
      parts={PLATE_PARTS}
      fit={{
        assembled: [8, 8],
        hero: [8.6, 9],
        assembledPortrait: [7.4, 7.8],
        exploded: [15, 12.6],
        explodedPortrait: [10, 15],
      }}
      cameraDirection={[0, 0.1, 1]}
      heroTarget={[0, -0.3, 0]}
      shadowY={-4.2}
      duration={2.6}
      idleSway={0.22}
      hint="Drag to break it"
      exploreLabel="Break it open"
      assembleLabel="Glue it back"
      explodeOnDrag
      accent="#2f55c9"
    >
      {({ motion }) => <DelftPlateModel motion={motion} />}
    </ExplodableExperience>
  )
}
