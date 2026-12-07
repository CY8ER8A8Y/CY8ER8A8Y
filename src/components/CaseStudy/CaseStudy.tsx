import { useRef, useState } from 'react'
import { projects, type CaseShot, type Project } from '../../data/projects'
import { siteConfig } from '../../data/siteConfig'
import { useInView } from '../../hooks/useInView'
import { useReveal } from '../../hooks/useReveal'
import { caseHref, homeHref, linkHandler } from '../../router'
import { ContactSection } from '../ContactSection/ContactSection'
import { Footer } from '../Footer/Footer'
import { InteractiveExperience } from '../InteractiveExperience/InteractiveExperience'
import { Wordmark } from '../Wordmark'
import './CaseStudy.css'

/**
 * Case page: the live experience first (people come to try it), then the
 * story, then how it was used in real life.
 */
export function CaseStudy({ project }: { project: Project }) {
  const cs = project.caseStudy!
  const n = String(projects.indexOf(project) + 1).padStart(2, '0')
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  const liveRef = useRef<HTMLDivElement>(null)
  const inView = useInView(liveRef, { rootMargin: '200px' })
  useReveal()

  return (
    <>
      <a className="skip-link" href="#case-live">
        Direct naar de live ervaring
      </a>
      <header className="case-bar">
        <a href={homeHref()} onClick={linkHandler(homeHref())} aria-label={`${siteConfig.name} — naar de voorpagina`}>
          <Wordmark />
        </a>
        <a className="case-bar__back hw-btn" href={homeHref('projects')} onClick={linkHandler(homeHref('projects'))}>
          <span aria-hidden="true">←</span> Al het werk
        </a>
      </header>

      <main className="case" id="home" tabIndex={-1}>
        <section className="case-hero" aria-labelledby="case-title">
          <div className="case-hero__main">
          <p className="case-hero__meta label">
            <span className="label--ink">Case {n}</span>
            <span>{project.status}</span>
            {cs.client && <span>{cs.client}</span>}
            <span>{project.year}</span>
          </p>
          <h1 id="case-title" className="case-hero__title">
            {project.title}
          </h1>
          <p className="case-hero__sub">{project.subtitle}</p>
          </div>
          <p className="case-hero__desc">{project.description}</p>
        </section>

        <section id="case-live" className="case-live" aria-label="Live ervaring" tabIndex={-1}>
          <div className="case-live__bar">
            <p className="label">
              <span className="case-live__dot" aria-hidden="true" />
              <span className="label--ink">Live</span> — eerst zelf proberen
            </p>
            {project.experience.instructions && (
              <p className="label case-live__how">{project.experience.instructions.join('  ·  ')}</p>
            )}
          </div>
          <div ref={liveRef} className="case-live__frame">
            <InteractiveExperience experience={project.experience} title={project.title} variant="viewer" active={inView} />
          </div>
        </section>

        <section className="case-intro case-grid">
          <dl className="case-facts reveal">
            <div>
              <dt className="label">Rol</dt>
              <dd>{cs.role}</dd>
            </div>
            {cs.facts.map((f) => (
              <div key={f.label}>
                <dt className="label">{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
          <p className="case-intro__text reveal" style={{ ['--reveal-delay' as string]: '100ms' }}>
            {cs.intro}
          </p>
        </section>

        {cs.chapters.map((c, i) => (
          <section key={c.heading} className="case-chapter case-grid" aria-labelledby={`case-ch-${i}`}>
            <p className="label case-chapter__n reveal">{String(i + 1).padStart(2, '0')}</p>
            <h2 id={`case-ch-${i}`} className="case-chapter__title reveal">
              {c.heading}
            </h2>
            <div className="case-chapter__body reveal" style={{ ['--reveal-delay' as string]: '100ms' }}>
              {c.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}

        <section className="case-wild" aria-labelledby="case-wild-title">
          <div className="case-wild__head case-grid">
            <p className="label case-chapter__n reveal">
              <span className="label--ink">In gebruik</span>
            </p>
            <h2 id="case-wild-title" className="section-heading case-wild__title reveal">
              {cs.integration.heading}
            </h2>
            <div className="case-wild__intro reveal">
              <p>{cs.integration.intro}</p>
              {cs.integration.liveUrl && (
                <a className="case-wild__live hw-btn hw-btn--primary" href={cs.integration.liveUrl} target="_blank" rel="noreferrer">
                  Bekijk het live <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </div>
          <div className="case-shots">
            {cs.integration.shots.map((s, i) => (
              <Shot key={`${i}-${s.src}`} shot={s} index={i} projectId={project.id} />
            ))}
          </div>
        </section>

        <nav className="case-next" aria-label="Volgend project">
          <p className="label">Volgende</p>
          <a
            href={next.caseStudy ? caseHref(next.id) : homeHref('projects')}
            onClick={linkHandler(next.caseStudy ? caseHref(next.id) : homeHref('projects'))}
            className="case-next__link"
          >
            <span className="case-next__title">{next.title}</span>
            <span className="case-next__arrow" aria-hidden="true">
              →
            </span>
          </a>
        </nav>
      </main>

      <ContactSection />
      <Footer />
    </>
  )
}

function Shot({ shot, index, projectId }: { shot: CaseShot; index: number; projectId: string }) {
  const [failed, setFailed] = useState(false)
  const ready = shot.src && !failed
  const ext = shot.frame === 'desktop' ? 'desktop' : shot.frame === 'mobile' ? 'mobile' : 'photo'
  const hintPath = `/images/cases/${projectId}/${String(index + 1).padStart(2, '0')}-${ext}.jpg`

  const screen = ready ? (
    <img src={shot.src!} alt={shot.alt} loading="lazy" decoding="async" onError={() => setFailed(true)} />
  ) : (
    <div className="shot__empty" role="img" aria-label={`Plaatshouder: ${shot.alt}`}>
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <rect x="3.5" y="5" width="17" height="14" rx="2" />
        <circle cx="9" cy="10" r="1.6" />
        <path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5" />
      </svg>
      <span className="label">Schermafbeelding volgt</span>
      {import.meta.env.DEV && <span className="shot__dev">public{hintPath}</span>}
    </div>
  )

  return (
    <figure className={`shot shot--${shot.frame} reveal`} style={{ ['--reveal-delay' as string]: `${index * 90}ms` }}>
      {shot.frame === 'desktop' ? (
        <div className="shot__window">
          <div className="shot__chrome" aria-hidden="true">
            <i />
            <i />
            <i />
            {shot.url && <span className="shot__url">{shot.url}</span>}
          </div>
          <div className="shot__screen">{screen}</div>
        </div>
      ) : shot.frame === 'mobile' ? (
        <div className="shot__phone">
          <div className="shot__screen">{screen}</div>
        </div>
      ) : (
        <div className="shot__photo">{screen}</div>
      )}
      <figcaption>
        <span className="label label--ink">Prent {String(index + 1).padStart(2, '0')}</span> {shot.caption}
      </figcaption>
    </figure>
  )
}
