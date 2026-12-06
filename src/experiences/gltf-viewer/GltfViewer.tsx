import { useEffect, useMemo, useRef, useState } from 'react'
import { useAnimations, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { ExperienceFrame } from '../engine/ExperienceUI'
import { Stage } from '../engine/Stage'
import { useExperienceState } from '../engine/useExperience'
import { useReducedMotion } from '../../hooks/useReducedMotion'

/** Size (world units) every model is normalised to. */
const SIZE = 4

/**
 * Generic viewer for .glb / .gltf files: centres and scales the model,
 * adds studio lighting, orbit + zoom, and plays the first animation.
 * Draco-compressed files are supported (decoder loads from Google's CDN
 * only when a compressed file is opened).
 */
export default function GltfViewer({
  src,
  autoRotate,
  playAnimation,
  poster,
  active,
  variant,
}: {
  src: string
  autoRotate: boolean
  playAnimation: boolean
  poster?: string
  active: boolean
  variant: 'hero' | 'viewer'
}) {
  const state = useExperienceState([])
  const reduced = useReducedMotion()
  const [ready, setReady] = useState(false)
  const [hasAnimation, setHasAnimation] = useState(false)

  return (
    <ExperienceFrame
      variant={variant}
      state={state}
      parts={[]}
      ready={ready}
      poster={poster}
      showExplore={false}
      showMotion={hasAnimation}
      canvas={
        <Stage
          active={active}
          fit={[SIZE * 1.6, SIZE * 1.6]}
          zoom={state.zoom}
          resetKey={state.resetKey}
          idleSway={autoRotate && !reduced ? 0.5 : 0}
          lastInteraction={state.lastInteraction}
          shadow={{ y: -SIZE / 2 - 0.05 }}
          touchAction={variant === 'hero' ? 'pan-y' : 'none'}
          onInteract={state.markInteracted}
          onReady={() => setReady(true)}
        >
          <Model src={src} play={playAnimation && state.motion} onAnimations={setHasAnimation} />
        </Stage>
      }
    />
  )
}

function Model({ src, play, onAnimations }: { src: string; play: boolean; onAnimations: (has: boolean) => void }) {
  const { scene, animations } = useGLTF(src)
  const group = useRef<THREE.Group>(null)
  const { actions, names } = useAnimations(animations, group)

  // Normalise: centre on the origin and scale the largest side to SIZE.
  const { scale, offset } = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const s = SIZE / Math.max(size.x, size.y, size.z, 1e-6)
    return { scale: s, offset: center.multiplyScalar(-1) }
  }, [scene])

  useEffect(() => onAnimations(names.length > 0), [names, onAnimations])

  useEffect(() => {
    const first = names[0] && actions[names[0]]
    if (!first) return
    first.play()
    first.paused = !play
  }, [actions, names, play])

  return (
    <group ref={group} scale={scale}>
      <primitive object={scene} position={offset} />
    </group>
  )
}
