import { useEffect, useState, type RefObject } from 'react'

/**
 * Tracks whether an element is in (or near) the viewport.
 * `once` keeps it true after the first intersection — used for reveal
 * animations and lazy loading. Without `once` it follows visibility —
 * used to pause 3D render loops off-screen.
 */
export function useInView(
  ref: RefObject<Element | null>,
  { rootMargin = '0px', threshold = 0, once = false } = {},
) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setInView(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          if (once) io.disconnect()
        } else if (!once) {
          setInView(false)
        }
      },
      { rootMargin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, rootMargin, threshold, once])

  return inView
}
