import { useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { About } from './components/About/About'
import { Capabilities } from './components/Capabilities/Capabilities'
import { ContactSection } from './components/ContactSection/ContactSection'
import { ExperienceViewer } from './components/ExperienceViewer/ExperienceViewer'
import { Footer } from './components/Footer/Footer'
import { HeroExperience } from './components/HeroExperience/HeroExperience'
import { NavigationDock } from './components/NavigationDock/NavigationDock'
import { Process } from './components/Process/Process'
import { ProjectShowcase } from './components/ProjectShowcase/ProjectShowcase'
import { CaseStudy } from './components/CaseStudy/CaseStudy'
import { StandaloneView } from './components/StandaloneView'
import { getProject } from './data/projects'
import { siteConfig } from './data/siteConfig'
import { useReveal } from './hooks/useReveal'
import { useRoute } from './router'
// Last, so the phone adjustments win over the component styles.
import './styles/mobile.css'

const params = new URLSearchParams(window.location.search)
const standalone = params.get('view')

const SITE_TITLE = document.title

export default function App() {
  if (standalone) return <StandaloneView id={standalone} params={params} />
  return <Routed />
}

function Routed() {
  const route = useRoute()
  const project = route.name === 'case' ? getProject(route.id) : undefined
  const study = project?.caseStudy ? project : undefined

  useEffect(() => {
    document.title = study ? `${study.title} — ${siteConfig.name}` : SITE_TITLE
  }, [study])

  // New page: start at the top, or at the #section the link asked for.
  useLayoutEffect(() => {
    const id = location.hash.slice(1)
    const target = id && !id.startsWith('work-') ? document.getElementById(id) : null
    if (target) target.scrollIntoView({ block: 'start' })
    else window.scrollTo(0, 0)
  }, [route])

  return study ? <CaseStudy key={study.id} project={study} /> : <Site />
}

function Site() {
  const [openProject, setOpenProject] = useState<string | null>(null)
  const close = useCallback(() => setOpenProject(null), [])
  useReveal()

  return (
    <>
      <a className="skip-link" href="#projects">
        Direct naar het werk
      </a>
      <main id="top">
        <HeroExperience paused={!!openProject} />
        <ProjectShowcase onOpen={setOpenProject} />
        <Capabilities />
        <Process />
        <About />
        <ContactSection />
      </main>
      <Footer />
      <NavigationDock />
      <ExperienceViewer projectId={openProject} onClose={close} />
    </>
  )
}
