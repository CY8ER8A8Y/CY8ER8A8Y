import type { PartInfo } from '../engine/explode'

export const PLATE_PARTS: PartInfo[] = [
  {
    id: 'plate',
    name: 'The plate',
    description:
      'Tin-glazed earthenware, painted by hand in cobalt blue. Fragile, precious, handle with care. Or, in this case, not at all.',
    spec: 'Ø 32 cm · drawn and broken in code',
  },
  {
    id: 'great-wheel',
    name: 'Great wheel',
    description: 'The big brass wheel at the centre. Everything else in the train takes its pace from it.',
    spec: '40 teeth · 5 spokes',
  },
  {
    id: 'intermediate',
    name: 'Intermediate wheel',
    description: 'Meshes with the great wheel and turns twice as fast, in the opposite direction.',
    spec: '20 teeth · steel',
  },
  {
    id: 'cobalt-pinion',
    name: 'Cobalt pinion',
    description: 'The smallest wheel, and the fastest: two and a half turns for every turn of the great wheel. Enamelled in the plate’s own blue.',
    spec: '16 teeth · enamelled',
  },
  {
    id: 'balance',
    name: 'Balance wheel',
    description: 'Swings back and forth on its hairspring. In a clock it would keep the time; here it keeps the whole thing alive.',
    spec: 'Oscillating · hairspring',
  },
  {
    id: 'mainplate',
    name: 'Mainplate',
    description: 'The dark plate the wheels are mounted on, hidden behind the plate until it breaks.',
    spec: 'Ø 30 cm · steel',
  },
]
