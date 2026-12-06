import { useEffect } from 'react'
import { lab } from '../data/lab'
import { getProject } from '../data/projects'
import { InteractiveExperience } from './InteractiveExperience/InteractiveExperience'

/**
 * Renders one project full-window: /?view=<project-id>
 * Handy for checking an experience in isolation and for capturing poster
 * images (see scripts/capture-posters.mjs).
 *
 *   &clean        hide the interface
 *   &bg=ebe7df    page background colour (hex, no #)
 *   &transparent  transparent background
 *   &hero         use the hero framing
 */
export function StandaloneView({ id, params }: { id: string; params: URLSearchParams }) {
  const project = getProject(id) ?? (lab[id] ? { ...lab[id], id } : undefined)
  const bg = params.get('bg')
  const transparent = params.has('transparent')

  useEffect(() => {
    const color = transparent ? 'transparent' : bg ? `#${bg}` : ''
    if (!color) return
    document.documentElement.style.background = color
    document.body.style.background = color
  }, [bg, transparent])

  if (!project) return <p style={{ padding: 40 }}>Unknown project “{id}”.</p>
  return (
    <div className={`standalone ${params.has('clean') ? 'standalone--clean' : ''}`} style={{ position: 'fixed', inset: 0 }}>
      <InteractiveExperience
        experience={project.experience}
        title={project.title}
        poster=""
        variant={params.has('hero') ? 'hero' : 'viewer'}
      />
    </div>
  )
}
