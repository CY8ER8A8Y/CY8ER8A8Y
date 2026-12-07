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
   * Leave null to show a placeholder frame until you have the screenshot.
   */
  src: string | null
  /** How the image is framed: a browser window, a phone, or a plain photo. */
  frame: 'desktop' | 'mobile' | 'photo'
  alt: string
  caption: string
  /** Shown in the browser frame's address bar (desktop frames only). */
  url?: string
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
  /** Screenshots of the experience on the client's own website. */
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
  /** One short line under the title. */
  subtitle: string
  description: string
  /** Honest labelling. Use 'Concept · Eigen initiatief' for experiments. */
  status: 'Concept · Eigen initiatief' | 'Opdracht' | 'Samenwerking'
  year: string
  /** What the visitor can do inside — shown as the interaction indicator. */
  interactions: string[]
  /**
   * Exhibition composition in the showcase. Mix them so the page
   * doesn't become a grid of identical cards.
   *  - 'wide'      large image left, text right
   *  - 'offset'    text left, tall image right
   *  - 'cinematic' full-width panorama, caption below
   */
  layout: 'wide' | 'offset' | 'cinematic'
  /** Preview image (also used as loading poster). */
  preview: string
  previewAlt: string
  experience: Experience
  /** Optional case page (/work/<id>). Projects without one open in the viewer. */
  caseStudy?: CaseStudy
}

export const projects: Project[] = [
  {
    id: 'schuifpui',
    title: 'Hoe het licht binnenvalt',
    subtitle: 'Een stalen schuifpui, en het daglicht dat hij binnenlaat.',
    description:
      'Voordat je een achtergevel openbreekt, wil je weten wat het oplevert. Vervang een bestaande deur en raam door een stalen schuifpui met 2, 3 of 4 panelen, kies het uur, de datum en de windrichting, en zie het echte Nederlandse zonlicht over de vloer schuiven.',
    status: 'Opdracht',
    year: '2026',
    interactions: ['Voor / na', 'Samenstellen', 'De zon verplaatsen', 'De pui openschuiven'],
    layout: 'cinematic',
    preview: '/images/projects/schuifpui.jpg',
    previewAlt: 'Isometrische doorsnede van een kamer met een zwarte stalen schuifpui en middagzon die over de vloer valt.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/schuifpui/SchuifpuiExperience') },
      poster: '/images/projects/schuifpui.jpg',
      webgl: false,
      layout: 'app',
      instructions: ['Speel voor / na af', 'Sleep om de pui te openen', 'Verander de stand van de zon'],
    },
    caseStudy: {
      client: '',
      role: 'Concept, interactieontwerp en ontwikkeling',
      intro:
        'Een stalen schuifpui is een grote beslissing, en een nog groter gat in de muur. De vraag erachter is simpel: hoeveel lichter wordt de kamer nou echt? Een foto van andermans keuken geeft daar geen antwoord op. Een model van de kamer, met de echte zon erin, wel.',
      facts: [
        { label: 'Soort', value: 'Interactieve productuitleg' },
        { label: 'Werkt op', value: 'Elke moderne browser, desktop en mobiel' },
        { label: 'Gebouwd met', value: 'Met de hand geprojecteerde SVG, geen 3D-bibliotheek' },
        { label: 'Zon', value: 'Echte zonnestand voor Nederland' },
        { label: 'Taal', value: 'Nederlands' },
      ],
      chapters: [
        {
          heading: 'Een doorsnede, geen render',
          body: [
            'De kamer is getekend als een maquette van een architect: opengesneden, zodat je de vloer, de zijwand en de gevel tegelijk ziet. Juist door dat ene aanzicht kun je voor en na direct vergelijken.',
            'Druk op afspelen en de oude deur en het raam gaan eruit, de muur gaat open, de stalen pui zakt op zijn plek en het licht volgt. Daarna schuift de pui vanzelf open, zodat het mechanisme zichzelf uitlegt.',
          ],
        },
        {
          heading: 'Samenstellen zoals je hem zou kopen',
          body: [
            'Zes uitvoeringen, van 2 tot 4 panelen, met de schuifdelen en maximale breedtes van het echte assortiment. Breedte, hoogte, glas en afwerking veranderen de tekening en de cijfers meteen mee.',
            'Stel de tijd, de datum en de windrichting van de gevel in, en de zonnevlek schuift over de vloer en tegen de zijwand op. Elk stalen profiel werpt zijn eigen schaduwlijn.',
          ],
        },
        {
          heading: 'Cijfers waar je op kunt bouwen',
          body: [
            'Het voor-/na-paneel vergelijkt daglichtfactor, glasoppervlak, bezonde vloer en hoe diep de zon de kamer in reikt, voor het moment dat je hebt ingesteld. Een doorsnede van de onderrail laat de wieltjes meedraaien terwijl je schuift.',
            'Elk getal is als indicatief gemarkeerd, en de rekenmethode staat één tab verderop. Het verkoopt het product door er eerlijk over te zijn.',
          ],
        },
      ],
      integration: {
        heading: 'In het echt',
        intro: 'Hoe de ervaring op de website van de opdrachtgever staat, waar huiseigenaren hem gebruiken terwijl ze hun pui kiezen.',
        liveUrl: '',
        shots: [
          {
            src: null,
            frame: 'desktop',
            alt: 'De daglichtervaring op de productpagina van de opdrachtgever, desktop.',
            caption: 'Op de productpagina, tussen de uitvoeringen en de prijslijst.',
            url: 'client-website.nl',
          },
          {
            src: null,
            frame: 'mobile',
            alt: 'De daglichtervaring op een telefoon.',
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
    id: 'anatomy-of-a-watch',
    title: 'Het horloge, ontleed',
    subtitle: 'Zestien onderdelen, één opengewerkt aanzicht.',
    description:
      'Een mechanisch horloge dat op commando opengaat. Kast, wijzerplaat en uurwerk schuiven uit elkaar tot een overzichtelijke stapel. Elk onderdeel kun je aanklikken en uitgelegd krijgen, terwijl het echappement gewoon doortikt.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Draaien', 'Openwerken', 'Onderdelen kiezen', 'Lopend uurwerk'],
    layout: 'wide',
    preview: '/images/projects/watch.jpg',
    previewAlt: 'Een procedureel gemaakt mechanisch horloge, uit elkaar getrokken in zijn onderdelen op een warmwitte achtergrond.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/watch-demo/WatchExperience') },
      poster: '/images/projects/watch.jpg',
      instructions: ['Sleep om te draaien', 'Knijp of ⌃ scroll om te zoomen', 'Klik op een onderdeel'],
      fallback: { text: 'Deze ervaring heeft WebGL nodig, en dat ontbreekt in deze browser.' },
    },
  },
  {
    id: 'inside-the-product',
    title: 'Het binnenwerk',
    subtitle: 'Een verzonnen koptelefoon, half uit elkaar gehaald.',
    description:
      'De ene oorschelp blijft dicht, de andere gaat laag voor laag open: schelp, print, accu, driver, voorplaat, kussen. Dicht en open naast elkaar, zodat de constructie zichzelf uitlegt.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Toestanden vergelijken', 'Onderdelen kiezen', 'Draaien'],
    layout: 'offset',
    preview: '/images/projects/headphones.jpg',
    previewAlt: 'Een verzonnen over-ear koptelefoon waarvan één oorschelp in lagen uit elkaar is gehaald.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/headphones-demo/HeadphonesExperience') },
      poster: '/images/projects/headphones.jpg',
      instructions: ['Sleep om te draaien', 'Zet de opengewerkte weergave aan', 'Klik op een onderdeel'],
      fallback: { text: 'Deze ervaring heeft WebGL nodig, en dat ontbreekt in deze browser.' },
    },
  },
  {
    id: 'in-motion',
    title: 'In beweging',
    subtitle: 'Een planetaire tandwielset die je zelf aandrijft.',
    description:
      'Zonnewiel, planeten, ring en drager: dezelfde vier onderdelen geven drie totaal verschillende werkingen, afhankelijk van wat je vastzet. Wissel van stand en zie de overbrenging direct veranderen.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Standen wisselen', 'Snelheid regelen', 'Lagen tonen'],
    layout: 'cinematic',
    preview: '/images/projects/gearbox.jpg',
    previewAlt: 'Een planetaire tandwielset met zonnewiel, drie planeetwielen, ringwiel en drager.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/gearbox-demo/GearboxExperience') },
      poster: '/images/projects/gearbox.jpg',
      instructions: ['Sleep om te draaien', 'Kies wat er vaststaat', 'Pas de snelheid aan'],
      fallback: { text: 'Deze ervaring heeft WebGL nodig, en dat ontbreekt in deze browser.' },
    },
  },
  {
    id: 'energy-map',
    title: 'De wijk onder stroom',
    subtitle: 'Een kleine wijk en haar energiesysteem, laag voor laag uit elkaar.',
    description:
      'Zonnedaken, warmtepompen, batterijen, een laadplein en de kabels daartussen, getekend als één isometrisch model. Kies een onderdeel en zie wat het doet en waarmee het verbonden is, til de wijk laag voor laag op, of zet de regelaar aan het werk en kijk hoe de stromen zich herverdelen.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Draaien en zoomen', 'Onderdelen kiezen', 'Lagen optillen', 'De regelaar aan het werk'],
    layout: 'wide',
    preview: '/images/projects/energy-map.jpg',
    previewAlt: 'Isometrische tekening van een kleine wijk met zonnedaken, een batterij en blauwe energiestromen tussen de gebouwen.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/energy-map/EnergyMapExperience') },
      poster: '/images/projects/energy-map.jpg',
      webgl: false,
      layout: 'app',
      instructions: ['Sleep om te verschuiven, shift-slepen om te draaien', 'Klik op een onderdeel', 'Probeer de tabs Lagen en Regelaar'],
    },
  },
  {
    id: 'warmtepomp',
    title: 'De warmtepomp, opengewerkt',
    subtitle: 'Een tussenwoning die laag voor laag opengaat.',
    description:
      'Wie aan een warmtepomp denkt, ziet vooral een verbouwing. Hier open je het huis zelf: muren worden doorzichtig, vloeren en dak tillen op, en je ziet waar de buitenunit, de binnenunit en de leidingen komen. Kies hybride of all-electric, draai aan de buitentemperatuur en kijk hoe het rendement en het water in de leidingen meeveranderen.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Openwerken', 'Scenario kiezen', 'Buitentemperatuur', 'Onderdelen kiezen'],
    layout: 'offset',
    preview: '/images/projects/warmtepomp.jpg',
    previewAlt: 'Isometrische doorsnede van een tussenwoning met een warmtepomp, waarvan de lagen uit elkaar zijn getild en de leidingen oranje en blauw oplichten.',
    experience: {
      source: { kind: 'iframe', src: '/experiences/warmtepomp/index.html' },
      poster: '/images/projects/warmtepomp.jpg',
      webgl: false,
      layout: 'app',
      instructions: ['Schuif om het huis open te werken', 'Verander de buitentemperatuur', 'Tik op een baken voor uitleg'],
    },
  },
]

export const getProject = (id: string) => projects.find((p) => p.id === id)
