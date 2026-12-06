import { useRef } from 'react'
import { getProject } from '../../data/projects'
import { siteConfig } from '../../data/siteConfig'
import { useInView } from '../../hooks/useInView'
import { InteractiveExperience } from '../InteractiveExperience/InteractiveExperience'
import { TileCorners } from '../Delft/Delft'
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
    <section ref={ref} id="home" className="hero" tabIndex={-1} aria-label="Introduction">
      <header className="hero__top">
        <a href="#top" className="hero__brand" aria-label={`${siteConfig.name} — back to top`}>
          <Wordmark />
        </a>
        <p className="hero__meta label">
          Independent practice <span aria-hidden="true">·</span> {siteConfig.location}
        </p>
      </header>

      <span className="hero__frame" aria-hidden="true">
        <TileCorners />
      </span>

      <div className="hero__stage">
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
            Fig. 01 — {project.title} <span className="hero__fig-status">· Concept</span>
          </p>
        )}
        <h1 className="hero__title">{siteConfig.tagline}</h1>
        <p className="hero__statement">{siteConfig.statement}</p>
      </div>
    </section>
  )
}
