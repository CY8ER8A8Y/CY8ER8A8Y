/**
 * Scanner overlays for the interface: detection corners, a centre reticle,
 * a tag block with a leader line, and a few line icons. They sit on top of
 * the visuals with pointer-events off, so the 3D work underneath stays
 * untouched and fully interactive.
 */
import './Scanner.css'

interface FrameProps {
  className?: string
  /** Small tag in the top-right corner, e.g. 'SCAN // 01'. */
  tag?: string
  /** Show a small crosshair in the centre. */
  reticle?: boolean
  /** Corner colour: detection red (default) or technical black. */
  tone?: 'red' | 'ink'
}

/** Four 1px detection corners around the parent (which must be positioned). */
export function ScanFrame({ className = '', tag, reticle = false, tone = 'red' }: FrameProps) {
  return (
    <span className={`scan-frame scan-frame--${tone} ${className}`} aria-hidden="true">
      <span className="scan-frame__c scan-frame__c--tl" />
      <span className="scan-frame__c scan-frame__c--tr" />
      <span className="scan-frame__c scan-frame__c--bl" />
      <span className="scan-frame__c scan-frame__c--br" />
      {reticle && <span className="scan-frame__reticle" />}
      {tag && (
        <span className="scan-frame__tag">
          <span className="scan-tag">{tag}</span>
        </span>
      )}
    </span>
  )
}

/** A measuring rule: hairline with ticks and a detection square at its start. */
export function ScanRule({ className = '' }: { className?: string }) {
  return <span className={`scan-rule ${className}`} aria-hidden="true" />
}

/** A tiny reticle, used as a separator mark. */
export function ScanMark({ className = '' }: { className?: string }) {
  return (
    <svg className={`scan-mark ${className}`} viewBox="0 0 12 12" aria-hidden="true">
      <rect x="2.5" y="2.5" width="7" height="7" />
      <path d="M6 0v2.5M6 9.5V12M0 6h2.5M9.5 6H12" />
    </svg>
  )
}

/* ── Dock icons: 24px line drawings, square caps, no rounding ───────── */

const ICON = {
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  'aria-hidden': true,
  className: 'scan-icon',
} as const

/** Home: a viewfinder with a centre point. */
export const IconViewfinder = () => (
  <svg {...ICON}>
    <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
    <path className="scan-icon__hot" d="M10.5 12h3M12 10.5v3" />
  </svg>
)

/** Work: a tray with an object in it. */
export const IconTray = () => (
  <svg {...ICON}>
    <path d="M3.5 14.5h17v5h-17z" />
    <path className="scan-icon__hot" d="M8 5.5h8v9H8z" />
  </svg>
)

/** Capabilities: stacked layers. */
export const IconLayers = () => (
  <svg {...ICON}>
    <path d="M12 4 20.5 8.5 12 13 3.5 8.5z" />
    <path className="scan-icon__hot" d="m3.5 12.5 8.5 4.5 8.5-4.5" />
    <path d="m3.5 16 8.5 4.5 8.5-4.5" />
  </svg>
)

/** About: an ID badge. */
export const IconBadge = () => (
  <svg {...ICON}>
    <path d="M4 5.5h16v13H4z" />
    <path className="scan-icon__hot" d="M7 9h4v5H7z" />
    <path d="M13.5 10h4M13.5 13h3" />
  </svg>
)

/** Contact: an envelope. */
export const IconEnvelope = () => (
  <svg {...ICON}>
    <path d="M3.5 6h17v12h-17z" />
    <path className="scan-icon__hot" d="m3.5 6 8.5 7 8.5-7" />
  </svg>
)
