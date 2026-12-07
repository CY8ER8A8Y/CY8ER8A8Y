import { useRef } from 'react'
import { getProject } from '../../data/projects'
import { siteConfig } from '../../data/siteConfig'
import { useInView } from '../../hooks/useInView'
import { InteractiveExperience } from '../InteractiveExperience/InteractiveExperience'
import { ScanFrame } from '../Scanner/Scanner'
import { Wordmark } from '../Wordmark'
import './HeroExperience.css'

/**
 * The homepage stage: the featured project, live, with almost no text.
 * Which project appears here is set in siteConfig.heroProjectId.
 */
export function HeroExperience({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { rootMargin: '0px 0px -10% 0px' })
  const project = getProject(siteConfig.heroProjectId)

  return (
    <section ref={ref} id="home" className="hero" tabIndex={-1} aria-label="Introductie">
      <header className="hero__top">
        <a href="#top" className="hero__brand" aria-label={`${siteConfig.name} — terug naar boven`}>
          <Wordmark />
        </a>
        <p className="hero__meta label">
          Zelfstandig maker <span aria-hidden="true">·</span> {siteConfig.location}
        </p>
      </header>

      <div className="hero__stage">
        <ScanFrame className="hero__scan" tag="Binnenwerk" />
        {project && (
          <InteractiveExperience
            experience={project.experience}
            title={project.title}
            active={inView && !paused}
            variant="hero"
            poster="/images/hero-watch.png"
          />
        )}
      </div>

      <div className="hero__intro">
        {project && (
          <p className="hero__fig label">
            Object // 01 — {project.title} <span className="hero__fig-status">· Concept</span>
          </p>
        )}
        <h1 className="hero__title">{siteConfig.tagline}</h1>
        <p className="hero__statement">{siteConfig.statement}</p>
      </div>
    </section>
  )
}
