import type { Experience } from '../experiences/types'

/**
 * ─────────────────────────────────────────────────────────────
 *  PROJECT REGISTRY
 *  Add, remove or reorder projects here. Nothing else needs to change:
 *  the showcase, the viewer and the hero all read from this list.
 * ─────────────────────────────────────────────────────────────
 */
/** One image in the "In real life" part of a case study. */
export interface CaseShot {
  /**
   * Path to the image, e.g. '/images/cases/schuifpui/desktop.jpg'.
   * Leave null until you have the screenshot: the shot is not shown until then.
   */
  src: string | null
  /** What the image shows, which decides its width: a wide screen, a phone or a photo. */
  frame: 'desktop' | 'mobile' | 'photo'
  alt: string
  caption: string
}

/**
 * A case page at /work/<project-id>. Visitors try the live experience first,
 * then scroll into the story and see how it was used in real life.
 */
export interface CaseStudy {
  /** Client name. Leave '' until you may name them; nothing is shown then. */
  client: string
  /** Your role, e.g. 'Concept, design and development'. */
  role: string
  /** Opening paragraph under the live experience. */
  intro: string
  /** Short facts in a list beside the intro. */
  facts: { label: string; value: string }[]
  chapters: { heading: string; body: string[] }[]
  /** Screenshots of the model on the client's own website. Hidden while there are none. */
  integration: {
    heading: string
    intro: string
    /** Optional link to the live page. Leave '' to hide the button. */
    liveUrl: string
    shots: CaseShot[]
  }
}

export interface Project {
  /** Unique, URL-safe id. */
  id: string
  title: string
  description: string
  /** Honest labelling. Use 'Eigen concept' for experiments. */
  status: 'Eigen concept' | 'Opdracht' | 'Samenwerking'
  year: string
  /**
   * How much width the model gets in the list of work.
   *  - 'full'    the whole page width, text below it
   *  - 'beside'  wide on the left, text on the right
   *  - 'right'   wide on the right, text on the left
   *  - 'small'   a small model next to its explanation
   */
  layout: 'full' | 'beside' | 'right' | 'small'
  /** Preview image (also used as loading poster). */
  preview: string
  /** Its width and height in pixels, so the page does not jump while loading. */
  previewSize: [number, number]
  previewAlt: string
  experience: Experience
  /** Optional case page (/work/<id>). Projects without one open in the viewer. */
  caseStudy?: CaseStudy
}

export const projects: Project[] = [
  {
    id: 'schuifpui',
    title: 'Hoe het licht binnenvalt',
    description:
      'Hoeveel lichter wordt de kamer met een stalen schuifpui? Kies 2, 3 of 4 panelen, zet het uur en de ligging goed en zie de zon over de vloer schuiven. De zonnestand is die van Nederland.',
    status: 'Opdracht',
    year: '2026',
    layout: 'beside',
    preview: '/images/projects/schuifpui.webp',
    previewSize: [1500, 1080],
    previewAlt: 'Opengesneden kamer met een zwarte stalen schuifpui en middagzon die over de vloer valt.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/schuifpui/SchuifpuiExperience') },
      poster: '/images/projects/schuifpui.webp',
      webgl: false,
      layout: 'app',
      instructions: ['Vergelijk voor en na', 'Sleep om de pui open te schuiven', 'Verander de stand van de zon'],
    },
    caseStudy: {
      client: '',
      role: 'Idee, ontwerp en bouw',
      intro:
        'Een stalen schuifpui is een grote beslissing, en een groot gat in de muur. De vraag van de klant is simpel: hoeveel lichter wordt mijn kamer? Een foto van andermans keuken geeft daar geen antwoord op. Een model van de kamer met de zon erin wel, en dat scheelt de verkoper uitleg aan tafel.',
      facts: [
        { label: 'Werkt op', value: 'Computer, tablet en telefoon' },
        { label: 'Zon', value: 'Zonnestand van Nederland' },
      ],
      chapters: [
        {
          heading: 'De kamer als maquette',
          body: [
            'De kamer is opengesneden, zodat je de vloer, de zijwand en de gevel tegelijk ziet. Het aanzicht staat vast. Daardoor zie je tussen voor en na alleen het licht veranderen.',
            'Druk op afspelen en de oude deur en het raam gaan eruit, de muur gaat open, de stalen pui zakt op zijn plek en het licht volgt. Daarna schuift de pui vanzelf open.',
          ],
        },
        {
          heading: 'Samenstellen zoals je hem zou kopen',
          body: [
            'Zes uitvoeringen, van 2 tot 4 panelen, met de schuifdelen en maximale breedtes uit het assortiment. Pas je breedte, hoogte, glas of kleur aan, dan veranderen de tekening en de cijfers direct mee.',
            'Stel de tijd, de datum en de ligging van de gevel in, en de zonnevlek schuift over de vloer en tegen de zijwand op. Elk stalen profiel werpt zijn eigen schaduwlijn.',
          ],
        },
        {
          heading: 'Eerlijke cijfers',
          body: [
            'Het voor-/na-paneel vergelijkt hoeveel daglicht er binnenkomt, hoeveel glas er is, hoeveel vloer in de zon ligt en hoe diep het licht reikt. Een doorsnede van de onderrail laat de wieltjes meedraaien terwijl je schuift.',
            'Elk getal staat als indicatie gemarkeerd, en hoe het berekend is staat één tab verderop. Zo weet de klant wat hij kan verwachten.',
          ],
        },
      ],
      integration: {
        heading: 'In het echt',
        intro: 'Zo staat het model op de website van de opdrachtgever, waar huiseigenaren het gebruiken terwijl ze hun pui kiezen.',
        liveUrl: '',
        // The page leaves this whole part out until a shot has a `src` or `liveUrl` is set.
        shots: [
          {
            src: null,
            frame: 'desktop',
            alt: 'Het daglichtmodel op de productpagina van de opdrachtgever, op een laptop.',
            caption: 'Op de productpagina, tussen de uitvoeringen en de prijslijst.',
          },
          {
            src: null,
            frame: 'mobile',
            alt: 'Het daglichtmodel op een telefoon.',
            caption: 'Op een telefoon: de tekening bovenin, de bediening eronder.',
          },
          {
            src: null,
            frame: 'mobile',
            alt: 'De voor-/na-vergelijking op een telefoon.',
            caption: 'De cijfers voor en na.',
          },
        ],
      },
    },
  },
  {
    id: 'warmtepomp',
    title: 'De warmtepomp in je huis',
    description:
      'Wie aan een warmtepomp denkt, ziet een verbouwing voor zich. Haal deze tussenwoning open en je ziet waar de units en de leidingen komen. Kies hybride of volledig elektrisch en verander de buitentemperatuur.',
    status: 'Eigen concept',
    year: '2026',
    layout: 'right',
    preview: '/images/projects/warmtepomp.webp',
    previewSize: [1300, 1040],
    previewAlt: 'Opengesneden tussenwoning met een warmtepomp, met de lagen uit elkaar getild en de leidingen in oranje en blauw.',
    experience: {
      source: { kind: 'iframe', src: '/experiences/warmtepomp/index.html' },
      poster: '/images/projects/warmtepomp.webp',
      webgl: false,
      layout: 'app',
      instructions: ['Trek de schuif om het huis te openen', 'Verander de buitentemperatuur', 'Tik op een stip voor uitleg'],
    },
  },
  {
    id: 'energy-map',
    title: 'De wijk onder stroom',
    description:
      'Zonnedaken, warmtepompen, batterijen, een laadplein en de kabels ertussen. Klik iets aan en zie waarmee het verbonden is, of zet de regelaar aan en kijk hoe de stroom zich verdeelt.',
    status: 'Eigen concept',
    year: '2026',
    layout: 'beside',
    preview: '/images/projects/energy-map.webp',
    previewSize: [1500, 1080],
    previewAlt: 'Tekening van een kleine wijk met zonnedaken, een batterij en blauwe stroomlijnen tussen de gebouwen.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/energy-map/EnergyMapExperience') },
      poster: '/images/projects/energy-map.webp',
      webgl: false,
      layout: 'app',
      instructions: ['Sleep om te verschuiven, shift-slepen om te draaien', 'Klik op een onderdeel', 'Probeer de tabs Lagen en Regelaar'],
    },
  },
  {
    id: 'inside-the-product',
    title: 'Een koptelefoon, half open',
    description:
      'De ene oorschelp blijft dicht, de andere gaat open tot op de spreekspoel. Zo zie je naast elkaar wat je koopt en wat erin zit.',
    status: 'Eigen concept',
    year: '2026',
    layout: 'right',
    preview: '/images/projects/headphones.webp',
    previewSize: [900, 700],
    previewAlt: 'Een koptelefoon waarvan één oorschelp in lagen uit elkaar is gehaald.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/headphones-demo/HeadphonesExperience') },
      poster: '/images/projects/headphones.webp',
      instructions: ['Sleep om te draaien', 'Trek de schuif om te openen', 'Klik op een onderdeel'],
      fallback: { text: 'Deze browser kan dit 3D-model niet laten zien. Probeer een recente versie van Chrome, Safari, Edge of Firefox.' },
    },
  },
  {
    id: 'in-motion',
    title: 'Een tandwielset die je zelf aandrijft',
    description:
      'Zes onderdelen, waaronder een zonnewiel, drie planeetwielen en een ringwiel. Zet een ander deel vast en de hele set gaat anders draaien.',
    status: 'Eigen concept',
    year: '2026',
    layout: 'small',
    preview: '/images/projects/gearbox.webp',
    previewSize: [560, 620],
    previewAlt: 'Een tandwielset, uit elkaar gehaald: assen, planeetdrager, planeetwielen, zonnewiel en ringwiel.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/gearbox-demo/GearboxExperience') },
      poster: '/images/projects/gearbox.webp',
      instructions: ['Sleep om te draaien', 'Kies wat er vaststaat', 'Pas de snelheid aan'],
      fallback: { text: 'Deze browser kan dit 3D-model niet laten zien. Probeer een recente versie van Chrome, Safari, Edge of Firefox.' },
    },
  },
  {
    id: 'anatomy-of-a-watch',
    title: 'Een horloge in zestien onderdelen',
    description:
      'Van saffierglas tot glazen bodem, op volgorde uit elkaar. Klik een onderdeel aan en je leest wat het doet. Het uurwerk tikt ondertussen door.',
    status: 'Eigen concept',
    year: '2026',
    layout: 'full',
    preview: '/images/projects/watch.webp',
    previewSize: [1328, 690],
    previewAlt: 'Een mechanisch horloge, uit elkaar gehaald in al zijn onderdelen, van glas tot bodem.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/watch-demo/WatchExperience') },
      poster: '/images/projects/watch.webp',
      instructions: ['Sleep om te draaien', 'Scroll of knijp om te zoomen', 'Klik op een onderdeel'],
      fallback: { text: 'Deze browser kan dit 3D-model niet laten zien. Probeer een recente versie van Chrome, Safari, Edge of Firefox.' },
    },
  },
]

export const getProject = (id: string) => projects.find((p) => p.id === id)
