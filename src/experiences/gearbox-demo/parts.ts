import type { PartInfo } from '../engine/explode'

export const GEARBOX_PARTS: PartInfo[] = [
  {
    id: 'output',
    name: 'Uitgaande as',
    description: 'Vast aan de planeetdrager. In de vertragingsstand draait hij langzamer dan de ingang, maar met meer koppel.',
    spec: 'As met spie',
  },
  {
    id: 'carrier',
    name: 'Planeetdrager',
    description: 'Draagt de drie pennen van de planeetwielen. Of hij vrij is, vastgezet of vergrendeld bepaalt wat de set doet.',
    spec: '3 pennen · 120° uit elkaar',
  },
  {
    id: 'planets',
    name: 'Planeetwielen',
    description: 'Drie gelijke tandwielen die tegelijk in het zonnewiel en de ring grijpen en de belasting onderling verdelen.',
    spec: 'Elk 12 tanden',
  },
  {
    id: 'sun',
    name: 'Zonnewiel',
    description: 'De ingang. Zit in het midden en drijft alle drie de planeten tegelijk aan.',
    spec: '18 tanden',
  },
  {
    id: 'ring',
    name: 'Ringwiel',
    description: 'Een tandwiel met de tanden aan de binnenkant. Zet je het vast, dan wordt de set een vertragingskast.',
    spec: '42 binnentanden',
  },
  {
    id: 'input',
    name: 'Ingaande as',
    description: 'Verbindt de motor met het zonnewiel.',
    spec: 'Aangedreven door de snelheidsregelaar',
  },
]
