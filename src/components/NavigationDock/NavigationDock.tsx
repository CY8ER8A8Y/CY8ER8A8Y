import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useActiveSection } from '../../hooks/useActiveSection'
import { prefersReducedMotion } from '../../hooks/useReducedMotion'
import { IconBadge, IconEnvelope, IconLayers, IconTray, IconViewfinder } from '../Scanner/Scanner'
import './NavigationDock.css'

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: <IconViewfinder /> },
  { id: 'projects', label: 'Werk', icon: <IconTray /> },
  { id: 'capabilities', label: 'Mogelijkheden', icon: <IconLayers /> },
  { id: 'about', label: 'Over mij', icon: <IconBadge /> },
  { id: 'contact', label: 'Contact', icon: <IconEnvelope /> },
] as const

const IDS = NAV_ITEMS.map((i) => i.id)

/** Smoothly scroll to a section and move keyboard focus to it. */
export function scrollToSection(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' })
  el.focus({ preventScroll: true })
  history.replaceState(null, '', id === 'home' ? location.pathname : `#${id}`)
}

function useAmsterdamTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const t = window.setInterval(tick, 15_000)
    return () => clearInterval(t)
  }, [])
  return time
}

/**
 * Phones: the dock keeps out of the way. It stays hidden over the hero and
 * while scrolling down (so it never covers a 3D view), and comes back as soon
 * as the visitor scrolls up or reaches the end of the page.
 */
function useTucked() {
  const [tucked, setTucked] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 720px)')
    let last = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      if (!mq.matches) {
        setTucked(false)
        last = y
        return
      }
      const hero = document.getElementById('home')
      const heroEnd = hero ? hero.offsetTop + hero.offsetHeight - window.innerHeight * 0.4 : 400
      const atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 40
      const d = y - last
      if (y < heroEnd) setTucked(true)
      else if (atEnd) setTucked(false)
      else if (d > 6) setTucked(true)
      else if (d < -6) setTucked(false)
      if (Math.abs(d) > 6) last = y
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    mq.addEventListener('change', update)
    return () => {
      window.removeEventListener('scroll', onScroll)
      mq.removeEventListener('change', update)
      cancelAnimationFrame(frame)
    }
  }, [])
  return tucked
}

export function NavigationDock() {
  const active = useActiveSection(IDS)
  const listRef = useRef<HTMLUListElement>(null)
  const time = useAmsterdamTime()
  const tucked = useTucked()

  // Proximity magnification (pointer devices only).
  useEffect(() => {
    const list = listRef.current
    if (!list || !window.matchMedia('(hover: hover) and (pointer: fine)').matches || prefersReducedMotion()) return
    const items = Array.from(list.querySelectorAll<HTMLElement>('.dock__item'))
    let frame = 0
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        for (const item of items) {
          const r = item.getBoundingClientRect()
          const d = Math.abs(e.clientX - (r.left + r.width / 2))
          const s = 1 + 0.28 * Math.max(0, 1 - d / 120) ** 2
          item.style.setProperty('--s', s.toFixed(3))
        }
      })
    }
    const leave = () => {
      cancelAnimationFrame(frame)
      items.forEach((i) => i.style.setProperty('--s', '1'))
    }
    list.addEventListener('pointermove', move)
    list.addEventListener('pointerleave', leave)
    return () => {
      list.removeEventListener('pointermove', move)
      list.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(frame)
    }
  }, [])

  const onClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    scrollToSection(id)
  }

  return (
    <nav className={`dock ${tucked ? 'is-tucked' : ''}`} aria-label="Hoofdmenu">
      <ul ref={listRef} className="dock__list">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id
          return (
            <li
              key={item.id}
              className={`dock__item ${isActive ? 'is-active' : ''} ${item.id === 'contact' ? 'dock__item--cta' : ''}`}
            >
              <a
                href={item.id === 'home' ? '#top' : `#${item.id}`}
                className="dock__link"
                aria-label={item.label}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => onClick(e, item.id)}
              >
                <span className="dock__icon">{item.icon}</span>
                {item.id === 'contact' && (
                  <span className="dock__cta-label" aria-hidden="true">
                    Contact
                  </span>
                )}
                <span className="dock__tip" aria-hidden="true">
                  {item.label}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
      {time && (
        <p className="dock__time" title="Lokale tijd in Nederland">
          <span className="dock__pulse" aria-hidden="true" />
          <span className="visually-hidden">Lokale tijd in Nederland: </span>
          NL {time}
        </p>
      )}
    </nav>
  )
}
