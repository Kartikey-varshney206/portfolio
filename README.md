# Kartikey Varshney — Portfolio

A black-and-crimson engineering portfolio for [Kartikey Varshney](https://github.com/Kartikey-varshney206). Kartikey’s background-removed portrait is layered over an oversized crimson typographic cover with a multi-plane depth effect, cast shadow, and subtle scroll/pointer parallax; the layout adapts to phones and respects reduced-motion preferences.

## Run locally

Use Node.js 22.12+ and pnpm 10.18.0. From the repository root:

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Open **http://localhost:3000**. Stop with Ctrl+C. No API keys, database or GitHub/LinkedIn login are required. If Corepack is unavailable, install pnpm with `npm install --global pnpm@10.18.0` first.

```sh
pnpm test:cli       # command grammar, project context and gallery handoff
pnpm check          # TypeScript validation
pnpm build          # production bundle in dist/public
pnpm preview        # serve the production bundle on port 3000
```

The built site can be served from the root of any static host. Nothing is submitted to a server: terminal commands run only against the profile data, and the contact composer opens an email draft in the visitor’s own mail application.

## Portfolio CLI

The terminal sits directly below the hero. Type at the `kartikey@portfolio:~$` prompt, choose **CLI** in the masthead, or open a project card and choose **Explore in CLI**. The card and terminal share a current project. Commands are case-insensitive, and the `Kartikey` prefix is optional. For example:

```text
Kartikey projects
projects vsense
Kartikey projects this
this pipeline
this links
more about that
```

You can also browse the portfolio like a small filesystem:

```sh
pwd                  # /home/kartikey
ls                   # projects/ and profile documents
cd ~/projects/vsense
ls                   # documents available for VSense
cat PIPELINE.md      # read the documented project architecture
cat RATING.md        # read the score, rationale and source README
cd ..                # back to the project directory
cd ~                 # home
```

These are virtual, read-only files generated from the same catalog as the project cards, not files on the visitor’s computer.

`projects` lists the ten portfolio dossiers. Select a project by name (including spaces), its slug, repository name or displayed number. `this` prints the current dossier: concept, stack, architecture, language composition, available credits and source links. If no project is selected, the CLI offers a choice rather than guessing. `Kartikey about` and `Kartikey skills` explore the profile. Use `search Kotlin` to find projects by technology, or `help` to discover other commands. Results include runnable commands and clickable links, so typing is optional.

The prompt uses the browser’s native blinking insertion caret: typing does not add an input border, and moving the cursor edits at the real insertion point. The prompt and output share one scrollback area. Use the title-bar expand control for a taller terminal or **Read last output** to jump to the start of a long answer. Arrow Up/Down recall commands; Tab helps complete them. `history` lists previous input, and `clear` clears the visible transcript without forgetting the current project. The session exists only in the current page: no command is sent to a server or executed on the operating system.

## How the archive is ordered

The archive covers ten selected projects, not every public repository on the GitHub account. VSense, Campus Connect, and SME Growth Advisor are pinned in that order. The remaining entries are ordered by the evidence in their READMEs: user problem and use case (2 points), technical design (3), reproducibility (3), and validation evidence (2). Ties are resolved by validation evidence, then reproducibility, then title. Scores describe what a reader can learn or attempt to reproduce from the documentation. They are not software benchmarks or ratings of individual contributors. Campus Connect retains its upstream fork credit.

Open any dossier for the reasoning and source, or run `projects 02 rating` in the terminal. `client/src/data/readmeReviews.ts` contains the component scores and source links; the card gallery and CLI share one catalog order. The Skills section connects capabilities to examples, with Arduino UNO Q identified as owner-reported hardware experience rather than a verified deployment.

## Make it yours

- `client/src/editorial/Cover.tsx` and `cover.css`: introduction, background-removed responsive portrait, multi-plane depth parallax, and verified project figures.
- `client/src/editorial/Work.tsx` and `work.css`: selected projects, archive filters and architecture dialogs. Project jackets are conceptual illustrations, not application screenshots.
- `client/src/data/projects.ts`: shared dossier catalog for project cards, links and CLI responses.
- `client/src/cli/`: command interpreter, session state, accessible input, output rendering and terminal styles. `tests/portfolio-cli.test.mjs` exercises the same interpreter used in the browser.
- `client/src/editorial/Studio.tsx`, `studioData.ts` and `studio.css`: profile, process, honors and contact details. `skillData.ts` holds the skill descriptions and their project evidence.
- `client/src/editorial/Masthead.tsx`: navigation and searchable section index (`Ctrl+K` / `Cmd+K`).
- `client/src/index.css`: shared typefaces, colors, responsive frame and reduced-motion behavior.
- `client/public/images` and `client/public/fonts`: local transparent hero portrait (`kartikey-portrait-960.webp` / `560.webp`), project covers and fonts with license files. Previous hero portraits are not bundled.

Profile facts and honors come from [LinkedIn](https://www.linkedin.com/in/kartikey-varshney-206u/) and the linked [GitHub repositories](https://github.com/Kartikey-varshney206?tab=repositories). Counts and language data are a snapshot from December 1, 2026, not live trackers. Team and fork attribution is shown in the project inspector.
