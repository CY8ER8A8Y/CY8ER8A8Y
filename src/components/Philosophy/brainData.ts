/**
 * Data for the brain figure in the Philosophy section. Framework-free and
 * free of three.js, so the page can render the legend before WebGL loads.
 *
 * Axes: +x is the front of the head, +y is up, -z is the LEFT hemisphere.
 * Centres are given on the left; bilateral regions are mirrored.
 *
 * This is a simplified illustration, not a scan: positions are textbook
 * approximations and the activation levels per mode are schematic, based on
 * the studies listed in SOURCES.
 */

export type RegionId =
  | 'visual'
  | 'motion'
  | 'ventral'
  | 'dorsal'
  | 'somato'
  | 'motor'
  | 'cerebellum'
  | 'prefrontal'
  | 'language'
  | 'auditory'
  | 'hippocampus'
  | 'reward'

export interface Region {
  id: RegionId
  name: string
  text: string
  /** One or more centres (left hemisphere). */
  centers: [number, number, number][]
  radius: number
  bilateral: boolean
}

export const REGIONS: Region[] = [
  {
    id: 'visual',
    name: 'Visuele schors',
    text: 'Achter in je hoofd. Maakt van licht vormen, randen en kleur.',
    centers: [[-1.0, 0.04, -0.22]],
    radius: 0.4,
    bilateral: true,
  },
  {
    id: 'motion',
    name: 'Bewegingsgebied',
    text: 'Ziet wat er beweegt, welke kant op en hoe snel.',
    centers: [[-0.74, -0.12, -0.62]],
    radius: 0.2,
    bilateral: true,
  },
  {
    id: 'ventral',
    name: 'Objectherkenning',
    text: 'Onderkant van de slaapkwab. Herkent wát je ziet.',
    centers: [[-0.42, -0.42, -0.52]],
    radius: 0.3,
    bilateral: true,
  },
  {
    id: 'dorsal',
    name: 'Ruimtelijk inzicht',
    text: 'Wandkwab. Weet waar iets is, hoe het gedraaid staat en hoe je het pakt.',
    centers: [[-0.52, 0.5, -0.4]],
    radius: 0.36,
    bilateral: true,
  },
  {
    id: 'somato',
    name: 'Tastschors',
    text: 'Een strook boven op je hoofd. Voelt wat je hand en vingers doen.',
    centers: [[-0.14, 0.62, -0.42]],
    radius: 0.27,
    bilateral: true,
  },
  {
    id: 'motor',
    name: 'Motorische schors',
    text: 'Net ervoor. Stuurt je hand: grijpen, slepen, draaien.',
    centers: [[0.12, 0.64, -0.4]],
    radius: 0.27,
    bilateral: true,
  },
  {
    id: 'cerebellum',
    name: 'Kleine hersenen',
    text: 'Onderaan, achter. Stemt beweging fijn af en leert van elke poging.',
    centers: [[-0.74, -0.52, -0.24]],
    radius: 0.42,
    bilateral: true,
  },
  {
    id: 'prefrontal',
    name: 'Prefrontale schors',
    text: 'Achter je voorhoofd. Kiest, plant en voorspelt: wat gebeurt er als ik hier trek?',
    centers: [[0.86, 0.26, -0.36]],
    radius: 0.42,
    bilateral: true,
  },
  {
    id: 'language',
    name: 'Taalgebieden',
    text: 'Meestal links. Het gebied van Broca en dat van Wernicke maken van woorden betekenis.',
    centers: [
      [0.52, -0.04, -0.62],
      [-0.42, 0.02, -0.64],
    ],
    radius: 0.2,
    bilateral: false,
  },
  {
    id: 'auditory',
    name: 'Gehoorschors',
    text: 'Bovenkant van de slaapkwab. Verwerkt geluid en stemmen.',
    centers: [[-0.06, -0.18, -0.7]],
    radius: 0.19,
    bilateral: true,
  },
  {
    id: 'hippocampus',
    name: 'Hippocampus',
    text: 'Diep in de slaapkwab. Knoopt wat en waar samen tot een herinnering.',
    centers: [[-0.2, -0.3, -0.32]],
    radius: 0.2,
    bilateral: true,
  },
  {
    id: 'reward',
    name: 'Beloningscircuit',
    text: 'Middenhersenen en striatum. Nieuwsgierigheid: dopamine die het onthouden een zetje geeft.',
    centers: [
      [0.16, -0.04, -0.2],
      [-0.26, -0.46, -0.06],
    ],
    radius: 0.17,
    bilateral: true,
  },
]

export type Activation = Partial<Record<RegionId, number>>

export interface Mode {
  key: string
  title: string
  text: string
  act: Activation
}

/** One mode per rung of the ladder. Levels are schematic (0–1). */
export const MODES: Mode[] = [
  {
    key: 'tekst',
    title: 'Alleen tekst',
    text: 'Je klant leest een beschrijving. Ogen en taalgebieden doen het werk. Hij snapt de woorden, maar ziet je product nog niet voor zich.',
    act: { visual: 0.55, language: 1, prefrontal: 0.35, hippocampus: 0.2 },
  },
  {
    key: 'fotos',
    title: "Foto's met tekst",
    text: 'De gewone productpagina. Je klant herkent het product en leest erover. Maar een foto laat één kant zien, van buiten, en hij kan er niet omheen lopen.',
    act: { visual: 0.9, ventral: 0.85, language: 0.7, prefrontal: 0.35, hippocampus: 0.25 },
  },
  {
    key: 'video',
    title: 'Productvideo',
    text: 'Je klant kijkt. Beweging en geluid zetten meer aan het werk, maar hij zit achterover. Jij bepaalt wat hij ziet en in welk tempo.',
    act: { visual: 1, motion: 1, ventral: 0.7, auditory: 0.85, language: 0.5, hippocampus: 0.25 },
  },
  {
    key: 'doen',
    title: 'Zelf uit elkaar halen',
    text: 'Je klant doet het zelf. Hij kiest, grijpt, draait en kijkt erin. Een groot deel van zijn brein werkt mee, de hippocampus knoopt het samen, en je product voelt al een beetje als het zijne.',
    act: {
      visual: 1,
      motion: 0.55,
      ventral: 0.85,
      dorsal: 1,
      somato: 0.9,
      motor: 1,
      cerebellum: 0.8,
      prefrontal: 0.9,
      hippocampus: 1,
      reward: 0.85,
      language: 0.15,
    },
  },
]

/** Extra activity while the visitor is dragging the brain themselves. */
export const DRAG_BOOST: Activation = { motor: 0.95, somato: 0.85, cerebellum: 0.7, dorsal: 0.75, prefrontal: 0.45 }

/** Long-range connections drawn as tracts, with pulses when both ends are active. */
export const TRACTS: [RegionId, RegionId][] = [
  ['visual', 'ventral'],
  ['visual', 'dorsal'],
  ['visual', 'motion'],
  ['motion', 'dorsal'],
  ['dorsal', 'motor'],
  ['dorsal', 'prefrontal'],
  ['somato', 'motor'],
  ['motor', 'cerebellum'],
  ['prefrontal', 'motor'],
  ['prefrontal', 'hippocampus'],
  ['ventral', 'hippocampus'],
  ['dorsal', 'hippocampus'],
  ['reward', 'hippocampus'],
  ['reward', 'prefrontal'],
  ['auditory', 'language'],
  ['visual', 'language'],
]

export const SOURCES = [
  {
    cite: 'Voss e.a. (2011), Nature Neuroscience',
    text: 'Wie zelf bepaalt wat hij bekijkt, onthoudt meer. De hippocampus gaat dan beter samenwerken met andere gebieden.',
    href: 'https://doi.org/10.1038/nn.2693',
  },
  {
    cite: 'Kontra e.a. (2015), Psychological Science',
    text: 'Studenten die natuurkunde voelden in plaats van zagen, gebruikten bij het nadenken later ook sensomotorische gebieden en scoorden beter.',
    href: 'https://doi.org/10.1177/0956797615569355',
  },
  {
    cite: 'Harman, Humphrey & Goodale (1999), Current Biology',
    text: 'Mensen die 3D-objecten op een scherm zelf ronddraaiden, herkenden ze later sneller dan mensen die precies dezelfde beelden alleen zagen voorbijkomen.',
    href: 'https://pubmed.ncbi.nlm.nih.gov/10574764/',
  },
  {
    cite: 'Gruber, Gelman & Ranganath (2014), Neuron',
    text: 'Nieuwsgierigheid zet het dopaminecircuit aan en helpt de hippocampus onthouden.',
    href: 'https://doi.org/10.1016/j.neuron.2014.08.060',
  },
  {
    cite: 'Peck & Shu (2009), Journal of Consumer Research',
    text: 'Alleen al iets aanraken, of je voorstellen dat je het aanraakt, geeft mensen het gevoel dat het van hen is.',
    href: 'https://doi.org/10.1086/598614',
  },
  {
    cite: 'Brasel & Gips (2014), Journal of Consumer Psychology',
    text: 'Wie een product koos op een touchscreen, voelde zich er meer eigenaar van en vroeg bijna de helft meer om het weer af te staan dan wie met een muis koos.',
    href: 'https://doi.org/10.1016/j.jcps.2013.10.003',
  },
  {
    cite: 'Schlosser (2003), Journal of Consumer Research',
    text: 'Een product waarmee je online iets kunt doen, roept levendigere beelden op van jezelf ermee. Dat verhoogt de koopintentie, vergeleken met dezelfde informatie zonder interactie.',
    href: 'https://doi.org/10.1086/376807',
  },
]
