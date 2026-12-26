import { useRef } from 'react'
import { getProject } from '../../data/projects'
import { siteConfig } from '../../data/siteConfig'
import { useInView } from '../../hooks/useInView'
import { InteractiveExperience } from '../InteractiveExperience/InteractiveExperience'
import './HeroExperience.css'

/**
 * The opening screen: the name, and one live model the visitor pulls open.
 * Which project appears here is set in siteConfig.heroProjectId.
 */
export function HeroExperience({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { rootMargin: '0px 0px -10% 0px' })
  const project = getProject(siteConfig.heroProjectId)

  return (
    <section ref={ref} id="home" className="hero" tabIndex={-1} aria-labelledby="hero-title">
      <div className="hero__intro">
        <h1 id="hero-title" className="hero__title" aria-label={siteConfig.name}>
          {siteConfig.name.split(' ').map((word) => (
            <span key={word} aria-hidden="true">
              {word}{' '}
            </span>
          ))}
        </h1>
        <p className="hero__tagline">{siteConfig.tagline}</p>
        <p className="hero__statement">{siteConfig.statement}</p>
      </div>

      <div className="hero__stage">
        {project && (
          <InteractiveExperience
            experience={project.experience}
            title={project.title}
            active={inView && !paused}
            variant="hero"
            poster="/images/hero-watch.webp"
          />
        )}
      </div>
    </section>
  )
}
