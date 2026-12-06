import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useActiveSection } from '../../hooks/useActiveSection'
import { prefersReducedMotion } from '../../hooks/useReducedMotion'
import './NavigationDock.css'

const ICON = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

export const NAV_ITEMS = [
  {
    id: 'home',
    label: 'Home',
    icon: (
      <svg {...ICON}>
        <circle cx="12" cy="12" r="7.5" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: (
      <svg {...ICON}>
        <path d="M4 7.2 12 3.8l8 3.4-8 3.4z" />
        <path d="M4 12 12 15.4 20 12" />
        <path d="M4 16.8 12 20.2l8-3.4" />
      </svg>
    ),
  },
  {
    id: 'capabilities',
    label: 'Capabilities',
    icon: (
      <svg {...ICON}>
        <path d="M12 3.5 19.5 7.7v8.6L12 20.5l-7.5-4.2V7.7z" />
        <path d="M4.5 7.7 12 12l7.5-4.3M12 12v8.5" />
      </svg>
    ),
  },
  {
    id: 'about',
    label: 'About',
    icon: (
      <svg {...ICON}>
        <circle cx="12" cy="8.5" r="3.5" />
        <path d="M5 20c.8-3.6 3.6-5.6 7-5.6s6.2 2 7 5.6" />
      </svg>
    ),
  },
  {
    id: 'contact',
    label: 'Contact',
    icon: (
      <svg {...ICON}>
        <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
        <path d="m4.5 7 7.5 5.5L19.5 7" />
      </svg>
    ),
  },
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
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' })
    const tick = () => setTime(fmt.format(new Date()))
    tick()
    const t = window.setInterval(tick, 15_000)
    return () => clearInterval(t)
  }, [])
  return time
}

export function NavigationDock() {
  const active = useActiveSection(IDS)
  const listRef = useRef<HTMLUListElement>(null)
  const time = useAmsterdamTime()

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
    <nav className="dock" aria-label="Main">
      <ul ref={listRef} className="dock__list">
        {NAV_ITEMS.map((item) => {
          const isActive = active === item.id
          return (
            <li key={item.id} className={`dock__item ${isActive ? 'is-active' : ''}`}>
              <a
                href={item.id === 'home' ? '#top' : `#${item.id}`}
                className="dock__link"
                aria-label={item.label}
                aria-current={isActive ? 'location' : undefined}
                onClick={(e) => onClick(e, item.id)}
              >
                <span className="dock__icon">{item.icon}</span>
                <span className="dock__tip" aria-hidden="true">
                  {item.label}
                </span>
              </a>
            </li>
          )
        })}
      </ul>
      {time && (
        <p className="dock__time" title="Local time in the Netherlands">
          <span className="dock__pulse" aria-hidden="true" />
          <span className="visually-hidden">Local time in the Netherlands: </span>
          NL {time}
        </p>
      )}
    </nav>
  )
}
