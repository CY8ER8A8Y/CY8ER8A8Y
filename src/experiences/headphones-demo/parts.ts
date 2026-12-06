import type { PartInfo } from '../engine/explode'

/** Fictional over-ear headphones — right ear cup, outside in. */
export const HEADPHONE_PARTS: PartInfo[] = [
  {
    id: 'cap',
    name: 'Aanraakpaneel',
    description: 'Een aluminium kapje met een capacitieve laag eronder. Veeg voor het volume, tik om te pauzeren. Het lampje toont de status.',
    spec: 'Geanodiseerd aluminium · capacitief',
  },
  {
    id: 'shell',
    name: 'Oorschelp',
    description: 'De buitenbehuizing. Vorm en stijfheid bepalen hoeveel geluid van buiten binnenkomt en hoe de bas resoneert.',
    spec: 'Kunststof met soft-touch-afwerking',
  },
  {
    id: 'board',
    name: 'Hoofdprintplaat',
    description: 'Bluetooth-radio, versterker en ruisonderdrukking op één ronde print die de vorm van de schelp volgt.',
    spec: 'Print met 4 lagen',
  },
  {
    id: 'battery',
    name: 'Accu',
    description: 'Een platte pouch-cel achter de driver. Alleen deze oorschelp heeft er een, zodat de andere kant lichter blijft.',
    spec: 'Li-polymeer · ~40 uur afspelen',
  },
  {
    id: 'magnet',
    name: 'Magneet',
    description: 'Een neodymiummagneet zorgt voor een sterk, vast magnetisch veld rond de spreekspoel.',
    spec: 'Neodymium · N52',
  },
  {
    id: 'voice-coil',
    name: 'Spreekspoel',
    description: 'Dun koperdraad, tot een ring gewonden. Het muzieksignaal loopt erdoorheen en duwt de spoel het magnetisch veld in en uit.',
    spec: 'Koper-beklede aluminiumdraad',
  },
  {
    id: 'diaphragm',
    name: 'Membraan',
    description: 'Een dunne conus, vastgelijmd aan de spreekspoel. Hij zet de lucht in beweging, en die beweging is wat je hoort.',
    spec: 'Bio-cellulose · 40 mm',
  },
  {
    id: 'baffle',
    name: 'Voorplaat',
    description: 'De binnenwand die de driver op zijn plek houdt en via kleine openingen regelt hoe de lucht stroomt.',
    spec: 'Glasvezelversterkt nylon',
  },
  {
    id: 'mesh',
    name: 'Akoestisch gaas',
    description: 'Een fijn geperforeerd weefsel dat de driver beschermt en het geluid ongehinderd doorlaat.',
    spec: 'Akoestisch transparant',
  },
  {
    id: 'cushion',
    name: 'Oorkussen',
    description: 'Traagschuim in zacht leer. Het sluit rond het oor af: de helft van alle geluidsisolatie gebeurt hier.',
    spec: 'Traagschuim · proteïneleer',
  },
  {
    id: 'yoke',
    name: 'Beugels en schuiven',
    description: 'De vorken die de oorschelpen vasthouden en laten kantelen. Met de schuiven past hij op elk hoofd.',
    spec: 'Gefreesd aluminium',
  },
  {
    id: 'headband',
    name: 'Hoofdband',
    description: 'Een kern van verenstaal verdeelt de klemkracht gelijkmatig; de vulling eronder houdt het urenlang comfortabel.',
    spec: 'Verenstaal · gevoerd',
  },
]
