# Personal Website (changsyuanwu.github.io) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a from-scratch, minimal & typographic personal website for Chang Wu, deployed free on GitHub Pages at `https://changsyuanwu.github.io`. (Note: the user goes by **"Chang Wu"** — never "William", never "Chang-Syuan", in any copy. GitHub handle stays `changsyuanwu`.)

**Architecture:** One static single-page site: one `index.html` (all content, semantic sections), one hand-written `css/styles.css` (design tokens + light/dark themes via custom properties), one small `js/main.js` (theme toggle, smooth scroll, reveal-on-scroll, active-nav). No build step, no frameworks, no npm runtime dependencies. A zero-dependency Node script (`tests/validate.mjs`) is the test harness — it grows one assertion-group per task and is run after every task.

**Tech Stack:** Vanilla HTML5 / CSS3 / ES2020+; Node ≥ 20 (test harness only, zero dependencies); GitHub Pages (public repo `changsyuanwu.github.io`, served from `main` branch root); Google Fonts (Fraunces + Inter); `gh` CLI for repo creation and Pages enablement.

**Spec:** No separate spec doc — requirements were established in the 2026-12-15 planning conversation and are embedded verbatim in this plan: design direction ("Minimal & typographic"), brand accent `#f4623a` kept from the old site, section list (Hero → About → Projects → Experience/Education → Skills → Contact → Footer), content sourced from the user's resume repo (cloned to `/root/projects/resume` at the user's request — it supersedes the older resume PDF at `/root/projects/personal-website/assets/docs/chang-wu-resume.pdf`) and public GitHub repos. All exact copy for the site lives in Tasks 3–8 of this plan.

## Global Constraints

- New **public** repo named exactly `changsyuanwu.github.io` under GitHub account `changsyuanwu` (gh CLI already authenticated). Old repo `personal-website` stays untouched by this plan.
- Local project directory: `/root/projects/changsyuanwu.github.io` (created when this plan was saved; contains only `docs/superpowers/plans/`).
- Vanilla HTML/CSS/JS only. **No build step, no npm install, no frameworks.** The only runtime dependency allowed in the repo is nothing; the test harness uses Node built-ins only.
- Default branch: `main`.
- Brand accent: `#f4623a` exactly (CSS var `--accent`). Because `#f4623a` on white is only ~3.1:1 contrast, small text links use `--link` = `#c2410c` in light theme and `#f4623a` in dark theme. Links always carry a visible underline.
- Fonts: Fraunces (headings/display, serif) + Inter (body/UI), loaded from Google Fonts with `preconnect` and `display=swap`.
- Single page, one `<h1>` (the name in the hero), logical heading order (`h2` per section).
- All copy is fixed by Tasks 3–8 — the implementer writes exactly what those tasks say, no invented copy.
- Respect `prefers-reduced-motion`: no reveal animations or smooth scrolling when set.
- Every `<img>` gets meaningful `alt` (never "Responsive image"); every external link gets `rel="noopener"` where relevant; `mailto:` prefix on the email link (this bug existed on the old site).
- Resume PDF and portrait are copied from the old repo (both already public-facing content); the new repo is public, which is expected for a portfolio.
- Commits: frequent, conventional-commit style (`feat:`, `test:`, `docs:`, `chore:`), each ending with the trailer `Co-Authored-By: Claude Code <noreply@anthropic.com>`.
- Never commit secrets. There are none in this project (no tokens, no env files).
- **Remote guard (orchestration rule):** subagents do local work only — no `gh repo create`, no `git push`, no `gh api` write calls, and never touch the existing remote repos (`personal-website`, `resume`). All remote GitHub operations happen in Task 11, executed by the orchestrator.
- The user goes by **"Chang Wu"** — never "William" or "Chang-Syuan" in any copy (GitHub handle `changsyuanwu` is unaffected).
- **No resume PDF on the public site** (ruling 2026-12-15): never commit `assets/docs/chang-wu-resume.pdf`; the Task-1 copy must be purged from git history before the first push (Task 11 Step 0). Hero/contact offer "Resume available upon request" via email instead.

## Review Focus

Failure modes the spec implies but no single task's happy path exercises; each is pinned by a test added to the owning task:

1. **Light-theme text contrast** — `#f4623a` fails WCAG AA for small text on white; links must use the darker `--link` token and keep underlines. → Task 10 adds a contrast assertion to `tests/validate.mjs`.
2. **Broken/misdirected links** — the old site shipped a broken `href="c275wu@uwaterloo.ca"` (no `mailto:`) and dead template links; every href/src in the new site must resolve (local files exist, remote links return 2xx/3xx). → Task 10 link-checker script + Task 11 live verification.
3. **Theme flash & persistence** — a dark-mode toggle that FOUCs (white flash) on load or forgets the user's choice is broken UX. → Task 9 (inline pre-paint theme script + localStorage + `prefers-color-scheme` fallback).
4. **Motion sensitivity** — users with `prefers-reduced-motion` must get a fully static page. → Task 9 (CSS media query + JS guard) verified in Task 10's a11y pass.
5. **Template leftovers / empty SEO** — the old site had empty meta description and Start Bootstrap placeholder text; the new site must have zero template residue and complete OG/Twitter metadata. → Task 2 (SEO assertions) + Task 10 (residue grep).
6. **GitHub Pages actually serves the site** — a public repo with an index.html is not automatically live until Pages is enabled/refreshed. → Task 11 (explicit Pages enable via `gh api` + live 200 check).

---

### Task 1: Repository, scaffold, and assets

> **Partially superseded (ruling 2026-12-15):** the resume-PDF copy is out of scope for the public site — it must be purged from git history before the first push (Task 11 Step 0). Tasks 1–2 were executed with it present; do not re-add it.

**Files:**
- Create: `/root/projects/changsyuanwu.github.io/.gitignore`
- Create: `/root/projects/changsyuanwu.github.io/README.md`
- Create: `/root/projects/changsyuanwu.github.io/assets/img/portrait.jpg` (copied)
- Create: `/root/projects/changsyuanwu.github.io/assets/img/favicon.ico` (copied)
- Create: `/root/projects/changsyuanwu.github.io/assets/docs/chang-wu-resume.pdf` (copied)

**Interfaces:**
- Consumes: nothing (first task). Old-repo assets at `/root/projects/personal-website/assets/img/FormalPicSquare.jpg`, `/root/projects/personal-website/assets/img/favicon.ico`, `/root/projects/personal-website/assets/docs/chang-wu-resume.pdf`.
- Produces: local git repo at `/root/projects/changsyuanwu.github.io` on branch `main` with no remote (Task 11 creates the GitHub repo); asset paths `assets/img/portrait.jpg`, `assets/img/favicon.ico`, `assets/docs/chang-wu-resume.pdf` used by later tasks.

- [ ] **Step 1: Init the local repo only (remote creation happens in Task 11 — orchestrator-only)**

```bash
cd /root/projects/changsyuanwu.github.io
git init -b main
printf '.DS_Store\nThumbs.db\n' > .gitignore
```

Write `README.md` with exactly:

```markdown
# changsyuanwu.github.io

Personal website of Chang Wu — software engineer.

Built with plain HTML, CSS, and JS. No build step. Live at [changsyuanwu.github.io](https://changsyuanwu.github.io).
```

```bash
git add .gitignore README.md docs/
git commit -m "chore: init repo with plan and README

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

- [ ] **Step 2: Copy assets from the old repo**

```bash
cd /root/projects/changsyuanwu.github.io
mkdir -p assets/img assets/docs
cp /root/projects/personal-website/assets/img/FormalPicSquare.jpg assets/img/portrait.jpg
cp /root/projects/personal-website/assets/img/favicon.ico assets/img/favicon.ico
cp /root/projects/personal-website/assets/docs/chang-wu-resume.pdf assets/docs/chang-wu-resume.pdf
git add assets/
git commit -m "chore: add portrait, favicon, and resume assets

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

- [ ] **Step 3: Verify**

Run: `git branch --show-current && git log --oneline | wc -l`
Expected: `main` and `2`.
Run: `ls assets/img/portrait.jpg assets/img/favicon.ico assets/docs/chang-wu-resume.pdf`
Expected: all three files listed, no errors.
Run: `git remote -v`
Expected: empty (no remote yet — Task 11 creates it).

---

### Task 2: Test harness, document shell (SEO head), and design tokens

**Files:**
- Create: `tests/validate.mjs`
- Create: `index.html`
- Create: `css/styles.css`

**Interfaces:**
- Consumes: repo from Task 1.
- Produces: `tests/validate.mjs` — run with `node tests/validate.mjs` from repo root; exits 0 and prints `PASS` lines, exits 1 on first failure printing `FAIL: <message>`. Later tasks append assertion groups to this file. `css/styles.css` defines the token names used everywhere: `--accent: #f4623a`, `--link`, `--bg`, `--fg`, `--muted`, `--card`, `--border`, `--maxw: 68ch`, `--space-*`, font vars `--font-body`, `--font-display`. Theme switching uses `<html data-theme="light|dark">` with `[data-theme="dark"]` overrides. `index.html` contains the complete `<head>` (all meta below) and empty semantic landmarks `<header>`, `<nav>`, `<main>` (with `<section id="about|projects|experience|education|skills|contact">`), `<footer>` — bodies filled by Tasks 3–8.

- [ ] **Step 1: Write the failing test harness**

Create `tests/validate.mjs` (zero dependencies, Node built-ins only — `node:fs`, `node:path`). Structure: read `index.html` and `css/styles.css` into strings, then run an ordered list of named checks; each check is a function that throws with a message on failure; the runner catches the first failure, prints `FAIL: <message>` and `process.exit(1)`, else prints each passed check name and `ALL CHECKS PASSED`, exit 0. First assertion group ("document shell"):

```js
// check list (first group):
// - index.html exists and starts with <!DOCTYPE html>
// - <html lang="en">
// - <meta name="viewport" ...> present
// - <title> non-empty and contains "Chang Wu"
// - <meta name="description" content="..."> with content length > 40 chars
// - <link rel="canonical" href="https://changsyuanwu.github.io/">
// - <meta property="og:title">, og:description, og:image (og:image href starts with https://changsyuanwu.github.io/)
// - <meta name="twitter:card" content="summary_large_image">
// - stylesheet linked: css/styles.css
// - landmarks present in order: <header>, <nav>, <main>, <footer>
// - sections with ids: about, projects, experience, education, skills, contact
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/validate.mjs`
Expected: exit 1, `FAIL:` mentioning index.html missing.

- [ ] **Step 3: Write `index.html` head + empty landmarks**

Exactly this head content (title/description/copy fixed):

```html
<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Chang Wu — Software Engineer</title>
  <meta name="description" content="Chang Wu — full-stack software engineer building reliable web platforms and the infrastructure behind them. Projects, experience, and contact.">
  <link rel="canonical" href="https://changsyuanwu.github.io/">
  <meta property="og:type" content="website">
  <meta property="og:title" content="Chang Wu — Software Engineer">
  <meta property="og:description" content="Full-stack software engineer building reliable web platforms. Projects, experience, and contact.">
  <meta property="og:url" content="https://changsyuanwu.github.io/">
  <meta property="og:image" content="https://changsyuanwu.github.io/assets/img/portrait.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="assets/img/favicon.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
  <script src="js/main.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header><!-- Task 3 --></header>
  <nav aria-label="Section navigation"><!-- Task 3 --></nav>
  <main id="main">
    <section id="hero"><!-- Task 3 --></section>
    <section id="about"><!-- Task 4 --></section>
    <section id="projects"><!-- Task 5 --></section>
    <section id="experience"><!-- Task 6 --></section>
    <section id="education"><!-- Task 6 --></section>
    <section id="skills"><!-- Task 7 --></section>
    <section id="contact"><!-- Task 8 --></section>
  </main>
  <footer><!-- Task 8 --></footer>
</body>
</html>
```

Note: `js/main.js` doesn't exist yet — create a placeholder file containing a single comment `// filled in Task 9` so the page has no 404 during this task.

- [ ] **Step 4: Write `css/styles.css` with tokens + minimal reset**

Define in `:root` (light) and `[data-theme="dark"]` (overrides): `--accent: #f4623a`; `--link: #c2410c` (light) / `#f4623a` (dark); `--bg: #faf9f7` (light) / `#141210` (dark); `--fg: #1c1917` (light) / `#f5f2ef` (dark); `--muted: #57534e` (light) / `#a8a29e` (dark); `--card: #ffffff` (light) / `#1d1a17` (dark); `--border: #e7e5e4` (light) / `#33302c` (dark); `--maxw: 68ch`; spacing scale `--space-1: 0.25rem` … `--space-12: 6rem` (powers of ~1.5, use as needed); `--font-body: "Inter", system-ui, sans-serif`; `--font-display: "Fraunces", Georgia, serif`. Minimal reset: `*, *::before, *::after { box-sizing: border-box; margin: 0 }`, `img { max-width: 100%; display: block }`, body font/color/background from tokens, `html { scroll-behavior: smooth }` **wrapped** so it does not apply under `prefers-reduced-motion` (add the media query here now: `@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto } *, *::before, *::after { animation: none !important; transition: none !important } }`). Base typography: `h1,h2,h3 { font-family: var(--font-display); line-height: 1.1; letter-spacing: -0.02em }`, links `color: var(--link); text-decoration: underline; text-underline-offset: 3px`, `.skip-link` visually hidden until focused.

- [ ] **Step 5: Run test to verify it passes**

Run: `node tests/validate.mjs`
Expected: all checks PASS, exit 0.

- [ ] **Step 6: Commit**

```bash
git add tests/validate.mjs index.html css/styles.css js/main.js
git commit -m "feat: document shell with SEO head, design tokens, and test harness

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 3: Navigation + Hero

**Files:**
- Modify: `tests/validate.mjs` (append "nav + hero" assertion group)
- Modify: `index.html` (fill `<header>`/`<nav>`, `<section id="hero">`)
- Modify: `css/styles.css` (append nav + hero styles)

**Interfaces:**
- Consumes: Task 2 tokens (`--bg`, `--fg`, `--muted`, `--border`, `--accent`, `--link`, `--maxw`, `--space-*`, font vars), landmark structure, `js/main.js` placeholder.
- Produces: nav markup with class `site-nav`, links `href="#about"` `#projects"` `#experience"` `#skills"` `#contact"` and a theme-toggle button `id="theme-toggle"` (JS wired in Task 9); hero `<section id="hero">` containing the single `<h1>`; CSS class `.hero`. Later tasks reuse `.site-nav` and the section rhythm classes `.section`, `.section-title`.

- [ ] **Step 1: Append failing assertions to `tests/validate.mjs`**

New checks:
- `<nav>` contains links to each of `#about`, `#projects`, `#experience`, `#skills`, `#contact`
- `id="theme-toggle"` element exists
- exactly one `<h1>` in the document, and it contains "Chang Wu"
- hero contains the strings "Software Engineer" and "Full-stack"
- hero contains links to `https://github.com/changsyuanwu` and `https://www.linkedin.com/in/changsyuanwu`
- hero does NOT link to any resume PDF (string `chang-wu-resume.pdf` absent from the whole document — ruling 2026-12-15: resume is not public)

- [ ] **Step 2: Run test to verify it fails**

Run: `node tests/validate.mjs`
Expected: `FAIL:` on the nav-links check.

- [ ] **Step 3: Implement nav + hero markup**

Nav (inside `<header>`, which is the sticky bar): monogram link `CW` (href `#hero`, `aria-label="Home"`) on the left; on the right the five section links plus the toggle button:

```html
<button id="theme-toggle" type="button" aria-label="Toggle dark mode">◐</button>
```

Hero content (exact copy):

```html
<section id="hero" class="section hero">
  <p class="hero-kicker">Hi, I'm</p>
  <h1>Chang Wu</h1>
  <p class="hero-role">Software Engineer</p>
  <p class="hero-tagline">Full-stack · Platform &amp; DevOps</p>
  <p class="hero-blurb">I build reliable web platforms end to end — from React front ends to FastAPI services on AWS — and I like the unglamorous parts: CI/CD, infrastructure, and making things fast.</p>
  <p class="hero-links">
    <a href="https://github.com/changsyuanwu" rel="noopener">GitHub</a> ·
    <a href="https://www.linkedin.com/in/changsyuanwu" rel="noopener">LinkedIn</a>
  </p>
</section>
```

CSS: `.site-nav` sticky top, `backdrop-filter: saturate(1.2) blur(8px)`, background `color-mix(in srgb, var(--bg) 85%, transparent)`, bottom border `1px solid var(--border)`, inner max-width matches `--maxw` with padding, font Inter 0.95rem, links `--fg` with hover `--accent`; `#theme-toggle` is a borderless button, cursor pointer, font-size 1.1rem, color `--muted`, hover `--accent`. Hero: `min-height: min(88svh, 900px)` (fallback `88vh` first), flex column centered, `text-align: left` within a centered `--maxw` column; `h1` Fraunces clamp(2.8rem, 7vw, 4.5rem); `.hero-role` Inter 1.25rem 600 `--muted`; `.hero-tagline` Inter 1rem, `--accent`, uppercase, letter-spacing 0.08em; `.hero-blurb` `--muted`, max 55ch; `.hero-links a` use `--link`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node tests/validate.mjs`
Expected: ALL CHECKS PASSED, exit 0.

- [ ] **Step 5: Commit**

```bash
git add tests/validate.mjs index.html css/styles.css
git commit -m "feat: sticky nav and typographic hero

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 4: About section

**Files:**
- Modify: `tests/validate.mjs` (append "about" group)
- Modify: `index.html` (fill `<section id="about">`)
- Modify: `css/styles.css` (append about styles)

**Interfaces:**
- Consumes: Task 2 tokens; section rhythm — add a shared `.section` rule (padding-block `var(--space-12)`, inner `--maxw` centered) and `.section-title` (Fraunces, clamp(1.8rem, 4vw, 2.4rem), margin-bottom `var(--space-6)`) in this task if not already present; portrait at `assets/img/portrait.jpg`.
- Produces: `#about` filled; class `.about-grid` (two-column on ≥768px: text + portrait) reused nowhere else.

- [ ] **Step 1: Append failing assertions**

Checks: `#about` contains an `<h2>` with text "About"; contains the exact string "pretty good at learning from Google"; contains an `<img src="assets/img/portrait.jpg">` whose `alt` is "Portrait of Chang Wu, software engineer"; contains "University of Waterloo" and "Computer Science".

- [ ] **Step 2: Run test to verify it fails** — `node tests/validate.mjs` → `FAIL:` about section.

- [ ] **Step 3: Implement markup + styles**

Exact copy (two paragraphs, joke preserved):

```html
<section id="about" class="section">
  <h2 class="section-title">About</h2>
  <div class="about-grid">
    <div>
      <p>I'm a full-stack engineer based in Toronto, with a Computer Science degree and an HCI specialization from the University of Waterloo. I've spent my internships shipping real products — at <strong>Properly</strong>, <strong>JamLabs Data Science</strong>, <strong>ArchCyber</strong>, and <strong>Zayo Group</strong> — and I'm happiest where product work meets platform work: APIs one minute, Terraform the next.</p>
      <p>Off the keyboard I'm a League of Legends player, which is somehow both a distraction and a source of side projects. As for my greatest strength: I'm pretty good at learning from Google.</p>
    </div>
    <img src="assets/img/portrait.jpg" alt="Portrait of Chang Wu, software engineer" width="640" height="640" loading="lazy">
  </div>
</section>
```

CSS: `.about-grid` grid, 1 column; `@media (min-width: 768px)` 2 columns `1.6fr 1fr`, gap `var(--space-8)`, align-items start; portrait: `border-radius: 12px`, `border: 1px solid var(--border)`, `aspect-ratio: 1`, `object-fit: cover`; paragraphs `--fg`, line-height 1.7, `& + p` margin-top `var(--space-4)`, max 65ch.

- [ ] **Step 4: Run test to verify it passes** — `node tests/validate.mjs` → PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat: about section"` (with trailer).

---

### Task 5: Projects section

**Files:**
- Modify: `tests/validate.mjs` (append "projects" group)
- Modify: `index.html` (fill `<section id="projects">`)
- Modify: `css/styles.css` (append projects styles)

**Interfaces:**
- Consumes: Task 2/4 tokens and `.section` rhythm; card class `.project-card` with `--card`/`--border` tokens.
- Produces: `#projects` with four `<article class="project-card">` entries; each card has `<h3>`, a `.project-tech` tag list, and links. Task 10's link checker will resolve every URL here.

- [ ] **Step 1: Append failing assertions**

Checks for each project (title, live/repo URL):
- "LoLGuessr" + `https://lolguessr.onrender.com` + `https://github.com/changsyuanwu/LoLGuessr`
- "ExploreXpert" + `https://github.com/changsyuanwu/ExploreXpert`
- "ACertainMagicalBot" + `https://github.com/changsyuanwu/ACertainMagicalBot`
- "LoLStatTracker" + `https://github.com/changsyuanwu/LoLStatTracker`
- The word "Live" appears in the LoLGuessr card.

- [ ] **Step 2: Run test to verify it fails** — `node tests/validate.mjs` → `FAIL:` projects.

- [ ] **Step 3: Implement markup + styles**

Exact content (order = display order; LoLGuessr first as flagship):

```html
<section id="projects" class="section">
  <h2 class="section-title">Projects</h2>

  <article class="project-card">
    <h3><a href="https://lolguessr.onrender.com" rel="noopener">LoLGuessr</a> <span class="badge">Live</span></h3>
    <p>A browser game that challenges you to name League of Legends champions from their splash art. Score chasing, streaks, and a leaderboard-worthy ego.</p>
    <ul class="project-tech"><li>JavaScript</li><li>HTML/CSS</li></ul>
    <p class="project-links"><a href="https://lolguessr.onrender.com" rel="noopener">Play</a> · <a href="https://github.com/changsyuanwu/LoLGuessr" rel="noopener">Source</a></p>
  </article>

  <article class="project-card">
    <h3><a href="https://github.com/changsyuanwu/ExploreXpert" rel="noopener">ExploreXpert</a></h3>
    <p>Android travel app that suggests places to visit based on your interests, built with MVVM, Firebase, the Google Places API, and Google sign-in.</p>
    <ul class="project-tech"><li>Kotlin</li><li>Firebase</li><li>MVVM</li></ul>
    <p class="project-links"><a href="https://github.com/changsyuanwu/ExploreXpert" rel="noopener">Source</a></p>
  </article>

  <article class="project-card">
    <h3><a href="https://github.com/changsyuanwu/ACertainMagicalBot" rel="noopener">ACertainMagicalBot</a></h3>
    <p>A Discord bot for moderation, games, and quality-of-life utilities — actively maintained.</p>
    <ul class="project-tech"><li>JavaScript</li><li>Discord API</li></ul>
    <p class="project-links"><a href="https://github.com/changsyuanwu/ACertainMagicalBot" rel="noopener">Source</a></p>
  </article>

  <article class="project-card">
    <h3><a href="https://github.com/changsyuanwu/LoLStatTracker" rel="noopener">LoLStatTracker</a></h3>
    <p>Companion stats tool for League of Legends players — champion win rates and play-rate trends pulled from the public API.</p>
    <ul class="project-tech"><li>JavaScript</li><li>REST APIs</li></ul>
    <p class="project-links"><a href="https://github.com/changsyuanwu/LoLStatTracker" rel="noopener">Source</a></p>
  </article>
</section>
```

CSS: cards grid `@media (min-width: 768px)` two columns; `.project-card` background `var(--card)`, border `1px solid var(--border)`, radius 10px, padding `var(--space-6)`; h3 Fraunces 1.3rem with `.badge` (small pill: `--accent` text, `color-mix(in srgb, var(--accent) 12%, transparent)` background, 0.75rem, uppercase, radius 999px, padding 0.1em 0.6em); `.project-tech` flex wrap gap `0.4rem`, `li` small pill like badge but `--muted` text on `color-mix(in srgb, var(--muted) 10%, transparent)`; `.project-links a` `--link`.

- [ ] **Step 4: Run test to verify it passes** — `node tests/validate.mjs` → PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat: projects section with four highlighted projects"` (with trailer).

---

### Task 6: Experience + Education sections

> **Source note (resolved 2026-12-15):** Experience content below is taken from the user's resume repo (`/root/projects/resume`, cloned at the user's request), which supersedes the older resume PDF. The Army/EMT-1 entry from `combined.txt` (no dates in source) is intentionally omitted from the timeline; add it only if the user supplies dates.

> **Layout ruling (locked 2026-12-15):** hybrid timeline — full paragraphs + tech-tag lists for Squarepoint, Properly, and JamLabs; one-liners for the remaining roles. Proposed to the user 2026-12-15; locked without objection.

**Files:**
- Modify: `tests/validate.mjs` (append "experience/education" group)
- Modify: `index.html` (fill `<section id="experience">` and `<section id="education">`)
- Modify: `css/styles.css` (append timeline styles)

**Interfaces:**
- Consumes: tokens + `.section` rhythm; class `.timeline` / `.timeline-item`.
- Produces: `#experience` (7 items, newest first; the first three carry `ul.timeline-tech` tag lists) and `#education` (1 item).

- [ ] **Step 1: Append failing assertions**

Checks: `#experience` h2 = "Experience"; contains company names "Squarepoint", "Properly", "JamLabs Data Science", "ArchCyber Technology", "LLD Technology", "Zayo Group", "Digitera.Interactive" in that document order; contains "May 2025" and "Feb 2017"; the first three timeline items (Squarepoint, Properly, JamLabs) each contain a `ul.timeline-tech` with at least 3 `li`s; `#education` h2 = "Education"; contains "University of Waterloo" and "Computer Science"; every timeline item contains a date-range string.

- [ ] **Step 2: Run test to verify it fails** — `node tests/validate.mjs` → `FAIL:` experience.

- [ ] **Step 3: Implement markup + styles**

Exact content:

```html
<section id="experience" class="section">
  <h2 class="section-title">Experience</h2>
  <ol class="timeline">
    <li class="timeline-item">
      <h3>Software Developer · <strong>Squarepoint</strong></h3>
      <p class="timeline-meta">Montreal, QC · May 2025 – Present</p>
      <p>Building desk-facing applications in TypeScript, React, and Python that capture, structure, and manage investment ideas from traders and quantitative researchers across equities and commodities. Designed and maintain an idea management platform that replaces spreadsheet-based workflows, working directly with traders and researchers to translate investment workflows into software.</p>
      <ul class="timeline-tech"><li>TypeScript</li><li>React</li><li>Python</li></ul>
    </li>
    <li class="timeline-item">
      <h3>Full-Stack Developer Intern · <strong>Properly</strong></h3>
      <p class="timeline-meta">Toronto, ON · May 2022 – Dec 2022</p>
      <p>Built an image optimization system with Python/FastAPI on AWS Lambda + S3, cutting average image payloads ~30% without quality loss. Created reusable GitHub Actions workflows standardizing CI/CD across the organization, designed and managed an EKS Kubernetes cluster scheduling Apache Airflow tasks, centralized infrastructure changes via Terraform + Atlantis, and improved observability with Datadog.</p>
      <ul class="timeline-tech"><li>Python</li><li>FastAPI</li><li>AWS</li><li>Terraform</li><li>Kubernetes</li></ul>
    </li>
    <li class="timeline-item">
      <h3>Software Engineering Intern · <strong>JamLabs Data Science</strong></h3>
      <p class="timeline-meta">Toronto, ON · Sep 2021 – Dec 2021</p>
      <p>Shipped an eCommerce storefront with React/Redux/MUI on a Node/Express backend and led a five-person scrum team. Automated cloud infrastructure with Terraform, CloudFormation, and CodePipeline; built data-ingestion pipelines across Athena, Lambda, DynamoDB, and S3; and delivered an automated subscription-invoicing system.</p>
      <ul class="timeline-tech"><li>React</li><li>Node.js</li><li>AWS</li><li>Terraform</li></ul>
    </li>
    <li class="timeline-item">
      <h3>Software Engineering Intern · <strong>ArchCyber Technology</strong></h3>
      <p class="timeline-meta">Hsinchu, TW · Jan 2021 – Apr 2021</p>
      <p>Built an in-house JIRA-style task-tracking system from scratch (Node/Express/MongoDB/Redis) and rebuilt the official company website.</p>
    </li>
    <li class="timeline-item">
      <h3>Software Engineer Intern · <strong>LLD Technology</strong></h3>
      <p class="timeline-meta">Taipei, TW · May 2020 – Aug 2020</p>
      <p>Designed an AWS-based IoT solution for MQTT devices (IoT Core, DynamoDB, Lambda, CloudFormation) and built WinForms/C# desktop applications for embedded Raspberry Pi machines.</p>
    </li>
    <li class="timeline-item">
      <h3>Application Developer Intern · <strong>Zayo Group</strong></h3>
      <p class="timeline-meta">Mississauga, ON · May 2019 – Aug 2019</p>
      <p>Worked on legacy management and database applications with ASP.NET MVC (C#), and redeveloped the customer payment portal with Angular.</p>
    </li>
    <li class="timeline-item">
      <h3>Software Developer Intern · <strong>Digitera.Interactive</strong></h3>
      <p class="timeline-meta">Ottawa, ON · Feb 2017 – Jun 2017</p>
      <p>Built a Facebook Bulk Messenger application with C# and Node.js, and developed web scrapers for market analysis using Selenium, Python, C#, and Node.js.</p>
    </li>
  </ol>
</section>

<section id="education" class="section">
  <h2 class="section-title">Education</h2>
  <div class="timeline-item">
    <h3>Candidate for Computer Science, HCI specialization · <strong>University of Waterloo</strong></h3>
    <p class="timeline-meta">Sep 2018 – Jun 2024</p>
  </div>
</section>
```

CSS: `.timeline` list-style none, left border `2px solid var(--border)`, padding-left `var(--space-6)`; `.timeline-item` position relative with a `::before` dot (8px circle, `--accent`, positioned on the border line, `margin-bottom: var(--space-8)` on items); `h3` Inter 1.05rem 600; `.timeline-meta` `--muted`, 0.9rem, margin-block `0.15rem 0.5rem`; body paragraphs `--fg`, line-height 1.7, max 65ch. `.timeline-tech` shares the `.project-tech` pill styles (group the selectors in the Task 5 CSS block) with `margin-top: var(--space-3)`.

- [ ] **Step 4: Run test to verify it passes** — `node tests/validate.mjs` → PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat: experience and education sections"` (with trailer).

---

### Task 7: Skills section

**Files:**
- Modify: `tests/validate.mjs` (append "skills" group)
- Modify: `index.html` (fill `<section id="skills">`)
- Modify: `css/styles.css` (append skills styles)

**Interfaces:**
- Consumes: tokens + `.section` rhythm; class `.skills-grid`.
- Produces: `#skills` with four grouped `<dl>`-style blocks.

- [ ] **Step 1: Append failing assertions**

Checks: `#skills` h2 = "Skills"; contains group labels "Languages", "Frontend & Backend", "Cloud & DevOps", "Tools"; contains "TypeScript", "Python", "Kotlin", "React", "Node.js", "FastAPI", "AWS", "Terraform", "Kubernetes", "GitHub Actions", "Docker", "SQL", "C#", "GraphQL".

- [ ] **Step 2: Run test to verify it fails** — `node tests/validate.mjs` → `FAIL:` skills.

- [ ] **Step 3: Implement markup + styles**

Exact content:

```html
<section id="skills" class="section">
  <h2 class="section-title">Skills</h2>
  <div class="skills-grid">
    <div class="skill-group"><h3>Languages</h3><p>JavaScript / TypeScript · Python · Kotlin · Java · C# · SQL · C / C++</p></div>
    <div class="skill-group"><h3>Frontend &amp; Backend</h3><p>React · Redux · Node.js · Express · FastAPI · GraphQL · .NET · MongoDB · MySQL</p></div>
    <div class="skill-group"><h3>Cloud &amp; DevOps</h3><p>AWS · GCP · Terraform · Docker · Kubernetes · GitHub Actions</p></div>
    <div class="skill-group"><h3>Tools</h3><p>Git · JIRA · VS Code</p></div>
  </div>
</section>
```

CSS: `.skills-grid` grid 1 column, gap `var(--space-6)`; `@media (min-width: 640px)` 2 columns; `.skill-group h3` Inter 0.85rem uppercase letter-spacing 0.08em `--accent`; `.skill-group p` `--fg`, line-height 1.8.

- [ ] **Step 4: Run test to verify it passes** — `node tests/validate.mjs` → PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat: skills section"` (with trailer).

---

### Task 8: Contact + Footer

**Files:**
- Modify: `tests/validate.mjs` (append "contact/footer" group)
- Modify: `index.html` (fill `<section id="contact">` and `<footer>`)
- Modify: `css/styles.css` (append contact/footer styles)

**Interfaces:**
- Consumes: tokens + `.section` rhythm.
- Produces: `#contact` with the fixed `mailto:` link; `<footer>` with credits.

- [ ] **Step 1: Append failing assertions**

Checks: `#contact` h2 = "Contact"; contains `href="mailto:william.wu1219@gmail.com"` (exact — no other email hrefs anywhere in the document, and specifically **not** `href="c275wu@uwaterloo.ca"` or any href without `mailto:` that contains an `@`); contains links to GitHub and LinkedIn profiles; footer contains "2026" and "Chang Wu"; footer does NOT contain "Start Bootstrap" or "yourwebsite".

- [ ] **Step 2: Run test to verify it fails** — `node tests/validate.mjs` → `FAIL:` contact.

- [ ] **Step 3: Implement markup + styles**

Exact content:

```html
<section id="contact" class="section">
  <h2 class="section-title">Contact</h2>
  <p class="contact-blurb">I'm open to full-time software engineering roles and always happy to talk about side projects, games, or infrastructure horror stories.</p>
  <p class="contact-links">
    <a class="contact-email" href="mailto:william.wu1219@gmail.com">william.wu1219@gmail.com</a>
  </p>
  <p class="contact-social">
    <a href="https://github.com/changsyuanwu" rel="noopener">GitHub</a> ·
    <a href="https://www.linkedin.com/in/changsyuanwu" rel="noopener">LinkedIn</a>
  </p>
</section>

<footer>
  <p>© 2026 Chang Wu · Built with plain HTML, CSS &amp; JS — no frameworks were harmed.</p>
</footer>
```

CSS: `.contact-blurb` `--muted`, max 55ch; `.contact-email` Fraunces, clamp(1.3rem, 3.5vw, 1.9rem), `--link`; footer: border-top `1px solid var(--border)`, padding `var(--space-8) var(--space-4)`, centered, `--muted`, 0.9rem.

- [ ] **Step 4: Run test to verify it passes** — `node tests/validate.mjs` → PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat: contact section and footer"` (with trailer).

---

### Task 9: Interactions — theme toggle, reveal-on-scroll, active nav

**Files:**
- Modify: `index.html` (replace placeholder `js/main.js` script tag with inline pre-paint snippet in `<head>`; keep `<script src="js/main.js" defer>`)
- Modify: `js/main.js` (replace placeholder content)
- Modify: `css/styles.css` (append reveal styles + reduced-motion guard)
- Modify: `tests/validate.mjs` (append "interactions" group)

**Interfaces:**
- Consumes: `#theme-toggle` button (Task 3), `<html data-theme>` attribute + `[data-theme="dark"]` token overrides (Task 2), section ids (Tasks 3–8).
- Produces: `js/main.js` exposing nothing (IIFE); CSS classes `.reveal` (initial state) and `.reveal.is-visible`; `data-theme` values `"light"`/`"dark"` persisted under localStorage key `"theme"`.

- [ ] **Step 1: Append failing assertions**

Checks: `index.html` `<head>` contains an inline `<script>` that references `localStorage` and `data-theme` BEFORE the `css/styles.css` link (pre-paint, no FOUC); `js/main.js` contains the string `"theme"` (localStorage key) and `matchMedia("(prefers-reduced-motion")`; `js/main.js` contains `IntersectionObserver`.

- [ ] **Step 2: Run test to verify it fails** — `node tests/validate.mjs` → `FAIL:` inline theme script.

- [ ] **Step 3: Implement**

Inline pre-paint snippet in `<head>`, immediately before the stylesheet link:

```html
<script>
  (function () {
    try {
      var t = localStorage.getItem("theme");
      if (!t) t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", t);
    } catch (e) {}
  })();
</script>
```

`js/main.js` (IIFE, three jobs):
1. **Theme toggle:** on `#theme-toggle` click, read current `data-theme`, flip it, set the attribute, `localStorage.setItem("theme", next)`; update button `aria-label`/glyph accordingly (◐/◑).
2. **Reveal on scroll:** if `matchMedia("(prefers-reduced-motion: reduce)").matches`, skip entirely (no classes added → content fully visible). Otherwise add `.reveal` to each `.section > *` direct child except the hero (hero must be visible immediately), and use one `IntersectionObserver` (threshold 0.1) to add `.is-visible` then `unobserve`.
3. **Active nav:** a second `IntersectionObserver` over the six `<section>`s; when a section is ≥40% visible, add `.active` to its matching nav link and remove from siblings.

CSS: `.reveal { opacity: 0; transform: translateY(12px); transition: opacity .5s ease, transform .5s ease }`, `.reveal.is-visible { opacity: 1; transform: none }`; nav link `.active { color: var(--accent) }`; inside the existing `prefers-reduced-motion` media query add `.reveal { opacity: 1; transform: none; transition: none }` (belt-and-braces if JS races the media query).

- [ ] **Step 4: Run test to verify it passes** — `node tests/validate.mjs` → PASS.

- [ ] **Step 5: Commit** — `git commit -m "feat: theme toggle, reveal-on-scroll, and active nav states"` (with trailer).

---

### Task 10: Accessibility, contrast, and link-integrity pass

**Files:**
- Create: `tests/check-links.mjs` (zero-dependency; local href/src existence + remote URL fetch status)
- Modify: `tests/validate.mjs` (append "a11y/contrast" group)
- Modify: `css/styles.css` and/or `index.html` (fix anything the checks surface)

**Interfaces:**
- Consumes: completed site from Tasks 2–9.
- Produces: `tests/check-links.mjs` runnable as `node tests/check-links.mjs` (exit 0 = all links OK). This script is the permanent regression gate; Task 11 runs it once more post-deploy.

- [ ] **Step 1: Append failing a11y assertions to `tests/validate.mjs`**

Checks:
- `<a class="skip-link" href="#main">` exists and `#main` exists
- every `<img>` has a non-empty `alt` that is not "Responsive image"
- exactly one `<h1>`; heading levels never skip (h1→h2→h3 with no h4+ jumps upward in document order)
- CSS contains `--link: #c2410c` in the light `:root` block and `text-decoration: underline` on the `a` rule (contrast fix from Review Focus #1)
- document contains no template residue: case-insensitive search for "start bootstrap", "lorem ipsum", "yourwebsite", "+1 (555)" → all absent

- [ ] **Step 2: Run test to verify it fails on residue only if residue exists** — `node tests/validate.mjs`; expected PASS if Tasks 2–9 were clean (these are regression guards), FAIL with a named check otherwise.

- [ ] **Step 3: Write `tests/check-links.mjs`**

Zero-dependency Node script:
- Parse `index.html`, extract every `href` and `src`.
- Local targets (`assets/...`, `css/...`, `js/...`): assert `fs.existsSync` relative to repo root.
- Fragment targets (`#...`): assert an element with that id exists.
- Remote `http(s)` targets: `fetch(url, { method: "HEAD", redirect: "follow" })` with a 10s timeout; accept 200–399; on network error for one URL, report `WARN` (not FAIL) so a flaky remote doesn't block — but any 4xx/5xx is FAIL.
- Print one line per URL and a final summary; exit 1 if any FAIL.
- **Manual confirmation step:** run it; expected output lists every project URL (lolguessr.onrender.com, the four github.com repo URLs, linkedin, fonts.googleapis.com, fonts.gstatic.com) as OK.

- [ ] **Step 4: Fix anything surfaced**

Walk the page in a browser (or `python3 -m http.server 8080` in the repo root + open `http://localhost:8080`) and confirm: focus styles visible on nav/skip-link/buttons, dark theme looks correct (toggle in both states), no layout overflow at 375px width, portrait loads. Fix CSS/HTML as needed; re-run `node tests/validate.mjs` after each fix.

- [ ] **Step 5: Commit**

```bash
git add tests/ index.html css/styles.css
git commit -m "test: a11y, contrast, and link-integrity checks; fixes

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

---

### Task 11: Deploy — create GitHub repo, push, enable Pages, verify live

> **Orchestrator-only task.** No subagent may execute any step of this task; it is the only task that touches remote GitHub.

**Files:**
- Modify: nothing expected (this task is deploy + verify; fix-forward only if verification fails)

**Interfaces:**
- Consumes: everything above, committed locally on `main` in `/root/projects/changsyuanwu.github.io`.
- Produces: public repo `changsyuanwu/changsyuanwu.github.io` with `origin` set, and live site at `https://changsyuanwu.github.io`.

- [ ] **Step 0: Purge the resume PDF from git history (before the first push — ruling 2026-12-15: no resume PDF on the public site)**

Run from `/root/projects/changsyuanwu.github.io`:

```bash
git filter-branch --index-filter 'git rm --cached --ignore-unmatch assets/docs/chang-wu-resume.pdf' -- --all
rm -f assets/docs/chang-wu-resume.pdf
git add -A && git commit -m "chore: remove resume PDF from public site

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git log --all --oneline -- assets/docs/chang-wu-resume.pdf
```

Expected: filter-branch rewrites history (SHAs change — record the old→new HEAD mapping in the SDD ledger); the final `git log --all` for that path prints nothing; the PDF no longer exists in the working tree.

- [ ] **Step 1: Create the public repo and push (first remote contact)**

Run from `/root/projects/changsyuanwu.github.io`:

```bash
gh repo create changsyuanwu.github.io --public --source=. --remote=origin --push
```

Expected: repo created PUBLIC, `origin` set, `main` pushed. Verify with `gh repo view changsyuanwu/changsyuanwu.github.io --json visibility,defaultBranchRef` → `"visibility":"PUBLIC"`, branch `main`.

- [ ] **Step 2: Ensure GitHub Pages is enabled**

Run: `gh api repos/changsyuanwu/changsyuanwu.github.io/pages`
Expected: if it returns JSON with `"status"` → note it; if 404, enable it:

```bash
gh api repos/changsyuanwu/changsyuanwu.github.io/pages -X POST -f '{"source":{"branch":"main","path":"/"}}'
```

Then poll until built: `gh api repos/changsyuanwu/changsyuanwu.github.io/pages` → `"status": "built"` (may take up to ~2 min; re-run every 20s).

- [ ] **Step 3: Verify the live site**

Run: `node tests/check-links.mjs`
Expected: all local + remote links OK against the local tree (same as Task 10).
Run: `node -e "fetch('https://changsyuanwu.github.io/', {redirect:'follow'}).then(r => { console.log(r.status); return r.text() }).then(t => console.log(t.includes('Chang Wu') && t.includes('LoLGuessr') ? 'CONTENT OK' : 'CONTENT MISMATCH'))"`
Expected: `200` then `CONTENT OK`.
Run: `node -e "fetch('https://changsyuanwu.github.io/assets/docs/chang-wu-resume.pdf', {method:'HEAD'}).then(r => console.log(r.status))"`
Expected: `404` (the purge from Step 0 must hold — no resume PDF is reachable on the live site).
Run: `gh api repos/changsyuanwu/changsyuanwu.github.io/contents/assets/docs`
Expected: 404 — the `assets/docs` directory does not exist in the pushed repo.

- [ ] **Step 4: Commit (if any fix-forward changes were needed)** and re-run Steps 1–3.

---

## Out of scope for this plan (user decisions, do not automate)

- Archiving the old `personal-website` repo and deleting its Render service.
- Updating the resume PDF (TeX source is in the private `resume` repo): drop "(William)" from the name line (user does not go by William) and point contact/LinkedIn at the new site.
- Custom domain (e.g., buying `changsyuanwu.dev`) — Pages supports it free later; just change canonical/OG URLs and add a `CNAME` file.
- The dormant `CLAUDE_CODE_MAX_CONTEXT_TOKENS` settings.json edit — previously declined; ask the user before touching it.