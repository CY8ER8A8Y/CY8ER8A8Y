import type { PartInfo } from '../engine/explode'

/**
 * The watch's components, front to back. Order = explode order and the
 * order of the info panel's previous/next buttons.
 */
export const WATCH_PARTS: PartInfo[] = [
  {
    id: 'crystal',
    name: 'Sapphire crystal',
    description: 'A slightly domed sheet of synthetic sapphire. Only diamond is harder, so the dial stays clear for decades.',
    spec: 'Synthetic sapphire · 1.4 mm',
  },
  {
    id: 'bezel',
    name: 'Bezel',
    description: 'The polished ring that clamps the crystal to the case and frames the dial.',
    spec: 'Polished steel',
  },
  {
    id: 'seconds-hand',
    name: 'Seconds hand',
    description: 'Driven by the fourth wheel, which turns exactly once a minute. The counterweight keeps it balanced in every position.',
    spec: '1 rotation / 60 s',
  },
  {
    id: 'minute-hand',
    name: 'Minute hand',
    description: 'Sits on the cannon pinion, a friction-fit tube on the centre wheel. Pulling the crown lets you turn it freely.',
    spec: '1 rotation / hour',
  },
  {
    id: 'hour-hand',
    name: 'Hour hand',
    description: 'Geared down 12 : 1 from the minute hand by the motion works hidden under the dial.',
    spec: '1 rotation / 12 hours',
  },
  {
    id: 'dial',
    name: 'Dial',
    description: 'The face. Applied indices are set into a sunburst finish, with a printed minute track around the edge.',
    spec: 'Sunburst · applied indices',
  },
  {
    id: 'case',
    name: 'Case',
    description: 'The middle case and lugs. It holds everything together and keeps dust and water out.',
    spec: 'Brushed and polished steel · Ø 40 mm',
  },
  {
    id: 'crown',
    name: 'Crown & stem',
    description: 'Wind the mainspring, or pull it out to set the time. The stem reaches deep into the movement.',
    spec: 'Two positions',
  },
  {
    id: 'mainplate',
    name: 'Main plate',
    description: 'The foundation of the movement. Every wheel pivots between this plate and the bridges above it.',
    spec: 'Rhodium-plated brass · perlage',
  },
  {
    id: 'barrel',
    name: 'Mainspring barrel',
    description: 'A coiled spring inside a toothed drum. As it slowly unwinds it powers everything else.',
    spec: 'Power reserve ≈ 42 h',
  },
  {
    id: 'gear-train',
    name: 'Gear train',
    description: 'Centre, third and fourth wheels. They pass the spring’s energy along while multiplying speed at each step.',
    spec: 'Brass wheels · steel pinions',
  },
  {
    id: 'escapement',
    name: 'Escapement',
    description: 'The escape wheel and pallet fork release the gear train one tooth at a time. This is the tick you hear.',
    spec: '15-tooth escape wheel',
  },
  {
    id: 'balance',
    name: 'Balance wheel',
    description: 'The heart of the watch. It swings back and forth at a steady rate, held in rhythm by a hairspring finer than a hair.',
    spec: '28,800 vibrations / hour',
  },
  {
    id: 'bridges',
    name: 'Bridges',
    description: 'Plates that hold the wheels in place from above, each pivot sitting in a ruby jewel to reduce friction.',
    spec: 'Côtes de Genève · blued screws',
  },
  {
    id: 'rotor',
    name: 'Rotor',
    description: 'A half-moon weight that swings with every movement of your wrist and winds the mainspring automatically.',
    spec: 'Bidirectional winding',
  },
  {
    id: 'caseback',
    name: 'Exhibition caseback',
    description: 'A sapphire window in the back, so the movement can be seen working.',
    spec: 'Screw-down · sapphire window',
  },
]
