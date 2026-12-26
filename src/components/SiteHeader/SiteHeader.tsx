import type { MouseEvent } from 'react'
import { scrollToSection } from '../../scrollToSection'
import './SiteHeader.css'

const LINKS = [
  { id: 'projects', label: 'Werk' },
  { id: 'werkwijze', label: 'Werkwijze' },
  { id: 'about', label: 'Over mij' },
  { id: 'contact', label: 'Contact' },
]

/** Plain text menu at the top of the page. It scrolls away with the page, so it never covers a model. */
export function SiteHeader() {
  const onClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    scrollToSection(id)
  }
  return (
    <nav className="menu" aria-label="Hoofdmenu">
      {LINKS.map((l) => (
        <a key={l.id} href={`#${l.id}`} onClick={(e) => onClick(e, l.id)}>
          {l.label}
        </a>
      ))}
    </nav>
  )
}
