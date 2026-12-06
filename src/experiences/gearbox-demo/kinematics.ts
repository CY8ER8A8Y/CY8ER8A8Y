/**
 * Planetary gear kinematics.
 *
 * Willis equation:  (ωs − ωc) / (ωr − ωc) = −Zr / Zs
 * With the sun as input, holding a different member gives a different
 * gearbox from the same four parts.
 */

export const Z = { sun: 18, planet: 12, ring: 42 } as const // Zr = Zs + 2·Zp
export const MODULE = 0.1
export const PLANETS = 3
export const pitchR = (z: number) => (MODULE * z) / 2
export const CARRIER_R = pitchR(Z.sun) + pitchR(Z.planet)

export type Mode = 'ring-held' | 'carrier-held' | 'locked'

export const MODES: { id: Mode; label: string; title: string; text: string; held: string }[] = [
  {
    id: 'ring-held',
    label: 'Reduction',
    title: 'Ring held still',
    text: 'The planets roll around the fixed ring and drag the carrier with them — slower, stronger, same direction.',
    held: 'ring',
  },
  {
    id: 'carrier-held',
    label: 'Reverse',
    title: 'Carrier held still',
    text: 'The planets can only spin in place, so they push the ring around backwards.',
    held: 'carrier',
  },
  {
    id: 'locked',
    label: 'Direct',
    title: 'Everything locked',
    text: 'Lock any two members and nothing can move relative to anything else. The whole set turns as one.',
    held: 'none',
  },
]

/** Carrier speed as a fraction of sun speed. */
export function carrierRatio(mode: Mode) {
  if (mode === 'ring-held') return Z.sun / (Z.sun + Z.ring)
  if (mode === 'carrier-held') return 0
  return 1
}

/** Ring speed as a fraction of sun speed. */
export function ringRatio(mode: Mode) {
  const c = carrierRatio(mode)
  // ωr = ωc − (Zs/Zr)(ωs − ωc), with ωs = 1
  return c - (Z.sun / Z.ring) * (1 - c)
}

/** Angles for the sun angle θs and carrier angle φ (radians, CCW). */
export function angles(thetaS: number, phi: number) {
  const { sun: Zs, planet: Zp, ring: Zr } = Z
  const ring = phi + (Zp * Math.PI) / Zr - (Zs / Zr) * (thetaS - phi)
  const planets = Array.from({ length: PLANETS }, (_, i) => {
    const phiI = phi + (i / PLANETS) * Math.PI * 2
    return {
      position: phiI,
      spin: phiI + Math.PI - Math.PI / Zp - (Zs / Zp) * (thetaS - phiI),
    }
  })
  return { ring, planets }
}
