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
    label: 'Vertraging',
    title: 'Ringwiel vastgezet',
    text: 'De planeten rollen langs de vaste ring en nemen de drager mee: langzamer, krachtiger, zelfde draairichting.',
    held: 'ring',
  },
  {
    id: 'carrier-held',
    label: 'Achteruit',
    title: 'Drager vastgezet',
    text: 'De planeten kunnen alleen op hun plek draaien, en duwen de ring daardoor de andere kant op.',
    held: 'carrier',
  },
  {
    id: 'locked',
    label: 'Direct',
    title: 'Alles vergrendeld',
    text: 'Zet twee delen aan elkaar vast en niets kan nog ten opzichte van de rest bewegen. De hele set draait als één geheel.',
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
