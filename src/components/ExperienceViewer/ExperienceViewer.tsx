import { useEffect, useRef } from 'react'
import { getProject, projects } from '../../data/projects'
import { InteractiveExperience } from '../InteractiveExperience/InteractiveExperience'
import './ExperienceViewer.css'

/**
 * Fullscreen viewer for a project's live experience. Uses the native
 * <dialog> element: focus is trapped, Escape closes, the page behind is inert.
 */
export function ExperienceViewer({ projectId, onClose }: { projectId: string | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const project = projectId ? getProject(projectId) : null
  const index = project ? projects.indexOf(project) : -1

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
            <div className="viewer__heading">
              <p className="label">
                <span className="label--ink">{String(index + 1).padStart(2, '0')}</span> — {project.status}
              </p>
              <h2 id="viewer-title" className="viewer__title">
                {project.title}
              </h2>
            </div>
            {project.experience.instructions && (
              <p className="viewer__instructions label">{project.experience.instructions.join('  ·  ')}</p>
            )}
            <button type="button" className="viewer__close hw-btn" onClick={onClose} autoFocus>
              <span>Sluiten</span>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                <path d="m7 7 10 10M17 7 7 17" />
              </svg>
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
