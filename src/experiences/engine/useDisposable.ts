import { useEffect, useMemo, type DependencyList } from 'react'

type Disposable = { dispose: () => void }

function disposeDeep(value: unknown, seen = new Set<unknown>()) {
  if (!value || typeof value !== 'object' || seen.has(value)) return
  seen.add(value)
  if (typeof (value as Disposable).dispose === 'function') {
    ;(value as Disposable).dispose()
    return
  }
  const values = Array.isArray(value) ? value : Object.values(value as Record<string, unknown>)
  for (const v of values) disposeDeep(v, seen)
}

/**
 * useMemo for Three.js resources: everything with a `.dispose()` inside the
 * returned value (object, array or nested) is disposed on unmount.
 * Three.js re-uploads disposed resources automatically if they are used
 * again, so React StrictMode double-mounting is safe.
 */
export function useDisposable<T>(factory: () => T, deps: DependencyList = []): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(factory, deps)
  useEffect(() => () => disposeDeep(value), [value])
  return value
}
