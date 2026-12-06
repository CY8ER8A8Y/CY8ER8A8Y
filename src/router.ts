import { useSyncExternalStore, type MouseEvent } from 'react'

/**
 * A deliberately tiny router: the homepage, and one case page per project.
 *
 *   /                 the site
 *   /work/<id>        case page (needs an SPA fallback on the host: see README)
 *
 * Build with VITE_HASH_ROUTES=1 for hosts without a fallback: case pages
 * then live at /#work-<id> instead.
 */
const HASH_ROUTES = import.meta.env.VITE_HASH_ROUTES === '1'
const BASE = import.meta.env.BASE_URL

export type Route = { name: 'home' } | { name: 'case'; id: string }

function parse(): Route {
  const m = location.pathname.match(/\/work\/([\w-]+)\/?$/) ?? location.hash.match(/^#work-([\w-]+)$/)
  return m ? { name: 'case', id: m[1] } : { name: 'home' }
}

let current = parse()
let key = location.pathname + location.hash
const listeners = new Set<() => void>()

function update() {
  const k = location.pathname + location.hash
  if (k === key) return
  key = k
  const next = parse()
  // Only notify when the page changes, not for #section links on the same page.
  if (next.name !== current.name || (next.name === 'case' && current.name === 'case' && next.id !== current.id)) {
    current = next
    listeners.forEach((l) => l())
  }
}

function subscribe(l: () => void) {
  listeners.add(l)
  if (listeners.size === 1) {
    window.addEventListener('popstate', update)
    window.addEventListener('hashchange', update)
  }
  return () => {
    listeners.delete(l)
    if (!listeners.size) {
      window.removeEventListener('popstate', update)
      window.removeEventListener('hashchange', update)
    }
  }
}

export function useRoute() {
  return useSyncExternalStore(subscribe, () => current)
}

export function navigate(href: string) {
  history.pushState(null, '', href)
  update()
}

export const caseHref = (id: string) => (HASH_ROUTES ? `#work-${id}` : `${BASE}work/${id}`)
export const homeHref = (section?: string) => (HASH_ROUTES ? `#${section ?? 'top'}` : `${BASE}${section ? `#${section}` : ''}`)

/** onClick for <a> elements: client-side navigation, but keep cmd/ctrl-click. */
export function linkHandler(href: string) {
  return (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    navigate(href)
  }
}
