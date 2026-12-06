import { useRef } from 'react'
import { heroExperiment } from '../../data/lab'
import { getProject } from '../../data/projects'
import { siteConfig } from '../../data/siteConfig'
import { useInView } from '../../hooks/useInView'
import { InteractiveExperience } from '../InteractiveExperience/InteractiveExperience'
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
  const delft = heroExperiment()
  if (delft) return <DelftHero paused={paused} experiment={delft} />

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

/**
 * Brand test (?hero=delft): fragile Delft blue on the outside,
 * an exploded mechanism on the inside.
 */
function DelftHero({ paused, experiment }: { paused: boolean; experiment: NonNullable<ReturnType<typeof heroExperiment>> }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { rootMargin: '0px 0px -10% 0px' })

  return (
    <section ref={ref} id="home" className="hero hero--delft" tabIndex={-1} aria-label="Introduction">
      <header className="hero__top">
        <a href="#top" className="hero__brand" aria-label={`${siteConfig.name} — back to top`}>
          <Wordmark />
        </a>
        <p className="hero__stamp" aria-label="Fragile, handle with care. Made in Holland.">
          <span>Fragile</span>
          <span>Handle with care · Made in Holland</span>
        </p>
      </header>

      <div className="hero__stage">
        <InteractiveExperience
          experience={experiment.experience}
          title={experiment.title}
          active={inView && !paused}
          variant="hero"
          poster={experiment.poster}
        />
      </div>

      <div className="hero__intro">
        <p className="hero__fig label">
          Fig. 01 — Delfts blauw <span className="hero__fig-status">· Hand-painted, hand-broken</span>
        </p>
        <h1 className="hero__title">Fragile. Handle with care.</h1>
        <p className="hero__statement">Or don’t. Interactive 3D for the web, by someone who breaks things open.</p>
      </div>
    </section>
  )
}
