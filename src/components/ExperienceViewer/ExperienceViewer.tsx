import { useEffect, useRef } from 'react'
import { getProject } from '../../data/projects'
import { InteractiveExperience } from '../InteractiveExperience/InteractiveExperience'
import './ExperienceViewer.css'

/**
 * Fullscreen viewer for a project's live experience. Uses the native
 * <dialog> element: focus is trapped, Escape closes, the page behind is inert.
 */
export function ExperienceViewer({ projectId, onClose }: { projectId: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const project = projectId ? getProject(projectId) : null

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (project && !d.open) d.showModal()
    if (!project && d.open) d.close()
  }, [project])

  return (
    <dialog
      ref={ref}
      className="viewer"
      aria-labelledby="viewer-title"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
    >
      {project && (
        <div className={`viewer__inner ${project.experience.layout === 'app' ? 'viewer__inner--app' : ''}`}>
          <header className="viewer__bar">
            <h2 id="viewer-title" className="viewer__title">
              {project.title}
            </h2>
            {project.experience.instructions && (
              <p className="viewer__instructions">{project.experience.instructions.join('. ')}.</p>
            )}
            <button type="button" className="btn" onClick={onClose} autoFocus>
              Sluiten
            </button>
          </header>
          <div className="viewer__stage">
            <InteractiveExperience experience={project.experience} title={project.title} variant="viewer" active />
          </div>
        </div>
      )}
    </dialog>
  )
}
