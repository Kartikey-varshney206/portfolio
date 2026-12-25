# Kartikey Varshney — Portfolio

This source builds on the merged GitHub `main` commit `73cbef48f9db4d9b1a05c432d751ee1f93cb3949` and includes the December 25 portfolio updates. The updates were reviewed locally and approved for GitHub on 25 December 2026, including the final Podium title-spacing correction.

Built with React 19, TypeScript, Vite 7, and Framer Motion. No backend, account, database, or API key is needed. A public GitHub API request updates the repository count when available; an offline fallback is included.

## Run on localhost

1. Extract the ZIP.
2. Open a terminal in the extracted `kartikey-portfolio` folder, where `package.json` is located.
3. Use Node.js **22.12+** and pnpm **10.x**.

```bash
npm install -g pnpm@10.18.0
pnpm install --frozen-lockfile
pnpm dev
```

Open **http://localhost:3000**. Stop with `Ctrl+C`. Don't double-click `index.html` — ES modules require the local server.

For a different port, use this cross-platform command:

```bash
pnpm dev --port 5173
```

For a phone on the same Wi-Fi, use `pnpm dev:static` and open the Network URL shown in the terminal. Firewall permission may be needed on your computer.

## What changed

- The portfolio cursor tracks the latest pointer position directly instead of trailing behind with a position spring. The ring/hover style stays; touch and reduced-motion users retain the native cursor.
- Achievements move directly below the hero into a larger **Podium of fame** section, led by the reported **Tech Avishkar 3.0** hackathon win at **ATME College of Engineering, Mysuru**. Other honors remain in a compact expandable archive.
- **Tech Avishkar 3.0** opens its photos directly on the existing envelope in the latest-win card; neither its opening nor its gentle local zoom moves the photo into a popup. All other hackathons use a slightly larger envelope-only popup over a softly blurred portfolio, without inserting another section below their listings or showing a large event-title panel. Their **Zoom photo** control opens a centered photo view measuring **75% of the viewport width and height**, with balanced opposite margins and equal internal padding. Only the photo is enlarged, never the webpage. Landscape and portrait pictures remain contained without cropping, color filters, or file recompression, and no photo opens a new browser tab or invokes browser fullscreen.
- The duck game is removed. The separate making story is shortened from 640 to 200 viewport heights. Skills details and the build-method details start collapsed.
- Computing, AI/ML, and software skills lead; hardware follows the computing domains. Requested ML and deep-learning methods are included as self-reported experience, separate from project evidence.
- Education now lists **ATME College of Engineering** for B.E. CSE / AI-ML, **SSMRV PU College** for pre-university, and **Royal School** for school education. IBM and iHub IIT Roorkee / Intellipaat are separate certifications; Bengaluru Tech Week is volunteering.
- Both the hero and contact section contain résumé and CV links driven by drop-in files.
- Public GitHub repository count fallback is **27**, checked 25 December 2026, including forks. Live count is attempted on each page load without any credentials. Curated project count stays separate.

### Latest review follow-up

- The Podium of fame heading uses the display font's native weight, positive letter spacing, normal italic tracking, and a more generous line height so its characters and lines do not overlap on desktop or mobile.
- The bottom of the Podium of fame now shows data-driven totals: **4 first places, 3 second places, 2 third places, and 1 Top 5 finish**. The latest ATME Mysuru **Winner** is shown separately rather than silently assigning an unconfirmed numbered rank. All totals update from the honors data.
- Tools, in orbit uses the requested marks: HTML, CSS, JavaScript, TypeScript, Python, Java, C++, C, Kotlin, Stitch, Figma, Docker, ElevenLabs, MongoDB, Databricks, TensorFlow, Keras, Gradle, Neo4j, Kubernetes, Raspberry Pi, and Arduino. “Sensorflow” and “Karas” are interpreted as TensorFlow and Keras.
- Idle marks float on varied paths. After following the pointer, they ease slowly back to their scattered positions, without a line trace. Reduced-motion users retain a still layout.

The Mysuru hackathon name, **Tech Avishkar 3.0**, was supplied by the portfolio owner. Its exact date and numbered placing were not supplied, so the card retains `Winner` rather than inventing a first-place rank or exact date. Its achievement ID and photo folder remain `atme-mysuru` so existing photos stay linked. Royal School's exact grade range was also not specified. The undergraduate date range is preserved from the previous portfolio.

## Add achievement photos — no source changes required

Put your photos in:

```text
client/public/achievements/atme-mysuru/
```

Use `01-team.jpg`, `02-stage.png`, `03-award.webp`, etc. Any filename is supported; natural alphabetical order determines the card order. Supported types: JPG/JPEG, PNG, WEBP, AVIF, GIF. Each other achievement has its own folder under `client/public/achievements/`; see its README for the full folder map.

Each achievement uses one envelope containing a photo stack that grows automatically: three photos produce three cards, and five, six, or more photos produce that many cards, without a source change. Opening it lifts all the photos into a rotated stack and closes the flap underneath. Click the stack to move its front card behind the others; previous/next controls cycle through every slot and wrap around. At least three slots are kept; when fewer real photos are supplied, the remaining cards honestly say **PHOTO NOT ADDED YET**. Use **Zoom photo** or **Z** for gentle in-place zoom on the first record, or the centered 75%-viewport view for other records. Empty slots cannot zoom. There are no original-file links or browser-tab actions.

The owner's uploaded Tech Avishkar 3.0 photograph is included under `atme-mysuru/`, unchanged. Other events keep empty slots until real photos are added. Reduced-motion users retain the same layout and controls without animations. Clicking outside a zoomed photo or pressing Escape first returns it to its envelope without changing photo order. A second outside click or Escape closes a popup; its close button closes it immediately. The first envelope stays inline and never locks page scrolling. Keyboard focus returns to the control that opened a view.

## Add résumé / CV files

```text
client/public/documents/resume/Kartikey-Resume.pdf
client/public/documents/cv/Kartikey-CV.pdf
```

PDF, DOC, DOCX are supported; filenames can differ from these examples. For multiple files, the first in natural alphabetical order is the main link, with the others under `+N`. See `client/public/documents/README.md`.

The site does not fabricate a résumé. Until documents exist, the buttons open a 'not added yet' message instead of a broken download.

## How automatic folder updates work

During `pnpm dev`, adding/removing/changing files in these folders triggers a page reload. A Vite plugin regenerates `portfolio-media.json` automatically. If your operating system's watcher misses a change, restart `pnpm dev`.

During a production build, the same plugin writes the media index and Vite copies original files unchanged. To update a deployed static website, add your files to the project and **rebuild/redeploy**. The deployed website cannot read files from your laptop, and this package does not implement a browser upload backend. Public asset folders are public — don't include private documents or sensitive image metadata.

## Checks and production preview

```bash
pnpm check
pnpm test
pnpm build
pnpm preview
```

`pnpm test:cli` runs the CLI tests plus podium-total regressions. `pnpm test:media` covers automatic folder indexing, supported formats, filename escaping/order, late-added files, original-byte preservation, and build output.

Production output: `dist/public`. `pnpm preview` serves that output on http://localhost:3000 (stop the dev server first), or use `pnpm preview --port 4173`.

## GitHub and deployment

The reviewed changes were approved for GitHub after the title-spacing fix. The existing GitHub Pages workflow builds and publishes pushes to `main`; it uses the `/portfolio/` base path. A downloaded source ZIP does not push or publish anything automatically.

For Vercel later: Framework **Vite**, build **pnpm build**, output **dist/public**, repository root, Node **22+**. Root base path `/` is the default. Keep `VITE_BASE` unset for Vercel. GitHub Pages uses `VITE_BASE=/portfolio/` through the existing workflow.

The earlier Vercel Git reconnection was interrupted after disconnecting an unrelated repository. This package does not claim the existing Vercel project is connected or updated. Check its Git source and production branch before a later deployment. No Vercel settings were changed while producing these updates.

## Source map

```text
client/src/editorial/Awards.tsx       Inline latest envelope, popup stacks + 75%-viewport zoom
client/src/editorial/studioData.ts    Honors, education, certificates, volunteering
client/src/editorial/Skills.tsx       Skill presentation and ordering
client/src/editorial/skillData.ts     Skill content and evidence
client/src/components/DocumentLinks.tsx   Résumé / CV links
client/src/components/usePortfolioMedia.ts   Media index reader
scripts/portfolio-media.mjs           Automatic localhost/build media discovery
client/public/achievements/           Original event photo folders
client/public/documents/              Résumé / CV folders
```

The terminal is a client-only portfolio interface, not a real shell. It never executes commands on your computer. The contact form opens your email app; it doesn't send or store messages on a server.
