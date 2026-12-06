import { projects, type Project } from '../../data/projects'
import './ProjectShowcase.css'

/**
 * Selected projects, laid out like an exhibition: each project uses its own
 * composition (see `layout` in src/data/projects.ts).
 */
export function ProjectShowcase({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <section id="projects" className="section showcase" tabIndex={-1} aria-labelledby="projects-title">
      <div className="section__index reveal">
        <span className="label label--ink">01</span>
        <span className="label">Selected projects</span>
      </div>

      <header className="showcase__head">
        <h2 id="projects-title" className="section-heading reveal">
          Three experiments
          <br />
          in <em>taking things apart.</em>
        </h2>
        <p className="showcase__intro reveal" style={{ ['--reveal-delay' as string]: '120ms' }}>
          Self-initiated concepts — not client work. Each one opens as a live experience you can rotate, take apart and
          explore.
        </p>
      </header>

      <div className="showcase__list">
        {projects.map((p, i) => (
          <Exhibit key={p.id} project={p} index={i} onOpen={onOpen} />
        ))}
      </div>
    </section>
  )
}

function Exhibit({ project, index, onOpen }: { project: Project; index: number; onOpen: (id: string) => void }) {
  const n = String(index + 1).padStart(2, '0')
  const open = () => onOpen(project.id)

  return (
    <article className={`exhibit exhibit--${project.layout}`} aria-labelledby={`${project.id}-title`}>
      <button type="button" className="exhibit__figure reveal" onClick={open} aria-label={`Open ${project.title} — interactive experience`}>
        <img src={project.preview} alt={project.previewAlt} loading="lazy" decoding="async" />
        <span className="exhibit__fig label" aria-hidden="true">
          Fig. {n}
        </span>
        <span className="exhibit__live" aria-hidden="true">
          <span className="exhibit__live-dot" />
          Interactive
        </span>
        <span className="exhibit__open" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
          Explore
        </span>
      </button>

      <div className="exhibit__text reveal" style={{ ['--reveal-delay' as string]: '100ms' }}>
        <p className="exhibit__meta label">
          <span className="label--ink">{n}</span>
          <span>{project.status}</span>
          <span>{project.year}</span>
        </p>
        <h3 id={`${project.id}-title`} className="exhibit__title">
          {project.title}
        </h3>
        <p className="exhibit__subtitle">{project.subtitle}</p>
        <p className="exhibit__desc">{project.description}</p>
        <ul className="exhibit__tags" aria-label="What you can do">
          {project.interactions.map((t) => (
            <li key={t} className="label">
              {t}
            </li>
          ))}
        </ul>
        <button type="button" className="exhibit__cta" onClick={open}>
          Open experience
          <span aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  )
}
