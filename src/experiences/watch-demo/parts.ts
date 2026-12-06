import type { PartInfo } from '../engine/explode'

/**
 * The watch's components, front to back. Order = explode order and the
 * order of the info panel's previous/next buttons.
 */
export const WATCH_PARTS: PartInfo[] = [
  {
    id: 'crystal',
    name: 'Saffierglas',
    description: 'Een licht gebold plaatje synthetisch saffier. Alleen diamant is harder, dus de wijzerplaat blijft tientallen jaren helder.',
    spec: 'Synthetisch saffier · 1,4 mm',
  },
  {
    id: 'bezel',
    name: 'Lunette',
    description: 'De gepolijste ring die het glas op de kast klemt en de wijzerplaat omlijst.',
    spec: 'Gepolijst staal',
  },
  {
    id: 'seconds-hand',
    name: 'Secondewijzer',
    description: 'Wordt aangedreven door het vierde wiel, dat precies één keer per minuut rondgaat. Het contragewicht houdt hem in elke stand in balans.',
    spec: '1 omwenteling / 60 s',
  },
  {
    id: 'minute-hand',
    name: 'Minutenwijzer',
    description: 'Zit op het minutenrad, een buisje dat met wrijving op het centrale wiel klemt. Trek de kroon uit en je kunt hem vrij verdraaien.',
    spec: '1 omwenteling / uur',
  },
  {
    id: 'hour-hand',
    name: 'Urenwijzer',
    description: 'Twaalf keer vertraagd ten opzichte van de minutenwijzer, door het wijzerwerk onder de wijzerplaat.',
    spec: '1 omwenteling / 12 uur',
  },
  {
    id: 'dial',
    name: 'Wijzerplaat',
    description: 'Het gezicht van het horloge. Opgezette indexen op een zonnestraalafwerking, met een gedrukte minutenschaal langs de rand.',
    spec: 'Zonnestraal · opgezette indexen',
  },
  {
    id: 'case',
    name: 'Kast',
    description: 'De middenkast met de hoorns. Houdt alles bij elkaar en houdt stof en water buiten.',
    spec: 'Geborsteld en gepolijst staal · Ø 40 mm',
  },
  {
    id: 'crown',
    name: 'Kroon en as',
    description: 'Opwinden doe je door te draaien, de tijd zetten door hem uit te trekken. De as loopt diep het uurwerk in.',
    spec: 'Twee standen',
  },
  {
    id: 'mainplate',
    name: 'Grondplaat',
    description: 'Het fundament van het uurwerk. Elk wiel draait tussen deze plaat en de bruggen erboven.',
    spec: 'Gerhodineerd messing · perlage',
  },
  {
    id: 'barrel',
    name: 'Veerhuis',
    description: 'Een opgerolde veer in een trommel met tanden. Terwijl die langzaam afloopt, drijft hij al het andere aan.',
    spec: 'Gangreserve ≈ 42 uur',
  },
  {
    id: 'gear-train',
    name: 'Raderwerk',
    description: 'Centraal wiel, derde en vierde wiel. Ze geven de energie van de veer door en voeren bij elke stap de snelheid op.',
    spec: 'Messing wielen · stalen rondsels',
  },
  {
    id: 'escapement',
    name: 'Echappement',
    description: 'Het ankerrad en het anker laten het raderwerk tand voor tand los. Dat is het tikken dat je hoort.',
    spec: 'Ankerrad met 15 tanden',
  },
  {
    id: 'balance',
    name: 'Onrust',
    description: 'Het hart van het horloge. Slingert in een vast ritme heen en weer, in de maat gehouden door een spiraalveer die dunner is dan een haar.',
    spec: '28.800 halve slingeringen / uur',
  },
  {
    id: 'bridges',
    name: 'Bruggen',
    description: 'Platen die de wielen van bovenaf op hun plek houden. Elke as draait in een robijn, voor zo min mogelijk wrijving.',
    spec: 'Côtes de Genève · gebruineerde schroeven',
  },
  {
    id: 'rotor',
    name: 'Rotor',
    description: 'Een halvemaanvormig gewicht dat meezwaait met elke beweging van je pols en zo de veer automatisch opwindt.',
    spec: 'Opwinding in beide richtingen',
  },
  {
    id: 'caseback',
    name: 'Glazen bodem',
    description: 'Een saffieren venster in de achterkant, zodat je het uurwerk aan het werk ziet.',
    spec: 'Geschroefd · saffieren venster',
  },
]
