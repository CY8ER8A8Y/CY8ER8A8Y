import type { MouseEvent } from 'react'
import callouts from '../../data/callouts.json'
import { projects, type Project } from '../../data/projects'
import { caseHref, linkHandler } from '../../router'
import './ProjectShowcase.css'

interface Callout {
  name: string
  /** Middle of the name, and the points of its line, in % of the image. */
  x: number
  y: number
  line: [number, number][]
}

/** All projects. Each model gets the width it needs (see `layout` in src/data/projects.ts). */
export function ProjectShowcase({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section id="projects" className="section showcase" tabIndex={-1} aria-labelledby="projects-title">
      <header className="showcase__head">
        <h2 id="projects-title" className="section-heading">
          Trek ze zelf open
        </h2>
        <p className="showcase__intro">
          Zes modellen die in je browser draaien. Bij elk model staat of het een opdracht was of een eigen concept.
        </p>
      </header>
      {projects.map((p) => (
        <Exhibit key={p.id} project={p} onOpen={onOpen} />
      ))}
    </section>
  )
}

function Exhibit({ project, onOpen }: { project: Project; onOpen: (id: string) => void }) {
  const names = (callouts as unknown as Record<string, Callout[]>)[project.id] ?? []
  const open = (e: MouseEvent) => {
    e.preventDefault()
    onOpen(project.id)
  }

  return (
    <article className={`exhibit exhibit--${project.layout}`} aria-labelledby={`${project.id}-title`}>
      {/* The button in the text does the same, so this one is skipped by keyboard and screen reader. */}
      <div className="exhibit__figure" onClick={open}>
        <img
          src={project.preview}
          alt={project.previewAlt}
          width={project.previewSize[0]}
          height={project.previewSize[1]}
          loading="lazy"
          decoding="async"
        />
        {names.length > 0 && (
          <div className="exhibit__names" aria-hidden="true">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none">
              {names.map((c) => (
                <polyline key={c.name} points={c.line.map((p) => p.join(',')).join(' ')} vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            {names.map((c) => (
              <span key={c.name} style={{ left: `${c.x}%`, top: `${c.y}%` }}>
                {c.name}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="exhibit__text">
        <h3 id={`${project.id}-title`} className="exhibit__title">
          {project.title}
        </h3>
        <div className="exhibit__body">
          <p>{project.description}</p>
          <p className="exhibit__meta">
            {project.status}, {project.year}
          </p>
          <div className="exhibit__actions">
            <button type="button" className="btn" onClick={open}>
              Open het model
            </button>
            {project.caseStudy && (
              <a className="link" href={caseHref(project.id)} onClick={linkHandler(caseHref(project.id))}>
                Lees hoe het werkt
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
