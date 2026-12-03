# Kartikey Varshney — Developer Portfolio

An animated black-and-crimson developer portfolio for [Kartikey Varshney](https://github.com/Kartikey-varshney206) built with **React 19, TypeScript, Vite 7, and Framer Motion**. It features a KV splash screen, layered 2.5D hero portrait, interactive **Portfolio CLI** (`kartikey@portfolio:~$`), curated 10-project archive, evidence-linked skills, a scroll-scrubbed Idea-to-Making story, a pointer-following technology constellation, and the vintage-style **First Commit** mini-game.

No backend, database, API keys, or login credentials are required to run this website.

---

## 1. Prerequisites

Before running the site locally, make sure you have:

- **Git** — [git-scm.com](https://git-scm.com/)
- **Node.js 22.12+** — check with `node -v` (install from [nodejs.org](https://nodejs.org/))
- **pnpm 10.x** (recommended) — enable with:
  ```bash
  corepack enable
  ```
  If `corepack` is unavailable, install `pnpm` globally via npm:
  ```bash
  npm install -g pnpm@10.18.0
  ```

---

## 2. Run on Localhost (Quick Start)

Clone the repository, install dependencies, and start the Vite dev server:

```bash
git clone https://github.com/Kartikey-varshney206/portfolio.git
cd portfolio
pnpm install
pnpm dev
```

Once started, open your browser and go to:

**http://localhost:3000**

- Any edits you make inside `client/src/` will hot-reload automatically in the browser.
- Press **`Ctrl + C`** in your terminal to stop the server.

> **Using npm instead of pnpm?** You can also run `npm install` followed by `npm run dev`.

---

## 3. Custom Port & Testing on Your Phone (LAN)

By default, Vite runs strictly on port `3000` (`strictPort: true` in `vite.config.ts`).

### Use a different port (if `3000` is busy)

- **macOS / Linux / Git Bash:**
  ```bash
  PORT=5173 pnpm dev
  ```
- **Windows PowerShell:**
  ```powershell
  $env:PORT=5173; pnpm dev
  ```
- **Windows Command Prompt (CMD):**
  ```cmd
  set PORT=5173 && pnpm dev
  ```

Then open **http://localhost:5173** (or whichever port you chose).

### Preview on your phone over the same Wi-Fi

```bash
pnpm dev:static
```

This binds the dev server to `0.0.0.0` and prints a **Network** URL (for example, `http://192.168.1.42:3000`) that you can open from your phone or tablet on the same network.

---

## 4. Production Build, Local Preview & Checks

Use these commands from the project root:

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the development server at `http://localhost:3000` |
| `pnpm dev:static` | Starts the dev server exposed to your local network (`0.0.0.0`) |
| `pnpm build` | Builds the optimized static production bundle into `dist/public` |
| `pnpm preview` | Serves the built `dist/public` bundle locally at `http://localhost:3000` |
| `pnpm check` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `pnpm test:cli` | Runs all 30 automated unit tests for the Portfolio CLI |

To test the exact production build locally:

```bash
pnpm build
pnpm preview
```

---

## 5. Deploying Online (Optional)

Because the site compiles to a pure static bundle in `dist/public`, you can host it for free on **Vercel**, **Netlify**, or **Cloudflare Pages** directly from this GitHub repository:

- **Framework Preset:** Vite
- **Build Command:** `pnpm build`
- **Output Directory:** `dist/public`
- **Node.js Version:** `22`

### GitHub Pages

The repository includes `.github/workflows/pages.yml`. In **Settings → Pages**, set **Source** to **GitHub Actions**. The workflow builds on pushes to `main`, sets Vite's project base to `/portfolio/`, and publishes `dist/public` at [kartikey-varshney206.github.io/portfolio](https://kartikey-varshney206.github.io/portfolio/).

---

## 6. Troubleshooting Localhost

- **`Port 3000 is already in use`:** Another local app is using port `3000`. Run on a different port (e.g. `PORT=4000 pnpm dev` on macOS/Linux or `$env:PORT=4000; pnpm dev` in PowerShell).
- **`pnpm: command not found`:** Run `corepack enable` or `npm install -g pnpm@10.18.0`, then reopen your terminal.
- **Node version errors:** Run `node -v`. If it is below `22.12.0`, upgrade Node.js to LTS 22+ and re-run `pnpm install`.
- **Blank page after opening `dist/public/index.html` directly via `file://`:** Modern ES modules require an HTTP server. Always use `pnpm dev` or `pnpm preview` instead of double-clicking `index.html`.

---

## 7. Portfolio CLI Commands

Directly below the hero section is an interactive terminal (`kartikey@portfolio:~$`) with concise summary-and-stack responses, borderless native typing caret, command history (`↑` / `↓`), and `Tab` completion. Commands are case-insensitive and the `Kartikey` prefix is optional:

```text
projects                     # List all 10 projects
projects vsense              # Concise summary + tech stack for VSense
Kartikey projects this       # Inspect the currently selected project
this stack                   # Stack only (also: pipeline, languages, rating, credits)
Kartikey skills              # List all 7 skill domains and stacks
Kartikey skills XR           # Inspect a specific skill or hardware item (e.g. Arduino UNO Q)
Kartikey about               # Concise bio and education
more about that              # Follow up on the current project or profile topic
search Kotlin                # Search projects and skills by keyword
pwd / ls / cd / cat          # Browse the virtual portfolio tree (e.g. cd projects/vsense)
clear / history / help       # Session controls
```

Everything in the CLI runs locally in memory in the browser; no commands are sent to a server or executed on your computer.

---

## 8. Project Structure (Where to Edit Content)

```text
.github/workflows/pages.yml                 # GitHub Pages build and deployment
client/
├── index.html                           # Page metadata and root mount
├── public/
│   ├── images/                          # Hero portrait WebPs & project cover art
│   ├── fonts/                           # Self-hosted Anton, Manrope, Caveat, Plex Mono
│   └── tech-icons/                      # Local technology marks and icon license
└── src/
    ├── App.tsx                          # Main layout and deployment-base route
    ├── index.css                        # Theme tokens, typography & reduced motion
    ├── cli/
    │   ├── engine.ts                    # Concise CLI command interpreter
    │   ├── PortfolioTerminal.tsx        # Terminal UI & keyboard interactions
    │   └── terminal.css                 # Centered 72vw terminal styling & caret rules
    ├── data/
    │   ├── portfolioData.ts             # Profile name, email & social links
    │   ├── projects.ts                  # 10-project catalog, pinned top 3 & README sorting
    │   └── readmeReviews.ts             # README evidence scores & rationales
    └── editorial/
        ├── Cover.tsx & cover.css        # Hero 2.5D portrait parallax & depth layers
        ├── Work.tsx & work.css          # Selected work cards, archive & dossier modal
        ├── Skills.tsx & skillData.ts    # Evidence-linked skills and technology constellation
        ├── ScrollStory.tsx              # Scroll-scrubbed Idea → Making sequence
        ├── SplashScreen.tsx              # KV splash and intro dismissal
        ├── RetroGame.tsx                 # First Commit vintage mini-game
        ├── Studio.tsx & studioData.ts   # About, story, skills, game, honors & contact
        ├── Masthead.tsx                 # Top bar & Ctrl+K / Cmd+K quick index
        └── useScrollMaterialize.ts      # Blur-to-crisp scroll reveal effect
tests/
└── portfolio-cli.test.mjs               # Automated CLI unit tests
```
