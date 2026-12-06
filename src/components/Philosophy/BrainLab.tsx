import { useEffect, useRef, useState } from 'react'
import { useInView } from '../../hooks/useInView'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { hasWebGL } from '../../hooks/useWebGLSupport'
import { MODES, REGIONS, SOURCES, DRAG_BOOST, type RegionId } from './brainData'
import type { BrainHandle } from './brainEngine'

interface Props {
  mode: number
}

/** The brain figure plus its legend. The ladder above picks the mode. */
export function BrainLab({ mode }: Props) {
  const fig = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const api = useRef<BrainHandle | null>(null)
  const near = useInView(fig, { rootMargin: '400px', once: true })
  const visible = useInView(fig)
  const reduced = useReducedMotion()
  const [webgl] = useState(() => hasWebGL())
  const [ready, setReady] = useState(false)
  const [hover, setHover] = useState<RegionId | null>(null)
  const [dragging, setDragging] = useState(false)
  const [dragged, setDragged] = useState(false)

  useEffect(() => {
    if (!near || !webgl) return
    let handle: BrainHandle | null = null
    let cancelled = false
    import('./brainEngine').then(({ mountBrain }) => {
      if (cancelled || !fig.current) return
      handle = mountBrain(fig.current, {
        reducedMotion: reduced,
        label: label.current,
        onHover: setHover,
        onDrag: (d) => {
          setDragging(d)
          if (d) setDragged(true)
        },
      })
      api.current = handle
      setReady(true)
    })
    return () => {
      cancelled = true
      handle?.dispose()
      api.current = null
      setReady(false)
    }
  }, [near, webgl, reduced])

  useEffect(() => {
    api.current?.setTarget(MODES[mode].act)
  }, [mode, ready])

  useEffect(() => {
    api.current?.setActive(visible)
  }, [visible, ready])

  const current = MODES[mode]
  const level = (id: RegionId) => Math.max(current.act[id] ?? 0, dragging ? (DRAG_BOOST[id] ?? 0) : 0)
  const count = REGIONS.filter((r) => level(r.id) >= 0.5).length
  const info = REGIONS.find((r) => r.id === hover)

  return (
    <div className="brain">
      <div className="brain__layout">
        <div
          ref={fig}
          className={`brain__fig${ready ? ' is-ready' : ''}`}
          tabIndex={webgl ? 0 : undefined}
          role="img"
          aria-label={`Vereenvoudigd netwerkmodel van de hersenen bij ${current.title.toLowerCase()}. Actief: ${REGIONS.filter((r) => level(r.id) >= 0.5)
            .map((r) => r.name)
            .join(', ')}. Pijltjestoetsen draaien het model.`}
        >
          <p className="brain__plate label">
            Prent · Wat er oplicht
            <br />
            <span className="brain__plate-mode">
              {String(mode + 1).padStart(2, '0')} · {current.title}
            </span>
          </p>
          <span ref={label} className="brain__tag label" aria-hidden="true">
            {info?.name}
          </span>
          {!webgl && <p className="brain__nogl">Je browser laat hier geen 3D zien. De lijst hiernaast vertelt hetzelfde verhaal.</p>}
          {webgl && (
            <p className="brain__hint label" aria-hidden="true">
              {dragging ? (
                <span className="brain__hint-live">Jij draait nu zelf. Kijk wat er oplicht.</span>
              ) : dragged ? (
                'Wijs een gebied aan voor uitleg'
              ) : (
                'Sleep om te draaien · Wijs een gebied aan'
              )}
            </p>
          )}
        </div>

        <aside className="brain__panel" aria-label="Uitleg bij het model">
          <p className="brain__count">
            <b className="num">{count}</b>
            <span>van de {REGIONS.length} gebieden doen flink mee</span>
          </p>
          <p className="brain__mode-text" aria-live="polite">
            {current.text}
          </p>

          <ul className="brain__regions">
            {REGIONS.map((r) => {
              const l = level(r.id)
              return (
                <li
                  key={r.id}
                  className={`${l >= 0.5 ? 'is-on' : l > 0 ? 'is-low' : ''}${hover === r.id ? ' is-hover' : ''}`}
                  onPointerEnter={() => {
                    setHover(r.id)
                    api.current?.setHover(r.id)
                  }}
                  onPointerLeave={() => {
                    setHover(null)
                    api.current?.setHover(null)
                  }}
                >
                  <span className="brain__name">{r.name}</span>
                  <span className="brain__meter" aria-hidden="true">
                    <i style={{ transform: `scaleX(${l})` }} />
                  </span>
                </li>
              )
            })}
          </ul>

          <p className="brain__info">
            {info ? (
              <>
                <b>{info.name}.</b> {info.text}
              </>
            ) : (
              'Wijs een gebied aan, in het model of in de lijst.'
            )}
          </p>
        </aside>
      </div>

      <details className="brain__sources">
        <summary>
          <span className="label">Vereenvoudigde illustratie, geen hersenscan.</span> Waar dit op gebaseerd is
        </summary>
        <p>
          Ik ben geen neurowetenschapper. De plekken kloppen bij benadering en de sterktes zijn schematisch. Het punt
          komt uit deze onderzoeken:
        </p>
        <ul>
          {SOURCES.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noreferrer">
                {s.cite}
              </a>
              <span>{s.text}</span>
            </li>
          ))}
        </ul>
      </details>
    </div>
  )
}
