import type { PartInfo } from '../engine/explode'

export const GEARBOX_PARTS: PartInfo[] = [
  {
    id: 'output',
    name: 'Output shaft',
    description: 'Fixed to the carrier. In reduction mode it turns slower than the input, but with more torque.',
    spec: 'Keyed shaft',
  },
  {
    id: 'carrier',
    name: 'Planet carrier',
    description: 'Holds the three planet pins. Whether it is free, held or locked decides what the gearbox does.',
    spec: '3 pins · 120° apart',
  },
  {
    id: 'planets',
    name: 'Planet gears',
    description: 'Three identical gears that mesh with the sun and the ring at the same time, sharing the load between them.',
    spec: '12 teeth each',
  },
  {
    id: 'sun',
    name: 'Sun gear',
    description: 'The input. It sits in the middle and drives all three planets at once.',
    spec: '18 teeth',
  },
  {
    id: 'ring',
    name: 'Ring gear',
    description: 'A gear with its teeth on the inside. Holding it still is what turns the set into a reduction gearbox.',
    spec: '42 internal teeth',
  },
  {
    id: 'input',
    name: 'Input shaft',
    description: 'Connects the motor to the sun gear.',
    spec: 'Driven by the speed control',
  },
]
