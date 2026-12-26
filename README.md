# BLOW IT UP

The portfolio site of Wen, an independent maker in the Netherlands who builds 3D models that a client's customers pull open themselves. The name (blowitup.nl) comes from the exploded view: every part of a product pulled loose, so you see what sits where.

One scrolling page: a live model you pull open, the work, what a customer can do with a model, how a project runs, about and contact.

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

- When `email` or `linkedin` is empty, that line is left out.
- For a portrait, put the image in `public/images/` and set `portrait: '/images/portrait.jpg'`. It appears once, in About.
- Reviews go in `src/data/reviews.ts`. The block stays hidden while the list is empty or still contains `[PLACEHOLDER]`.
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
    reviews.ts                  client reviews (hidden until there is a real one)
    callouts.json               part names on the project images (written by `npm run posters`)
  components/
    SiteHeader/                 text menu; scrolls away with the page
    HeroExperience/             the name and the live model
    ProjectShowcase/            the work; every model has its own width
    ExperienceViewer/           fullscreen <dialog> that opens a model
    CaseStudy/                  case page: the live model, then the story
    InteractiveExperience/      ONE entry point for every kind of experience
      adapters/                 component, iframe, glTF
    Process/ Reviews/ About/ ContactSection/ Footer/
  experiences/
    types.ts                    Experience / ExperienceSource types
    engine/                     shared 3D toolkit (see below)
    schuifpui/                  steel sliding door daylight (SVG, client work)
    watch-demo/                 demo: mechanical watch      (temporary)
    headphones-demo/            demo: headphones            (temporary)
    gearbox-demo/               demo: planetary gear set    (temporary)
    gltf-viewer/                generic viewer for .glb / .gltf files
  hooks/                        in-view, reduced motion, WebGL check
  styles/global.css             colour, type and spacing tokens
```

**Design tokens** (colours, fonts, spacing) are CSS variables at the top of `src/styles/global.css`.

**The page behaves like an exploded view.** Big objects stand straight on the page colour and words hang on thin lines from the part they are about.

- **One background everywhere**, `#d3dbd0`, the grey-green enamel of old workbenches. Models and images are transparent on top of it.
- **Ink** `#17201a` for text. **Red** `#a8231b` only for the part a visitor has picked and the one contact button.
- **Archivo**, heavy and narrow, for headings. **Atkinson Hyperlegible Next** for text and part names: 0/O and 1/l are easy to tell apart.
- No cards, shadows, gradients, rounded corners, numbered labels or arrows. Separation comes from space, type size and the occasional line.
- Only opening, turning and running mechanisms move. Text is there at once.

**The copy is Dutch and plain.** Use "je/jouw". Wen works alone: "ik" for the maker, "we" only for the client and Wen together. The thing Wen makes is always a "model". Short sentences, tangible words, no exclamation marks, no claims that cannot be shown.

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
  description: 'Two or three sentences.',
  status: 'Eigen concept',          // or 'Opdracht' / 'Samenwerking'. Keep it honest
  year: '2026',
  layout: 'beside',                    // 'full' | 'beside' | 'right' | 'small'
  preview: '/images/projects/my-project.webp',
  previewSize: [1500, 1080],
  previewAlt: 'Describe the image.',
  experience: {
    source: { kind: 'iframe', src: '/experiences/my-project/index.html' },
    poster: '/images/projects/my-project.webp',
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
3. Point `heroProjectId` in `siteConfig.ts` at the project you want live on the homepage, and replace `public/images/hero-watch.webp` with a still of that project. The path is set in `src/components/HeroExperience/HeroExperience.tsx`.
4. If a project is client work, set `status` to `'Opdracht'`. Only do this when it really was one.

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

A project with a `caseStudy` gets its own page at `/work/<project-id>`: the live model at the top, then the story. The list of work links to it with "Lees hoe het werkt".

Everything on the page comes from the `caseStudy` field in `src/data/projects.ts`:

| Field | What it is |
| --- | --- |
| `client` | Client name. Leave `''` until you are allowed to name them; nothing is shown then. |
| `role`, `facts` | The list beside the intro. |
| `intro`, `chapters` | The story, in your words. |
| `integration.shots` | Screenshots of the experience on the client's site. |
| `integration.liveUrl` | Optional "See it live" button. |

**Adding the real-life screenshots.** The part about real-life use is left out until a shot has a `src` or `liveUrl` is set. Save a screenshot as, for example, `public/images/cases/schuifpui/01-desktop.jpg` and set `src: '/images/cases/schuifpui/01-desktop.jpg'`.

**Hosting.** `/work/...` addresses need the host to serve `index.html` for them. `vercel.json` (Vercel) and `public/_redirects` (Netlify, Cloudflare Pages) already do that. For a host without that option, build with `VITE_HASH_ROUTES=1 npm run build`; case pages then live at `/#work-<project-id>`.

### Checking an experience on its own

`/?view=<project-id>` renders one project full-window. Extra options: `&clean` hides the interface, `&bg=ebe7df` sets the background, `&transparent` makes it transparent, `&hero` uses the hero framing, `&open` starts with the model open, and `&zoom=0.8` zooms in.

### Posters

The preview images are transparent captures of the real scenes. The same script writes where the part names sit on them. To regenerate them after changing a model:

```bash
npm i -D playwright && npx playwright install chromium   # once
npm run dev                                              # terminal 1
npm run posters                                          # terminal 2
```

Edit the `SHOTS` list in `scripts/capture-posters.mjs` for new projects. `ONLY=schuifpui npm run posters` regenerates just the matching images.

---

## Behaviour notes

- **Zooming without hijacking the page.** Plain scrolling over the hero scrolls the page. Zoom with a pinch (touchscreen or trackpad), with ⌘/Ctrl + scroll, or with the + / − buttons. In the fullscreen viewer, plain scrolling zooms.
- **Pulling open.** In the hero, a sideways drag pulls the model open; once it is fully open, dragging turns it. The slider and the button do the same, also by keyboard. Vertical swipes scroll the page.
- **Reduced motion.** When the visitor's system asks for reduced motion, mechanisms start paused, idle sway is off and transitions are near-instant.
- **Performance.** The page loads about 80 kB of JS (gzipped) up front. three.js (about 270 kB gzipped) loads only when 3D is needed. Render loops stop when off-screen or behind the viewer, and GPU resources are disposed on unmount.
- **Accessibility.** Semantic sections, a skip link, keyboard-operable controls, part names that are real buttons, and focus moves to the section you navigate to. Escape closes the info panel and then the viewer.

---

## Deploy

The build output is a static site in `dist/`, so any static host works.

**Vercel:** import the repository. The framework preset is Vite, the build command is `npm run build` and the output folder is `dist`. `vercel.json` makes the case pages work.

**Netlify / Cloudflare Pages:** build command `npm run build`, publish directory `dist`. `public/_redirects` makes the case pages work.

**GitHub Pages / any other static host:** run `VITE_HASH_ROUTES=1 npm run build` and upload `dist/`.

Before going live:

1. Set `domain`, `email` and `linkedin` in `src/data/siteConfig.ts`. Fill in `legal.kvk` (and `legal.btw`, `legal.address` if needed): the footer then shows the line “BLOW IT UP is een handelsnaam van 555 Studios, KvK …” that a Dutch business site needs.
2. Run `npm run build && npm run preview` and click through everything.
3. After deploying, check the social preview with a link-preview tool. It uses `public/images/og-image.jpg`.
