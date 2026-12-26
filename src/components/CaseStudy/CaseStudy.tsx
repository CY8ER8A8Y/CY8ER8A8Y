import { useRef } from 'react'
import { projects, type Project } from '../../data/projects'
import { siteConfig } from '../../data/siteConfig'
import { useInView } from '../../hooks/useInView'
import { homeHref, linkHandler } from '../../router'
import { ContactSection } from '../ContactSection/ContactSection'
import { Footer } from '../Footer/Footer'
import { InteractiveExperience } from '../InteractiveExperience/InteractiveExperience'
import { Wordmark } from '../Wordmark'
import './CaseStudy.css'

/** Case page: the live model first (people come to try it), then the story. */
export function CaseStudy({ project }: { project: Project }) {
  const cs = project.caseStudy!
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  const liveRef = useRef<HTMLDivElement>(null)
  const inView = useInView(liveRef, { rootMargin: '200px' })
  // Nothing about real-life use is shown until there is something to show for it.
  const shots = cs.integration.shots.filter((s) => s.src)
  const inUse = shots.length > 0 || !!cs.integration.liveUrl

  return (
    <>
      <a className="skip-link" href="#case-live">
        Direct naar het model
      </a>
      <header className="case-bar">
        <a href={homeHref()} onClick={linkHandler(homeHref())} aria-label={`${siteConfig.name}, naar de voorpagina`}>
          <Wordmark />
        </a>
        <a className="link" href={homeHref('projects')} onClick={linkHandler(homeHref('projects'))}>
          Al het werk
        </a>
      </header>

      <main className="case" id="home" tabIndex={-1}>
        <section className="case-hero" aria-labelledby="case-title">
          <h1 id="case-title" className="section-heading">
            {project.title}
          </h1>
          <div className="case-hero__desc">
            <p>{project.description}</p>
            <p className="case-hero__meta">
              {project.status}
              {cs.client && ` voor ${cs.client}`}, {project.year}
            </p>
          </div>
        </section>

        <section id="case-live" className="case-live" aria-label="Het model" tabIndex={-1}>
          <div ref={liveRef} className="case-live__frame">
            <InteractiveExperience experience={project.experience} title={project.title} variant="viewer" active={inView} />
          </div>
        </section>

        <section className="case-intro">
          <p className="case-intro__text">{cs.intro}</p>
          <dl className="case-facts">
            <div>
              <dt>Mijn rol</dt>
              <dd>{cs.role}</dd>
            </div>
            {cs.facts.map((f) => (
              <div key={f.label}>
                <dt>{f.label}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {cs.chapters.map((c) => (
          <section key={c.heading} className="case-chapter">
            <h2>{c.heading}</h2>
            <div className="case-chapter__body">
              {c.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>
        ))}

        {inUse && (
          <section className="case-use" aria-labelledby="case-use-title">
            <h2 id="case-use-title">{cs.integration.heading}</h2>
            <p>{cs.integration.intro}</p>
            {cs.integration.liveUrl && (
              <a className="btn" href={cs.integration.liveUrl} target="_blank" rel="noreferrer">
                Bekijk het op hun website
              </a>
            )}
            <div className="case-shots">
              {shots.map((s) => (
                <figure key={s.src} className={`shot shot--${s.frame}`}>
                  <img src={s.src!} alt={s.alt} loading="lazy" decoding="async" />
                  <figcaption>{s.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        <p className="case-next">
          Ook gemaakt:{' '}
          <a className="link" href={homeHref('projects')} onClick={linkHandler(homeHref('projects'))}>
            {next.title}
          </a>
        </p>
      </main>

      <ContactSection />
      <Footer />
    </>
  )
}
