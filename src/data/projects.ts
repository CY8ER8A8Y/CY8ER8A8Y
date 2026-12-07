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
      'Voordat je een achtergevel openbreekt, wil je weten wat het oplevert. Zet een stalen schuifpui met 2, 3 of 4 panelen in de plaats van de oude deur en het raam. Kies het uur, de datum en de ligging, en zie het echte Nederlandse zonlicht over de vloer schuiven.',
    status: 'Opdracht',
    year: '2026',
    interactions: ['Voor / na', 'Samenstellen', 'De zon verplaatsen', 'De pui openschuiven'],
    layout: 'cinematic',
    preview: '/images/projects/schuifpui.jpg',
    previewAlt: 'Opengesneden kamer met een zwarte stalen schuifpui en middagzon die over de vloer valt.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/schuifpui/SchuifpuiExperience') },
      poster: '/images/projects/schuifpui.jpg',
      webgl: false,
      layout: 'app',
      instructions: ['Speel voor / na af', 'Sleep om de pui te openen', 'Verander de stand van de zon'],
    },
    caseStudy: {
      client: '',
      role: 'Idee, ontwerp en bouw',
      intro:
        'Een stalen schuifpui is een grote beslissing, en een groot gat in de muur. De vraag van de klant is simpel: hoeveel lichter wordt mijn kamer? Een foto van andermans keuken geeft daar geen antwoord op. Een model van de kamer, met de echte zon erin, wel. Dat scheelt de verkoper een hoop uitleg aan tafel.',
      facts: [
        { label: 'Soort', value: 'Productuitleg die je zelf bedient' },
        { label: 'Werkt op', value: 'Elke moderne browser, desktop en mobiel' },
        { label: 'Laadt', value: 'Snel, ook op een telefoon' },
        { label: 'Zon', value: 'Echte zonnestand voor Nederland' },
        { label: 'Taal', value: 'Nederlands' },
      ],
      chapters: [
        {
          heading: 'Een doorsnede, geen sfeerplaatje',
          body: [
            'De kamer is getekend als een maquette: opengesneden, zodat je de vloer, de zijwand en de gevel tegelijk ziet. Door dat ene vaste aanzicht vergelijk je voor en na in één oogopslag.',
            'Druk op afspelen en de oude deur en het raam gaan eruit, de muur gaat open, de stalen pui zakt op zijn plek en het licht volgt. Daarna schuift de pui vanzelf open. Zo zie je meteen hoe hij werkt.',
          ],
        },
        {
          heading: 'Samenstellen zoals je hem zou kopen',
          body: [
            'Zes uitvoeringen, van 2 tot 4 panelen, met de schuifdelen en maximale breedtes uit het echte assortiment. Pas je breedte, hoogte, glas of kleur aan, dan veranderen de tekening en de cijfers direct mee.',
            'Stel de tijd, de datum en de ligging van de gevel in, en de zonnevlek schuift over de vloer en tegen de zijwand op. Elk stalen profiel werpt zijn eigen schaduwlijn.',
          ],
        },
        {
          heading: 'Eerlijke cijfers',
          body: [
            'Het voor-/na-paneel vergelijkt hoeveel daglicht er binnenkomt, hoeveel glas er is, hoeveel vloer in de zon ligt en hoe diep het licht reikt. Een doorsnede van de onderrail laat de wieltjes meedraaien terwijl je schuift.',
            'Elk getal staat als indicatie gemarkeerd, en hoe het berekend is staat één tab verderop. Dat eerlijke verhaal verkoopt beter dan een mooie belofte.',
          ],
        },
      ],
      integration: {
        heading: 'In het echt',
        intro: 'Zo staat het model op de website van de opdrachtgever, waar huiseigenaren het gebruiken terwijl ze hun pui kiezen.',
        liveUrl: '',
        shots: [
          {
            src: null,
            frame: 'desktop',
            alt: 'Het daglichtmodel op de productpagina van de opdrachtgever, op een laptop.',
            caption: 'Op de productpagina, tussen de uitvoeringen en de prijslijst.',
            url: 'client-website.nl',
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
    id: 'anatomy-of-a-watch',
    title: 'Een horloge, laag voor laag',
    subtitle: 'Zestien onderdelen, in één oogopslag.',
    description:
      'Een mechanisch horloge dat met één klik opengaat. Kast, wijzerplaat en uurwerk schuiven uit elkaar tot een overzichtelijke stapel. Klik een onderdeel aan en je leest wat het doet, terwijl het uurwerk gewoon doortikt.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Draaien', 'Openhalen', 'Onderdelen aanklikken', 'Lopend uurwerk'],
    layout: 'wide',
    preview: '/images/projects/watch.jpg',
    previewAlt: 'Een mechanisch horloge, uit elkaar gehaald in al zijn onderdelen, op een lichte achtergrond.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/watch-demo/WatchExperience') },
      poster: '/images/projects/watch.jpg',
      instructions: ['Sleep om te draaien', 'Knijp of ⌃ scroll om te zoomen', 'Klik op een onderdeel'],
      fallback: { text: 'Deze browser kan dit 3D-model niet laten zien. Probeer een recente versie van Chrome, Safari, Edge of Firefox.' },
    },
  },
  {
    id: 'inside-the-product',
    title: 'Het binnenwerk',
    subtitle: 'Een koptelefoon: de ene kant dicht, de andere open.',
    description:
      'De ene oorschelp blijft dicht, de andere gaat laag voor laag open: schelp, printplaat, accu, luidspreker, voorplaat, kussen. Dicht en open naast elkaar, zodat je ziet hoe hij in elkaar zit.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Dicht en open vergelijken', 'Onderdelen aanklikken', 'Draaien'],
    layout: 'offset',
    preview: '/images/projects/headphones.jpg',
    previewAlt: 'Een koptelefoon waarvan één oorschelp in lagen uit elkaar is gehaald.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/headphones-demo/HeadphonesExperience') },
      poster: '/images/projects/headphones.jpg',
      instructions: ['Sleep om te draaien', 'Klik op Uit elkaar halen', 'Klik op een onderdeel'],
      fallback: { text: 'Deze browser kan dit 3D-model niet laten zien. Probeer een recente versie van Chrome, Safari, Edge of Firefox.' },
    },
  },
  {
    id: 'in-motion',
    title: 'In beweging',
    subtitle: 'Een tandwielset die je zelf aandrijft.',
    description:
      'Vier onderdelen: een tandwiel in het midden, drie kleine eromheen, een ring en een drager. Zet je een ander deel vast, dan werkt de hele set anders. Wissel van stand en zie direct wat er verandert.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Standen wisselen', 'Snelheid regelen', 'Lagen tonen'],
    layout: 'cinematic',
    preview: '/images/projects/gearbox.jpg',
    previewAlt: 'Een tandwielset met een middelste wiel, drie kleine wielen eromheen, een ring en een drager.',
    experience: {
      source: { kind: 'component', load: () => import('../experiences/gearbox-demo/GearboxExperience') },
      poster: '/images/projects/gearbox.jpg',
      instructions: ['Sleep om te draaien', 'Kies wat er vaststaat', 'Pas de snelheid aan'],
      fallback: { text: 'Deze browser kan dit 3D-model niet laten zien. Probeer een recente versie van Chrome, Safari, Edge of Firefox.' },
    },
  },
  {
    id: 'energy-map',
    title: 'De wijk onder stroom',
    subtitle: 'Een kleine wijk en haar energiesysteem, laag voor laag uit elkaar.',
    description:
      'Zonnedaken, warmtepompen, batterijen, een laadplein en de kabels daartussen, in één model. Klik een onderdeel aan en zie wat het doet en waarmee het verbonden is. Til de wijk laag voor laag op, of zet de regelaar aan het werk en kijk hoe de stroom zich verdeelt.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Draaien en zoomen', 'Onderdelen aanklikken', 'Lagen optillen', 'De regelaar aan het werk'],
    layout: 'wide',
    preview: '/images/projects/energy-map.jpg',
    previewAlt: 'Tekening van een kleine wijk met zonnedaken, een batterij en blauwe stroomlijnen tussen de gebouwen.',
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
    title: 'De warmtepomp in je huis',
    subtitle: 'Een tussenwoning die laag voor laag opengaat.',
    description:
      'Wie aan een warmtepomp denkt, ziet vooral een verbouwing. Hier haal je het huis zelf open: muren worden doorzichtig, vloeren en dak tillen op, en je ziet waar de buitenunit, de binnenunit en de leidingen komen. Kies hybride of volledig elektrisch, draai aan de buitentemperatuur en kijk wat er met het rendement en het water in de leidingen gebeurt.',
    status: 'Concept · Eigen initiatief',
    year: '2026',
    interactions: ['Openhalen', 'Scenario kiezen', 'Buitentemperatuur', 'Onderdelen aanklikken'],
    layout: 'offset',
    preview: '/images/projects/warmtepomp.jpg',
    previewAlt: 'Opengesneden tussenwoning met een warmtepomp, met de lagen uit elkaar getild en de leidingen in oranje en blauw.',
    experience: {
      source: { kind: 'iframe', src: '/experiences/warmtepomp/index.html' },
      poster: '/images/projects/warmtepomp.jpg',
      webgl: false,
      layout: 'app',
      instructions: ['Schuif om het huis open te halen', 'Verander de buitentemperatuur', 'Tik op een stip voor uitleg'],
    },
  },
]

export const getProject = (id: string) => projects.find((p) => p.id === id)
