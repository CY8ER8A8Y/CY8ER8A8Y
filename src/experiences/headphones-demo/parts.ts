import type { PartInfo } from '../engine/explode'

/** Fictional over-ear headphones — right ear cup, outside in. */
export const HEADPHONE_PARTS: PartInfo[] = [
  {
    id: 'cap',
    name: 'Touch panel',
    description: 'An aluminium cap with a capacitive layer underneath. Swipe for volume, tap to pause. The small light shows status.',
    spec: 'Anodised aluminium · capacitive',
  },
  {
    id: 'shell',
    name: 'Ear cup shell',
    description: 'The outer housing. Its shape and stiffness decide how much outside noise gets in, and how the bass resonates.',
    spec: 'Soft-touch polymer',
  },
  {
    id: 'board',
    name: 'Main board',
    description: 'Bluetooth radio, amplifier and noise-cancelling processor on one round board that follows the cup.',
    spec: '4-layer PCB',
  },
  {
    id: 'battery',
    name: 'Battery',
    description: 'A thin pouch cell tucked behind the driver. Only one ear cup carries it, so the other side stays lighter.',
    spec: 'Li-polymer · ~40 h playback',
  },
  {
    id: 'magnet',
    name: 'Magnet',
    description: 'A neodymium magnet creates a strong, fixed magnetic field around the voice coil.',
    spec: 'Neodymium · N52',
  },
  {
    id: 'voice-coil',
    name: 'Voice coil',
    description: 'Fine copper wire wound into a ring. The music signal flows through it and pushes it in and out of the magnetic field.',
    spec: 'Copper-clad aluminium wire',
  },
  {
    id: 'diaphragm',
    name: 'Diaphragm',
    description: 'A thin cone glued to the voice coil. It moves the air — that movement is the sound you hear.',
    spec: 'Bio-cellulose · 40 mm',
  },
  {
    id: 'baffle',
    name: 'Front baffle',
    description: 'The inner wall that holds the driver in place and tunes how air flows through small vents.',
    spec: 'Glass-filled nylon',
  },
  {
    id: 'mesh',
    name: 'Acoustic mesh',
    description: 'A fine perforated fabric that protects the driver while letting sound pass through untouched.',
    spec: 'Acoustically transparent',
  },
  {
    id: 'cushion',
    name: 'Ear cushion',
    description: 'Slow-recovery foam wrapped in soft leather. It seals around the ear — half of all noise isolation happens here.',
    spec: 'Memory foam · protein leather',
  },
  {
    id: 'yoke',
    name: 'Yokes & sliders',
    description: 'The forks that hold each ear cup and let it swivel. The sliders extend for different head sizes.',
    spec: 'Machined aluminium',
  },
  {
    id: 'headband',
    name: 'Headband',
    description: 'A spring-steel core spreads the clamping force evenly; the padding underneath keeps it comfortable for hours.',
    spec: 'Spring steel · padded',
  },
]
