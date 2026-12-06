/**
 * Delft-blue ornaments for the interface: tile corners, the sprig, the
 * three dots and the double rule. Drawn as brushwork in two tones: a dark
 * cobalt line (currentColor) and a pale wash. They decorate the site's UI
 * only; the 3D work itself is never dressed up as earthenware.
 */
import './Delft.css'

const TAU = Math.PI * 2

/** A teardrop petal from radius r0 to r1 along angle a (radians), w wide. */
function petal(cx: number, cy: number, a: number, r0: number, r1: number, w: number) {
  const c = Math.cos(a), s = Math.sin(a)
  const px = -s, py = c
  const at = (r: number, off: number) => `${(cx + c * r + px * off).toFixed(2)} ${(cy + s * r + py * off).toFixed(2)}`
  const m = r0 + (r1 - r0) * 0.45
  return `M${at(r0, 0)} C${at(m, w)} ${at(r1 - 2, w * 0.7)} ${at(r1, 0)} C${at(r1 - 2, -w * 0.7)} ${at(m, -w)} ${at(r0, 0)}Z`
}

const Q = TAU / 4
const CORNER_PETALS = [0.1, 0.37, 0.63, 0.9].map((f) => petal(0, 0, f * Q, 13, 39, 7.4))
const CORNER_VEINS = [0.1, 0.37, 0.63, 0.9].map((f) => petal(0, 0, f * Q, 15, 31, 1.3))
const CORNER_LEAVES = [0.235, 0.5, 0.765].map((f) => petal(0, 0, f * Q, 12, 27, 3))
const CORNER_BEADS = [0.06, 0.22, 0.38, 0.54, 0.7, 0.86].map((f) => [Math.cos(f * Q) * 10.8 + 0.6, Math.sin(f * Q) * 10.8 + 0.6])

/**
 * A quarter flower that sits in the corner of a tile, with a scroll along
 * each edge. Drawn for the top-left corner; rotate it for the others.
 */
export function CornerOrnament({ className = '' }: { className?: string }) {
  const scroll = 'M41 4.5c5.5-2.6 11.6-1.8 14.6 2 2.4 3 1.4 7-1.8 7.6-2.6.5-4.3-1.8-3-3.6'
  const leaf = 'M44.6 4.2c1.6 3.6 4.6 5.6 8.6 6.2-1.4-3.8-4.4-5.8-8.6-6.2z'
  return (
    <svg className={`delft-corner ${className}`} viewBox="0 0 64 64" aria-hidden="true">
      {CORNER_PETALS.map((d, i) => (
        <path key={i} d={d} className="delft-wash-line" />
      ))}
      {CORNER_VEINS.map((d, i) => (
        <path key={`v${i}`} d={d} className="delft-ink" />
      ))}
      {CORNER_LEAVES.map((d, i) => (
        <path key={`s${i}`} d={d} className="delft-ink" />
      ))}
      <path d="M0 0h9a9 9 0 0 1-9 9z" className="delft-ink" />
      {CORNER_BEADS.map(([x, y], i) => (
        <circle key={`b${i}`} cx={x} cy={y} r="0.9" className="delft-ink" />
      ))}
      {/* a scroll and a leaf along each edge */}
      <path d={scroll} className="delft-line" />
      <path d={leaf} className="delft-ink" />
      <g transform="matrix(0 1 1 0 0 0)">
        <path d={scroll} className="delft-line" />
        <path d={leaf} className="delft-ink" />
      </g>
      <circle cx="40" cy="40" r="1.5" className="delft-ink" />
      <circle cx="45" cy="35.5" r="1" className="delft-ink" />
      <circle cx="35.5" cy="45" r="1" className="delft-ink" />
    </svg>
  )
}

/** Four corner ornaments, positioned in the corners of the nearest positioned parent. */
export function TileCorners({ className = '' }: { className?: string }) {
  return (
    <span className={`delft-corners ${className}`} aria-hidden="true">
      <CornerOrnament className="delft-corner--tl" />
      <CornerOrnament className="delft-corner--tr" />
      <CornerOrnament className="delft-corner--br" />
      <CornerOrnament className="delft-corner--bl" />
    </span>
  )
}

/** Two leafy branches meeting in a point, as painted above and below a tile’s text. */
export function Sprig({ className = '', flip = false }: { className?: string; flip?: boolean }) {
  const leaves = [0, 1, 2, 3].map((k) => {
    // leaves along a curved stem from (40,28) up to (16,8)
    const t = 0.22 + k * 0.22
    const x = 40 - 24 * t - 4 * Math.sin(t * Math.PI)
    const y = 28 - 20 * t
    const a = -2.25 + k * 0.12
    const up = petal(x, y, a - 0.9, 0.5, 8.5 - k * 0.9, 2.3)
    const down = petal(x, y, a + 0.85, 0.5, 7.5 - k * 0.9, 2.1)
    return [up, down]
  })
  return (
    <svg className={`delft-sprig ${className}`} viewBox="0 0 80 32" aria-hidden="true" style={flip ? { transform: 'scaleY(-1)' } : undefined}>
      <g>
        <path d="M40 29C33 24 24 16 15 8" className="delft-line" />
        {leaves.flat().map((d, i) => (
          <path key={i} d={d} className={i % 2 ? 'delft-wash-line' : 'delft-ink'} />
        ))}
      </g>
      <g transform="translate(80 0) scale(-1 1)">
        <path d="M40 29C33 24 24 16 15 8" className="delft-line" />
        {leaves.flat().map((d, i) => (
          <path key={i} d={d} className={i % 2 ? 'delft-wash-line' : 'delft-ink'} />
        ))}
      </g>
      <circle cx="40" cy="29.5" r="1.8" className="delft-ink" />
    </svg>
  )
}

/** The little three-dot cluster that fills empty glaze on a tile. */
export function Dots({ className = '' }: { className?: string }) {
  return (
    <svg className={`delft-dots ${className}`} viewBox="0 0 12 10" aria-hidden="true">
      <circle cx="6" cy="2.2" r="1.5" />
      <circle cx="2.4" cy="7.6" r="1.5" />
      <circle cx="9.6" cy="7.6" r="1.5" />
    </svg>
  )
}

/* ── Icons, painted in the same hand ─────────────────────── */

const ICON = { width: 24, height: 24, viewBox: '0 0 24 24', 'aria-hidden': true, className: 'delft-icon' } as const

/** Windmill: the sails turn, like everything else on this site. */
export const IconWindmill = () => (
  <svg {...ICON}>
    <path d="M9.2 21.2 10.4 11h3.2l1.2 10.2z" className="delft-wash" />
    <path d="M9.2 21.2 10.4 11h3.2l1.2 10.2zM7.5 21.2h9M11.2 21.2v-3a.8.8 0 0 1 1.6 0v3" className="delft-line" />
    <g className="delft-icon__sails">
      <path d="m12 10.6-6.4-6.4M12 10.6l6.4-6.4M12 10.6l-6.4 6.4M12 10.6l6.4 6.4" className="delft-line" />
      <path d="m5.6 4.2 2.6-.6 2.4 2.4-1.9 1.3zM18.4 4.2l.6 2.6-2.4 2.4-1.3-1.9zM5.6 17l-.6-2.6 2.4-2.4 1.3 1.9z" className="delft-wash-line" />
    </g>
    <circle cx="12" cy="10.6" r="1.2" className="delft-ink" />
  </svg>
)

/** A tile with its rosette: the work. */
export const IconTile = () => (
  <svg {...ICON}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="1.2" className="delft-wash" />
    <rect x="3.5" y="3.5" width="17" height="17" rx="1.2" className="delft-line" />
    <circle cx="12" cy="12" r="4.6" className="delft-line" />
    <path d="M12 8.6c1 1.2 1 2.2 0 3.4-1-1.2-1-2.2 0-3.4zM12 15.4c1-1.2 1-2.2 0-3.4-1 1.2-1 2.2 0 3.4zM8.6 12c1.2-1 2.2-1 3.4 0-1.2 1-2.2 1-3.4 0zM15.4 12c-1.2-1-2.2-1-3.4 0 1.2 1 2.2 1 3.4 0z" className="delft-ink" />
    <path d="M3.5 6.6a3.1 3.1 0 0 0 3.1-3.1M20.5 6.6a3.1 3.1 0 0 1-3.1-3.1M3.5 17.4a3.1 3.1 0 0 1 3.1 3.1M20.5 17.4a3.1 3.1 0 0 0-3.1 3.1" className="delft-line" />
  </svg>
)

/** Tulip: what can be done. */
export const IconTulip = () => (
  <svg {...ICON}>
    <path d="M7.4 5.2c1.4 1 2.6 2 3 3.2.5-1.6 1-2.8 1.6-4.4.6 1.6 1.1 2.8 1.6 4.4.4-1.2 1.6-2.2 3-3.2.6 3.2.2 6.6-1.6 8-1.2 1-4.8 1-6 0-1.8-1.4-2.2-4.8-1.6-8z" className="delft-wash" />
    <path d="M7.4 5.2c1.4 1 2.6 2 3 3.2.5-1.6 1-2.8 1.6-4.4.6 1.6 1.1 2.8 1.6 4.4.4-1.2 1.6-2.2 3-3.2.6 3.2.2 6.6-1.6 8-1.2 1-4.8 1-6 0-1.8-1.4-2.2-4.8-1.6-8z" className="delft-line" />
    <path d="M12 14v7" className="delft-line" />
    <path d="M12 20.6c-2.8-.2-4.8-1.8-5.6-4.4 2.6.2 4.6 1.6 5.6 4.4zM12 19c1.2-2 3-3 5-3-.6 2-2.4 3.2-5 3z" className="delft-ink" />
  </svg>
)

/** A canal-house gable: about. */
export const IconGable = () => (
  <svg {...ICON}>
    <path d="M6 21V11.4c1.4 0 1.6-1.6 3-1.6V7.2c1 0 1.4-.8 1.6-2.4h2.8c.2 1.6.6 2.4 1.6 2.4v2.6c1.4 0 1.6 1.6 3 1.6V21z" className="delft-wash" />
    <path d="M6 21V11.4c1.4 0 1.6-1.6 3-1.6V7.2c1 0 1.4-.8 1.6-2.4h2.8c.2 1.6.6 2.4 1.6 2.4v2.6c1.4 0 1.6 1.6 3 1.6V21zM4.5 21h15" className="delft-line" />
    <path d="M10.6 21v-3.4a1.4 1.4 0 0 1 2.8 0V21M8.4 13.2h1.8v2H8.4zM13.8 13.2h1.8v2h-1.8zM11.1 9.4h1.8v2h-1.8z" className="delft-line" />
  </svg>
)

/** A sealed letter: contact. */
export const IconLetter = () => (
  <svg {...ICON}>
    <rect x="3.2" y="6" width="17.6" height="12.4" rx="1.2" className="delft-wash" />
    <path d="M4.4 6h15.2c.7 0 1.2.5 1.2 1.2v10c0 .7-.5 1.2-1.2 1.2H4.4c-.7 0-1.2-.5-1.2-1.2v-10C3.2 6.5 3.7 6 4.4 6z" className="delft-line" />
    <path d="m3.6 6.8 8.4 6.4 8.4-6.4" className="delft-line" />
    <circle cx="12" cy="13.4" r="2.1" className="delft-ink" />
  </svg>
)
