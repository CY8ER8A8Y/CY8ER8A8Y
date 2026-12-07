# BLOW IT UP — Interactive 3D for the web

The portfolio site of Wen, an independent creative in the Netherlands who makes the inside of things interactive. The brand is **BLOW IT UP** (blowitup.nl), after the exploded view: every part of a product pulled loose so you see what sits where. The wordmark is the name in plain text, no logo; the favicon is a small exploded square. Wen stays the person in the copy (“Ik ben Wen”); the watch dial keeps Wen’s signature.

One scrolling page: a live 3D hero, the work, capabilities, the three-step way of working (Werkwijze), about and contact. A floating dock handles navigation.

```
React 19 · TypeScript · Vite · three.js · React Three Fiber · drei · plain CSS
```

---

## Run it

```bash
npm install
npm run dev        # → http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-checks and builds the production site into `dist/` |
| `npm run preview` | Serves the built `dist/` locally, so you can check it before deploying |
| `npm run lint` | Lints the code (oxlint) |
| `npm run posters` | Regenerates the preview images from the live 3D scenes (see [Posters](#posters)) |

Requires Node 20 or newer.

---

## Your details: one file

**`src/data/siteConfig.ts`** holds everything personal:

```ts
domain:   'https://example.com',   // your domain; used for canonical + social tags
email:    '',                      // e.g. 'hello@yourdomain.nl'
linkedin: '',                      // full profile URL
portrait: null,                    // e.g. '/images/portrait.jpg'
heroProjectId: 'anatomy-of-a-watch',
```

- When `email` or `linkedin` is empty, the contact section shows a muted "coming soon" line instead of a link that goes nowhere. A red reminder also appears, in development only.
- For a portrait, put the image in `public/images/` and set `portrait: '/images/portrait.jpg'`. A 4:5 ratio fits the frame.
- The page title and description are in `index.html`.

---

## Project structure

```
index.html                      SEO, social tags, favicon
public/
  favicon.svg, favicon-32.png, apple-touch-icon.png, icon-192.png, icon-512.png, site.webmanifest
  images/                       hero still, project previews, og-image
  experiences/                  ← put standalone HTML apps / .glb files here
scripts/capture-posters.mjs     regenerates preview images
src/
  data/
    siteConfig.ts               ← your details
    projects.ts                 ← the project registry
  components/
    NavigationDock/             floating dock (proximity magnify, active section, NL time)
    HeroExperience/             homepage stage
    ProjectShowcase/            the three exhibits (wide / offset / cinematic)
    ExperienceViewer/           fullscreen <dialog> that opens a project
    CaseStudy/                  case page: live experience, story, screenshots
    InteractiveExperience/      ONE entry point for every kind of experience
      adapters/                 component · iframe · glTF
    Capabilities/ Process/ About/ ContactSection/ Footer/
  experiences/
    types.ts                    Experience / ExperienceSource types
    engine/                     shared 3D toolkit (see below)
    schuifpui/                  steel sliding door daylight (SVG, client work)
    watch-demo/                 demo: mechanical watch      (temporary)
    headphones-demo/            demo: headphones            (temporary)
    gearbox-demo/               demo: planetary gear set    (temporary)
    gltf-viewer/                generic viewer for .glb / .gltf files
  hooks/                        in-view, active section, reduced motion, WebGL check
  styles/global.css             colour, type and spacing tokens
```

**Design tokens** (colours, fonts, spacing) are CSS variables at the top of `src/styles/global.css`.

**The look borrows from inspection software, for the interface only.** A cool scanner-white canvas (`#f6f8fa`), white viewing windows, hardware-grey planes and 1px hairlines (`#c8d0dc`), set on a Swiss grid with plenty of white space. Signal colours are used sparingly, like material-density coding: detection red (`#d92626`/`#b91c1c`) for frames, leader lines and tags; cobalt (`#1849d6`) for accents, active states and links; organic orange (`#ff6200`) for the main CTAs and focus; density green (`#16a34a`) for status labels. Headings in Space Grotesk, body in Inter, labels and buttons in JetBrains Mono (uppercase, tabular figures). Zero border radius, no soft shadows. Buttons are hardware keys: add `className="hw-btn"` (or `hw-btn hw-btn--primary`) for the grey bevelled key that snaps to high contrast on hover and presses in 1px on click. Scanner overlays, the measuring rule and the dock icons live in `src/components/Scanner/`; drop `<ScanFrame />` (optionally `tag`, `reticle`) inside any positioned visual for detection corners. The 3D models and renders themselves are never restyled: the scanner feel comes only from the interface around them.

**The copy is Dutch: Nuchter & Glashelder.** Like a craftsman who puts a closed device on the table, takes the housing off and calmly points out how cleverly it works inside: confident, warm, direct, no sales fluff. Write for Dutch B2B (manufacturing, product development, engineering, construction), with “je/jouw”, never “u”. Lead with what it gives the client: fewer words needed in sales talks, faster sign-off from decision makers, and the quality of the product visible at a glance. Short sentences, active verbs, tangible words (binnenkant, openhalen, laag voor laag, in één oogopslag, hoe het echt werkt). Avoid jargon (CAD-modellen, 3D-rendering, componentanalyse), B2B clichés (ontzorgen, maatwerk, innovatief, naar een hoger niveau) and scanner gimmicks (scan starten, object gedetecteerd), and no exclamation marks. Wen works alone: “ik” for the maker, “we” only for the client and Wen together. Labels and buttons stay short for the mono style (BEKIJK WERK, HOE HET WERKT, OBJECT // 01).

---

## How experiences plug in

The site never talks to a specific model directly. Each project in `src/data/projects.ts` has an `experience` field, and `<InteractiveExperience>` picks the right **adapter** for it:

| `source.kind` | Use it for | Adapter |
| --- | --- | --- |
| `component` | React experiences inside this repo (the demos) | lazy-loaded React component |
| `iframe` | Standalone HTML / WebGL apps, hosted in `public/experiences/` or elsewhere | responsive iframe with poster and loader |
| `gltf` | A `.glb` / `.gltf` model | built-in viewer: centred, lit, orbit, zoom, animation |

Two optional fields on `experience`: `webgl: false` for experiences that don't need WebGL (SVG or DOM, like the schuifpui), and `layout: 'app'` for experiences with their own interface, so the fullscreen viewer puts its title bar above them, not over them.

Every kind gets the same handling: a loading poster, an error fallback, a WebGL check with a fallback message, lazy loading, and a render loop that pauses when off-screen.

Each project entry looks like this:

```ts
{
  id: 'my-project',                    // unique, URL-safe
  title: 'The Anatomy of a Coffee Machine',
  subtitle: 'One line under the title.',
  description: 'Two or three sentences.',
  status: 'Concept · Self-initiated',  // or 'Commission' / 'Collaboration'. Keep it honest
  year: '2026',
  interactions: ['Rotate', 'Explode', 'Select parts'],
  layout: 'wide',                      // 'wide' | 'offset' | 'cinematic': mix them
  preview: '/images/projects/my-project.jpg',
  previewAlt: 'Describe the image.',
  experience: {
    source: { kind: 'iframe', src: '/experiences/my-project/index.html' },
    poster: '/images/projects/my-project.jpg',
    instructions: ['Drag to rotate', 'Click a part'],
    aspectRatio: 16 / 10,              // used for inline (aspect) sizing
    allowFullscreen: true,
    fallback: { text: 'Needs WebGL.', href: 'https://…/video', hrefLabel: 'Watch a video instead' },
  },
}
```

Adding, removing or reordering entries is all you need to do. The showcase, the viewer and the hero all read this list.

### Replacing the demo projects

1. Remove or edit the three entries in `src/data/projects.ts`.
2. Delete the matching folders in `src/experiences/*-demo/` once nothing refers to them.
3. Point `heroProjectId` in `siteConfig.ts` at the project you want live on the homepage, and replace `public/images/hero-watch.png` with a still of that project. The path is set in `src/components/HeroExperience/HeroExperience.tsx`.
4. If a project is client work, set `status` to `'Commission'`. Only do this when it really was one.

### Adding your own Claude-created experiences

What to do depends on what your `/anatomy` workflow produces.

**A. A standalone HTML app (one `index.html` plus assets)**

1. Copy the folder into `public/experiences/<name>/`, so you have `public/experiences/<name>/index.html`.
2. Make sure its asset paths are **relative** (`./model.glb`, not `/model.glb`).
3. Add a project with `source: { kind: 'iframe', src: '/experiences/<name>/index.html' }`.
4. Check it with `npm run dev`, then open the project, or go to `/?view=<project-id>`.

If the app is hosted somewhere else, use its full `https://…` URL. That host must allow framing, which means no `X-Frame-Options: DENY` and no restrictive `frame-ancestors` CSP.

> **Claude artifact share links are not embeddable components.** A claude.ai artifact URL is a page inside Claude's interface, not a standalone app you can frame. Export or copy the artifact's HTML into `public/experiences/<name>/index.html` and use the `iframe` kind.

**B. A 3D model (`.glb` / `.gltf`)**

Put it in `public/experiences/<name>/model.glb` and use `source: { kind: 'gltf', src: '/experiences/<name>/model.glb' }`. The viewer scales and centres it, lights it, adds orbit and zoom, and plays its first animation (with a pause button). Draco-compressed files work too; the decoder loads from Google's CDN, and only when needed.

**C. A React / three.js experience you want fully integrated (exploded views, clickable parts)**

Use the engine in `src/experiences/engine/`, which is the same one the demos use:

- `ExplodableExperience`: the stage, explode animation, selection, info panel and controls in one component.
- `<Part id offset>`: wrap any meshes to make them an explodable, selectable component.
- `PartInfo[]`: name, description and spec for the info panel.
- `geometry.ts` / `textures.ts`: gears, bridges, spirals, lathes and procedural textures.

The shortest working example is `src/experiences/headphones-demo/`. Copy it, swap the model, list your parts, and register it as `{ kind: 'component', load: () => import('../experiences/my-thing/MyExperience') }`.

**D. JSON scene data**

JSON is deliberately **not** a supported kind yet. JSON only describes data, so a renderer can be written once the real format is known. When that happens, add a new `kind` to `ExperienceSource` in `src/experiences/types.ts` and an adapter in `src/components/InteractiveExperience/adapters/`.

### Case pages (client work)

A project with a `caseStudy` gets its own page at `/work/<project-id>`. Visitors try the live experience at the top, then scroll into the story, and finally see how it was used in real life. The showcase links to it with "View case" (plus "Quick look", which opens the fullscreen viewer).

Everything on the page comes from the `caseStudy` field in `src/data/projects.ts`:

| Field | What it is |
| --- | --- |
| `client` | Client name. Leave `''` until you are allowed to name them; nothing is shown then. |
| `role`, `facts` | The list beside the intro. |
| `intro`, `chapters` | The story, in your words. |
| `integration.shots` | Screenshots of the experience on the client's site. |
| `integration.liveUrl` | Optional "See it live" button. |

**Adding the real-life screenshots.** Each shot starts as a placeholder frame (`src: null`). In development each placeholder shows a suggested file path. Save the screenshot there, for example `public/images/cases/schuifpui/01-desktop.jpg`, and set `src: '/images/cases/schuifpui/01-desktop.jpg'`. `frame` decides the frame: `'desktop'` (a browser window, 16:10), `'mobile'` (a phone, 9:19.5) or `'photo'` (no frame, 16:9). Add or remove shots freely.

**Hosting.** `/work/...` addresses need the host to serve `index.html` for them. `vercel.json` (Vercel) and `public/_redirects` (Netlify, Cloudflare Pages) already do that. For a host without that option, build with `VITE_HASH_ROUTES=1 npm run build`; case pages then live at `/#work-<project-id>`.

### Checking an experience on its own

`/?view=<project-id>` renders one project full-window. Extra options: `&clean` hides the interface, `&bg=ebe7df` sets the background, `&transparent` makes it transparent, `&hero` uses the hero framing, and `&zoom=0.8` zooms in.

### Posters

The preview images are screenshots of the real scenes. To regenerate them after changing a model:

```bash
npm i -D playwright && npx playwright install chromium   # once
npm run dev                                              # terminal 1
npm run posters                                          # terminal 2
```

Edit the `SHOTS` list in `scripts/capture-posters.mjs` for new projects. `ONLY=schuifpui npm run posters` regenerates just the matching images. For iframe projects, take a screenshot yourself and save it as a JPG in `public/images/projects/`.

---

## Behaviour notes

- **Zooming without hijacking the page.** Plain scrolling over the hero scrolls the page. Zoom with a pinch (touchscreen or trackpad), with ⌘/Ctrl + scroll, or with the + / − buttons. In the fullscreen viewer, plain scrolling zooms.
- **Touch.** In the hero, horizontal drags rotate the object and vertical swipes scroll the page.
- **Reduced motion.** When the visitor's system asks for reduced motion, mechanisms start paused, idle sway is off and transitions are near-instant.
- **Performance.** The page loads about 80 kB of JS (gzipped) up front. three.js (about 270 kB gzipped) loads only when 3D is needed. Render loops stop when off-screen or behind the viewer, and GPU resources are disposed on unmount.
- **Accessibility.** Semantic sections, a skip link, a keyboard-operable dock and controls, previous/next buttons to browse components without a mouse, and focus moves to the section you navigate to. Escape closes the info panel and then the viewer.

---

## Deploy

The build output is a static site in `dist/`, so any static host works.

**Vercel:** import the repository. The framework preset is Vite, the build command is `npm run build` and the output folder is `dist`. `vercel.json` makes the case pages work.

**Netlify / Cloudflare Pages:** build command `npm run build`, publish directory `dist`. `public/_redirects` makes the case pages work.

**GitHub Pages / any other static host:** run `VITE_HASH_ROUTES=1 npm run build` and upload `dist/`.

Before going live:

1. Set `domain`, `email` and `linkedin` in `src/data/siteConfig.ts`. Fill in `legal.kvk` (and `legal.btw`, `legal.address` if needed): the footer then shows the line “BLOW IT UP is een handelsnaam van 555 Studios · KvK …” that a Dutch business site needs.
2. Run `npm run build && npm run preview` and click through everything.
3. After deploying, check the social preview with a link-preview tool. It uses `public/images/og-image.jpg`.
