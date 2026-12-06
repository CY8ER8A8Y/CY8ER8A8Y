import { useCallback, useState } from 'react'
import { About } from './components/About/About'
import { Capabilities } from './components/Capabilities/Capabilities'
import { ContactSection } from './components/ContactSection/ContactSection'
import { ExperienceViewer } from './components/ExperienceViewer/ExperienceViewer'
import { Footer } from './components/Footer/Footer'
import { HeroExperience } from './components/HeroExperience/HeroExperience'
import { NavigationDock } from './components/NavigationDock/NavigationDock'
import { Philosophy } from './components/Philosophy/Philosophy'
import { ProjectShowcase } from './components/ProjectShowcase/ProjectShowcase'
import { StandaloneView } from './components/StandaloneView'
import { useReveal } from './hooks/useReveal'

const params = new URLSearchParams(window.location.search)
const standalone = params.get('view')

export default function App() {
  if (standalone) return <StandaloneView id={standalone} params={params} />
  return <Site />
}

function Site() {
  const [openProject, setOpenProject] = useState<string | null>(null)
  const close = useCallback(() => setOpenProject(null), [])
  useReveal()

  return (
    <>
      <a className="skip-link" href="#projects">
        Skip to projects
      </a>
      <main id="top">
        <HeroExperience paused={!!openProject} />
        <ProjectShowcase onOpen={setOpenProject} />
        <Capabilities />
        <Philosophy />
        <About />
        <ContactSection />
      </main>
      <Footer />
      <NavigationDock />
      <ExperienceViewer projectId={openProject} onClose={close} />
    </>
  )
}
