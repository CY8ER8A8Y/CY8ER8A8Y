import { projects, type Project } from '../../data/projects'
import { caseHref, navigate } from '../../router'
import { ScanFrame } from '../Scanner/Scanner'
import { ContactCta } from '../ContactCta/ContactCta'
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
        <span className="label">Werk</span>
      </div>

      <header className="showcase__head">
        <h2 id="projects-title" className="section-heading reveal">
          Werk dat je zelf
          <br />
          <em>kunt openhalen.</em>
        </h2>
        <p className="showcase__intro reveal" style={{ ['--reveal-delay' as string]: '120ms' }}>
          Opdrachten en eigen concepten, elk eerlijk gelabeld. Elk project werkt gewoon in je browser: probeer het
          eerst zelf, lees daarna hoe het zit.
        </p>
      </header>

      <div className="showcase__list">
        {projects.map((p, i) => (
          <Exhibit key={p.id} project={p} index={i} onOpen={onOpen} />
        ))}
      </div>

      <ContactCta
        className="showcase__cta reveal"
        lead="Zie je jouw product hier al tussen staan?"
        subject="Mijn product, ook zo openhalen"
      />
    </section>
  )
}

function Exhibit({ project, index, onOpen }: { project: Project; index: number; onOpen: (id: string) => void }) {
  const n = String(index + 1).padStart(2, '0')
  const href = project.caseStudy ? caseHref(project.id) : null
  // Projects with a case page go there (the live experience is at its top);
  // the others open in the fullscreen viewer.
  const open = () => (href ? navigate(href) : onOpen(project.id))

  return (
    <article className={`exhibit exhibit--${project.layout}`} aria-labelledby={`${project.id}-title`}>
      <button type="button" className="exhibit__figure reveal" onClick={open} aria-label={href ? `${project.title} — lees hoe het werkt` : `${project.title} — zelf proberen`}>
        <img src={project.preview} alt={project.previewAlt} loading="lazy" decoding="async" />
        <ScanFrame reticle />
        <span className="exhibit__fig label" aria-hidden="true">
          Object // {n}
        </span>
        <span className="exhibit__live" aria-hidden="true">
          <span className="exhibit__live-dot" />
          Interactief
        </span>
        <span className="exhibit__open" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M7 17 17 7M9 7h8v8" />
          </svg>
          Openhalen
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
        <ul className="exhibit__tags" aria-label="Wat je kunt doen">
          {project.interactions.map((t) => (
            <li key={t} className="label">
              {t}
            </li>
          ))}
        </ul>
        <div className="exhibit__ctas">
          {href ? (
            <>
              <a
                className="exhibit__cta hw-btn"
                href={href}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey) return
                  e.preventDefault()
                  navigate(href)
                }}
              >
                Hoe het werkt
                <span aria-hidden="true">→</span>
              </a>
              <button type="button" className="exhibit__cta exhibit__cta--quiet hw-btn" onClick={() => onOpen(project.id)}>
                Probeer direct
              </button>
            </>
          ) : (
            <button type="button" className="exhibit__cta hw-btn" onClick={open}>
              Probeer het zelf
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      </div>
    </article>
  )
}
