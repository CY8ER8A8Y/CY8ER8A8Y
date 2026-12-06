import { useEffect, useState } from 'react'

/**
 * Returns the id of the section currently occupying the middle band of the
 * viewport. Used by the navigation dock for its active indicator.
 */
export function useActiveSection(ids: readonly string[]) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el)
    if (!elements.length || !('IntersectionObserver' in window)) return

    const visible = new Map<string, number>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0)
        // Pick the first section (in page order) that crosses the middle band.
        const current = ids.find((id) => (visible.get(id) ?? 0) > 0)
        if (current) setActive(current)
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.01, 1] },
    )
    elements.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [ids])

  return active
}
